import type { ReactNode } from 'react'

/** The letter in a display title that is drawn as an outline. */
export default function Outline({ children }: { children: ReactNode }) {
  return <span className="hl-outline">{children}</span>
}
