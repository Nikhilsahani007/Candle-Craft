import type { Metadata } from 'next'
import Link from 'next/link'

import { currentViewer } from '@/lib/viewer'

import './site.css'

export const metadata: Metadata = {
  title: { default: 'CandleCraft', template: '%s | CandleCraft' },
  description: "Don't just learn trading. Practice it.",
}

export const dynamic = 'force-dynamic'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const viewer = await currentViewer()
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="site-header">
          <Link className="wordmark" href="/">
            CandleCraft
          </Link>
          <nav aria-label="Account">
            {viewer ? (
              <Link href="/account">Your account</Link>
            ) : (
              <>
                <Link href="/sign-in">Sign in</Link>
                <Link className="button" href="/sign-up">
                  Join free
                </Link>
              </>
            )}
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <p>
            CandleCraft is for education only. It does not give investment advice or recommend any
            security. Trading involves risk of loss.
          </p>
          <nav aria-label="Legal">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
        </footer>
      </body>
    </html>
  )
}
