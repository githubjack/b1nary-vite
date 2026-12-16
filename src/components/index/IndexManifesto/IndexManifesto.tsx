import DecryptText from '../../shared/DecryptText/DecryptText'
import PixelScatter from '../../shared/PixelScatter/PixelScatter'
import Reveal from '../../shared/Reveal/Reveal'
import './index-manifesto.css'

const STATS = [
  { value: '100', label: 'Lighthouse performance target', live: true },
  { value: '0', label: 'Templates used' },
  { value: '1', label: 'Person, design to deploy' },
]

export default function IndexManifesto() {
  return (
    <section className="manifesto" id="manifesto" data-px="" data-nav-zone="dark">
      <div className="u-container manifesto-inner">
        <span className="bn-label"><DecryptText text="11 — manifesto" /></span>
        <Reveal as="blockquote" className="manifesto-quote">
          <p>
            Too many studios make you choose between a beautiful design and a fast website. We build <em>without compromise</em> — award-worthy aesthetics
            with flawless, modern engineering.
          </p>
        </Reveal>
        <Reveal className="metrics">
          {STATS.map(({ value, label, live }) => (
            <div className={`bn-stat${live ? ' bn-stat--live' : ''}`} key={label}>
              <span className="bn-stat__value">{value}</span>
              <span className="bn-label">{label}</span>
            </div>
          ))}
        </Reveal>
      </div>
      <PixelScatter seed="manifesto" edges={['top', 'bottom']} />
    </section>
  )
}
