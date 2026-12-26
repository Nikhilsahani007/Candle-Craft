import config from '@payload-config'
import { getPayload } from 'payload'

import type { User } from '@/payload-types'

type Account = { id: string; email: string; name: string }

const payload = () => getPayload({ config })

export async function findMember(authId: string): Promise<User | null> {
  const { docs } = await (
    await payload()
  ).find({ collection: 'users', where: { authId: { equals: authId } }, limit: 1, depth: 0 })
  return docs[0] ?? null
}

/** Every signed-in account has one member record holding its role and plan. */
export async function ensureMember(account: Account): Promise<User> {
  const existing = await findMember(account.id)
  if (existing) {
    if (existing.email === account.email && existing.name === account.name) return existing
    return (await payload()).update({
      collection: 'users',
      id: existing.id,
      data: { email: account.email, name: account.name },
      depth: 0,
    })
  }
  try {
    return await (
      await payload()
    ).create({
      collection: 'users',
      data: {
        authId: account.id,
        email: account.email,
        name: account.name,
        role: 'member',
        plan: 'free',
      },
      depth: 0,
    })
  } catch (error) {
    // Two first requests can arrive together; the other one may have won.
    const winner = await findMember(account.id)
    if (winner) return winner
    throw error
  }
}

export async function deleteMember(authId: string): Promise<void> {
  await (
    await payload()
  ).delete({ collection: 'users', where: { authId: { equals: authId } }, depth: 0 })
}
