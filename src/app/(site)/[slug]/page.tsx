import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'

type Props = { params: Promise<{ slug: string }> }

/** Linked from sign-up, so these must open even before their text is published. */
const LEGAL: Record<string, string> = { terms: 'Terms', privacy: 'Privacy' }

const findPage = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    overrideAccess: false,
    limit: 1,
  })
  return docs[0] ?? null
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  return { title: (await findPage(slug))?.title ?? LEGAL[slug] }
}

export default async function ContentPage({ params }: Props) {
  const { slug } = await params
  const page = await findPage(slug)
  if (!page && !LEGAL[slug]) notFound()
  return (
    <article className="prose">
      <h1>{page?.title ?? LEGAL[slug]}</h1>
      {page ? (
        <RichText data={page.body} />
      ) : (
        <p>We are still writing this page. It will be published before CandleCraft opens.</p>
      )}
    </article>
  )
}
