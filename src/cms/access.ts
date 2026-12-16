import type { Access, FieldAccess } from 'payload'

type MaybeUser = { role?: string | null } | null | undefined

export const isAdmin: Access = ({ req: { user } }) => (user as MaybeUser)?.role === 'admin'

export const isAdminField: FieldAccess = ({ req: { user } }) =>
  (user as MaybeUser)?.role === 'admin'

export const loggedIn: Access = ({ req: { user } }) => Boolean(user)

export const anyone: Access = () => true

/** Visitors only see published documents; logged-in editors see drafts too. */
export const publishedOrLoggedIn: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

export const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if ((user as MaybeUser)?.role === 'admin') return true
  return { id: { equals: user.id } }
}
