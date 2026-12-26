function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`)
  return value
}

/** Read lazily so that `next build` works without secrets. */
export const env = {
  get siteUrl() {
    return required('SITE_URL').replace(/\/$/, '')
  },
  get databaseUrl() {
    return required('DATABASE_URL')
  },
  get payloadSecret() {
    return required('PAYLOAD_SECRET')
  },
  get authSecret() {
    return required('BETTER_AUTH_SECRET')
  },
  get google() {
    const clientId = process.env.GOOGLE_CLIENT_ID
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET
    return clientId && clientSecret ? { clientId, clientSecret } : null
  },
}

export const databasePoolConfig = () => ({
  connectionString: env.databaseUrl,
  ssl: process.env.DATABASE_SSL === 'require' ? true : undefined,
  max: 5,
})
