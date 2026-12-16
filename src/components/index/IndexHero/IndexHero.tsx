import Button from '../../shared/Button/Button'
import CodeRain from '../../shared/CodeRain/CodeRain'
import Outline from '../../shared/SplitText/Outline'
import './index-hero.css'

const panelsClosing = () => (parseFloat(document.documentElement.style.getPropertyValue('--p')) || 0) < 1

/* The intro: two panels (state 0 and state 1) that part as you scroll, over
   the headline. The scroll logic lives in useScrollScenes. */
export default function IndexHero() {
  return (
    <>
      <div className="hero-panels" aria-hidden="true">
        <div className="hero-panel hero-panel--0">
          <CodeRain runWhile={panelsClosing} />
          <span className="hero-panel-label">design</span>
          <span className="hero-panel-state">state_0</span>
        </div>
        <div className="hero-panel hero-panel--1">
          <span className="hero-panel-label">engineering</span>
          <span className="hero-panel-state">state_1</span>
        </div>
        <p className="hero-wordmark">BINARY</p>
        <p className="hero-hint">[ scroll to enter ]</p>
      </div>

      <section className="hero" id="top">
        <div className="hero-sticky">
          <div className="hero-content u-container">
            <span className="bn-tag is-cube-tagged">Digital brand identity &amp; web design</span>
            <h1 className="hero-title">
              Build without{' '}
              <span className="u-underline">
                compr<Outline>o</Outline>mise
              </span>
              <span className="hero-bit" aria-hidden="true" />
            </h1>
            <p className="hero-sub">
              Bespoke web design and digital identity for brands that demand excellence. Stunning aesthetics and flawless engineering — you don’t have to
              choose.
            </p>
            <div className="hero-cta">
              <Button variant="signal" to="/contact#contact-form">Start a project</Button>
              <Button to="#pillars">What we won’t trade</Button>
            </div>
            <ul className="hero-meta" aria-label="Binary in three states">
              <li><span>01</span> design</li>
              <li><span>10</span> code</li>
              <li><span>11</span> both, always</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
