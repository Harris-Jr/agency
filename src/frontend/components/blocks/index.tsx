import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import {
  getPayloadClient,
  getServices,
  getSettings,
  type BlockOf,
  type LayoutBlock,
} from '@/frontend/lib/data'
import { ContactForm, type ContactLabels } from '../ContactForm'
import { HeroCanvas } from '../HeroCanvas'
import {
  Accordion,
  InView,
  ProcessSteps,
  RollingNumber,
  QuoteCarousel,
  StatsCarousel,
  TemplateStore,
  WordReveal,
} from '../interactive'
import {
  ButtonLink,
  DisplayLines,
  Eyebrow,
  Heading,
  Section,
  edgeStyle,
  edgesOf,
  icon,
  splitWords,
} from '../ui'

const pad = (n: number) => String(n).padStart(2, '0')

function Hero({ block }: { block: BlockOf<'hero'> }) {
  const bars = block.card?.bars ?? []
  return (
    <section
      data-theme={block.theme}
      className={`hero theme-${block.theme}`}
      style={edgeStyle(block.theme, edgesOf(block))}
    >
      {block.showStreaks !== false && <HeroCanvas />}
      <div className="hero-fade" aria-hidden="true" />
      <div className="container hero-inner" data-parallax>
        <div className="hero-copy">
          {block.eyebrow && <Eyebrow>{block.eyebrow}</Eyebrow>}
          <h1 className="display display-hero" data-lines>
            <DisplayLines title={block.title} accent={block.accent} />
          </h1>
          {block.intro && (
            <p className="lead" data-reveal data-delay="0.35">
              {block.intro}
            </p>
          )}
          <div className="actions" data-reveal data-delay="0.45">
            <ButtonLink href={block.primaryCta?.href} variant="light">
              {block.primaryCta?.label}
            </ButtonLink>
            <ButtonLink href={block.secondaryCta?.href} variant="ghost">
              {block.secondaryCta?.label}
            </ButtonLink>
          </div>
        </div>
        {block.card?.value && (
          <div className="hero-card-wrap" data-reveal data-delay="0.6">
            <div className="hero-card glass glass-dark">
              <div className="hero-card-top">
                <span>↗ {block.card.label}</span>
                {block.card.change && <span className="pill-up">{block.card.change}</span>}
              </div>
              <strong>{block.card.value}</strong>
              {bars.length > 0 && (
                <div className="spark" aria-hidden="true">
                  {bars.map((b, i) => (
                    <i key={b.id ?? i} style={{ height: `${b.value}%` }} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      {(block.footLeft || block.footRight) && (
        <div className="container hero-foot">
          <span>{block.footLeft}</span>
          <span className="muted">{block.footRight}</span>
        </div>
      )}
    </section>
  )
}

function PageHeader({ block }: { block: BlockOf<'pageHeader'> }) {
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="page-header">
      <Heading
        as="h1"
        size="xl"
        eyebrow={block.eyebrow}
        title={block.title}
        accent={block.accent}
        intro={block.intro}
      />
    </Section>
  )
}

function Story({ block }: { block: BlockOf<'story'> }) {
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="story">
      {block.eyebrow && (
        <div className="center">
          <Eyebrow>{block.eyebrow}</Eyebrow>
        </div>
      )}
      <WordReveal className="story-text">{splitWords(block.text)}</WordReveal>
    </Section>
  )
}

function Stats({ block }: { block: BlockOf<'stats'> }) {
  const items = (block.items ?? []).map((s) => ({
    prefix: s.prefix,
    value: s.value,
    suffix: s.suffix,
    label: s.label,
  }))
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="stats">
      <div className="center">
        <Heading
          eyebrow={block.eyebrow}
          title={block.title}
          accent={block.accent}
          intro={block.intro}
          align="center"
        />
        <span className="stats-line" aria-hidden="true" />
      </div>
      <div className="stats-arc" aria-hidden="true" />
      <div data-reveal>
        <StatsCarousel items={items} seconds={block.seconds ?? 4} />
      </div>
      {block.note && <p className="note center">{block.note}</p>}
    </Section>
  )
}

async function ServicesList({ block }: { block: BlockOf<'servicesList'> }) {
  let services = await getServices()
  if (block.onlyFeatured) services = services.filter((s) => s.featured)
  const rows = block.layout === 'rows'
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="services">
      <Heading
        eyebrow={block.eyebrow}
        title={block.title}
        accent={block.accent}
        intro={block.intro}
        align={rows ? 'left' : 'center'}
      />
      {rows ? (
        <div className="service-rows">
          {services.map((s, i) => (
            <article key={s.id} className="service-row" data-reveal>
              <span className="num">{pad(i + 1)}</span>
              <div>
                {s.eyebrow && <span className="eyebrow-plain">{s.eyebrow}</span>}
                <h3>{s.title}</h3>
                <p className="muted">{s.summary}</p>
                <ul className="tags">
                  {(s.tags ?? []).map((t) => (
                    <li key={t.id ?? t.label}>{t.label}</li>
                  ))}
                </ul>
              </div>
              <span className="row-arrow" aria-hidden="true">
                {icon(s.icon)}
              </span>
            </article>
          ))}
        </div>
      ) : (
        <div className="service-grid" data-reveal-group>
          {services.map((s, i) => (
            <article key={s.id} className="service-card glass">
              <div className="card-top">
                <span className="num">{pad(i + 1)}</span>
                <span className="icon" aria-hidden="true">
                  {icon(s.icon)}
                </span>
              </div>
              <h3>{s.title}</h3>
              <p className="muted small">{s.summary}</p>
              <ul className="tags">
                {(s.tags ?? []).slice(0, 3).map((t) => (
                  <li key={t.id ?? t.label}>{t.label}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </Section>
  )
}

function Dashboard({ block }: { block: BlockOf<'dashboard'> }) {
  const pct = Math.max(0, Math.min(100, block.ringPercent ?? 0))
  const tabs = block.tabs ?? []
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="dash-section">
      <Heading
        eyebrow={block.eyebrow}
        title={block.title}
        accent={block.accent}
        intro={block.intro}
        align="center"
      />
      <div className="dash-stage">
        <div className="dash-zoom" data-zoom>
          <InView className="dash glass glass-dark">
            {(tabs.length > 0 || block.filterLabel) && (
              <div className="dash-tabs">
                {tabs.map((t, i) => (
                  <span key={t.id ?? i} className={i === 0 ? 'is-active' : ''}>
                    {t.label}
                  </span>
                ))}
                {block.filterLabel && <span className="dash-pill">{block.filterLabel}</span>}
              </div>
            )}
            <div className="dash-grid">
              <div className="dash-card light">
                <span className="small muted">{block.totalLabel}</span>
                <strong className="dash-total">
                  <RollingNumber prefix={block.currency ?? ''} value={block.total ?? 0} />
                </strong>
                <div className="donut" style={{ ['--pct' as string]: pct }}>
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle cx="60" cy="60" r="50" className="donut-bg" />
                    <circle cx="60" cy="60" r="50" className="donut-fg" pathLength={100} />
                  </svg>
                  <span>
                    <b>{pct}%</b>
                    <small>{block.ringLabel}</small>
                  </span>
                </div>
              </div>
              <div className="dash-card">
                <div className="dash-card-head">
                  <span>{block.chartTitle}</span>
                  {block.chartChange && <span className="pill-up">{block.chartChange}</span>}
                </div>
                <div className="bars">
                  {(block.chart ?? []).map((b, i) => (
                    <div key={b.id ?? i} className="bar">
                      <i style={{ height: `${b.value}%`, transitionDelay: `${0.2 + i * 0.06}s` }} />
                      <span>{b.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="dash-card">
                <div className="dash-card-head">
                  <span>{block.listTitle}</span>
                  {block.listBadge && <span className="small live">{block.listBadge}</span>}
                </div>
                <ul className="receipts">
                  {(block.rows ?? []).map((r, i) => (
                    <li key={r.id ?? i} style={{ transitionDelay: `${0.35 + i * 0.08}s` }}>
                      <span>{r.ref}</span>
                      <span className="method">{r.detail}</span>
                      <b>{r.amount}</b>
                      <span className="zra">{r.badge}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </InView>
        </div>
      </div>
    </Section>
  )
}

function Process({ block }: { block: BlockOf<'process'> }) {
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="process-section">
      <div className="split-head">
        <Heading eyebrow={block.eyebrow} title={block.title} accent={block.accent} size="xl" />
        {block.intro && (
          <p className="lead side" data-reveal>
            {block.intro}
          </p>
        )}
      </div>
      <div data-reveal>
        <ProcessSteps
          steps={(block.steps ?? []).map((s) => ({
            title: s.title,
            kicker: s.kicker,
            description: s.description,
            glyph: icon(s.icon),
            points: s.points ?? [],
          }))}
          labels={{
            step: block.labels?.step ?? '',
            previous: block.labels?.previous ?? '',
            next: block.labels?.next ?? '',
          }}
        />
      </div>
    </Section>
  )
}

function Features({ block }: { block: BlockOf<'features'> }) {
  const items = block.items ?? []
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="features">
      <div className="split-head">
        <Heading eyebrow={block.eyebrow} title={block.title} accent={block.accent} />
        {block.intro && (
          <p className="lead side" data-reveal>
            {block.intro}
          </p>
        )}
      </div>
      <div className={`feature-grid cols-${Math.min(items.length, 4)}`} data-reveal-group>
        {items.map((f, i) => (
          <article key={f.id ?? i} className="feature glass">
            <div className="card-top">
              <span className="num">{pad(i + 1)}</span>
              <span className="icon" aria-hidden="true">
                {icon(f.icon)}
              </span>
            </div>
            <h3>{f.title}</h3>
            {f.text && <p className="muted small">{f.text}</p>}
          </article>
        ))}
      </div>
    </Section>
  )
}

async function TemplatesStoreBlock({ block }: { block: BlockOf<'templatesStore'> }) {
  const payload = await getPayloadClient()
  const settings = await getSettings()
  const { docs } = await payload.find({ collection: 'templates', sort: 'order', limit: 100 })
  const l = block.labels
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="store">
      <Heading
        eyebrow={block.eyebrow}
        title={block.title}
        accent={block.accent}
        intro={block.intro}
      />
      <TemplateStore
        items={docs}
        currency={settings.currency ?? ''}
        labels={{
          all: l?.all ?? '',
          count: l?.count ?? '',
          preview: l?.preview ?? '',
          previewSoon: l?.previewSoon ?? '',
          buy: l?.buy ?? '',
          buyHref: l?.buyHref || settings.ctaHref || '/contact',
        }}
      />
    </Section>
  )
}

async function ProjectsGrid({ block }: { block: BlockOf<'projectsGrid'> }) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'projects',
    sort: 'order',
    limit: block.limit ?? 6,
    depth: 1,
  })
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="projects">
      <Heading
        eyebrow={block.eyebrow}
        title={block.title}
        accent={block.accent}
        intro={block.intro}
      />
      <div className="project-grid" data-reveal-group>
        {docs.map((p) => {
          const img = typeof p.image === 'object' && p.image ? p.image : null
          const body = (
            <>
              <div className={`project-cover cover-${p.style ?? 'lilac'}`}>
                {img?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img.sizes?.card?.url || img.url} alt={img.alt} loading="lazy" />
                ) : (
                  <span className="project-cover-title">{p.category}</span>
                )}
                {p.isConcept && block.labels?.concept && (
                  <span className="badge">{block.labels.concept}</span>
                )}
              </div>
              <div className="project-body">
                <span className="eyebrow-plain">
                  {[p.category, p.year].filter(Boolean).join(' · ')}
                </span>
                <h3>{p.title}</h3>
                {p.summary && <p className="muted small">{p.summary}</p>}
                <ul className="tags">
                  {(p.highlights ?? []).map((h) => (
                    <li key={h.id ?? h.text}>{h.text}</li>
                  ))}
                </ul>
              </div>
            </>
          )
          return p.link ? (
            <a key={p.id} href={p.link} className="project glass" target="_blank" rel="noreferrer">
              {body}
            </a>
          ) : (
            <article key={p.id} className="project glass">
              {body}
            </article>
          )
        })}
      </div>
    </Section>
  )
}

async function Testimonials({ block }: { block: BlockOf<'testimonials'> }) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({ collection: 'testimonials', sort: 'order', limit: 30 })
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="stats testimonials">
      <div className="center">
        <Heading
          eyebrow={block.eyebrow}
          title={block.title}
          accent={block.accent}
          intro={block.intro}
          align="center"
        />
        <span className="stats-line" aria-hidden="true" />
      </div>
      <div className="stats-arc" aria-hidden="true" />
      <div data-reveal>
        <QuoteCarousel
          seconds={block.seconds ?? 6}
          items={docs.map((t) => ({
            quote: t.quote,
            name: t.name,
            detail: [t.role, t.company].filter(Boolean).join(', '),
          }))}
        />
      </div>
    </Section>
  )
}

async function Faq({ block }: { block: BlockOf<'faq'> }) {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'faqs',
    sort: 'order',
    limit: block.limit ?? 20,
  })
  const l = block.labels
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="faq">
      <div className="faq-grid">
        <div className="faq-side">
          <Heading
            eyebrow={block.eyebrow}
            title={block.title}
            accent={block.accent}
            intro={block.intro}
          />
          {(l?.moreText || l?.moreLink) && (
            <p className="small muted" data-reveal>
              {l?.moreText}{' '}
              {l?.moreLink && l.moreHref && (
                <Link className="link" href={l.moreHref}>
                  {l.moreLink} ↗
                </Link>
              )}
            </p>
          )}
        </div>
        <Accordion items={docs.map((d) => ({ q: d.question, a: d.answer }))} />
      </div>
    </Section>
  )
}

async function Contact({ block }: { block: BlockOf<'contact'> }) {
  const settings = await getSettings()
  const wa = settings.whatsapp?.replace(/\D/g, '')
  const f = (settings.form ?? {}) as Record<string, string | null | undefined>
  const labels = Object.fromEntries(
    [
      'name',
      'namePlaceholder',
      'email',
      'emailPlaceholder',
      'phone',
      'phonePlaceholder',
      'company',
      'companyPlaceholder',
      'projectType',
      'projectTypePlaceholder',
      'budget',
      'budgetPlaceholder',
      'message',
      'messagePlaceholder',
      'templateMessage',
      'templateType',
      'submit',
      'sending',
      'success',
      'errorMissing',
      'errorEmail',
      'errorGeneric',
    ].map((k) => [k, f[k] ?? '']),
  ) as ContactLabels
  const first = !edgesOf(block).prevTheme
  return (
    <Section
      theme={block.theme}
      edges={edgesOf(block)}
      className={`contact ${first ? 'is-first' : ''}`}
    >
      <div className="cta-glow" aria-hidden="true" />
      <div className="contact-grid">
        <div>
          <Heading
            as={first ? 'h1' : 'h2'}
            eyebrow={block.eyebrow}
            title={block.title}
            accent={block.accent}
            intro={block.intro}
            size="xl"
          />
          {(block.directKicker || block.directText) && (
            <div className="contact-direct" data-reveal>
              <span className="brand-mark big" aria-hidden="true" />
              <div>
                <span className="eyebrow-plain">{block.directKicker}</span>
                <p>{block.directText}</p>
              </div>
            </div>
          )}
          {block.showDetails !== false && (
            <ul className="contact-lines" data-reveal>
              {settings.email && (
                <li>
                  <span className="muted">{f.emailLabel}</span>{' '}
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </li>
              )}
              {settings.phone && (
                <li>
                  <span className="muted">{f.phoneLabel}</span>{' '}
                  <a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a>
                </li>
              )}
              {wa && (
                <li>
                  <span className="muted">{f.whatsappLabel}</span>{' '}
                  <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
                    {f.whatsappLink} ↗
                  </a>
                </li>
              )}
            </ul>
          )}
        </div>
        <div data-reveal data-delay="0.15">
          <ContactForm
            projectTypes={(settings.formProjectTypes ?? []).map((p) => p.label)}
            budgets={(settings.formBudgets ?? []).map((b) => b.label)}
            labels={labels}
          />
        </div>
      </div>
    </Section>
  )
}

function Cta({ block }: { block: BlockOf<'cta'> }) {
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="cta">
      <div className="cta-glow" aria-hidden="true" />
      <div className="cta-inner">
        <Heading
          eyebrow={block.eyebrow}
          title={block.title}
          accent={block.accent}
          intro={block.intro}
          align="center"
          size="xl"
        />
        <div className="actions center" data-reveal>
          <ButtonLink href={block.button?.href} variant="accent">
            {block.button?.label}
          </ButtonLink>
        </div>
      </div>
    </Section>
  )
}

async function PostsList({ block }: { block: BlockOf<'postsList'> }) {
  const payload = await getPayloadClient()
  const settings = await getSettings()
  const { docs } = await payload.find({
    collection: 'posts',
    sort: '-publishedDate',
    limit: block.limit ?? 12,
  })
  const base = settings.blogPath || '/blog'
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="posts">
      <Heading
        eyebrow={block.eyebrow}
        title={block.title}
        accent={block.accent}
        intro={block.intro}
      />
      {docs.length === 0 ? (
        <p className="lead">{block.labels?.empty}</p>
      ) : (
        <div className="post-grid" data-reveal-group>
          {docs.map((p) => (
            <Link key={p.id} href={`${base}/${p.slug}`} className="post-card glass">
              <span className="eyebrow-plain">
                {p.publishedDate
                  ? new Date(p.publishedDate).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  : ''}
              </span>
              <h2>{p.title}</h2>
              {p.excerpt && <p className="muted small">{p.excerpt}</p>}
              <span className="link">{block.labels?.readMore} ↗</span>
            </Link>
          ))}
        </div>
      )}
    </Section>
  )
}

function RichTextSection({ block }: { block: BlockOf<'richText'> }) {
  if (!block.content) return null
  return (
    <Section theme={block.theme} edges={edgesOf(block)} className="prose-section">
      <div className="prose" data-reveal>
        <RichText data={block.content} />
      </div>
    </Section>
  )
}

export async function RenderBlocks({ blocks }: { blocks: LayoutBlock[] | null | undefined }) {
  if (!blocks?.length) return null
  // Drop sections that would render empty, so each section blends with the ones really next to it.
  const payload = await getPayloadClient()
  const counts: Record<string, number> = {}
  const countOf = async (c: 'testimonials' | 'projects') =>
    (counts[c] ??= (await payload.count({ collection: c })).totalDocs)
  const visible: LayoutBlock[] = []
  for (const b of blocks) {
    if (b.blockType === 'testimonials' && (await countOf('testimonials')) === 0) continue
    if (b.blockType === 'projectsGrid' && (await countOf('projects')) === 0) continue
    if (b.blockType === 'richText' && !b.content) continue
    visible.push(b)
  }
  const themeOf = (b?: LayoutBlock) => (b as { theme?: string } | undefined)?.theme
  return (
    <>
      {visible.map((original, i) => {
        const block = {
          ...original,
          prevTheme: themeOf(visible[i - 1]),
          nextTheme: themeOf(visible[i + 1]),
          isLast: i === visible.length - 1,
        } as unknown as LayoutBlock
        const key = block.id ?? i
        switch (block.blockType) {
          case 'hero':
            return <Hero key={key} block={block} />
          case 'pageHeader':
            return <PageHeader key={key} block={block} />
          case 'story':
            return <Story key={key} block={block} />
          case 'stats':
            return <Stats key={key} block={block} />
          case 'servicesList':
            return <ServicesList key={key} block={block} />
          case 'dashboard':
            return <Dashboard key={key} block={block} />
          case 'process':
            return <Process key={key} block={block} />
          case 'features':
            return <Features key={key} block={block} />
          case 'templatesStore':
            return <TemplatesStoreBlock key={key} block={block} />
          case 'projectsGrid':
            return <ProjectsGrid key={key} block={block} />
          case 'testimonials':
            return <Testimonials key={key} block={block} />
          case 'faq':
            return <Faq key={key} block={block} />
          case 'contact':
            return <Contact key={key} block={block} />
          case 'cta':
            return <Cta key={key} block={block} />
          case 'postsList':
            return <PostsList key={key} block={block} />
          case 'richText':
            return <RichTextSection key={key} block={block} />
          default:
            return null
        }
      })}
    </>
  )
}
