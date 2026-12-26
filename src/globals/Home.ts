import type { GlobalConfig } from 'payload'

import { staffOnly } from '@/lib/access'

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Home page',
  access: { read: () => true, update: staffOnly },
  fields: [
    {
      name: 'headline',
      type: 'text',
      required: true,
      localized: true,
      defaultValue: "Don't just learn trading. Practice it.",
    },
    {
      name: 'intro',
      type: 'textarea',
      required: true,
      localized: true,
      defaultValue:
        'CandleCraft is an interactive trading academy. Learn a method, see how it works and where it fails, then practise it without risking money.',
    },
  ],
}
