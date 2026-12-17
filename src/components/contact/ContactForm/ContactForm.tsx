import { useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { sendNetlifyForm, type SendResult } from '../../../assets/ts/netlifyForms'
import { EMAIL } from '../../../assets/ts/site'
import Button from '../../shared/Button/Button'
import ServicesSelect from './ServicesSelect'
import './contact-form.css'

/* Sent to Netlify Forms as "contact". /contact?service=<id> (from the Services
   page) opens it on "specific" with that service ticked. */
const FROM_SERVICES: Record<string, string> = { 'ux-brand': 'ux-design', prototyping: 'proof-of-concept', development: 'development', growth: 'growth', all: 'all' }

type Field = 'name' | 'email' | 'services' | 'message'
const ERRORS: Record<Field, string> = {
  name: 'Add your name so I know who to reply to.',
  email: 'That email doesn’t look right. Check it and try again.',
  services: 'Pick at least one service, or switch back to general.',
  message: 'Tell me a little about the project.',
}
const STATUS: Record<SendResult, string> = {
  ok: 'Sent. I’ll reply within two working days.',
  error: `That didn’t send. Try again, or email ${EMAIL}.`,
  offline: 'You’re offline. Reconnect, then send again.',
  timeout: 'That took too long. Check your connection and try again.',
}

export default function ContactForm() {
  const [params] = useSearchParams()
  const preset = FROM_SERVICES[params.get('service') ?? '']
  const form = useRef<HTMLFormElement>(null)
  const [specific, setSpecific] = useState(Boolean(preset))
  const [services, setServices] = useState<string[]>(preset ? [preset] : [])
  const [errors, setErrors] = useState<Partial<Record<Field, boolean>>>({})
  const [result, setResult] = useState<SendResult | null>(null)
  const [pending, setPending] = useState(false)

  const clearError = (field: Field) => setErrors((old) => (old[field] ? { ...old, [field]: false } : old))

  const validate = (el: HTMLFormElement) => {
    const name = el.elements.namedItem('name') as HTMLInputElement
    const email = el.elements.namedItem('email') as HTMLInputElement
    const message = el.elements.namedItem('message') as HTMLTextAreaElement
    const checks: [Field, boolean, HTMLElement | null][] = [
      ['name', name.value.trim() !== '', name],
      ['email', email.value.trim() !== '' && email.checkValidity(), email],
      ['services', !specific || services.length > 0, document.getElementById('cf-services-trigger')],
      ['message', message.value.trim() !== '', message],
    ]
    const failed = checks.filter(([, ok]) => !ok)
    setErrors(Object.fromEntries(failed.map(([field]) => [field, true])))
    failed[0]?.[2]?.focus()
    return failed.length === 0
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const el = event.currentTarget
    if (pending) return
    setResult(null)
    if (!validate(el)) return
    setPending(true)
    const sent = await sendNetlifyForm(el)
    setPending(false)
    setResult(sent)
    if (sent === 'ok') {
      el.reset()
      setSpecific(false)
      setServices([])
    }
  }

  const hint = (field: Field) => ({
    className: `bn-field__hint${errors[field] ? ' bn-field__hint--error' : ''}`,
    id: `cf-${field}-hint`,
    children: errors[field] ? ERRORS[field] : null,
  })

  return (
    <form className="cf" id="contact-form" ref={form} name="contact" method="post" noValidate tabIndex={-1} aria-busy={pending} onSubmit={submit}>
      <input type="hidden" name="form-name" value="contact" />
      <input type="hidden" name="enquiry-type" value={specific ? 'specific' : 'general'} />

      <div className="cf__row cf__row--pair">
        <div className="bn-field">
          <label className="bn-field__label" htmlFor="cf-name">Name</label>
          <input className="bn-field__input" id="cf-name" name="name" type="text" autoComplete="name" required placeholder="Your name" aria-describedby="cf-name-hint" aria-invalid={errors.name || undefined} onInput={() => clearError('name')} />
          <p {...hint('name')} />
        </div>
        <div className="bn-field">
          <label className="bn-field__label" htmlFor="cf-email">Email</label>
          <input className="bn-field__input" id="cf-email" name="email" type="email" autoComplete="email" required placeholder="you@studio.com" aria-describedby="cf-email-hint" aria-invalid={errors.email || undefined} onInput={() => clearError('email')} />
          <p {...hint('email')} />
        </div>
      </div>

      <div className="cf__row cf__mode">
        <span className="bn-field__label" id="cf-mode-label">Enquiry</span>
        <button
          className="bn-toggle cf__toggle"
          id="cf-mode"
          type="button"
          role="switch"
          aria-checked={specific}
          aria-labelledby="cf-mode-label cf-mode-side-0 cf-mode-side-1"
          aria-describedby="cf-mode-hint"
          onClick={() => {
            setSpecific(!specific)
            clearError('services')
          }}
        >
          <span className="bn-toggle__side" id="cf-mode-side-0">General</span>
          <span className="bn-toggle__track"><span className="bn-toggle__knob" /></span>
          <span className="bn-toggle__side" id="cf-mode-side-1">Specific</span>
        </button>
        <p className="bn-field__hint" id="cf-mode-hint">
          {specific ? 'Switch back to general for anything else.' : 'Switch to specific to pick the services you need.'}
        </p>
      </div>

      <ServicesSelect
        enabled={specific}
        picked={services}
        onChange={(next) => {
          setServices(next)
          clearError('services')
        }}
        error={errors.services ? ERRORS.services : null}
      />

      <div className="cf__row bn-field">
        <label className="bn-field__label" htmlFor="cf-message">Your enquiry</label>
        <textarea className="bn-field__input cf__message" id="cf-message" name="message" rows={6} required placeholder="What are you building, and what do you need from me?" aria-describedby="cf-message-hint" aria-invalid={errors.message || undefined} onInput={() => clearError('message')} />
        <p {...hint('message')} />
      </div>

      {/* Spam trap: off screen for people, still in the form for bots */}
      <div className="cf__trap" aria-hidden="true">
        <label htmlFor="cf-company">Company</label>
        <input id="cf-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="cf__row cf__send">
        <Button variant="signal" arrow type="submit" disabled={pending}>{pending ? 'Sending' : 'Send'}</Button>
        <p className={`bn-field__hint cf__status${result === 'ok' ? ' is-ok' : result ? ' bn-field__hint--error' : ''}`} role="status" aria-live="polite">
          {result && STATUS[result]}
        </p>
      </div>
    </form>
  )
}
