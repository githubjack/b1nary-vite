import poster from '../../../assets/video/services-film-poster.webp'
import Button from '../../shared/Button/Button'
import Reveal from '../../shared/Reveal/Reveal'
import SectionHead from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import './services-film.css'

/* When the film is ready: add it to src/assets/video, import it here and set
   FILM to it. Until then the poster shows with a "Film coming soon" plate. */
const FILM: string | null = null

export default function ServicesFilm() {
  return (
    <section className="page-section film" id="film" aria-labelledby="film-title">
      <SectionHead id="film-title" title={<>See It in M<Outline>o</Outline>ti<Outline>o</Outline>n</>} label="10 — film" />
      <div className="film__grid u-container">
        <Reveal as="figure" className="film__frame">
          {FILM ? (
            <video className="film__video" controls playsInline preload="none" poster={poster} src={FILM} aria-describedby="film-caption" />
          ) : (
            <>
              <img className="film__video" src={poster} alt="" />
              <div className="film__pending">
                <span className="film__glyph" aria-hidden="true">▶</span>
                <span className="bn-label">Film coming soon</span>
              </div>
            </>
          )}
          <figcaption className="bn-label" id="film-caption">
            {FILM ? 'Short film · how a Binary project runs, from brief to launch' : 'Film coming soon · until then, the work shows how projects run'}
          </figcaption>
        </Reveal>
        <Reveal className="film__cta">
          <p className="film__lead">Seen enough? A 30-minute call is enough to know if we’re a fit.</p>
          <div className="hero-cta">
            <Button variant="signal" arrow to="/contact?service=all#contact-form">Start a project</Button>
            <Button variant="ghost" to="/work">See the work</Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
