import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { prefersReducedMotion } from './env'

/* Scrolling and focus for internal links.
   Same page: glide to the section (or the top). New page: jump straight
   there. Back / forward without a hash keeps the browser's own position. */
export function useScrollToHash() {
  const { pathname, hash, key } = useLocation()
  const action = useNavigationType()
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    const firstLoad = lastPath.current === null
    const samePage = lastPath.current === pathname
    lastPath.current = pathname

    const behavior: ScrollBehavior = samePage && !prefersReducedMotion() ? 'smooth' : 'instant'
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null

    if (target) {
      target.scrollIntoView({ behavior, block: 'start' })
      if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true })
    } else if (action !== 'POP') {
      scrollTo({ top: 0, behavior })
    }
    // A new page: move focus to it, so keyboard and screen-reader users follow.
    if (!firstLoad && !samePage && !target) document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname, hash, key, action])
}
