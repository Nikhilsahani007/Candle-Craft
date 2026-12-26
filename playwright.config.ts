import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const DATABASE_URL =
  process.env.E2E_DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/candlecraft_e2e'

process.env.DATABASE_URL = DATABASE_URL
process.env.SITE_URL = `http://localhost:${PORT}`
process.env.PAYLOAD_SECRET = 'e2e-payload-secret-not-for-real-use'
process.env.BETTER_AUTH_SECRET = 'e2e-auth-secret-not-for-real-use-0123456789'
process.env.MAIL_OUTBOX_FILE = 'test-results/mail.jsonl'

/** Needs a build first: pnpm build && pnpm test:e2e */
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'] } }],
  webServer: {
    command: `mkdir -p test-results && pnpm db:migrate && pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}/sign-in`,
    timeout: 60_000,
  },
})
