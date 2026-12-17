'use server'
import { cms } from '@/lib/data'

/** The form shows the matching message from the CMS for each error code. */
export type InquiryState = { ok: boolean; error?: 'missing' | 'email' | 'generic' }

const clean = (v: FormDataEntryValue | null, max = 2000) =>
  typeof v === 'string' ? v.trim().slice(0, max) : ''

export async function sendInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  // Honeypot: real people never fill this hidden field.
  if (clean(form.get('website'))) return { ok: true }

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
    console.error(err)
    return { ok: false, error: 'generic' }
  }
}
