import { useCallback, useEffect, useRef, useState } from 'react'
import type { Project } from '../WorkProjectList/projects'
import './work-mockup-dialog.css'

/* One preview window for every project. The iframe loads on open with a clean
   history and unloads after closing; the bar mirrors its address and drives
   back, forward and reload. Esc, the close button or the backdrop close it and
   focus returns to the thumbnail (native <dialog>). */
type FrameNavigation = EventTarget & { canGoBack: boolean; canGoForward: boolean }

export default function WorkMockupDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [shown, setShown] = useState<Project | null>(null) // stays through the exit transition
  const [address, setAddress] = useState('')
  const [can, setCan] = useState({ back: false, forward: false })

  useEffect(() => {
    if (project) {
      setShown(project)
      setAddress(project.mockup)
      setCan({ back: false, forward: false })
      dialog.current?.showModal()
      return
    }
    const timer = setTimeout(() => setShown(null), 200)
    return () => clearTimeout(timer)
  }, [project])

  const frameWindow = () => frame.current?.contentWindow as (Window & { navigation?: FrameNavigation }) | null

  const sync = useCallback(() => {
    const win = frameWindow()
    if (!win) return
    try {
      setAddress(win.location.pathname + win.location.hash)
    } catch {
      /* the visitor followed a link to another site: keep the last address */
    }
    const nav = win.navigation
    setCan(nav ? { back: nav.canGoBack, forward: nav.canGoForward } : { back: true, forward: true })
  }, [])

  const onLoad = () => {
    sync()
    try {
      frameWindow()?.navigation?.addEventListener('currententrychange', sync) // in-page anchors
    } catch {
      /* another site: nothing to listen to */
    }
  }

  const title = shown ? `Live mockup — ${shown.title}` : 'Live mockup'
  return (
    <dialog
      className="mockup"
      id="mockup"
      ref={dialog}
      aria-labelledby="mockup-title"
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}
    >
      <div className="mockup__bar">
        <span className="mockup__dots" aria-hidden="true"><span /><span /><span /></span>
        <div className="mockup__nav">
          <button className="mockup__btn" type="button" aria-label="Back" disabled={!can.back} onClick={() => frameWindow()?.history.back()}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
          </button>
          <button className="mockup__btn" type="button" aria-label="Forward" disabled={!can.forward} onClick={() => frameWindow()?.history.forward()}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
          </button>
          <button className="mockup__btn" type="button" aria-label="Reload" onClick={() => frameWindow()?.location.reload()}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12.5 8a4.5 4.5 0 1 1-1.3-3.2M12.5 3v2.5H10" /></svg>
          </button>
        </div>
        <p className="mockup__url"><span className="u-sr-only">Address: </span><span>{address}</span></p>
        <h2 className="u-sr-only" id="mockup-title">{title}</h2>
        <a className="mockup__btn" href={address || undefined} target="_blank" rel="noopener" aria-label="Open in a new tab">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V13H3V5h3.5" /></svg>
        </a>
        <button className="mockup__btn mockup__close" type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
        </button>
      </div>
      {shown && <iframe key={shown.id} ref={frame} className="mockup__frame" title={title} src={shown.mockup} onLoad={onLoad} />}
    </dialog>
  )
}
