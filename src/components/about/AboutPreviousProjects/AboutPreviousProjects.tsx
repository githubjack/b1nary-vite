import { useRef } from 'react'
import SectionHead from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import { PREVIOUS_PROJECTS } from './previousProjects'
import { useProjectPreview } from './useProjectPreview'
import './about-previous-projects.css'


/* Plain rows, not links: Work does not cover these clients. The plate that
   follows the pointer is decoration; everything on it is already in the row. */
export default function AboutPreviousProjects() {
  const list = useRef<HTMLUListElement>(null)
  const preview = useRef<HTMLDivElement>(null)
  useProjectPreview(list, preview)

  return (
    <section className="page-section pp" id="experience" aria-labelledby="pp-title">
      <SectionHead id="pp-title" title={<>Previ<Outline>o</Outline>us Pr<Outline>o</Outline>jects</>} label="10 — experience" />
      <div className="u-container">
        <ul className="pp__list" role="list" ref={list}>
          {PREVIOUS_PROJECTS.map(({ brand, client, role, year }) => (
            <li className="pp__item" key={brand}>
              <div className="pp__link">
                <span className="pp__labels">
                  <span className="bn-label pp__client">{client}</span>
                  <span className="bn-label pp__role">Job title · <span className="pp__value">{role}</span></span>
                  <time className="bn-label pp__date" dateTime={year}>{year}</time>
                </span>
                <span className="pp__brand">{brand}</span>
              </div>
            </li>
          ))}
        </ul>
        <p className="pp__note bn-label">Hover a name · tap on touch screens</p>
      </div>
      <div className="preview" aria-hidden="true" ref={preview}>
        <img className="preview__image" alt="" />
        <img className="preview__image" alt="" />
      </div>
    </section>
  )
}
