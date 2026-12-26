import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { safeRedirect } from '@/lib/safe-redirect'
import { currentViewer } from '@/lib/viewer'

import { acceptTerms } from './actions'

export const metadata: Metadata = { title: 'One last step' }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function WelcomePage({ searchParams }: Props) {
  const next = safeRedirect((await searchParams).next)
  const viewer = await currentViewer()
  if (!viewer) redirect('/sign-in')
  if (viewer.member.termsAcceptedAt) redirect(next)
  return (
    <div className="panel">
      <h1>One last step</h1>
      <form action={acceptTerms}>
        <input type="hidden" name="next" value={next} />
        <label className="check">
          <input type="checkbox" name="adult" required />
          <span>I am 18 or older</span>
        </label>
        <label className="check">
          <input type="checkbox" name="terms" required />
          <span>
            I agree to the <Link href="/terms">terms</Link> and to CandleCraft using my details as
            the <Link href="/privacy">privacy page</Link> explains
          </span>
        </label>
        <button className="button">Continue</button>
      </form>
    </div>
  )
}
