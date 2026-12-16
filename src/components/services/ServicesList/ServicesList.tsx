import type { ReactNode } from 'react'
import Button from '../../shared/Button/Button'
import Reveal from '../../shared/Reveal/Reveal'
import SectionHead from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import './services-list.css'

/* id: preselects the service on the contact form and the journal topic. */
const SERVICES = [
  {
    id: 'ux-brand', index: 'A · 01', title: 'UX Design & Brand Identity', cta: 'Shape the brand', journal: 'Get the UX & brand journal',
    line: 'Research, flows and a brand system — type, colour, logo and voice — built to hold up on real screens.',
    icon: 'M5 1h2v2H5zM3 3h2v2H3zM7 3h2v2H7zM1 5h2v2H1zM9 5h2v2H9zM3 7h2v2H3zM7 7h2v2H7zM5 9h2v2H5zM5 5h2v2H5z',
  },
  {
    id: 'prototyping', index: 'B · 10', title: 'Real Live Prototyping & Design Engineering', cta: 'Prototype it live', journal: 'Get the prototyping journal',
    line: 'Clickable prototypes coded in the browser, with real motion and real content, so you sign off on what actually ships rather than a picture of it.',
    icon: 'M2 1h2v8H2zM4 3h2v2H4zM6 5h2v2H6zM8 7h2v2H8zM4 7h2v4H4zM6 9h1v2H6z',
  },
  {
    id: 'development', index: 'C · 11', title: 'Development & Deployment', cta: 'Ship it properly', journal: 'Get the development journal',
    line: 'Hand-built, standards-first front ends that are fast, accessible and light on frameworks, deployed to hosting you own.',
    icon: 'M3 2h2v2H3zM1 4h2v4H1zM3 8h2v2H3zM7 2h2v2H7zM9 4h2v4H9zM7 8h2v2H7z',
  },
  {
    id: 'growth', index: 'D · 100', title: 'Growth & Maintenance', cta: 'Grow at ease', journal: 'Get the growth journal',
    line: 'Monthly care covering updates, performance checks, new pages and small experiments, so the site keeps paying its way after launch.',
    icon: 'M1 8h2v3H1zM4 6h2v5H4zM7 4h2v7H7zM10 1h1v10h-1zM9 1h1v1H9z',
  },
]

/* children: the journal signup, which sits in the same container as the list. */
export default function ServicesList({ onJournal, children }: { onJournal: (topic: string) => void; children: ReactNode }) {
  return (
    <section className="page-section svc" id="service-list" aria-labelledby="svc-title">
      <SectionHead id="svc-title" title={<>Pick a Starting P<Outline>o</Outline>int</>} label="01 — service list" />
      <div className="u-container">
        <ol className="svc__list" role="list">
          {SERVICES.map(({ id, index, title, line, cta, journal, icon }) => (
            <Reveal as="li" className="svc__item" key={id}>
              <svg className="svc__icon" viewBox="0 0 12 12" aria-hidden="true"><path d={icon} /></svg>
              <div className="svc__text">
                <span className="bn-label svc__index">{index}</span>
                <h3 className="svc__title">{title}</h3>
                <p className="svc__line">{line}</p>
              </div>
              <div className="svc__actions">
                <Button variant="signal" arrow to={`/contact?service=${id}#contact-form`}>{cta}</Button>
                <a
                  className="svc__journal"
                  href="#journal"
                  onClick={(event) => {
                    event.preventDefault()
                    onJournal(id)
                  }}
                >
                  {journal}
                </a>
              </div>
            </Reveal>
          ))}
        </ol>
        {children}
      </div>
    </section>
  )
}
