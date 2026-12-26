import type { Metadata } from 'next'
import Link from 'next/link'

import { SignOutButton } from '@/components/sign-out-button'
import { isStaff } from '@/lib/access'
import { requireMember } from '@/lib/viewer'

import { DeleteAccount } from './delete-account'

export const metadata: Metadata = { title: 'Your account' }

export default async function AccountPage() {
  const { member } = await requireMember('/account')
  return (
    <div className="panel wide">
      <h1>Your account</h1>
      <dl>
        <dt>Name</dt>
        <dd>{member.name}</dd>
        <dt>Email</dt>
        <dd>{member.email}</dd>
        <dt>Plan</dt>
        <dd>{member.plan === 'premium' ? 'Premium' : 'Free'}</dd>
      </dl>
      <p className="actions">
        <Link className="button quiet" href="/account/security">
          Two-step login
        </Link>
        {isStaff(member) && (
          // eslint-disable-next-line @next/next/no-html-link-for-pages -- the panel is a separate app
          <a className="button quiet" href="/admin">
            Admin panel
          </a>
        )}
        <SignOutButton />
      </p>
      {!isStaff(member) && <DeleteAccount />}
    </div>
  )
}
