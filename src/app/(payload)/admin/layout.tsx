import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { isStaff } from '@/lib/access'
import { getViewer } from '@/lib/session'

/**
 * Sends people to the right place instead of Payload's own login page.
 * This is a convenience: Payload's access rules do the protecting.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer(await headers())
  if (!viewer) redirect('/sign-in?next=/admin')
  if (!isStaff(viewer.member)) redirect('/account')
  if (!viewer.staffUnlocked) redirect('/account/security?reason=staff')
  return children
}
