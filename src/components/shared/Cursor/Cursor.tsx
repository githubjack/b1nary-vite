import { useEffect, useRef } from 'react'
import { hasFinePointer, prefersReducedMotion } from '../../../assets/ts/env'

/* Inversion cursor: tracks 1:1, grows over links and buttons, steps aside for
   the native arrow over the theme toggle. Mouse only; off with reduced motion.
   Styles: assets/css/shared/cursor.css. */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const cursor = ref.current
    if (!cursor || !hasFinePointer() || prefersReducedMotion()) return
    document.body.classList.add('has-cursor')

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const target = event.target as Element | null
      const overSwitch = Boolean(target?.closest?.('.theme-toggle'))
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      cursor.classList.toggle('is-hidden', overSwitch)
      cursor.classList.toggle('is-active', !overSwitch && Boolean(target?.closest?.('a, button')))
    }
    const leave = () => cursor.classList.add('is-hidden')

    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      document.body.classList.remove('has-cursor')
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div ref={ref} className="cursor is-hidden" aria-hidden="true">
      <span className="cursor-dot" />
    </div>
  )
}
