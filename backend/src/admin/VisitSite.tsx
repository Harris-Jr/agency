import React from 'react'
import { frontendURL } from '../previewUrl'

/** Sidebar link that opens the public website, like WordPress's "Visit site". */
export function VisitSite() {
  return (
    <a
      href={frontendURL}
      target="_blank"
      rel="noreferrer"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        margin: '16px 0 0',
        padding: '10px 12px',
        borderRadius: 8,
        background: 'var(--theme-elevation-100)',
        color: 'var(--theme-text)',
        textDecoration: 'none',
        fontWeight: 600,
      }}
    >
      Visit site ↗
    </a>
  )
}
