import PixelScatter from '../../shared/PixelScatter/PixelScatter'
import SectionHead from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import AboutAgents from '../AboutAgents/AboutAgents'
import AboutAuthor from '../AboutAuthor/AboutAuthor'
import './about-whos-who.css'

export default function AboutWhosWho() {
  return (
    <section className="page-section whos-who" id="whos-who" aria-labelledby="whos-who-title" data-px="" data-nav-zone="whos">
      <SectionHead id="whos-who-title" title={<>Wh<Outline>o’</Outline>s Wh<Outline>o</Outline></>} label="01 — who’s who" />
      <div className="page-grid u-container">
        <AboutAuthor />
        <AboutAgents />
      </div>
      <PixelScatter seed="whos-who" edges={['top', 'bottom']} />
    </section>
  )
}
