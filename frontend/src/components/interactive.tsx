'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { safeHref } from '@/lib/safeHref'

const fmt = (n: number, decimals = 0) =>
  n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

/* -------------------------------------------------------------------------- */
/* Paragraph whose words light up as you scroll                               */
/* -------------------------------------------------------------------------- */

export function WordReveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('.w'),
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      )
    }, el)
    return () => ctx.revert()
  }, [])
  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  )
}

/* -------------------------------------------------------------------------- */
/* Runs a callback once when an element scrolls into view                     */
/* -------------------------------------------------------------------------- */

function useInView<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, inView] as const
}

/* -------------------------------------------------------------------------- */
/* Numbers carousel: one big number at a time, counting up                    */
/* -------------------------------------------------------------------------- */

type Stat = { prefix?: string | null; value: number; suffix?: string | null; label: string }

function Counter({ stat, active }: { stat: Stat; active: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const final = `${stat.prefix ?? ''}${fmt(stat.value)}${stat.suffix ?? ''}`
  useEffect(() => {
    const el = ref.current
    if (!el || !active || prefersReducedMotion()) return
    const state = { n: 0 }
    const tween = gsap.to(state, {
      n: stat.value,
      duration: 1.8,
      ease: 'expo.out',
      onUpdate: () => {
        el.textContent = `${stat.prefix ?? ''}${fmt(state.n)}${stat.suffix ?? ''}`
      },
    })
    return () => {
      tween.kill()
      el.textContent = final
    }
  }, [active, stat.value, stat.prefix, stat.suffix, final])
  return <span ref={ref}>{final}</span>
}

/** Shared auto-advance logic: runs only while visible, pauses on hover/focus and in background tabs. */
function useRotator(count: number, seconds: number) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [ref, inView] = useInView<HTMLDivElement>(0.4)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const on = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])

  const playing = inView && !paused && !hidden && count > 1
  useEffect(() => {
    if (!playing) return
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), seconds * 1000)
    return () => window.clearTimeout(id)
  }, [playing, index, count, seconds])

  const pause = {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  }
  return { ref, inView, index, setIndex, playing, pause }
}

/** Progress dots: the active one fills over the time each slide is shown. */
function RotatorDots({
  labels,
  index,
  setIndex,
  playing,
  seconds,
}: {
  labels: string[]
  index: number
  setIndex: (i: number) => void
  playing: boolean
  seconds: number
}) {
  if (labels.length < 2) return null
  return (
    <div className="stat-dots" role="tablist">
      {labels.map((label, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-label={label}
          className={i === index ? 'is-active' : ''}
          onClick={() => setIndex(i)}
        >
          <i
            key={`${index}-${playing}`}
            style={{
              animationDuration: `${seconds}s`,
              animationPlayState: playing ? 'running' : 'paused',
            }}
          />
        </button>
      ))}
    </div>
  )
}

const slideClass = (i: number, index: number) =>
  i === index ? 'is-active' : i < index ? 'is-past' : ''

export function StatsCarousel({ items, seconds = 4 }: { items: Stat[]; seconds?: number }) {
  const { ref, inView, index, setIndex, playing, pause } = useRotator(items.length, seconds)
  return (
    <div ref={ref} className="stats-carousel" {...pause}>
      <div className="stats-stage" aria-live="polite">
        {items.map((s, i) => (
          <div key={i} className={`stat ${slideClass(i, index)}`} aria-hidden={i !== index}>
            <strong className="stat-num">
              <Counter stat={s} active={i === index && inView} />
            </strong>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>
      <RotatorDots
        labels={items.map((s) => s.label)}
        index={index}
        setIndex={setIndex}
        playing={playing}
        seconds={seconds}
      />
    </div>
  )
}

type Quote = { quote: string; name: string; detail?: string }

/** Testimonials, one at a time, switching like the numbers in the reference video. */
export function QuoteCarousel({ items, seconds = 6 }: { items: Quote[]; seconds?: number }) {
  const { ref, index, setIndex, playing, pause } = useRotator(items.length, seconds)
  return (
    <div ref={ref} className="stats-carousel quotes" {...pause}>
      <div className="stats-stage" aria-live="polite">
        {items.map((q, i) => (
          <figure
            key={i}
            className={`stat quote-slide ${slideClass(i, index)}`}
            aria-hidden={i !== index}
          >
            <span className="quote-mark" aria-hidden="true">
              &ldquo;
            </span>
            <blockquote>{q.quote}</blockquote>
            <figcaption>
              <b>{q.name}</b>
              {q.detail && <span className="muted">{q.detail}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      <RotatorDots
        labels={items.map((q) => q.name)}
        index={index}
        setIndex={setIndex}
        playing={playing}
        seconds={seconds}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Slot-machine digits that roll into place                                   */
/* -------------------------------------------------------------------------- */

export function RollingNumber({ value, prefix = '' }: { value: number; prefix?: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>(0.2)
  const [on, setOn] = useState(false)
  if (inView && !on) setOn(true)
  const chars = fmt(value).split('')
  let d = 0
  return (
    <span ref={ref} className="roll" aria-label={`${prefix} ${fmt(value)}`}>
      {prefix && <span className="roll-prefix">{prefix}</span>}
      {chars.map((c, i) => {
        if (!/\d/.test(c))
          return (
            <span key={i} className="roll-sep">
              {c}
            </span>
          )
        const digit = Number(c)
        const delay = d++ * 0.07
        return (
          <span key={i} className="roll-col" aria-hidden="true">
            <span
              className="roll-strip"
              style={{
                transform: `translateY(${on ? -digit * 10 : 0}%)`,
                transitionDelay: `${delay}s`,
              }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}

/** Adds "is-in" once, for CSS-driven chart animations. */
export function InView({ children, className }: { children: ReactNode; className?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.25)
  const [seen, setSeen] = useState(false)
  if (inView && !seen) setSeen(true)
  return (
    <div ref={ref} className={`${className ?? ''} ${seen ? 'is-in' : ''}`}>
      {children}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Process steps                                                              */
/* -------------------------------------------------------------------------- */

type Step = {
  title: string
  kicker?: string | null
  description?: string | null
  glyph: string
  points?: { text: string }[] | null
}

export function ProcessSteps({
  steps,
  labels,
}: {
  steps: Step[]
  labels: { step: string; previous: string; next: string }
}) {
  const [active, setActive] = useState(0)
  const card = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!card.current || prefersReducedMotion()) return
    const tween = gsap.fromTo(
      card.current.querySelectorAll('.anim'),
      { y: 14, autoAlpha: 0, filter: 'blur(6px)' },
      {
        y: 0,
        autoAlpha: 1,
        filter: 'blur(0px)',
        duration: 0.5,
        stagger: 0.04,
        ease: 'expo.out',
        overwrite: true,
      },
    )
    return () => {
      tween.kill()
    }
  }, [active])
  const step = steps[active]
  if (!step) return null
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    <div className="process">
      <ol className="process-list">
        {steps.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              className={i === active ? 'is-active' : ''}
              onPointerDown={() => setActive(i)}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              aria-pressed={i === active}
            >
              <span className="num">{pad(i + 1)}</span>
              <span className="label">{s.title}</span>
              <span className="glyph" aria-hidden="true">
                {s.glyph}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="process-card glass" ref={card} aria-live="polite">
        <div className="process-card-top anim">
          <span className="eyebrow-plain">
            {labels.step} {pad(active + 1)} / {pad(steps.length)}
          </span>
          <span className="glyph" aria-hidden="true">
            {step.glyph}
          </span>
        </div>
        {step.kicker && <p className="kicker anim">{step.kicker}</p>}
        <h3 className="anim">{step.title}.</h3>
        {step.description && <p className="anim muted">{step.description}</p>}
        {step.points && step.points.length > 0 && (
          <ul className="chips anim">
            {step.points.map((p, i) => (
              <li key={i}>↗ {p.text}</li>
            ))}
          </ul>
        )}
        <div className="process-nav anim">
          <button
            type="button"
            aria-label={labels.previous}
            onClick={() => setActive((active - 1 + steps.length) % steps.length)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label={labels.next}
            onClick={() => setActive((active + 1) % steps.length)}
          >
            →
          </button>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Accordion                                                                  */
/* -------------------------------------------------------------------------- */

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="accordion" data-reveal-group>
      {items.map((it, i) => {
        const isOpen = open === i
        return (
          <div key={i} className={`acc-item ${isOpen ? 'is-open' : ''}`}>
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              <span className="q">{it.q}</span>
              <span className="plus" aria-hidden="true" />
            </button>
            <div className="acc-panel">
              <div>
                <p>{it.a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Templates store                                                            */
/* -------------------------------------------------------------------------- */

type Tpl = {
  id: number | string
  name: string
  category: string
  price: number
  badge?: string | null
  description?: string | null
  coverTitle?: string | null
  previewUrl?: string | null
  style?: string | null
}

export function TemplateStore({
  items,
  currency,
  cardHeading = 'h3',
  labels,
}: {
  items: Tpl[]
  currency: string
  cardHeading?: 'h2' | 'h3'
  labels: {
    all: string
    count: string
    preview: string
    previewSoon: string
    buy: string
    buyHref: string
  }
}) {
  const CardH = cardHeading
  const cats = [labels.all, ...Array.from(new Set(items.map((t) => t.category)))]
  const [cat, setCat] = useState(labels.all)
  const grid = useRef<HTMLDivElement>(null)
  const shown = cat === labels.all ? items : items.filter((t) => t.category === cat)
  useEffect(() => {
    if (!grid.current || prefersReducedMotion()) return
    const tween = gsap.fromTo(
      grid.current.children,
      { y: 16, autoAlpha: 0, filter: 'blur(6px)' },
      {
        y: 0,
        autoAlpha: 1,
        filter: 'blur(0px)',
        duration: 0.45,
        stagger: 0.04,
        ease: 'expo.out',
        overwrite: true,
      },
    )
    return () => {
      tween.kill()
    }
  }, [cat])
  return (
    <>
      <div className="store-bar">
        <div className="filters" role="tablist">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={c === cat}
              className={c === cat ? 'is-active' : ''}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <span className="store-count">
          {String(shown.length).padStart(2, '0')} <span className="muted">{labels.count}</span>
        </span>
      </div>
      <div className="store-grid" ref={grid}>
        {shown.map((t) => (
          <article key={t.id} className="tpl glass">
            <div className="tpl-head">
              <span className="eyebrow-plain">{t.category}</span>
              <span className="price">
                {currency}
                {fmt(t.price)}
              </span>
            </div>
            <CardH>{t.name}</CardH>
            {t.description && <p className="muted small">{t.description}</p>}
            <div className={`tpl-cover cover-${t.style ?? 'lilac'}`}>
              {t.badge && <span className="badge">{t.badge}</span>}
              <span className="tpl-cover-title">
                {(t.coverTitle ?? t.name).split('|').map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </span>
            </div>
            <div className="tpl-actions">
              {t.previewUrl ? (
                <a className="btn btn-ghost" href={safeHref(t.previewUrl) ?? '#'} target="_blank" rel="noreferrer">
                  {labels.preview}
                </a>
              ) : (
                <span className="btn btn-ghost is-disabled">{labels.previewSoon}</span>
              )}
              <a
                className="btn btn-dark"
                href={`${labels.buyHref}?template=${encodeURIComponent(t.name)}`}
              >
                <span>{labels.buy}</span>{' '}
                <span className="btn-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
