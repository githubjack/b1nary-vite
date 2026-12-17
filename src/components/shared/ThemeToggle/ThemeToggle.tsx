import { useState } from 'react'
import { flushSync } from 'react-dom'
import { prefersReducedMotion } from '../../../assets/ts/env'

/* 0 = dark (canvas), 1 = light (cream). One saved choice for the whole site;
   index.html applies it before first paint.
   Motion: the new state wipes in from its own side, 640ms (--dur-scene),
   --ease-out, through a view transition. Styles: assets/css/shared/toggle.css. */
const THEME_KEY = 'binary-theme'

export default function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme !== 'dark')

  const flip = () => {
    const root = document.documentElement
    const next = !light
    const apply = () => {
      root.dataset.theme = next ? 'light' : 'dark'
      flushSync(() => setLight(next))
      try {
        localStorage.setItem(THEME_KEY, root.dataset.theme)
      } catch {
        /* private mode: the choice lasts for this visit */
      }
    }
    if (prefersReducedMotion() || !document.startViewTransition) return apply()

    // A second click mid-wipe skips the first; only the latest clears the flag
    const target = next ? '1' : '0'
    root.dataset.switchTo = target
    document.startViewTransition(apply).finished.finally(() => {
      if (root.dataset.switchTo === target) delete root.dataset.switchTo
    })
  }

  return (
    <button className="bn-toggle theme-toggle" type="button" role="switch" aria-checked={light} aria-label="Colour mode: dark (0) or light (1)" onClick={flip}>
      <span className="bn-toggle__side">0</span>
      <span className="bn-toggle__track">
        <span className="bn-toggle__knob" />
      </span>
      <span className="bn-toggle__side">1</span>
    </button>
  )
}
