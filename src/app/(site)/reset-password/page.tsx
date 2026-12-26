import type { Metadata } from 'next'
import Link from 'next/link'

import { ResetPasswordForm } from './reset-password-form'

export const metadata: Metadata = { title: 'Choose a new password' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams
  return (
    <div className="panel">
      <h1>Choose a new password</h1>
      {typeof token === 'string' ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p>
          This link has expired or was already used.{' '}
          <Link href="/forgot-password">Get a new one</Link>
        </p>
      )}
    </div>
  )
}
