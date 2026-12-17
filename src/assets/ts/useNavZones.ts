import { useEffect, type RefObject } from 'react'

/* While a section marked data-nav-zone="dark | whos | band" sits under the
   fixed nav, the nav gets .is-over-<zone> and nav.css recolours it.
   Trigger: a 1px line across the nav's middle. The margins depend on the nav
   height and viewport, so the observer is rebuilt on resize and per page. */
const ZONES = ['dark', 'whos', 'band'] as const

export function useNavZones(navRef: RefObject<HTMLElement | null>, page: string) {
  useEffect(() => {
    const nav = navRef.current
    const sections = [...document.querySelectorAll<HTMLElement>('[data-nav-zone]')]
    if (!nav) return
    const clear = () => ZONES.forEach((zone) => nav.classList.remove(`is-over-${zone}`))
    if (!sections.length) return clear()

    const over = new Set<Element>()
    let observer: IntersectionObserver | undefined
    let timer = 0

    const watch = () => {
      observer?.disconnect()
      over.clear()
      const mid = Math.round(nav.getBoundingClientRect().height / 2)
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? over.add(e.target) : over.delete(e.target)))
          ZONES.forEach((zone) => {
            const on = [...over].some((el) => (el as HTMLElement).dataset.navZone === zone)
            nav.classList.toggle(`is-over-${zone}`, on)
          })
        },
        { rootMargin: `${-mid}px 0px ${mid + 1 - innerHeight}px 0px`, threshold: 0 },
      )
      sections.forEach((section) => observer?.observe(section))
    }
    const onResize = () => {
      clearTimeout(timer)
      timer = window.setTimeout(watch, 150)
    }

    watch()
    addEventListener('resize', onResize, { passive: true })
    return () => {
      observer?.disconnect()
      clearTimeout(timer)
      removeEventListener('resize', onResize)
      clear()
    }
  }, [navRef, page])
}
