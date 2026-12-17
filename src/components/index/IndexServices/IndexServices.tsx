import { spotlight } from '../../../assets/ts/spotlight'
import Reveal from '../../shared/Reveal/Reveal'
import { SplitSectionHead } from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import './index-services.css'

const LAYERS = [
  { index: '01', label: 'Design', title: 'The Creative Suite', points: ['Full visual brand development', 'Bespoke typography & layout', 'Custom icon kits', 'Scroll-triggered motion'] },
  { index: '10', label: 'Build', title: 'The Performance Engine', points: ['Hand-built, modern front-end', 'Edit your own content (headless CMS)', '90+ PageSpeed on mobile', 'No template overhead'] },
  { index: '11', label: 'Grow', title: 'The Growth Foundation', points: ['Semantic HTML that search engines read', 'HTTPS, security headers, no plugin bloat', 'Accessible by default', 'Clean handoff & training'] },
]

export default function IndexServices() {
  return (
    <section className="services" id="services" data-split="">
      <SplitSectionHead label="10 — services" title={<>One workflow. Three layers <Outline>o</Outline>f craft.</>}>
        Every engagement runs through the same uncompromising pipeline — identity, engineering, and the foundations that keep a site performing long after
        launch.
      </SplitSectionHead>
      <div className="service-grid u-container">
        {LAYERS.map(({ index, label, title, points }) => (
          <Reveal key={index}>
            <article className="bn-card bn-spot bn-tilt" {...spotlight({ tilt: true })}>
              <div className="bn-card__head">
                <span className="bn-card__index">{index}</span>
                <span className="bn-label"><span className="bn-dot" />{label}</span>
              </div>
              <h3 className="bn-card__title">{title}</h3>
              <ul className="bn-card__list">
                {points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
