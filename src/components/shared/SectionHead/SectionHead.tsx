import type { ReactNode } from 'react'
import DecryptText from '../DecryptText/DecryptText'
import SplitText from '../SplitText/SplitText'

/* Home section head: label and title on the left, body on the right.
   Both halves settle at different speeds on scroll (see useScrollScenes). */
export function SplitSectionHead({ label, title, children, aside }: { label: string; title: ReactNode; children: ReactNode; aside?: ReactNode }) {
  const body = <p className={`bn-section-head__body${aside ? '' : ' split-b'}`}>{children}</p>
  return (
    <header className="bn-section-head u-container">
      <div className="split-a">
        <span className="bn-label">
          <DecryptText text={label} />
        </span>
        <SplitText as="h2" whole className="bn-section-head__title">
          {title}
        </SplitText>
      </div>
      {aside ? (
        <div className="split-b hl-trade-side">
          {aside}
          {body}
        </div>
      ) : (
        body
      )}
    </header>
  )
}

/* Inner-page section head: title on the left, numbered label on the right.
   The page title is the h1 and ends in a square full stop. */
export default function SectionHead({ id, title, label, pageTitle = false }: { id: string; title: ReactNode; label: string; pageTitle?: boolean }) {
  return (
    <header className="sec-head u-container">
      <SplitText as={pageTitle ? 'h1' : 'h2'} className="sec-head__title" id={id}>
        {title}
        {pageTitle && <span className="hero-bit" aria-hidden="true" />}
      </SplitText>
      <p className="bn-label sec-head__label">
        <DecryptText text={label} />
      </p>
    </header>
  )
}
