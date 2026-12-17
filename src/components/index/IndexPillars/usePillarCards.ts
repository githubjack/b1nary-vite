import { useEffect, type RefObject } from 'react'
import { hasFinePointer, prefersReducedMotion } from '../../../assets/ts/env'

/* Pillar hover cards. Moves the card; its fade, scale and ruler are CSS on
   .pillar.is-showing.
   Motion: translate3d to the pointer +40 / −120px, exponential catch-up
   (τ 0.11s), kept 16px inside the viewport. Card z 40, under the nav (50).
   Keyboard focus and reduced motion pin it beside the row instead.
   Touch: no hover, so the cards sit in the page flow (CSS). */
const OFFSET = { x: 40, y: -120 }
const FOLLOW_TAU = 0.11
const EDGE = 16
const SIDE_OVERLAP = 40

type Item = { li: HTMLElement; row: HTMLElement; card: HTMLElement; x: number; y: number }

export function usePillarCards(listRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const list = listRef.current
    if (!list || !hasFinePointer()) return
    const reduced = prefersReducedMotion()
    const off = new AbortController()
    const { signal } = off

    const items: Item[] = [...list.querySelectorAll<HTMLElement>('.pillar')].map((li) => ({
      li,
      row: li.querySelector<HTMLElement>('.pillar-row')!,
      card: li.querySelector<HTMLElement>('.pillar-card')!,
      x: 0,
      y: 0,
    }))

    let active: Item | null = null
    let pinned = false
    let pointer: { x: number; y: number } | null = null
    let raf = 0
    let last = 0

    const inView = (it: Item, x: number, y: number) => ({
      x: Math.min(Math.max(EDGE, x), innerWidth - it.card.offsetWidth - EDGE),
      y: Math.min(Math.max(EDGE, y), innerHeight - it.card.offsetHeight - EDGE),
    })
    const targetFor = (it: Item) => {
      if (!pinned && pointer) return inView(it, pointer.x + OFFSET.x, pointer.y + OFFSET.y)
      const r = it.row.getBoundingClientRect()
      return inView(it, r.right - it.card.offsetWidth - SIDE_OVERLAP, r.top + r.height / 2 - it.card.offsetHeight / 2)
    }
    // Positions are in viewport px; the card is absolute in the list
    const place = (it: Item) => {
      const p = list.getBoundingClientRect()
      it.card.style.transform = `translate3d(${(it.x - p.left).toFixed(1)}px, ${(it.y - p.top).toFixed(1)}px, 0)`
    }

    const frame = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      let moving = false
      items.forEach((it) => {
        if (it === active) {
          const target = targetFor(it)
          const k = reduced || pinned ? 1 : 1 - Math.exp(-dt / FOLLOW_TAU)
          it.x += (target.x - it.x) * k
          it.y += (target.y - it.y) * k
          place(it)
        } else if (parseFloat(getComputedStyle(it.card).opacity) > 0.01) {
          moving = true // keep placing a card while it fades out
          place(it)
        }
      })
      if (moving || active) raf = requestAnimationFrame(frame)
      else last = 0
    }
    const wake = () => {
      raf ||= requestAnimationFrame(frame)
    }

    const show = (it: Item, pin = false) => {
      pinned = pin || reduced
      if (active !== it) {
        active?.li.classList.remove('is-showing')
        Object.assign(it, targetFor(it)) // start where it will land, so it scales in place
        place(it)
        active = it
        it.li.classList.add('is-showing')
      }
      wake()
    }
    const hide = () => {
      if (!active) return
      active.li.classList.remove('is-showing')
      active = null
      wake()
    }

    items.forEach((it) => {
      it.row.addEventListener('pointerenter', (e) => {
        pointer = { x: e.clientX, y: e.clientY }
        show(it)
      }, { signal })
      it.row.addEventListener('pointerleave', (e) => {
        // Between rows, the next row's pointerenter swaps the card
        if (!(e.relatedTarget instanceof Element) || !e.relatedTarget.closest('.pillar-row')) hide()
      }, { signal })
      it.row.addEventListener('focus', () => { if (!it.row.matches(':hover')) show(it, true) }, { signal })
      it.row.addEventListener('blur', () => { if (active === it && !it.row.matches(':hover')) hide() }, { signal })
    })
    addEventListener('pointermove', (e) => {
      pointer = { x: e.clientX, y: e.clientY }
      if (active && !pinned) wake()
    }, { passive: true, signal })
    addEventListener('scroll', () => {
      if (active && !active.row.matches(':hover, :focus')) hide()
      else if (active) wake()
    }, { passive: true, signal })
    addEventListener('resize', () => { if (active) wake() }, { signal })
    addEventListener('blur', hide, { signal })
    document.addEventListener('visibilitychange', () => { if (document.hidden) hide() }, { signal })
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide() }, { signal })

    return () => {
      off.abort()
      cancelAnimationFrame(raf)
    }
  }, [listRef])
}
