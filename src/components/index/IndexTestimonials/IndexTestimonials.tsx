import ace from '../../../assets/images/avatars/ace.jpg'
import artbip from '../../../assets/images/avatars/artbip.jpg'
import ryzosens from '../../../assets/images/avatars/ryzosens.jpg'
import { spotlight } from '../../../assets/ts/spotlight'
import Reveal from '../../shared/Reveal/Reveal'
import { SplitSectionHead } from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import './index-testimonials.css'

const QUOTES = [
  {
    index: '01', photo: artbip, name: 'Jakub Kreft', role: 'CEO, Artbip',
    text: 'I came in with a feeling, not a brief. Binary turned it into a site that sells: collectors can now buy into my work straight through OpenSea, and my art finally pays its way.',
  },
  {
    index: '10', photo: ryzosens, name: 'Hayden Eastwood', role: 'CEO, Ryzosens',
    text: 'No hand-offs, no surprises. What we approved in design is exactly what our customers installed, delivered faster than any team we’d worked with before.',
  },
  {
    index: '11', photo: ace, name: 'Anya Ndukwe', role: 'Chair, ACE',
    text: 'We asked for a CMS. We got our weekends back. Planning, sign-ups and announcements, all in one place, and simple enough for every volunteer on the rota.',
  },
]

export default function IndexTestimonials() {
  return (
    <section className="testimonials" id="testimonials" data-split="">
      <SplitSectionHead label="100 — what clients say" title={<>Proof, not pr<Outline>o</Outline>mises.</>}>
        Global brands and the agencies behind them on what building without compromise actually looks like.
      </SplitSectionHead>
      <div className="quote-grid u-container">
        {QUOTES.map(({ index, photo, name, role, text }) => (
          <Reveal key={index}>
            <figure className="bn-quote bn-spot" {...spotlight()}>
              <span className="bn-label">{index}</span>
              <img className="hl-quote-avatar" src={photo} width="56" height="56" alt="" loading="lazy" />
              <span className="bn-quote__mark" aria-hidden="true">“</span>
              <blockquote className="bn-quote__text">{text}</blockquote>
              <figcaption className="bn-quote__by">
                <span className="bn-quote__avatar" aria-hidden="true">{index}</span>
                <span>
                  <span className="bn-label bn-label--on bn-quote__name">{name}</span>
                  <span className="bn-label bn-quote__role">{role}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
