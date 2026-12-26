import { readFile, rm } from 'node:fs/promises'

import config from '@payload-config'
import { getMigrations } from 'better-auth/db/migration'
import { getPayload, type Migration, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { getAuth } from '@/lib/auth'
import { ensureMember, findMember } from '@/lib/members'
import { getPayloadUser, getViewer } from '@/lib/session'
import { migrations } from '@/migrations'

import { totp } from '../totp'

const SITE = 'http://localhost:3000'
const PASSWORD = 'correct horse battery'
const run = Date.now().toString(36)
let counter = 0
let payload: Payload

beforeAll(async () => {
  payload = await getPayload({ config })
  await payload.db.migrate({ migrations: migrations as Migration[] })
})

afterAll(async () => {
  await rm(process.env.MAIL_OUTBOX_FILE!, { force: true })
  await payload.destroy()
})

/** A browser with cookies, talking to the real sign-in endpoints. */
class Browser {
  cookies = new Map<string, string>()

  get headers() {
    return new Headers({
      origin: SITE,
      cookie: [...this.cookies].map(([name, value]) => `${name}=${value}`).join('; '),
    })
  }

  async request(path: string, body?: object) {
    const headers = this.headers
    if (body) headers.set('content-type', 'application/json')
    const response = await getAuth().handler(
      new Request(new URL(path, SITE), {
        method: body ? 'POST' : 'GET',
        headers,
        body: body && JSON.stringify(body),
      }),
    )
    for (const cookie of response.headers.getSetCookie()) {
      const [pair] = cookie.split(';')
      const at = pair.indexOf('=')
      if (/max-age=0/i.test(cookie)) this.cookies.delete(pair.slice(0, at))
      else this.cookies.set(pair.slice(0, at), pair.slice(at + 1))
    }
    return response
  }
}

async function linkFor(email: string) {
  const lines = (await readFile(process.env.MAIL_OUTBOX_FILE!, 'utf8')).trim().split('\n')
  const mail = lines
    .map((line) => JSON.parse(line))
    .findLast((mail: { to: string }) => mail.to === email)
  return mail.text.match(/https?:\S+/)[0] as string
}

async function join() {
  const email = `person-${run}-${++counter}@example.com`
  const browser = new Browser()
  const response = await browser.request('/auth-api/sign-up/email', {
    name: 'Test Person',
    email,
    password: PASSWORD,
  })
  expect(response.status).toBe(200)
  return { email, browser }
}

async function joinAndConfirm() {
  const person = await join()
  await person.browser.request(await linkFor(person.email))
  const viewer = await getViewer(person.browser.headers)
  return { ...person, member: viewer!.member }
}

async function turnOnTwoStep(browser: Browser) {
  const response = await browser.request('/auth-api/two-factor/enable', { password: PASSWORD })
  const { totpURI } = await response.json()
  const secret = new URL(totpURI).searchParams.get('secret')!
  const verified = await browser.request('/auth-api/two-factor/verify-totp', { code: totp(secret) })
  expect(verified.status).toBe(200)
  return secret
}

const setRole = (id: number, role: 'member' | 'editor' | 'admin') =>
  payload.update({ collection: 'users', id, data: { role } })

describe('joining', () => {
  it('gives no access until the email is confirmed', async () => {
    const { email, browser } = await join()
    expect(await getViewer(browser.headers)).toBeNull()

    const early = await browser.request('/auth-api/sign-in/email', { email, password: PASSWORD })
    expect(early.status).toBe(403)

    await browser.request(await linkFor(email))
    const viewer = await getViewer(browser.headers)
    expect(viewer?.member).toMatchObject({ email, role: 'member', plan: 'free' })
    expect(viewer?.member.termsAcceptedAt).toBeFalsy()
  })

  it('ignores a role or plan sent by the browser', async () => {
    const email = `sneaky-${run}@example.com`
    const browser = new Browser()
    await browser.request('/auth-api/sign-up/email', {
      name: 'Sneaky',
      email,
      password: PASSWORD,
      role: 'admin',
      plan: 'premium',
      mfaVerified: true,
    })
    await browser.request(await linkFor(email))
    const viewer = await getViewer(browser.headers)
    expect(viewer?.member).toMatchObject({ role: 'member', plan: 'free' })
    expect(viewer?.staffUnlocked).toBe(false)
  })

  it('makes one member record when first requests arrive together', async () => {
    const account = { id: `race-${run}`, email: `race-${run}@example.com`, name: 'Race' }
    const members = await Promise.all([1, 2, 3, 4].map(() => ensureMember(account)))
    expect(new Set(members.map(({ id }) => id)).size).toBe(1)
  })
})

describe('staff access', () => {
  it('stays locked until a second step, then opens', async () => {
    const { browser, member } = await joinAndConfirm()
    await setRole(member.id, 'editor')
    expect((await getPayloadUser(browser.headers))?.role).toBe('member')

    await turnOnTwoStep(browser)
    expect((await getPayloadUser(browser.headers))?.role).toBe('editor')
  })

  it('needs the code again on the next sign-in', async () => {
    const { email, browser, member } = await joinAndConfirm()
    await setRole(member.id, 'editor')
    const secret = await turnOnTwoStep(browser)

    const next = new Browser()
    await next.request('/auth-api/sign-in/email', { email, password: PASSWORD })
    expect(await getViewer(next.headers)).toBeNull()

    await next.request('/auth-api/two-factor/verify-totp', { code: totp(secret) })
    expect((await getPayloadUser(next.headers))?.role).toBe('editor')
  })

  it('does not open for a session that skipped the second step, as Google sign-in does', async () => {
    const { browser, member } = await joinAndConfirm()
    await setRole(member.id, 'admin')
    await turnOnTwoStep(browser)
    const context = await getAuth().$context
    const { session } = (await getAuth().api.getSession({ headers: browser.headers }))!
    await context.internalAdapter.updateSession(session.token, { mfaVerified: false })

    expect((await getViewer(browser.headers))?.staffUnlocked).toBe(false)
    expect((await getPayloadUser(browser.headers))?.role).toBe('member')
    await setRole(member.id, 'member').catch(() => undefined)
  })

  it('ends as soon as the role is removed', async () => {
    const { browser, member } = await joinAndConfirm()
    await setRole(member.id, 'editor')
    await turnOnTwoStep(browser)
    await setRole(member.id, 'member')
    expect((await getPayloadUser(browser.headers))?.role).toBe('member')
  })
})

describe('member records', () => {
  it('lets members see only themselves and change nothing', async () => {
    const { member } = await joinAndConfirm()
    await joinAndConfirm()
    const user = { ...member, collection: 'users' as const }
    const { docs } = await payload.find({ collection: 'users', user, overrideAccess: false })
    expect(docs.map(({ id }) => id)).toEqual([member.id])
    await expect(
      payload.update({
        collection: 'users',
        id: member.id,
        data: { plan: 'premium' },
        user,
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('keeps at least one admin', async () => {
    const { member } = await joinAndConfirm()
    await setRole(member.id, 'admin')
    const others = await payload.find({
      collection: 'users',
      where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: member.id } }] },
      limit: 0,
      pagination: false,
    })
    for (const { id } of others.docs) await setRole(id, 'member')
    await expect(setRole(member.id, 'member')).rejects.toThrow('only admin')
    await expect(payload.delete({ collection: 'users', id: member.id })).rejects.toThrow(
      'only admin',
    )
  })

  it('removes the member with the account, and the account with the member', async () => {
    const first = await joinAndConfirm()
    const removed = await first.browser.request('/auth-api/delete-user', { password: PASSWORD })
    expect(removed.status).toBe(200)
    expect(await findMember(first.member.authId)).toBeNull()

    const second = await joinAndConfirm()
    await payload.delete({ collection: 'users', id: second.member.id })
    expect(await getViewer(second.browser.headers)).toBeNull()
  })
})

describe('content', () => {
  it('shows drafts to staff only', async () => {
    const slug = `draft-${run}`
    await payload.create({ collection: 'pages', draft: true, data: { title: 'Draft', slug } })
    const search = { collection: 'pages', where: { slug: { equals: slug } } } as const
    const seenByPublic = await payload.find({ ...search, overrideAccess: false })
    expect(seenByPublic.totalDocs).toBe(0)

    const { member } = await joinAndConfirm()
    const editor = { ...member, role: 'editor' as const, collection: 'users' as const }
    const seenByStaff = await payload.find({ ...search, user: editor, overrideAccess: false })
    expect(seenByStaff.totalDocs).toBe(1)
  })
})

it('has database tables that match the sign-in settings', async () => {
  const { toBeCreated, toBeAdded } = await getMigrations(getAuth().options)
  expect(toBeCreated).toEqual([])
  expect(toBeAdded).toEqual([])
})
