import Reveal from '../../shared/Reveal/Reveal'
import SectionHead from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import SplitText from '../../shared/SplitText/SplitText'
import './about-intro.css'

export default function AboutIntro() {
  return (
    <section className="page-section about-intro has-tex" id="about" aria-labelledby="about-title">
      <SectionHead pageTitle id="about-title" title={<>Ab<Outline>o</Outline>ut</>} label="00 — synopsis" />

      <Reveal className="about-lede-top u-container">
        <SplitText className="about-lede__lead">Studio that designs, prototypes and ships everything: identity, interface &amp; engineering</SplitText>
      </Reveal>

      <div className="page-grid u-container">
        <Reveal className="page-intro">
          <span className="bn-label">One designer · four agents</span>
        </Reveal>
        <Reveal className="page-body about-lede">
          <p>
            Every page is built by hand using HTML, CSS, TypeScript [React], then checked by a small crew of specialist agents that hold the craft to a standard:
            how things move, how they read and how they hold up. One person makes the calls; the agents make sure nothing slips.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
