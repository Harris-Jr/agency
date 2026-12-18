import Link from 'next/link'
import { getServices, getSettings } from '@/lib/data'
import { ButtonLink, DisplayLines, fill } from './ui'
import { safeHref } from '@/lib/safeHref'

export async function Footer() {
  const s = await getSettings()
  const services = await getServices()
  const wa = s.whatsapp?.replace(/\D/g, '')
  const [first, ...rest] = (s.siteName || '').split(' ')
  return (
    <footer className="site-footer" data-theme="dark">
      <div className="container">
        {s.footerShowHeadline && (
          <div className="footer-top">
            <h2 className="display display-xl" data-lines>
              <DisplayLines title={s.footerTitle} accent={s.footerAccent} />
            </h2>
            <div data-reveal>
              <ButtonLink href={s.footerButtonHref} variant="accent">
                {s.footerButtonLabel}
              </ButtonLink>
            </div>
          </div>
        )}
        <div className={`footer-cols ${s.footerShowHeadline ? '' : 'no-top'}`}>
          <div>
            <p className="footer-brand">
              {first}
              {rest.length > 0 && <em> {rest.join(' ')}</em>}
            </p>
            {s.tagline && <p className="muted small">{s.tagline}</p>}
          </div>
          <div>
            {s.footerExploreTitle && <p className="eyebrow-plain">{s.footerExploreTitle}</p>}
            <ul>
              {[...(s.nav ?? []), ...(s.footerExtraLinks ?? [])].map((n) => (
                <li key={n.href}>
                  <Link href={safeHref(n.href) ?? '#'}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            {s.footerServicesTitle && <p className="eyebrow-plain">{s.footerServicesTitle}</p>}
            <ul>
              {services.slice(0, 8).map((sv) => (
                <li key={sv.id}>
                  <Link href="/services">{sv.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            {s.footerConnectTitle && <p className="eyebrow-plain">{s.footerConnectTitle}</p>}
            <ul>
              {s.email && (
                <li>
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </li>
              )}
              {s.phone && (
                <li>
                  <a href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a>
                </li>
              )}
              {wa && s.footerWhatsappLabel && (
                <li>
                  <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
                    {s.footerWhatsappLabel}
                  </a>
                </li>
              )}
              {s.address && <li className="muted">{s.address}</li>}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            {fill(s.copyright, { year: String(new Date().getFullYear()), site: s.siteName })}
          </span>
          <span className="socials">
            {(s.socials ?? []).map((x) => (
              <a key={x.href} href={safeHref(x.href) ?? '#'} target="_blank" rel="noreferrer">
                {x.label}
              </a>
            ))}
          </span>
        </div>
      </div>
    </footer>
  )
}
