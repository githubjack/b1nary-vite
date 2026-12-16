import type { PointerEvent } from 'react'
import { prefersReducedMotion } from './env'

/* Pointer-driven light (.bn-spot) with an optional ±2deg tilt (.bn-tilt).
   Spread the result on the element: <article {...spotlight({ tilt: true })}>. */
export function spotlight({ tilt = false } = {}) {
  return {
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (event.pointerType === 'touch') return
      const el = event.currentTarget
      const r = el.getBoundingClientRect()
      const x = (event.clientX - r.left) / r.width
      const y = (event.clientY - r.top) / r.height
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
      el.style.setProperty('--lit', '1')
      if (tilt && !prefersReducedMotion()) {
        el.style.setProperty('--rx', `${((0.5 - y) * 4).toFixed(2)}deg`)
        el.style.setProperty('--ry', `${((x - 0.5) * 4).toFixed(2)}deg`)
      }
    },
    onPointerLeave(event: PointerEvent<HTMLElement>) {
      const { style } = event.currentTarget
      style.setProperty('--lit', '0')
      style.setProperty('--rx', '0deg')
      style.setProperty('--ry', '0deg')
    },
  }
}
