import { useEffect, useRef, useState } from 'react'

/* Multi-select, shown only for a specific enquiry. "All" clears and switches
   off the other four. Disabled inputs aren't sent, so a general enquiry sends
   no services. */
const OPTIONS = [
  { value: 'ux-design', label: 'UX design' },
  { value: 'proof-of-concept', label: 'Proof of concept' },
  { value: 'development', label: 'Development' },
  { value: 'growth', label: 'Growth' },
]

type ServicesSelectProps = { enabled: boolean; picked: string[]; onChange: (next: string[]) => void; error: string | null }

export default function ServicesSelect({ enabled, picked, onChange, error }: ServicesSelectProps) {
  const select = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [wantsOpen, setOpen] = useState(false)
  const open = wantsOpen && enabled
  const all = picked.includes('all')

  useEffect(() => {
    if (!open) return
    const onPress = (event: PointerEvent) => {
      if (!select.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPress)
    return () => document.removeEventListener('pointerdown', onPress)
  }, [open])

  const summary = all ? 'All services' : OPTIONS.filter((o) => picked.includes(o.value)).map((o) => o.label).join(', ')
  const toggle = (value: string) => onChange(picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value])

  return (
    <div className={`cf-reveal${enabled ? ' is-open' : ''}`} id="cf-services-wrap">
      <div className="cf-reveal__inner">
        <div
          className="cf__row cf-select"
          ref={select}
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || !open) return
            setOpen(false)
            trigger.current?.focus()
          }}
        >
          <span className="bn-field__label" id="cf-services-label">Services</span>
          <button
            ref={trigger}
            className="bn-field__input cf-select__trigger"
            id="cf-services-trigger"
            type="button"
            disabled={!enabled}
            aria-expanded={open}
            aria-controls="cf-services-panel"
            aria-labelledby="cf-services-label cf-services-trigger"
            aria-describedby="cf-services-hint"
            aria-invalid={error ? true : undefined}
            onClick={() => setOpen(!open)}
          >
            <span className={`cf-select__value${summary ? '' : ' is-placeholder'}`}>{summary || 'Choose one or more'}</span>
            <svg className="cf-select__chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" /></svg>
          </button>
          <div className={`cf-reveal cf-select__wrap${open ? ' is-open' : ''}`}>
            <div className="cf-reveal__inner">
              <fieldset className="cf-select__panel" id="cf-services-panel">
                <legend className="u-sr-only">Services</legend>
                {OPTIONS.map(({ value, label }) => (
                  <label className={`cf-option${all ? ' is-off' : ''}`} key={value}>
                    <input className="cf-option__input" type="checkbox" name="services" value={value} checked={picked.includes(value)} disabled={!enabled || all} onChange={() => toggle(value)} />
                    <span className="cf-option__box" aria-hidden="true" />
                    <span className="cf-option__text">{label}</span>
                  </label>
                ))}
                <label className="cf-option cf-option--all">
                  <input className="cf-option__input" type="checkbox" name="services" value="all" checked={all} disabled={!enabled} onChange={() => onChange(all ? [] : ['all'])} />
                  <span className="cf-option__box" aria-hidden="true" />
                  <span className="cf-option__text">All <span className="cf-option__note">· clears the others</span></span>
                </label>
              </fieldset>
            </div>
          </div>
          <p className={`bn-field__hint${error ? ' bn-field__hint--error' : ''}`} id="cf-services-hint" aria-live="polite">{error}</p>
        </div>
      </div>
    </div>
  )
}
