/* Site-wide facts: one place to change an address, a route or a nav link. */
export const EMAIL = 'hello@b1nary.xyz'
export const GITHUB_URL = 'https://github.com/githubjack'
export const LINKEDIN_URL = 'https://www.linkedin.com/in/jack-maynard-a0538b83/'

export type PageId = 'index' | 'about' | 'work' | 'services' | 'contact'
export type SiteLink = { label: string; to: string }

export type PageMeta = {
  path: string
  title: string
  description: string
  /** "On this page" links in the nav's drop panel */
  sections: SiteLink[]
}

export const PAGES: Record<PageId, PageMeta> = {
  index: {
    path: '/',
    title: 'Binary — Build without compromise',
    description:
      'Binary — bespoke web design and digital identity for brands that demand excellence. Stunning aesthetics and flawless engineering, without the trade-off.',
    sections: [
      { label: 'approach', to: '#pillars' },
      { label: 'services', to: '#services' },
      { label: 'manifesto', to: '#manifesto' },
      { label: 'clients', to: '#clients' },
    ],
  },
  about: {
    path: '/about',
    title: 'Binary — About',
    description: 'Binary — who we are, how we work and what we believe about building for the web.',
    sections: [
      { label: 'about', to: '#about' },
      { label: 'who’s who', to: '#whos-who' },
      { label: 'previous projects', to: '#experience' },
    ],
  },
  work: {
    path: '/work',
    title: 'Binary — Work',
    description: 'Binary — selected projects: the brief, the build and the limits each was made within.',
    sections: [
      { label: 'work', to: '#work' },
      { label: 'projects', to: '#projects' },
    ],
  },
  services: {
    path: '/services',
    title: 'Binary — Services',
    description: 'Binary — bespoke web design, digital identity and the engineering underneath.',
    sections: [
      { label: 'services', to: '#services' },
      { label: 'service list', to: '#service-list' },
      { label: 'journal', to: '#journal' },
      { label: 'film', to: '#film' },
    ],
  },
  contact: {
    path: '/contact',
    title: 'Binary — Contact',
    description: 'Contact Binary — tell me what you’re building, or find me on GitHub, LinkedIn and email.',
    sections: [
      { label: 'contact points', to: '#contact-points' },
      { label: 'form', to: '#contact-form' },
      { label: 'elsewhere', to: '#elsewhere' },
      { label: 'next step', to: '#next-step' },
    ],
  },
}

export const PRIMARY_NAV: SiteLink[] = (['about', 'work', 'services', 'contact'] as const).map((id) => ({
  label: id,
  to: PAGES[id].path,
}))

export const pageFromPath = (pathname: string): PageId => {
  const path = pathname.replace(/\/+$/, '') || '/'
  return (Object.keys(PAGES) as PageId[]).find((id) => PAGES[id].path === path) ?? 'index'
}
