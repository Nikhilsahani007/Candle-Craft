import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import { expect, test, type Page } from '@playwright/test'

import { totp } from '../totp'

const PASSWORD = 'correct horse battery'

function confirmationLink(email: string) {
  const mails = readFileSync(process.env.MAIL_OUTBOX_FILE!, 'utf8').trim().split('\n')
  const mail = mails
    .map((line) => JSON.parse(line))
    .findLast((mail: { to: string }) => mail.to === email)
  return mail.text.match(/https?:\S+/)[0] as string
}

async function join(page: Page) {
  const email = `e2e-${Date.now()}@example.com`
  await page.goto('/')
  await page.getByRole('link', { name: 'Join free' }).first().click()
  await page.getByLabel('Name').fill('Asha')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('status')).toContainText(email)

  await page.goto(confirmationLink(email))
  await expect(page.getByRole('heading', { name: 'One last step' })).toBeVisible()
  await page.getByLabel('I am 18 or older').check()
  await page.getByLabel(/I agree to the/).check()
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page.getByRole('heading', { name: 'Your account' })).toBeVisible()
  return email
}

test('a student joins, cannot open the admin panel, and deletes the account', async ({ page }) => {
  await join(page)
  await page.goto('/admin')
  await expect(page).toHaveURL('/account')
  expect((await page.request.get('/api/users')).ok()).toBe(true)
  expect((await (await page.request.get('/api/users')).json()).totalDocs).toBe(1)

  await page.getByText('Delete your account').click()
  await page.getByLabel('Password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Delete my account' }).click()
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
})

test('an admin sets up two-step login and changes the home page', async ({ page }) => {
  const email = await join(page)
  execFileSync('pnpm', ['staff:grant', email, 'admin'], { stdio: 'inherit' })

  await page.goto('/admin')
  await page.getByLabel('Your password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Start setup' }).click()
  const secret = await page.getByTestId('totp-secret').innerText()
  await page.getByLabel('Code').fill(totp(secret))
  await page.getByRole('button', { name: 'Turn on two-step login' }).click()
  await expect(page).toHaveURL('/admin')

  const headline = `Practice first ${Date.now()}`
  await page.goto('/admin/globals/home')
  await page.locator('#field-headline').fill(headline)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByText('Updated successfully').first()).toBeVisible()

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(headline)

  // Signing in again asks for the code before anything opens.
  await page.context().clearCookies()
  await page.goto('/admin')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByLabel('Code from your authenticator app').fill(totp(secret))
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(page).toHaveURL('/admin')
})

test('visitors are sent to sign in, and unknown pages say so', async ({ page }) => {
  await page.goto('/admin')
  await expect(page).toHaveURL('/sign-in?next=/admin')
  await page.goto('/terms')
  await expect(page.getByRole('heading', { name: 'Terms' })).toBeVisible()
  expect((await page.goto('/no-such-page'))?.status()).toBe(404)
})
