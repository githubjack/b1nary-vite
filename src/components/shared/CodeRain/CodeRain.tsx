import { useEffect, useRef } from 'react'
import { startCodeRain } from './rainEngine'

/* Falling 0/1 glyphs on a canvas, sized to its parent.
   themed: in light mode the canvas is see-through and the glyphs take its CSS
   colour. runWhile: an extra condition; the rain always pauses off screen and
   in a hidden tab. Reduced motion: one still frame. */
export default function CodeRain({ themed = false, runWhile }: { themed?: boolean; runWhile?: () => boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const condition = useRef(runWhile)

  useEffect(() => {
    if (ref.current) return startCodeRain(ref.current, { themed, runWhile: condition.current })
  }, [themed])

  return <canvas ref={ref} className="hl-rain" aria-hidden="true" />
}
