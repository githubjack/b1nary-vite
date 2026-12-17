import ContactIntro from '../components/contact/ContactIntro/ContactIntro'
import Button from '../components/shared/Button/Button'
import CtaPanel from '../components/shared/CtaPanel/CtaPanel'
import Outline from '../components/shared/SplitText/Outline'
import { EMAIL } from '../assets/ts/site'
import './contact.css'

export default function Contact() {
  return (
    <main id="main" tabIndex={-1}>
      <ContactIntro />
      <CtaPanel
        id="next-step"
        tag="01 — next step"
        title={<>Rather Talk It Thr<Outline>o</Outline>ugh?</>}
        copy="A 30-minute call is enough to know if we’re a fit. No pitch deck, no obligation, just your project and a straight answer."
      >
        <Button variant="signal" arrow href={`mailto:${EMAIL}?subject=30-minute%20call`}>Book a call</Button>
        <Button variant="ghost" to="/work">See the work</Button>
      </CtaPanel>
    </main>
  )
}
