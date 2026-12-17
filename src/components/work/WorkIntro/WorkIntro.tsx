import Reveal from '../../shared/Reveal/Reveal'
import SectionHead from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import SplitText from '../../shared/SplitText/SplitText'
import { PROJECTS } from '../WorkProjectList/projects'
import './work-intro.css'

export default function WorkIntro() {
  return (
    <section className="page-section has-tex" id="work" aria-labelledby="work-title">
      <SectionHead pageTitle id="work-title" title={<>W<Outline>o</Outline>rk</>} label="00 — work" />
      <div className="page-grid u-container">
        <Reveal className="page-intro">
          <span className="bn-label">{PROJECTS.length} projects · 2025–2026</span>
          <p>Each project lists the brief, the build and the limits it was made within.</p>
        </Reveal>
        <Reveal className="page-body">
          <SplitText className="proj-lede">Identity, interface and engineering, shown as the problem, the decision and the thing that shipped.</SplitText>
          <p>Open any thumbnail to use the live build in a preview window: scroll it, click through it, switch its theme.</p>
        </Reveal>
      </div>
    </section>
  )
}
