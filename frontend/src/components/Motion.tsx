'use client'
import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect, useLayoutEffect } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/gsap'

/*
 * One place for all page motion.
 * Principles: ease-out curves for things entering, transform/opacity/filter only (GPU-friendly),
 * scroll-linked motion follows the scroll 1:1, and everything turns into simple fades for reduced motion.
 */

const DARK = new Set(['dark', 'blue'])
const EASE = 'expo.out' // fast start, long soft landing: reads as "expensive"

let lenis: Lenis | null = null

export function Motion() {
  const pathname = usePathname()

  // Weighted smooth scrolling, created once. Touch devices keep native scrolling.
  useEffect(() => {
    if (prefersReducedMotion()) return
    lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis?.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis?.destroy()
      lenis = null
    }
  }, [])

  // Per page. Runs before paint so nothing flashes before it animates in.
  useLayoutEffect(() => {
    const root = document.documentElement
    const reduce = prefersReducedMotion()
    lenis?.scrollTo(0, { immediate: true })

    const ctx = gsap.context(() => {
      // Header text colour follows the section under it.
      const sections = gsap.utils.toArray<HTMLElement>('[data-theme]')
      const tone = (name?: string) => {
        root.dataset.tone = DARK.has(name ?? '') ? 'dark' : 'light'
      }
      tone(sections[0]?.dataset.theme)
      sections.forEach((section) =>
        ScrollTrigger.create({
          trigger: section,
          start: 'top 48px',
          end: 'bottom 48px',
          onEnter: () => tone(section.dataset.theme),
          onEnterBack: () => tone(section.dataset.theme),
        }),
      )

      if (reduce) {
        // Gentle cross-fades only.
        gsap.utils.toArray<HTMLElement>('[data-reveal], [data-lines]').forEach((el) =>
          gsap.from(el, {
            autoAlpha: 0,
            duration: 0.4,
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          }),
        )
        return
      }

      // The first section animates in CSS from the first paint (see site.css), so it is skipped here.
      const later = (el: HTMLElement) => !el.closest('main > section:first-of-type')

      // Headlines: each line slides up from behind its own mask.
      gsap.utils.toArray<HTMLElement>('[data-lines]').filter(later).forEach((el) => {
        const lines = el.querySelectorAll('.line-inner')
        const inHero = !!el.closest('.hero')
        gsap.fromTo(
          lines,
          { yPercent: 115, rotate: 2.5 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 1.25,
            ease: EASE,
            stagger: 0.1,
            delay: inHero ? 0.15 : 0,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          },
        )
      })

      // Everything else: rise out of a soft blur.
      gsap.utils.toArray<HTMLElement>('[data-reveal]').filter(later).forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, autoAlpha: 0, filter: 'blur(10px)' },
          {
            y: 0,
            autoAlpha: 1,
            filter: 'blur(0px)',
            duration: 1.1,
            ease: EASE,
            delay: Number(el.dataset.delay ?? 0),
            clearProps: 'filter',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          },
        )
      })
      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        gsap.fromTo(
          group.children,
          { y: 44, autoAlpha: 0, filter: 'blur(12px)' },
          {
            y: 0,
            autoAlpha: 1,
            filter: 'blur(0px)',
            duration: 1.1,
            ease: EASE,
            stagger: 0.07,
            clearProps: 'filter',
            scrollTrigger: { trigger: group, start: 'top 88%', once: true },
          },
        )
      })

      // Dashboard: tilts up and grows to full size, tied 1:1 to the scroll.
      gsap.utils.toArray<HTMLElement>('[data-zoom]').forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 0.8, rotateX: 22, y: 80, autoAlpha: 0.4 },
          {
            scale: 1,
            rotateX: 0,
            y: 0,
            autoAlpha: 1,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 28%', scrub: true },
          },
        )
      })

      // Hero copy drifts up and fades as you scroll away, so the next section takes over gently.
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        gsap.to(el, {
          yPercent: -14,
          autoAlpha: 0.15,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') ?? el,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      })
    })

    root.classList.add('motion-ready')
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => {
      window.clearTimeout(refresh)
      ctx.revert()
    }
  }, [pathname])

  return null
}
