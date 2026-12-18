import Link from 'next/link'
import type React from 'react'
import type { ReactNode } from 'react'
import { safeHref } from '@/lib/safeHref'

/** Section colours are CSS variables set from Site settings → Colours. */
const THEMES = new Set(['dark', 'light', 'lavender', 'sky', 'blue'])
export const FOOTER_BG = 'var(--bg-dark)'

const bg = (t?: string | null) => `var(--bg-${THEMES.has(t ?? '') ? t : 'light'})`
const mid = (a: string, b: string) => (a === b ? a : `color-mix(in oklab, ${a} 50%, ${b})`)

type Neighbours = { prevTheme?: string; nextTheme?: string; isLast?: boolean }

/** CSS variables for a section's own colour and its blended top and bottom edges. */
export function edgeStyle(theme: string, edges?: Neighbours) {
  const self = bg(theme)
  const top = edges?.prevTheme ? mid(bg(edges.prevTheme), self) : self
  const bottom = edges?.isLast
    ? FOOTER_BG
    : edges?.nextTheme
      ? mid(self, bg(edges.nextTheme))
      : self
  return { '--self': self, '--top': top, '--bottom': bottom } as React.CSSProperties
}

/** Reads the neighbouring section themes that RenderBlocks attaches to each block. */
export const edgesOf = (block: object) => block as Neighbours

/**
 * A page section. Its top fades from the section above and its bottom fades toward the one below,
 * meeting halfway at the boundary, so colours morph as you scroll while text always sits on its own colour.
 */
export function Section({
  theme,
  edges,
  children,
  className = '',
  id,
}: {
  theme?: string | null
  edges?: Neighbours
  children: ReactNode
  className?: string
  id?: string
}) {
  const t = theme ?? 'light'
  return (
    <section
      data-theme={t}
      className={`section theme-${t} ${className}`}
      id={id}
      style={edgeStyle(t, edges)}
    >
      <div className="container">{children}</div>
    </section>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="eyebrow" data-reveal>
      <i aria-hidden="true" />
      {children}
    </span>
  )
}

/** Headline lines that slide up from behind a mask, one after another. */
export function DisplayLines({ title, accent }: { title?: string | null; accent?: string | null }) {
  return (
    <>
      {title && (
        <span className="line">
          <span className="line-inner">{title}</span>
        </span>
      )}
      {/* A real space between the lines, so search engines and screen readers don't read "futureof". */}
      {title && accent && ' '}
      {accent && (
        <span className="line accent">
          <span className="line-inner">{accent}</span>
        </span>
      )}
    </>
  )
}

/** Headline with an italic serif accent line, the signature of the design. */
export function Heading({
  eyebrow,
  title,
  accent,
  intro,
  as = 'h2',
  align = 'left',
  size,
}: {
  eyebrow?: string | null
  title?: string | null
  accent?: string | null
  intro?: string | null
  as?: 'h1' | 'h2'
  align?: 'left' | 'center'
  size?: 'xl'
}) {
  if (!eyebrow && !title && !accent && !intro) return null
  const H = as
  return (
    <div className={`heading align-${align}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      {(title || accent) && (
        <H className={`display ${size === 'xl' ? 'display-xl' : ''}`} data-lines>
          <DisplayLines title={title} accent={accent} />
        </H>
      )}
      {intro && (
        <p className="lead" data-reveal data-delay="0.15">
          {intro}
        </p>
      )}
    </div>
  )
}

export function ButtonLink({
  href,
  children,
  variant = 'light',
}: {
  href?: string | null
  children: ReactNode
  variant?: 'light' | 'dark' | 'ghost' | 'accent'
}) {
  href = safeHref(href)
  if (!href || !children) return null
  const external = /^https?:\/\//.test(href)
  const cls = `btn btn-${variant}`
  const inner = (
    <>
      <span>{children}</span>{' '}
      <span className="btn-arrow" aria-hidden="true">
        ↗
      </span>
    </>
  )
  return external ? (
    <a href={href} className={cls} target="_blank" rel="noreferrer">
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  )
}

/** Turns "plain *italic words* plain" into word spans for the scroll-lit paragraph. */
export function splitWords(text: string) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean)
  const out: ReactNode[] = []
  let k = 0
  for (const part of parts) {
    const italic = part.startsWith('*') && part.endsWith('*')
    const words = (italic ? part.slice(1, -1) : part).split(/\s+/).filter(Boolean)
    for (const w of words) {
      out.push(
        <span key={k++} className={`w ${italic ? 'serif' : ''}`}>
          {w}
        </span>,
      )
      out.push(' ')
    }
  }
  return out
}

export const ICONS: Record<string, string> = {
  spark: '✳',
  window: '◰',
  receipt: '▤',
  grid: '⊞',
  bot: '◎',
  wallet: '◈',
  shield: '⬡',
  diamond: '◆',
  command: '⌘',
  arrow: '↗',
  star: '✦',
}
export const icon = (name?: string | null) => ICONS[name ?? 'spark'] ?? ICONS.spark

/** Fills {tokens} in CMS text, e.g. "© {year} {site}". */
export const fill = (template: string | null | undefined, values: Record<string, string>) =>
  (template ?? '').replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? '')
