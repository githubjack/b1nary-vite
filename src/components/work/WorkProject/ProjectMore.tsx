import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { prefersReducedMotion } from '../../../assets/ts/env'

/* "Requirements & constraints": slides and fades open, and closes the same way
   in reverse. Motion: height summary ↔ full, list opacity 0 ↔ 1, translate
   0 −8px ↔ 0 0; 420ms, cubic-bezier(0.65, 0, 0.35, 1); clipped while moving, no
   stacking change. A click mid-way reverses from where it is.
   Reduced motion: the native instant toggle. */
const TIMING: KeyframeAnimationOptions = { duration: 420, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' }

export default function ProjectMore({ children }: { children: ReactNode }) {
  const details = useRef<HTMLDetailsElement>(null)
  const list = useRef<HTMLDListElement>(null)
  const running = useRef<Animation[]>([])
  const opening = useRef(false)

  useEffect(() => () => running.current.forEach((a) => a.cancel()), [])

  const onToggle = (event: MouseEvent<HTMLElement>) => {
    const el = details.current
    const body = list.current
    if (!el || !body || prefersReducedMotion()) return
    event.preventDefault()

    const wasClosed = !el.open
    const fromHeight = el.getBoundingClientRect().height
    const style = getComputedStyle(body)
    const fromOpacity = wasClosed ? '0' : style.opacity
    const fromTranslate = wasClosed ? '0 -8px' : style.translate === 'none' ? '0 0' : style.translate
    running.current.forEach((a) => a.cancel())

    const open = wasClosed || !opening.current
    opening.current = open
    el.style.overflow = 'hidden'
    el.classList.toggle('is-closing', !open) // the icon switches at the click
    el.open = true // keep the list rendered while it moves

    el.style.height = 'auto'
    const box = el.getBoundingClientRect()
    const toHeight = open ? box.height : event.currentTarget.getBoundingClientRect().bottom - box.top
    el.style.height = `${fromHeight}px`

    const height = el.animate({ height: [`${fromHeight}px`, `${toHeight}px`] }, TIMING)
    const content = body.animate({ opacity: [fromOpacity, open ? '1' : '0'], translate: [fromTranslate, open ? '0 0' : '0 -8px'] }, TIMING)
    running.current = [height, content]
    height.onfinish = () => {
      running.current.forEach((a) => a.cancel())
      running.current = []
      el.open = open
      el.classList.remove('is-closing')
      el.style.height = el.style.overflow = ''
    }
  }

  return (
    <details className="proj__more" ref={details}>
      <summary onClick={onToggle}>Requirements &amp; constraints</summary>
      <dl className="proj__dl" ref={list}>{children}</dl>
    </details>
  )
}
