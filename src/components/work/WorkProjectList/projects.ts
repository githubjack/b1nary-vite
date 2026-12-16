import artbipThumb from '../../../assets/images/thumbs/00-original.jpg'
import aceThumb from '../../../assets/images/thumbs/01-system.jpg'
import ryzosensThumb from '../../../assets/images/thumbs/02-state-0.jpg'
import thaiSchoolThumb from '../../../assets/images/thumbs/03-editorial.jpg'
import modernTintThumb from '../../../assets/images/thumbs/modern-tint.jpg'

export type Project = {
  id: string
  label: string
  title: string
  facts: [term: string, detail: string][]
  /** Live address. Leave it out to hide the Site row */
  site?: { label: string; href: string }
  requirements: string
  constraints: string
  /** Served from public/mockups and shown in the preview window */
  mockup: string
  thumb: string
  alt: string
}

/* Requirements and constraints for the first four projects are placeholder
   copy, carried over from the reference page. */
export const PROJECTS: Project[] = [
  {
    id: 'artbip',
    label: '00 — artbip · 2026',
    title: 'ArtBip',
    facts: [
      ['Sector', 'Artist studio website'],
      ['Tech stack', 'Python · Django · React · CSS · WebGL · Figma'],
      ['Problem', 'An online gallery of artworks available for purchase.'],
      ['Solution', 'Created a rental system that accepts both fiat and crypto currencies.'],
      ['Duration', '3 months'],
    ],
    site: { label: 'jakubkreft.com', href: 'https://jakubkreft.com/' },
    requirements: 'Gallery browsing, artwork detail pages, rental checkout and an artist dashboard for listing new work.',
    constraints: 'Payments had to work in fiat and crypto from one checkout; artwork imagery shown at full fidelity without slowing the page.',
    mockup: '/mockups/00-original-index.html',
    thumb: artbipThumb,
    alt: 'ArtBip — artist studio website, first screen',
  },
  {
    id: 'ace',
    label: '01 — ace · 2026',
    title: 'ACE',
    facts: [
      ['Sector', 'Charitable organisation'],
      ['Tech stack', 'WordPress · Figma'],
      ['Problem', 'The site has many related events throughout the year.'],
      ['Solution', 'Focused the site on the organisation’s main goal and ambitions, using a theme that represents its audience.'],
      ['Duration', '2 weeks'],
    ],
    site: { label: 'empowermentace.org', href: 'https://empowermentace.org/' },
    requirements: 'An events calendar the team can update themselves, clear routes to donate and volunteer.',
    constraints: 'Built on WordPress so non-technical staff can edit; delivered inside a two-week window.',
    mockup: '/mockups/index-hola-index-hola.html',
    thumb: aceThumb,
    alt: 'ACE — charitable organisation, first screen',
  },
  {
    id: 'ryzosens',
    label: '10 — ryzosens · 2025',
    title: 'Ryzosens',
    facts: [
      ['Sector', 'SaaS app for energy'],
      ['Tech stack', 'Bootstrap · PWA · Figma'],
      ['Problem', 'The client had no way of giving subscribers information about their energy usage.'],
      ['Solution', 'Created a dashboard application that gives subscribers their usage data through a PWA, platform agnostic.'],
      ['Duration', '8 weeks'],
    ],
    site: { label: 'ryzosens.com', href: 'https://ryzosens.com/' },
    requirements: 'Usage history, period comparisons and alerts, installable on phone and desktop.',
    constraints: 'One codebase for every platform; usable offline with the last synced data.',
    mockup: '/mockups/02-state-0-index.html',
    thumb: ryzosensThumb,
    alt: 'Ryzosens — SaaS app for energy, first screen',
  },
  {
    id: 'thai-school',
    label: '11 — thai school · 2025',
    title: 'Thai School',
    facts: [
      ['Sector', 'Early learning education'],
      ['Tech stack', 'React · Figma'],
      ['Problem', 'No site existed before the brief.'],
      ['Solution', 'Created a design workflow in Figma that suited the client, iterating until they were happy with the screens.'],
      ['Duration', '12 weeks'],
    ],
    requirements: 'Course and class information, enrolment enquiries and a parent-friendly layout.',
    constraints: 'Starting from nothing: content, structure and brand had to be agreed with the client screen by screen.',
    mockup: '/mockups/03-editorial-index.html',
    thumb: thaiSchoolThumb,
    alt: 'Thai School — early learning education, first screen',
  },
  {
    id: 'modern-tint',
    label: '100 — modern tint · 2026',
    title: 'Binary · Modern tint',
    facts: [
      ['Sector', 'Studio · Paper-tone study'],
      ['Tech stack', 'HTML · CSS · oklch · Vanilla JS'],
      ['Problem', 'Off-white is never just off-white. Each paper tone shifts how the ink, signal and shadows read.'],
      ['Solution', 'A live paper-tone picker that retints the whole system in place, used to choose the tone the inner pages now ship with.'],
      ['Duration', '4 days'],
    ],
    requirements: 'Five named tones; shadows and lines derived from the paper, not fixed.',
    constraints: 'Every tone must keep body text at AA contrast.',
    mockup: '/mockups/modern-tint-index.html',
    thumb: modernTintThumb,
    alt: 'Binary · Modern tint — landing page, first screen past the intro',
  },
]
