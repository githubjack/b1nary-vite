import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { PAGES, pageFromPath, type PageId } from './site'

/* Puts the current page on <html>: data-page scopes page-tuned tokens and
   styles, data-tint marks the inner pages. index.html sets the same values
   before first paint; this keeps them right as the route changes. */
export function usePage(): PageId {
  const page = pageFromPath(useLocation().pathname)

  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.page = page
    root.toggleAttribute('data-tint', page !== 'index')
    document.title = PAGES[page].title
    document.querySelector('meta[name="description"]')?.setAttribute('content', PAGES[page].description)
  }, [page])

  return page
}
