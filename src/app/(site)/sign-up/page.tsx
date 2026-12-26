import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { GoogleButton } from '@/components/google-button'
import { env } from '@/lib/env'
import { safeRedirect } from '@/lib/safe-redirect'
import { currentViewer } from '@/lib/viewer'

import { SignUpForm } from './sign-up-form'

export const metadata: Metadata = { title: 'Create an account' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function SignUpPage({ searchParams }: Props) {
  const next = safeRedirect((await searchParams).next)
  if (await currentViewer()) redirect(next)
  return (
    <div className="panel">
      <h1>Create an account</h1>
      <p>
        CandleCraft is for people aged 18 and over. We use your name and email to run your account,
        as our <Link href="/privacy">privacy page</Link> explains.
      </p>
      {env.google && <GoogleButton next={next} />}
      <SignUpForm next={next} />
      <p>
        Already joined? <Link href={`/sign-in?next=${encodeURIComponent(next)}`}>Sign in</Link>
      </p>
    </div>
  )
}
