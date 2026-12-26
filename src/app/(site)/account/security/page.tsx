import type { Metadata } from 'next'
import Link from 'next/link'

import { SignOutButton } from '@/components/sign-out-button'
import { requireMember } from '@/lib/viewer'

import { TwoStepSetup } from './two-step-setup'

export const metadata: Metadata = { title: 'Two-step login' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function SecurityPage({ searchParams }: Props) {
  const forStaff = (await searchParams).reason === 'staff'
  const { twoFactorEnabled } = await requireMember(
    forStaff ? '/account/security?reason=staff' : '/account/security',
  )
  return (
    <div className="panel">
      <h1>Two-step login</h1>
      {twoFactorEnabled ? (
        <>
          <p>Two-step login is on. Signing in with your password also asks for a code.</p>
          {forStaff && (
            <>
              <p>
                To open the admin panel, sign out, then sign in with your email, password and code.
                Google sign-in does not open it.
              </p>
              <SignOutButton />
            </>
          )}
        </>
      ) : (
        <>
          <p>
            {forStaff
              ? 'The admin panel needs two-step login. Set it up once and you are in.'
              : 'Protect your account with a code from an authenticator app.'}
          </p>
          <TwoStepSetup next={forStaff ? '/admin' : '/account'} />
        </>
      )}
      <p>
        <Link href="/account">Back to your account</Link>
      </p>
    </div>
  )
}
