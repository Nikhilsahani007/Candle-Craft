import type { CollectionConfig } from 'payload'

import { publishedOrStaff, staffOnly } from '@/lib/access'
import { RESERVED_SLUGS } from '@/lib/reserved-slugs'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    description: 'Simple pages such as About, Terms, Privacy, Refunds and Risk disclosure.',
  },
  access: {
    read: publishedOrStaff,
    readVersions: staffOnly,
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
  },
  versions: { drafts: true, maxPerDoc: 25 },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      name: 'slug',
      label: 'Web address',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'For example "terms" is shown at /terms' },
      validate: (value: string | null | undefined) => {
        if (!value || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
          return 'Use lowercase letters, numbers and single hyphens.'
        }
        return RESERVED_SLUGS.has(value) ? 'This address is already used by the site.' : true
      },
    },
    { name: 'body', type: 'richText', required: true, localized: true },
  ],
}
