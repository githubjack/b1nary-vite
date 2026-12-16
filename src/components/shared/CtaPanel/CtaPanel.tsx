import type { ReactNode } from 'react'
import Reveal from '../Reveal/Reveal'
import SplitText from '../SplitText/SplitText'

/* Closing call to action (Home and Contact). Children are the buttons.
   Styles: assets/css/shared/cta-panel.css. */
type CtaPanelProps = { id: string; tag: string; title: ReactNode; copy: string; whole?: boolean; children: ReactNode }

export default function CtaPanel({ id, tag, title, copy, whole, children }: CtaPanelProps) {
  return (
    <section className="contact" id={id} aria-labelledby={`${id}-title`}>
      <div className="u-container">
        <Reveal className="contact-panel">
          <span className="bn-tag is-cube-tagged">{tag}</span>
          <SplitText as="h2" whole={whole} className="contact-title" id={`${id}-title`}>
            {title}
          </SplitText>
          <p className="contact-copy">{copy}</p>
          <div className="hero-cta">{children}</div>
        </Reveal>
      </div>
    </section>
  )
}
