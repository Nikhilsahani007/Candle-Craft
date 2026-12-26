import path from 'path'
import { fileURLToPath } from 'url'

import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Users } from './collections/Users'
import { Home } from './globals/Home'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  // Read directly, not through env.ts, so that `next build` needs no secrets.
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    // Payload's default sends a hash of each staff email to gravatar.com.
    avatar: 'default',
    meta: { titleSuffix: ' | CandleCraft admin' },
    importMap: { baseDir: dirname },
    components: { logout: { Button: '/components/admin-sign-out#AdminSignOut' } },
  },
  collections: [Pages, Media, Users],
  globals: [Home],
  // English first; Hindi can be filled in later without changing the database.
  localization: {
    locales: [
      { code: 'en', label: 'English' },
      { code: 'hi', label: 'हिन्दी' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  editor: lexicalEditor(),
  graphQL: { disable: true },
  telemetry: false,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      ssl: process.env.DATABASE_SSL === 'require' ? true : undefined,
      max: 5,
    },
    // The database only ever changes through the files in src/migrations.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  plugins: [
    s3Storage({
      enabled: Boolean(process.env.S3_BUCKET),
      collections: { media: true },
      bucket: process.env.S3_BUCKET || '',
      // Browsers upload straight to the bucket: hosts cap request sizes at a few MB.
      clientUploads: true,
      config: {
        region: process.env.S3_REGION,
        endpoint: process.env.S3_ENDPOINT || undefined,
        forcePathStyle: Boolean(process.env.S3_ENDPOINT),
        // Without keys, AWS hosting uses its own role.
        credentials:
          process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY
            ? {
                accessKeyId: process.env.S3_ACCESS_KEY_ID,
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
              }
            : undefined,
      },
    }),
  ],
  sharp,
})
