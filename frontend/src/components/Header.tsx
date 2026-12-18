'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { safeHref } from '@/lib/safeHref'

type NavItem = { label: string; href: string }

export function Header({
  siteName,
  logoUrl,
  nav,
  ctaLabel,
  ctaHref,
  menuLabel,
}: {
  siteName: string
  logoUrl?: string | null
  nav: NavItem[]
  ctaLabel?: string | null
  ctaHref?: string | null
  menuLabel: string
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [tucked, setTucked] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) {
    // Close the mobile menu after navigating.
    setLastPath(pathname)
    setOpen(false)
  }

  // Glass background once you scroll; the bar tucks away while reading down and returns on the way up.
  useEffect(() => {
    let lastY = window.scrollY
    const on = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      if (Math.abs(y - lastY) > 6) {
        setTucked(y > lastY && y > 320)
        lastY = y
      }
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))
  const [first, ...rest] = siteName.split(' ')

  return (
    <header
      className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''} ${tucked && !open ? 'is-tucked' : ''}`}
    >
      <div className="header-inner">
        <Link href="/" className="brand" aria-label={siteName}>
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={siteName} />
          ) : (
            <>
              <span className="brand-mark" aria-hidden="true" />
              <span>
                {first}
                {rest.length > 0 && <em> {rest.join(' ')}</em>}
              </span>
            </>
          )}
        </Link>
        <nav className="nav" aria-label={menuLabel}>
          {nav.map((n) => (
            <Link key={n.href} href={safeHref(n.href) ?? '#'} className={isActive(n.href) ? 'is-active' : ''}>
              {n.label}
            </Link>
          ))}
        </nav>
        {ctaLabel && ctaHref && (
          <Link href={safeHref(ctaHref) ?? '#'} className="btn btn-nav">
            <span>{ctaLabel}</span>{' '}
            <span className="btn-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        )}
        <button
          type="button"
          className="burger"
          aria-label={menuLabel}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </div>
      <div className="mobile-menu">
        {nav.map((n) => (
          <Link key={n.href} href={safeHref(n.href) ?? '#'} className={isActive(n.href) ? 'is-active' : ''}>
            {n.label}
          </Link>
        ))}
        {ctaLabel && ctaHref && (
          <Link href={safeHref(ctaHref) ?? '#'} className="btn btn-accent">
            {ctaLabel} ↗
          </Link>
        )}
      </div>
    </header>
  )
}
