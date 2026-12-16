import { EMAIL, GITHUB_URL, LINKEDIN_URL } from '../../../assets/ts/site'
import Reveal from '../../shared/Reveal/Reveal'
import './contact-social.css'

const GITHUB_ICON =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'
const LINKEDIN_ICON =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'
const MAIL_ICON = 'M1 2h10v1H1zM1 3h1v7H1zM10 3h1v7h-1zM1 9h10v1H1zM2 3h1v1H2zM3 4h1v1H3zM4 5h1v1H4zM5 6h2v1H5zM7 5h1v1H7zM8 4h1v1H8zM9 3h1v1H9z'

const LINKS = [
  { label: 'GitHub', href: GITHUB_URL, icon: GITHUB_ICON },
  { label: 'LinkedIn', href: LINKEDIN_URL, icon: LINKEDIN_ICON },
  { label: `Email ${EMAIL}`, href: `mailto:${EMAIL}`, icon: MAIL_ICON, pixel: true },
]

export default function ContactSocial() {
  return (
    <Reveal className="social u-container" id="elsewhere">
      <span className="bn-label social__label">Elsewhere</span>
      <ul className="social__list" role="list">
        {LINKS.map(({ label, href, icon, pixel }) => (
          <li key={label}>
            <a className="social__link" href={href} rel="me noopener" aria-label={label}>
              <svg className={`social__icon${pixel ? ' social__icon--pixel' : ''}`} viewBox={pixel ? '0 0 12 12' : '0 0 24 24'} aria-hidden="true">
                <path d={icon} />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}
