import { useEffect, useRef, useState, type ElementType, type HTMLAttributes } from 'react'

/* Fades and lifts its content in, once, as it scrolls into view.
   Motion: opacity 0 → 1, translateY 1.25rem → 0, 640ms (--dur-scene), --ease-out.
   Styles: assets/css/shared/reveal.css. */
type RevealProps = HTMLAttributes<HTMLElement> & { as?: ElementType }

export default function Reveal({ as: Tag = 'div', className = '', ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || shown) return
    const reveal = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), {
      threshold: 0.15,
      rootMargin: '0px 0px -8% 0px',
    })
    // Failsafe: anything in view for 1.2s shows, even if it never reaches 15%
    let timer = 0
    const failsafe = new IntersectionObserver(([e]) => {
      clearTimeout(timer)
      if (e.isIntersecting) timer = window.setTimeout(() => setShown(true), 1200)
    })
    reveal.observe(el)
    failsafe.observe(el)
    return () => {
      reveal.disconnect()
      failsafe.disconnect()
      clearTimeout(timer)
    }
  }, [shown])

  return <Tag ref={ref} data-reveal="" className={`${className}${shown ? ' is-in' : ''}`.trim() || undefined} {...rest} />
}
