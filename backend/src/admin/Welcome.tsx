import type { Payload } from 'payload'
import React from 'react'
import { frontendURL } from '../previewUrl'

const card: React.CSSProperties = {
  display: 'block',
  padding: '16px 18px',
  borderRadius: 12,
  border: '1px solid var(--theme-elevation-150)',
  background: 'var(--theme-elevation-50)',
  color: 'var(--theme-text)',
  textDecoration: 'none',
}

/** Dashboard welcome panel with the shortcuts people use most, like WordPress's "At a glance". */
export async function Welcome({ payload }: { payload: Payload }) {
  const [home, drafts, inquiries] = await Promise.all([
    payload.find({
      collection: 'pages',
      where: { slug: { equals: 'home' } },
      limit: 1,
      depth: 0,
      draft: true,
    }),
    payload.count({ collection: 'pages', where: { _status: { equals: 'draft' } } }),
    payload.count({ collection: 'inquiries', where: { status: { equals: 'new' } } }),
  ])
  const homeId = home.docs[0]?.id

  const links = [
    { href: frontendURL, label: 'View the website ↗', note: 'Opens in a new tab', external: true },
    homeId
      ? {
          href: `/admin/collections/pages/${homeId}`,
          label: 'Edit the home page',
          note: 'Use the eye icon for Live Preview',
        }
      : null,
    {
      href: '/admin/collections/pages/create',
      label: 'Add a new page',
      note: 'Build it from sections',
    },
    {
      href: '/admin/collections/inquiries',
      label: `Project inquiries${inquiries.totalDocs ? ` (${inquiries.totalDocs} new)` : ''}`,
      note: 'Messages from the contact form',
    },
    {
      href: '/admin/globals/settings',
      label: 'Site settings',
      note: 'Menu, contact details, footer',
    },
  ].filter(Boolean) as { href: string; label: string; note: string; external?: boolean }[]

  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{ margin: '0 0 4px' }}>Welcome back</h2>
      <p style={{ margin: '0 0 16px', color: 'var(--theme-elevation-600)' }}>
        Edit a page, preview it live, then press <b>Publish changes</b>.
        {drafts.totalDocs > 0 &&
          ` ${drafts.totalDocs} page${drafts.totalDocs === 1 ? ' has' : 's have'} unpublished drafts.`}
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 12,
        }}
      >
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            style={card}
            {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
          >
            <strong style={{ display: 'block', marginBottom: 4 }}>{l.label}</strong>
            <span style={{ fontSize: 13, color: 'var(--theme-elevation-600)' }}>{l.note}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
