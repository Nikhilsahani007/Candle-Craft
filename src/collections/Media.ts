import type { CollectionConfig } from 'payload'

import { staffOnly } from '@/lib/access'

/** Public images for pages. Paid files get their own protected collection later. */
export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true, create: staffOnly, update: staffOnly, delete: staffOnly },
  upload: { mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/avif'] },
  fields: [
    {
      name: 'alt',
      label: 'Description for screen readers',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'source',
      label: 'Where this image came from',
      type: 'text',
      admin: { description: 'For charts: who made it, and why we may publish it.' },
    },
  ],
}
