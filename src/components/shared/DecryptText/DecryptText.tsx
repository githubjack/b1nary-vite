import { useCallback, useEffect, useRef } from 'react'
import { clamp, prefersReducedMotion } from '../../../assets/ts/env'

/* Label text whose glyphs cycle 0/1, then lock left to right (380ms).
   on="enter": plays once when the label scrolls into view.
   on="hover": plays when the parent link is hovered or focused.
   Screen readers always get the plain text. */
const DECRYPT_MS = 380

export default function DecryptText({ text, on = 'enter' }: { text: string; on?: 'enter' | 'hover' }) {
  const glyphs = useRef<HTMLSpanElement>(null)
  const raf = useRef(0)

  const run = useCallback(() => {
    const el = glyphs.current
    if (!el || raf.current || prefersReducedMotion()) return
    const start = performance.now()
    const frame = (now: number) => {
      const progress = clamp((now - start) / DECRYPT_MS)
      const locked = Math.floor(progress * text.length)
      el.textContent = text.slice(0, locked) + text.slice(locked).replace(/\S/g, () => (Math.random() < 0.5 ? '0' : '1'))
      raf.current = progress < 1 ? requestAnimationFrame(frame) : 0
    }
    raf.current = requestAnimationFrame(frame)
  }, [text])

  useEffect(() => {
    const el = glyphs.current
    const host = el?.parentElement
    if (!el || !host) return

    const stop = () => {
      cancelAnimationFrame(raf.current)
      raf.current = 0
      el.textContent = text
    }

    if (on === 'hover') {
      host.addEventListener('pointerenter', run)
      host.addEventListener('focus', run)
      return () => {
        host.removeEventListener('pointerenter', run)
        host.removeEventListener('focus', run)
        stop()
      }
    }

    const observer = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        run()
        observer.disconnect()
      },
      { threshold: 0.6 },
    )
    observer.observe(host)
    return () => {
      observer.disconnect()
      stop()
    }
  }, [on, run, text])

  return (
    <>
      <span className="u-sr-only">{text}</span>
      <span ref={glyphs} aria-hidden="true">
        {text}
      </span>
    </>
  )
}
