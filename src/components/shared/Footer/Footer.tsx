import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { prefersReducedMotion } from '../../../assets/ts/env'
import type { PageId, SiteLink } from '../../../assets/ts/site'
import DecryptText from '../DecryptText/DecryptText'

const HOME_LINKS: SiteLink[] = [
  { label: 'approach', to: '#pillars' },
  { label: 'services', to: '/services' },
  { label: 'manifesto', to: '#manifesto' },
  { label: 'clients', to: '#clients' },
  { label: 'contact', to: '/contact' },
]
const INNER_LINKS: SiteLink[] = [
  { label: 'pillars', to: '/#pillars' },
  { label: 'services', to: '/services' },
  { label: 'work', to: '/work#work' },
  { label: 'experience', to: '/about#experience' },
  { label: 'contact', to: '/contact' },
]

/* Hidden until half a screen down, then a smooth return to the top. */
function BackToTop() {
  const [hidden, setHidden] = useState(true)
  useEffect(() => {
    const sync = () => setHidden(scrollY < innerHeight * 0.5)
    addEventListener('scroll', sync, { passive: true })
    sync()
    return () => removeEventListener('scroll', sync)
  }, [])
  return (
    <a
      className={`bn-btn to-top${hidden ? ' is-hidden' : ''}`}
      href="#main"
      aria-label="Back to top"
      onClick={(event) => {
        event.preventDefault()
        scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
        document.getElementById('main')?.focus({ preventScroll: true })
      }}
    >
      <span className="bn-btn__bit" aria-hidden="true">↑</span>Back to top
    </a>
  )
}

/* Reversed against the page in both themes. Styles: assets/css/shared/footer.css. */
export default function Footer({ page }: { page: PageId }) {
  const home = page === 'index'
  return (
    <footer className="footer">
      <div className="u-container footer-row">
        <p className="footer-tag">
          {home
            ? 'Build without compromise. Bespoke web design and digital identity for brands that demand excellence.'
            : 'One designer-developer, from first sketch to deploy.'}
        </p>
        <nav className="footer-links" aria-label="Footer">
          {(home ? HOME_LINKS : INNER_LINKS).map(({ label, to }) => (
            <Link key={to} to={to}>
              <DecryptText text={label} on="hover" />
            </Link>
          ))}
        </nav>
      </div>
      <p className="footer-word" aria-hidden="true">BINARY</p>
      <div className="u-container footer-base">
        <span>© {new Date().getFullYear()} Binary</span>
        {!home && <BackToTop />}
        <span className="bn-label">
          <span className="bn-dot" />State: 1 — available for new work
        </span>
      </div>
    </footer>
  )
}
