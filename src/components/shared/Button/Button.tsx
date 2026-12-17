import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/* Pill button. variant="signal" is the filled call to action, "ghost" the
   outline. arrow adds the round disc with the arrow.
   to: internal route or #section · href: mailto / external · neither: a real
   <button>. Styles: assets/css/shared/button.css. */
type ButtonProps = {
  children: ReactNode
  variant?: 'signal' | 'ghost'
  arrow?: boolean
  to?: string
  href?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}

export default function Button({ children, variant, arrow = false, to, href, type = 'button', disabled }: ButtonProps) {
  const className = `bn-btn${variant ? ` bn-btn--${variant}` : ''}`
  const content = (
    <>
      {children}
      {arrow && (
        <span className="bn-btn__bit" aria-hidden="true">
          <svg className="bn-btn__arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 8h9.5M8.5 4l4 4-4 4" />
          </svg>
        </span>
      )}
    </>
  )
  if (to) return <Link className={className} to={to}>{content}</Link>
  if (href) return <a className={className} href={href}>{content}</a>
  return <button className={className} type={type} disabled={disabled}>{content}</button>
}
