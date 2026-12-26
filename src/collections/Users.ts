import { APIError, type CollectionConfig } from 'payload'

import { adminField, adminOnly, isAdmin, isStaff, nobody } from '@/lib/access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Member', plural: 'Members' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'plan', 'role', 'createdAt'],
    description: 'People join by signing up on the site. Change their plan or role here.',
  },
  auth: {
    // Sign-in is handled by Better Auth, so Payload keeps no passwords.
    disableLocalStrategy: true,
    strategies: [
      {
        name: 'better-auth',
        authenticate: async ({ headers }) => {
          const { getPayloadUser } = await import('@/lib/session')
          const user = await getPayloadUser(headers)
          return { user: user && { ...user, collection: 'users' } }
        },
      },
    ],
  },
  access: {
    admin: ({ req }) => isStaff(req.user),
    create: nobody,
    read: ({ req }) =>
      isAdmin(req.user) ? true : req.user ? { id: { equals: req.user.id } } : false,
    update: adminOnly,
    delete: adminOnly,
  },
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        const losesAdmin =
          operation === 'update' &&
          originalDoc?.role === 'admin' &&
          data.role !== undefined &&
          data.role !== 'admin'
        if (losesAdmin) await requireAnotherAdmin(originalDoc.id, req)
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const doc = await req.payload.findByID({ collection: 'users', id, depth: 0, req })
        if (doc.role === 'admin') await requireAnotherAdmin(id, req)
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        // Removing a member also removes their login, sessions and password.
        const { getAuth } = await import('@/lib/auth')
        const { internalAdapter } = await getAuth().$context
        if (await internalAdapter.findUserById(doc.authId)) {
          await internalAdapter.deleteUser(doc.authId)
        }
      },
    ],
  },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true, admin: { readOnly: true } },
    { name: 'name', type: 'text', admin: { readOnly: true } },
    {
      name: 'plan',
      type: 'select',
      required: true,
      defaultValue: 'free',
      options: ['free', 'premium'].map((value) => ({
        value,
        label: value === 'free' ? 'Free' : 'Premium',
      })),
      access: { update: adminField },
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'member',
      saveToJWT: true,
      options: [
        { label: 'Member', value: 'member' },
        { label: 'Editor (content only)', value: 'editor' },
        { label: 'Admin (everything)', value: 'admin' },
      ],
      access: { update: adminField },
      admin: {
        description: 'Editors and admins must turn on two-step login before the admin panel opens.',
      },
    },
    {
      name: 'termsAcceptedAt',
      label: 'Confirmed 18+ and accepted terms',
      type: 'date',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'authId',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { hidden: true },
    },
  ],
}

async function requireAnotherAdmin(
  id: number | string,
  req: Parameters<
    NonNullable<NonNullable<CollectionConfig['hooks']>['beforeDelete']>[number]
  >[0]['req'],
) {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { and: [{ role: { equals: 'admin' } }, { id: { not_equals: id } }] },
    req,
  })
  if (totalDocs === 0) {
    throw new APIError('This is the only admin. Make someone else an admin first.', 400, null, true)
  }
}
