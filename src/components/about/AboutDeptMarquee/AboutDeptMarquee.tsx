import { WordMarquee } from '../../shared/Marquee/Marquee'
import PixelScatter from '../../shared/PixelScatter/PixelScatter'
import './about-dept-marquee.css'

const DEPARTMENTS = ['Growth', 'Engineering', 'Creative', 'Strategy']

export default function AboutDeptMarquee() {
  return (
    <section className="dept-band" aria-labelledby="dept-title" data-px="" data-nav-zone="band">
      <h2 className="u-sr-only" id="dept-title">{DEPARTMENTS.join(', ')}</h2>
      <WordMarquee words={DEPARTMENTS} />
      <PixelScatter seed="dept-band" edges={['bottom']} />
    </section>
  )
}
