import Reveal from '../../shared/Reveal/Reveal'
import type { Project } from '../WorkProjectList/projects'
import ProjectMore from './ProjectMore'
import './work-project.css'

export default function WorkProject({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const { id, label, title, facts, site, requirements, constraints, thumb, alt } = project
  return (
    <Reveal as="article" className="proj" id={`p-${id}`} aria-labelledby={`p-${id}-title`}>
      <div className="proj__data">
        <p className="bn-label proj__index">{label}</p>
        <h3 className="proj__title" id={`p-${id}-title`}>{title}</h3>
        <dl className="proj__dl">
          {facts.map(([term, detail]) => (
            <div className="proj__row" key={term}><dt>{term}</dt><dd>{detail}</dd></div>
          ))}
          {site && (
            <div className="proj__row">
              <dt>Site</dt>
              <dd><a className="proj__site" href={site.href} target="_blank" rel="noopener">{site.label}</a></dd>
            </div>
          )}
        </dl>
        <ProjectMore>
          <div className="proj__row"><dt>Requirements</dt><dd>{requirements}</dd></div>
          <div className="proj__row"><dt>Constraints</dt><dd>{constraints}</dd></div>
        </ProjectMore>
      </div>
      <figure className="proj__visual">
        <button className="proj__thumb" type="button" aria-haspopup="dialog" onClick={onOpen}>
          <img src={thumb} width="1200" height="750" loading="lazy" alt={alt} />
          <span className="proj__enlarge bn-label" aria-hidden="true">Click to enlarge</span>
          <span className="u-sr-only">Open a live mockup of {title}</span>
        </button>
        <figcaption className="bn-label">Live build · navigable in the preview window</figcaption>
      </figure>
    </Reveal>
  )
}
