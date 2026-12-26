import type { User } from '@/payload-types'

import { isStaff } from './access'
import { getAuth } from './auth'
import { ensureMember } from './members'

export type Viewer = {
  member: User
  twoFactorEnabled: boolean
  /** Staff who signed in with a second step. Only they get staff rights. */
  staffUnlocked: boolean
}

export async function getViewer(headers: Headers): Promise<Viewer | null> {
  const result = await getAuth().api.getSession({ headers })
  if (!result) return null
  const member = await ensureMember(result.user)
  const twoFactorEnabled = Boolean(result.user.twoFactorEnabled)
  return {
    member,
    twoFactorEnabled,
    staffUnlocked: isStaff(member) && twoFactorEnabled && result.session.mfaVerified === true,
  }
}

/** The identity Payload's access rules see: staff rights drop away without a second step. */
export async function getPayloadUser(headers: Headers): Promise<User | null> {
  const viewer = await getViewer(headers)
  if (!viewer) return null
  return viewer.staffUnlocked ? viewer.member : { ...viewer.member, role: 'member' }
}
