/**
 * Give someone access to the admin panel:
 *   pnpm staff:grant person@example.com admin
 * They must have signed up and confirmed their email first.
 */
import 'dotenv/config'
import config from '@payload-config'
import { getPayload } from 'payload'

import { getAuth } from '@/lib/auth'
import { ensureMember } from '@/lib/members'

const [email, role = 'editor'] = process.argv.slice(2)
if (!email || (role !== 'editor' && role !== 'admin')) {
  console.error('Usage: pnpm staff:grant <email> [editor|admin]')
  process.exit(1)
}

const { internalAdapter } = await getAuth().$context
const found = await internalAdapter.findUserByEmail(email.toLowerCase())
if (!found) {
  console.error(`${email} has not signed up yet.`)
  process.exit(1)
}
if (!found.user.emailVerified) {
  console.error(`${email} has not confirmed their email yet.`)
  process.exit(1)
}

const member = await ensureMember(found.user)
const payload = await getPayload({ config })
await payload.update({ collection: 'users', id: member.id, data: { role } })
console.info(`${email} is now ${role}. They need two-step login before /admin opens.`)
process.exit(0)
