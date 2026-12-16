'use client'
import { useActionState, useSyncExternalStore } from 'react'
import { sendInquiry, type InquiryState } from '@/app/(frontend)/actions'

export type ContactLabels = {
  name: string
  namePlaceholder: string
  email: string
  emailPlaceholder: string
  phone: string
  phonePlaceholder: string
  company: string
  companyPlaceholder: string
  projectType: string
  projectTypePlaceholder: string
  budget: string
  budgetPlaceholder: string
  message: string
  messagePlaceholder: string
  templateMessage: string
  templateType: string
  submit: string
  sending: string
  success: string
  errorMissing: string
  errorEmail: string
  errorGeneric: string
}

export function ContactForm({
  projectTypes,
  budgets,
  labels: l,
}: {
  projectTypes: string[]
  budgets: string[]
  labels: ContactLabels
}) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(sendInquiry, {
    ok: false,
  })

  // Template name passed from a "Buy now" button, e.g. /contact?template=Glow%20Salon
  const template = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get('template') ?? '',
    () => '',
  )

  if (state.ok) {
    return (
      <div className="form-done glass glass-dark">
        <span className="done-mark" aria-hidden="true">
          ✓
        </span>
        <p>{l.success}</p>
      </div>
    )
  }

  const errors = { missing: l.errorMissing, email: l.errorEmail, generic: l.errorGeneric }
  const typeDefault = template && projectTypes.includes(l.templateType) ? l.templateType : ''

  return (
    <form action={action} className="form glass glass-dark">
      <div className="form-row">
        <label>
          <span>{l.name}</span>
          <input name="name" required autoComplete="name" placeholder={l.namePlaceholder} />
        </label>
        <label>
          <span>{l.email}</span>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={l.emailPlaceholder}
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          <span>{l.phone}</span>
          <input name="phone" autoComplete="tel" placeholder={l.phonePlaceholder} />
        </label>
        <label>
          <span>{l.company}</span>
          <input name="company" autoComplete="organization" placeholder={l.companyPlaceholder} />
        </label>
      </div>
      <div className="form-row">
        <label>
          <span>{l.projectType}</span>
          <select name="projectType" defaultValue={typeDefault} key={template}>
            <option value="" disabled>
              {l.projectTypePlaceholder}
            </option>
            {projectTypes.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          <span>{l.budget}</span>
          <select name="budget" defaultValue="">
            <option value="" disabled>
              {l.budgetPlaceholder}
            </option>
            {budgets.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        <span>{l.message}</span>
        <textarea
          name="message"
          required
          rows={5}
          key={template}
          defaultValue={template ? l.templateMessage.replace('{template}', template) : ''}
          placeholder={l.messagePlaceholder}
        />
      </label>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hp"
        aria-hidden="true"
      />
      {state.error && (
        <p className="form-error" role="alert">
          {errors[state.error]}
        </p>
      )}
      <button type="submit" className="btn btn-accent btn-block" disabled={pending}>
        <span>{pending ? l.sending : l.submit}</span>{' '}
        <span className="btn-arrow" aria-hidden="true">
          ↗
        </span>
      </button>
    </form>
  )
}
