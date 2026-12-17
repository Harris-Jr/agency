import type { Access, FieldAccess } from 'payload'

type MaybeUser = { role?: string | null } | null | undefined

export const isAdmin: Access = ({ req: { user } }) => (user as MaybeUser)?.role === 'admin'

export const isAdminField: FieldAccess = ({ req: { user } }) =>
  (user as MaybeUser)?.role === 'admin'

export const loggedIn: Access = ({ req: { user } }) => Boolean(user)

export const anyone: Access = () => true

/** True when the request comes from our own website's server (it sends the shared secret). */
export const fromWebsite = (headers: Headers) => {
  const secret = process.env.FRONTEND_SECRET
  return Boolean(secret) && secret!.length >= 16 && headers.get('x-frontend-secret') === secret
}

/** Logged-in users, or our website's server. */
export const loggedInOrWebsite: Access = ({ req: { user, headers } }) => Boolean(user) || fromWebsite(headers)

/**
 * Visitors only see published documents. Logged-in editors, and the website while previewing
 * (it sends the shared secret), see drafts too.
 */
export const publishedOrLoggedIn: Access = ({ req: { user, headers } }) => {
  if (user || fromWebsite(headers)) return true
  return { _status: { equals: 'published' } }
}

export const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if ((user as MaybeUser)?.role === 'admin') return true
  return { id: { equals: user.id } }
}
