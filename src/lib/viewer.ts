import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'

import { getViewer, type Viewer } from './session'

export const currentViewer = cache(async () => getViewer(await headers()))

/** For pages that need a member who has confirmed their age and accepted the terms. */
export async function requireMember(path: string): Promise<Viewer> {
  const viewer = await currentViewer()
  if (!viewer) redirect(`/sign-in?next=${encodeURIComponent(path)}`)
  if (!viewer.member.termsAcceptedAt) redirect(`/welcome?next=${encodeURIComponent(path)}`)
  return viewer
}
