import Reveal from '../../shared/Reveal/Reveal'
import SectionHead from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import ContactForm from '../ContactForm/ContactForm'
import ContactSocial from '../ContactSocial/ContactSocial'
import './contact-intro.css'

export default function ContactIntro() {
  return (
    <section className="page-section has-tex" id="contact-points" aria-labelledby="contact-title">
      <SectionHead pageTitle id="contact-title" title={<>C<Outline>o</Outline>ntact P<Outline>o</Outline>ints</>} label="00 — contact" />
      <div className="page-grid u-container">
        <Reveal className="page-intro">
          <span className="bn-label">Reply within two working days</span>
          <p className="cf-lede">Tell me what you’re building and where you’re stuck. I read every message myself.</p>
        </Reveal>
        <Reveal className="page-body cf-body">
          <ContactForm />
        </Reveal>
      </div>
      <ContactSocial />
    </section>
  )
}
