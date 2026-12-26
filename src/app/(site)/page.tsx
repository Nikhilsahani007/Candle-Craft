import config from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'

import { currentViewer } from '@/lib/viewer'

const COMING = [
  {
    title: 'Courses',
    text: 'A step-by-step path from first candles to risk management, with a quiz in each lesson.',
  },
  {
    title: 'Strategies',
    text: 'Full breakdowns with entry, exit and invalidation rules, and the times each one failed.',
  },
  {
    title: 'E-books',
    text: 'Read in your browser, keep your place, and save notes as you go.',
  },
]

export default async function HomePage() {
  const payload = await getPayload({ config })
  const [home, viewer] = await Promise.all([payload.findGlobal({ slug: 'home' }), currentViewer()])
  return (
    <>
      <section className="hero">
        <h1>{home.headline}</h1>
        <p>{home.intro}</p>
        <Link className="button" href={viewer ? '/account' : '/sign-up'}>
          {viewer ? 'Go to your account' : 'Join free'}
        </Link>
      </section>
      <section aria-labelledby="coming">
        <h2 id="coming">What we are building first</h2>
        <ul className="cards">
          {COMING.map(({ title, text }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
        <p>The practice simulator comes after these, using charts made by CandleCraft.</p>
      </section>
    </>
  )
}
