import { useLayoutEffect } from 'react'
import { clamp, prefersReducedMotion } from '../../assets/ts/env'

/* Home scroll scenes. Off with reduced motion.

   1. Intro split: --p on <html>, 0 → 1 over 70% of the hero's pinned
      distance. Panels translateY 0 → ∓101%, easing toward the scroll position
      (exponential, τ 120ms). Panels z 60.
   2. Hero content: .is-in once the panels are 60% open, reset below 10%, so it
      replays from the top without flickering. 900ms, 90ms stagger (CSS).
   3. Split sections ([data-split]): --s = (1 − entered)^1.6, entered over
      1.25 × viewport height; halves start at --split-a / --split-b. */
const HERO_TAU = 0.12
const FADE_IN_AT = 0.6
const FADE_RESET_AT = 0.1
const SPLIT = { reach: 1.25, curve: 1.6 }

export function useScrollScenes() {
  useLayoutEffect(() => {
    const hero = document.querySelector<HTMLElement>('.hero')
    if (!hero || prefersReducedMotion()) return
    const root = document.documentElement
    const splits = [...document.querySelectorAll<HTMLElement>('[data-split]')]

    const heroTarget = () => clamp(-hero.getBoundingClientRect().top / ((hero.offsetHeight - innerHeight) * 0.7))
    let p = heroTarget()
    let easeFrame = 0
    let updateFrame = 0
    let last = 0

    const writeP = () => {
      root.style.setProperty('--p', p.toFixed(4))
      if (p >= FADE_IN_AT) hero.classList.add('is-in')
      else if (p <= FADE_RESET_AT) hero.classList.remove('is-in')
    }
    const ease = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60
      last = now
      const target = heroTarget()
      p += (target - p) * (1 - Math.exp(-dt / HERO_TAU))
      if (Math.abs(target - p) < 0.0005) p = target
      writeP()
      if (p !== target) easeFrame = requestAnimationFrame(ease)
      else easeFrame = last = 0
    }
    const update = () => {
      updateFrame = 0
      if (!easeFrame) easeFrame = requestAnimationFrame(ease)
      splits.forEach((section) => {
        const entered = clamp((innerHeight - section.getBoundingClientRect().top) / (innerHeight * SPLIT.reach))
        section.style.setProperty('--s', ((1 - entered) ** SPLIT.curve).toFixed(4))
      })
    }
    const requestUpdate = () => {
      updateFrame ||= requestAnimationFrame(update)
    }
    // Keyboard: the closed panels would hide focus, so Tab opens them at once
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const travel = (hero.offsetHeight - innerHeight) * 0.7
      if (scrollY >= travel) return
      scrollTo({ top: hero.offsetTop + travel + 1, behavior: 'instant' })
      p = 1
      writeP()
    }

    hero.dataset.fade = ''
    writeP()
    update()
    addEventListener('scroll', requestUpdate, { passive: true })
    addEventListener('resize', requestUpdate)
    addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(easeFrame)
      cancelAnimationFrame(updateFrame)
      removeEventListener('scroll', requestUpdate)
      removeEventListener('resize', requestUpdate)
      removeEventListener('keydown', onKey)
      root.style.removeProperty('--p')
      delete hero.dataset.fade
      hero.classList.remove('is-in')
    }
  }, [])
}
