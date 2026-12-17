import { useState } from 'react'
import SectionHead from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import WorkMockupDialog from '../WorkMockupDialog/WorkMockupDialog'
import WorkProject from '../WorkProject/WorkProject'
import { PROJECTS, type Project } from './projects'

export default function WorkProjectList() {
  const [open, setOpen] = useState<Project | null>(null)
  return (
    <section className="page-section" id="projects" aria-labelledby="projects-title">
      <SectionHead id="projects-title" title={<>Pr<Outline>o</Outline>jects</>} label="01 — project grid" />
      <div className="proj-grid u-container">
        {PROJECTS.map((project) => <WorkProject key={project.id} project={project} onOpen={() => setOpen(project)} />)}
      </div>
      <WorkMockupDialog project={open} onClose={() => setOpen(null)} />
    </section>
  )
}
