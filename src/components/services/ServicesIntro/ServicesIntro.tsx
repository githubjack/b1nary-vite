import Reveal from '../../shared/Reveal/Reveal'
import SectionHead from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import SplitText from '../../shared/SplitText/SplitText'
import './services-intro.css'

export default function ServicesIntro() {
  return (
    <section className="page-section has-tex" id="services" aria-labelledby="services-title">
      <SectionHead pageTitle id="services-title" title={<>Servi<Outline>c</Outline>es</>} label="00 — Service Ecosystem" />
      <div className="page-grid u-container">
        <Reveal className="page-intro">
          <span className="bn-label">Four services · one studio</span>
          <p>One person from first sketch to live site, so nothing gets lost in a hand-off.</p>
        </Reveal>
        <Reveal className="page-body svc-lede">
          <SplitText className="svc-lede__lead">
            Brand, prototype, build and growth, run as one continuous piece of work instead of four separate contracts.
          </SplitText>
          <p>
            You get a brand system that holds up in code, a working prototype you can click before anything is signed off, a fast and accessible site you own
            outright, and someone who keeps it sharp once it’s live. Fewer meetings, nothing lost between design and development, and decisions you can see
            working instead of imagining.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
