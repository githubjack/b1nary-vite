import AboutDeptMarquee from '../components/about/AboutDeptMarquee/AboutDeptMarquee'
import AboutIntro from '../components/about/AboutIntro/AboutIntro'
import AboutPreviousProjects from '../components/about/AboutPreviousProjects/AboutPreviousProjects'
import AboutWhosWho from '../components/about/AboutWhosWho/AboutWhosWho'
import './about.css'

export default function About() {
  return (
    <main id="main" tabIndex={-1}>
      <AboutIntro />
      <AboutWhosWho />
      <AboutDeptMarquee />
      <AboutPreviousProjects />
    </main>
  )
}
