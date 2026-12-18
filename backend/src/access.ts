import { timingSafeEqual } from 'crypto'
import type { Access, FieldAccess } from 'payload'

type MaybeUser = { role?: string | null } | null | undefined

export const isAdmin: Access = ({ req: { user } }) => (user as MaybeUser)?.role === 'admin'

export const isAdminField: FieldAccess = ({ req: { user } }) =>
  (user as MaybeUser)?.role === 'admin'

export const loggedIn: Access = ({ req: { user } }) => Boolean(user)

export const anyone: Access = () => true

/** True when the request comes from our own website's server (it sends the shared secret). */
export const fromWebsite = (headers: Headers) => safeEqual(headers.get('x-frontend-secret'), process.env.FRONTEND_SECRET)

/** Constant-time comparison, so the secret can't be guessed one character at a time from response timings. */
export function safeEqual(given: string | null | undefined, expected: string | undefined) {
  if (!given || !expected || expected.length < 32) return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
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
