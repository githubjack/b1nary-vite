import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import markInk from '../../../assets/images/brand/binary-mark-ink.svg'
import markWhite from '../../../assets/images/brand/binary-mark-white.svg'
import { PAGES, PRIMARY_NAV, type PageId } from '../../../assets/ts/site'
import { useNavZones } from '../../../assets/ts/useNavZones'
import DecryptText from '../DecryptText/DecryptText'
import ThemeToggle from '../ThemeToggle/ThemeToggle'

/* Fixed bar: logo (home), theme toggle, "on this page" drop panel with the
   current page's sections, and the four page links. Below 52rem the links sit
   behind a menu button. Styles: assets/css/shared/nav.css. */
export default function Nav({ page }: { page: PageId }) {
  const nav = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const drop = useRef<HTMLDivElement>(null)
  const dropButton = useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)

  useNavZones(nav, page)

  const closeAll = () => {
    setMenuOpen(false)
    setDropOpen(false)
  }

  useEffect(() => {
    const wide = matchMedia('(width >= 52rem)')
    const closeMenu = () => setMenuOpen(false)
    wide.addEventListener('change', closeMenu)
    return () => wide.removeEventListener('change', closeMenu)
  }, [])

  // Escape closes the innermost open panel and hands focus back to its button
  useEffect(() => {
    if (!menuOpen && !dropOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (dropOpen) {
        setDropOpen(false)
        dropButton.current?.focus()
      } else {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    const onPress = (event: PointerEvent) => {
      if (!drop.current?.contains(event.target as Node)) setDropOpen(false)
    }
    addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPress)
    return () => {
      removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPress)
    }
  }, [menuOpen, dropOpen])

  return (
    <header className="nav" ref={nav}>
      <div className="nav-row u-container">
        <Link className="nav-brand" to="/" aria-label="Binary — home" onClick={closeAll}>
          <img className="bn-logo bn-logo--on-light" src={markInk} width="20" height="20" alt="" />
          <img className="bn-logo bn-logo--on-dark" src={markWhite} width="20" height="20" alt="" />
          <span className="nav-word">Binary</span>
        </Link>

        <div className="nav-actions">
          <ThemeToggle />
        </div>

        <button ref={menuButton} className="nav-menu" type="button" aria-expanded={menuOpen} aria-controls="primaryNav" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? 'close' : 'menu'}
        </button>

        <nav className={`nav-links${menuOpen ? ' is-open' : ''}`} id="primaryNav" aria-label="Primary">
          <div
            className="nav-drop"
            ref={drop}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setDropOpen(false)
            }}
          >
            <button ref={dropButton} className="nav-drop-toggle" type="button" aria-expanded={dropOpen} aria-controls="navDropPanel" aria-label="On this page" onClick={() => setDropOpen(!dropOpen)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 6 8 10.5 12.5 6" />
              </svg>
            </button>
            <ul className="nav-drop-panel" id="navDropPanel" role="list">
              {PAGES[page].sections.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} onClick={closeAll}>
                    <DecryptText text={label} on="hover" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {PRIMARY_NAV.map(({ label, to }) => (
            <Link key={to} to={to} aria-current={PAGES[page].path === to ? 'page' : undefined} onClick={closeAll}>
              <DecryptText text={label} on="hover" />
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
