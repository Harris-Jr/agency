import type { CollectionConfig } from 'payload'
import { adminOrSelf, isAdmin, isAdminField, loggedIn } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Admin',
  },
  auth: {
    // Lock an account for 15 minutes after 5 wrong passwords (stops password guessing).
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    // Log out after 8 hours.
    tokenExpiration: 8 * 60 * 60,
    cookies: {
      // Login cookie is HttpOnly (Payload default), HTTPS-only in production, and not sent cross-site.
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
  },
  access: {
    read: loggedIn,
    create: isAdmin,
    update: adminOrSelf,
    delete: isAdmin,
    admin: ({ req: { user } }) => Boolean(user),
  },
  hooks: {
    beforeChange: [
      async ({ req, operation, data }) => {
        // The very first account is always an admin.
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({
            collection: 'users',
            overrideAccess: true,
          })
          if (totalDocs === 0) data.role = 'admin'
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: { create: isAdminField, update: isAdminField },
      options: [
        { label: 'Admin (everything, including users)', value: 'admin' },
        { label: 'Editor (all content)', value: 'editor' },
      ],
    },
  ],
}
