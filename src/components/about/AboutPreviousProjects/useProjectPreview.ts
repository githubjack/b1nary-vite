import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import { prefersReducedMotion } from '../../../assets/ts/env'
import { drawPlate, drawPlates } from './plate'
import { PREVIOUS_PROJECTS } from './previousProjects'

/* The plate that follows the pointer over the project rows.
   Motion: x / y to the pointer +40 / −120px, 0.5s power3; opacity 0 ↔ 1, 0.3s;
   on a swap the back image scales 0.8 → 1 and fades in over the old one,
   0.45s power3.out. Plate z 40; incoming image z 2, outgoing z 1.
   Reduced motion: pinned beside the row, instant. Touch: tap a row. */
const OFFSET = { x: 40, y: -120 }
const FOLLOW_S = 0.5
const FADE_S = 0.3
const SWAP_S = 0.45
const EDGE = 16
const SIDE_OVERLAP = 40

export function useProjectPreview(listRef: RefObject<HTMLElement | null>, previewRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const list = listRef.current
    const preview = previewRef.current
    if (!list || !preview) return

    const rows = [...list.querySelectorAll<HTMLElement>('.pp__link')]
    const layers = [...preview.querySelectorAll<HTMLImageElement>('img')]
    const reduced = prefersReducedMotion()
    const touch = matchMedia('(hover: none), (pointer: coarse)').matches
    const off = new AbortController()
    const { signal } = off

    let plates: string[] = []
    drawPlates(PREVIOUS_PROJECTS).then((urls) => { plates = urls })

    const context = gsap.context(() => {
      gsap.set(preview, { x: 0, y: 0, opacity: 0, force3D: true })
      gsap.set(layers, { scale: 1, opacity: 0, transformOrigin: '50% 50%' })
    })
    const xTo = gsap.quickTo(preview, 'x', { duration: FOLLOW_S, ease: 'power3' })
    const yTo = gsap.quickTo(preview, 'y', { duration: FOLLOW_S, ease: 'power3' })
    const fadeTo = gsap.quickTo(preview, 'opacity', { duration: FADE_S, ease: 'power3' })
    const fade = (value: number) => (reduced ? fadeTo(value, value) : fadeTo(value))

    let front = 0
    let showing = -1
    let first = true

    const swap = (i: number) => {
      if (i === showing) return
      showing = i
      rows.forEach((row, k) => row.classList.toggle('is-active', k === i))
      const back = layers[1 - front]
      gsap.killTweensOf(layers)
      gsap.set(layers[front], { scale: 1, opacity: 1, zIndex: 1 })
      back.src = plates[i] ?? drawPlate(PREVIOUS_PROJECTS[i], i)
      gsap.set(back, { scale: reduced ? 1 : 0.8, opacity: reduced ? 1 : 0, zIndex: 2 })
      if (!reduced) gsap.to(back, { scale: 1, opacity: 1, duration: SWAP_S, ease: 'power3.out', overwrite: true })
      front = 1 - front
    }
    const pinBeside = (row: HTMLElement) => {
      const r = row.getBoundingClientRect()
      const x = Math.max(EDGE, Math.min(r.right - preview.offsetWidth - SIDE_OVERLAP, innerWidth - preview.offsetWidth - EDGE))
      const y = Math.max(EDGE, r.top + r.height / 2 - preview.offsetHeight / 2)
      xTo(x, x)
      yTo(y, y)
    }
    const show = (i: number, beside: boolean) => {
      if (beside) pinBeside(rows[i])
      swap(i)
      fade(1)
    }
    const hide = () => {
      if (showing < 0) return
      fade(0)
      rows.forEach((row) => row.classList.remove('is-active'))
      showing = -1
    }

    addEventListener('scroll', () => { if (!list.matches(':hover')) hide() }, { passive: true, signal })
    addEventListener('blur', hide, { signal })
    document.addEventListener('visibilitychange', () => { if (document.hidden) hide() }, { signal })

    if (touch) {
      rows.forEach((row, i) => row.addEventListener('click', () => (showing === i ? hide() : show(i, true)), { signal }))
      document.addEventListener('click', (e) => { if (!(e.target as Element).closest('.pp__link')) hide() }, { signal })
    } else {
      if (!reduced) {
        addEventListener('pointermove', (e) => {
          const x = e.clientX + OFFSET.x
          const y = e.clientY + OFFSET.y
          if (first) {
            xTo(x, x)
            yTo(y, y)
            first = false
          } else {
            xTo(x)
            yTo(y)
          }
        }, { passive: true, signal })
      }
      rows.forEach((row, i) => row.addEventListener('pointerenter', () => show(i, reduced), { signal }))
      list.addEventListener('pointerleave', hide, { signal })
    }

    return () => {
      off.abort()
      gsap.killTweensOf([preview, ...layers])
      context.revert()
    }
  }, [listRef, previewRef])
}
