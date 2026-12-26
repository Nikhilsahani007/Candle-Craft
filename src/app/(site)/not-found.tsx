import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="panel">
      <h1>We can&apos;t find that page</h1>
      <p>The link may be old, or the page may not be published yet.</p>
      <Link href="/">Go to the home page</Link>
    </div>
  )
}
