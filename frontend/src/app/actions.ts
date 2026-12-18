'use server'
import { headers } from 'next/headers'
import { cms } from '@/lib/data'
import { clientIp, rateLimit } from '@/lib/rateLimit'

/** The form shows the matching message from the CMS for each error code. */
export type InquiryState = { ok: boolean; error?: 'missing' | 'email' | 'generic' }

/** At most 5 messages per visitor per 10 minutes, and 100 per hour for the whole site. */
const PER_VISITOR = { limit: 5, windowMs: 10 * 60 * 1000 }
const SITE_WIDE = { limit: 100, windowMs: 60 * 60 * 1000 }

const clean = (v: FormDataEntryValue | null, max = 2000) =>
  typeof v === 'string' ? v.trim().slice(0, max) : ''

export async function sendInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  // Honeypot: real people never fill this hidden field.
  if (clean(form.get('website'))) return { ok: true }

  const ip = clientIp(await headers())
  if (!rateLimit(`inquiry:${ip}`, PER_VISITOR.limit, PER_VISITOR.windowMs).ok) return { ok: false, error: 'generic' }
  if (!rateLimit('inquiry:all', SITE_WIDE.limit, SITE_WIDE.windowMs).ok) return { ok: false, error: 'generic' }

  const name = clean(form.get('name'), 120)
  const email = clean(form.get('email'), 160)
  const message = clean(form.get('message'))
  if (!name || !email || !message) return { ok: false, error: 'missing' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'email' }

  try {
    // Sent to the backend with our shared secret, which is the only way the CMS accepts new inquiries.
    await cms.create({
      collection: 'inquiries',
      data: {
        name,
        email,
        message,
        phone: clean(form.get('phone'), 40),
        company: clean(form.get('company'), 120),
        projectType: clean(form.get('projectType'), 80),
        budget: clean(form.get('budget'), 80),
        status: 'new',
      },
    })
    return { ok: true }
  } catch (err) {
    // Log only the reason, never the visitor's details.
    console.error('Contact form could not be saved:', err instanceof Error ? err.message : 'unknown error')
    return { ok: false, error: 'generic' }
  }
}
