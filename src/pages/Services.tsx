import { useState } from 'react'
import ServicesFilm from '../components/services/ServicesFilm/ServicesFilm'
import ServicesIntro from '../components/services/ServicesIntro/ServicesIntro'
import ServicesJournal from '../components/services/ServicesJournal/ServicesJournal'
import ServicesList from '../components/services/ServicesList/ServicesList'
import { prefersReducedMotion } from '../assets/ts/env'

export default function Services() {
  const [topic, setTopic] = useState('everything')

  // A service's journal link: pick its topic, glide to the form, focus the email
  const openJournal = (next: string) => {
    setTopic(next)
    document.getElementById('journal')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
    document.getElementById('journal-email')?.focus({ preventScroll: true })
  }

  return (
    <main id="main" tabIndex={-1}>
      <ServicesIntro />
      <ServicesList onJournal={openJournal}>
        <ServicesJournal topic={topic} onTopic={setTopic} />
      </ServicesList>
      <ServicesFilm />
    </main>
  )
}
