import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { GoogleButton } from '@/components/google-button'
import { env } from '@/lib/env'
import { safeRedirect } from '@/lib/safe-redirect'
import { currentViewer } from '@/lib/viewer'

import { SignInForm } from './sign-in-form'

export const metadata: Metadata = { title: 'Sign in' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function SignInPage({ searchParams }: Props) {
  const next = safeRedirect((await searchParams).next)
  if (await currentViewer()) redirect(next)
  return (
    <div className="panel">
      <h1>Sign in</h1>
      {env.google && <GoogleButton next={next} />}
      <SignInForm next={next} />
      <p>
        <Link href="/forgot-password">Forgot your password?</Link>
      </p>
      <p>
        New here? <Link href={`/sign-up?next=${encodeURIComponent(next)}`}>Create an account</Link>
      </p>
    </div>
  )
}
