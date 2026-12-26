import type { Access, FieldAccess } from 'payload'

export type Role = 'member' | 'editor' | 'admin'
export type Plan = 'free' | 'premium'
/** Who may open a piece of content. */
export type Audience = 'public' | 'free' | 'premium'

type Person = { role?: Role | null; plan?: Plan | null } | null | undefined

export const isAdmin = (person: Person) => person?.role === 'admin'
export const isStaff = (person: Person) => person?.role === 'admin' || person?.role === 'editor'

export function canOpen(person: Person, audience: Audience): boolean {
  if (audience === 'public') return true
  if (!person) return false
  return audience === 'free' || person.plan === 'premium' || isStaff(person)
}

export const adminOnly: Access = ({ req }) => isAdmin(req.user)
export const staffOnly: Access = ({ req }) => isStaff(req.user)
export const adminField: FieldAccess = ({ req }) => isAdmin(req.user)
export const nobody = () => false

/** The public sees published content; staff also see drafts. */
export const publishedOrStaff: Access = ({ req }) =>
  isStaff(req.user) ? true : { _status: { equals: 'published' } }
