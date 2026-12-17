import { useRef, useState, type FormEvent } from 'react'
import { sendNetlifyForm, type SendResult } from '../../../assets/ts/netlifyForms'
import Button from '../../shared/Button/Button'
import Reveal from '../../shared/Reveal/Reveal'
import TopicSelect from './TopicSelect'
import './services-journal.css'

const MESSAGES: Record<SendResult | 'invalid', string> = {
  ok: 'You’re on the list.',
  invalid: 'That email doesn’t look right. Check it and try again.',
  error: 'Signup didn’t go through. Try again in a minute.',
  offline: 'You’re offline. Reconnect, then sign up again.',
  timeout: 'That took too long. Check your connection and try again.',
}

/* Signup form, sent to Netlify Forms as "journal". The page owns the topic, so
   a service's journal link can preselect it. */
export default function ServicesJournal({ topic, onTopic }: { topic: string; onTopic: (topic: string) => void }) {
  const email = useRef<HTMLInputElement>(null)
  const [result, setResult] = useState<SendResult | 'invalid' | null>(null)
  const [pending, setPending] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    if (!email.current?.checkValidity()) {
      setResult('invalid')
      email.current?.focus()
      return
    }
    setPending(true)
    setResult(null)
    const sent = await sendNetlifyForm(form)
    setPending(false)
    setResult(sent)
    if (sent === 'ok') {
      form.reset()
      onTopic('everything')
    }
  }

  return (
    <Reveal className="journal" id="journal" tabIndex={-1}>
      <div className="journal__copy">
        <span className="bn-label">The Binary journal</span>
        <h3 className="journal__title">Notes from the Build, Once a Month.</h3>
        <p>Short write-ups on what worked, what didn’t, and the code behind it. No sales emails.</p>
      </div>
      <form className="journal__form" name="journal" method="post" noValidate aria-busy={pending} onSubmit={submit}>
        <input type="hidden" name="form-name" value="journal" />
        <div className="bn-field">
          <label className="bn-field__label" htmlFor="journal-email">Email</label>
          <input
            ref={email}
            className="bn-field__input"
            id="journal-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@studio.com"
            aria-describedby="journal-status"
            aria-invalid={result === 'invalid' || undefined}
            onInput={() => { if (result === 'invalid') setResult(null) }}
          />
        </div>
        <TopicSelect value={topic} onChange={onTopic} />
        <div className="journal__trap" aria-hidden="true">
          <label htmlFor="journal-company">Company</label>
          <input id="journal-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <Button variant="signal" arrow type="submit" disabled={pending}>{pending ? 'Signing up' : 'Sign up'}</Button>
        <p className={`journal__status bn-field__hint${result && result !== 'ok' ? ' bn-field__hint--error' : ''}`} id="journal-status" role="status" aria-live="polite">
          {result && MESSAGES[result]}
        </p>
      </form>
    </Reveal>
  )
}
