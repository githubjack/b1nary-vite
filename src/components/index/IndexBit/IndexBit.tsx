import { useEffect, useRef } from 'react'
import markInk from '../../../assets/images/brand/binary-mark-ink.svg'
import markWhite from '../../../assets/images/brand/binary-mark-white.svg'
import { prefersReducedMotion } from '../../../assets/ts/env'
import { startBit } from './bit'
import './index-bit.css'

/* The Bit: the 3D cube that follows the story and the cursor, with a tag that
   stands in for the hero and contact eyebrows. Not shown with reduced motion. */
export default function IndexBit() {
  const ref = useRef<HTMLDivElement>(null)
  const still = prefersReducedMotion()

  useEffect(() => {
    if (ref.current) return startBit(ref.current)
  }, [])

  if (still) return null
  return (
    <div className="bit" aria-hidden="true" ref={ref}>
      <div className="bit-pos">
        <div className="bit-shadow" />
        <div className="bit-cube">
          {['z', 'nz', 'x', 'nx', 'y', 'ny'].map((side) => <div key={side} className={`bit-core bit-core--${side}`} />)}
          <div className="bit-face bit-face--front bit-face--dark">0</div>
          <div className="bit-face bit-face--back bit-face--light">1</div>
          <div className="bit-face bit-face--right bit-face--light"><img src={markInk} alt="" /></div>
          <div className="bit-face bit-face--left bit-face--dark"><img src={markWhite} alt="" /></div>
          <div className="bit-face bit-face--top bit-face--dark"><span className="led" />01</div>
          <div className="bit-face bit-face--bottom bit-face--light">10</div>
        </div>
      </div>
      <p className="bit-tag" />
    </div>
  )
}
