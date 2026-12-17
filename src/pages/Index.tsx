import Button from '../components/shared/Button/Button'
import CtaPanel from '../components/shared/CtaPanel/CtaPanel'
import Outline from '../components/shared/SplitText/Outline'
import IndexBit from '../components/index/IndexBit/IndexBit'
import IndexClients from '../components/index/IndexClients/IndexClients'
import IndexHero from '../components/index/IndexHero/IndexHero'
import IndexManifesto from '../components/index/IndexManifesto/IndexManifesto'
import IndexPillars from '../components/index/IndexPillars/IndexPillars'
import IndexServices from '../components/index/IndexServices/IndexServices'
import IndexTestimonials from '../components/index/IndexTestimonials/IndexTestimonials'
import { useScrollScenes } from '../components/index/useScrollScenes'
import { EMAIL } from '../assets/ts/site'
import './index.css'

export default function Index() {
  useScrollScenes()
  return (
    <>
      <main id="main" tabIndex={-1}>
        <IndexHero />
        <IndexClients />
        <IndexPillars />
        <IndexServices />
        <IndexManifesto />
        <IndexTestimonials />
        <CtaPanel
          id="contact"
          tag="101 — start a project"
          whole
          title={<>Your brand doesn’t compromise on quality. Your website sh<Outline>o</Outline>uldn’t either.</>}
          copy="High-performance digital experiences that look stunning and turn visitors into customers. One short message is enough to find out if we’re a fit."
        >
          <Button variant="signal" to="/contact#contact-form">Start a project</Button>
          <Button variant="ghost" href={`mailto:${EMAIL}`}>{EMAIL}</Button>
        </CtaPanel>
      </main>
      <IndexBit />
    </>
  )
}
