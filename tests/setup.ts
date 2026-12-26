import { tmpdir } from 'node:os'
import path from 'node:path'

// Tests use their own database, never the one in .env.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/candlecraft_test'
process.env.SITE_URL = 'http://localhost:3000'
process.env.PAYLOAD_SECRET = 'test-payload-secret-not-for-real-use'
process.env.BETTER_AUTH_SECRET = 'test-auth-secret-not-for-real-use-0123456789'
process.env.MAIL_OUTBOX_FILE = path.join(tmpdir(), `candlecraft-mail-${process.pid}.jsonl`)
