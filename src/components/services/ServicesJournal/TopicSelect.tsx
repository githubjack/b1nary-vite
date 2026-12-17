import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

/* Topic dropdown drawn as the nav's drop panel: a button and a listbox, with
   a hidden input carrying the value the form sends.
   Keys: Enter / Space / ↓ / ↑ open; ↑ ↓ Home End move; Enter / Space pick;
   Esc / Tab close; a letter jumps to the next match.
   Motion: opacity 0 → 1, translate 0 −0.5rem → 0 0, chevron rotates 180deg,
   240ms (--dur-move), --ease-out; panel z 60. */
const TOPICS = [
  { value: 'everything', label: 'Everything' },
  { value: 'ux-brand', label: 'UX & brand' },
  { value: 'prototyping', label: 'Prototyping' },
  { value: 'development', label: 'Development' },
  { value: 'growth', label: 'Growth' },
]

export default function TopicSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const selected = Math.max(0, TOPICS.findIndex((t) => t.value === value))
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(selected)

  useEffect(() => {
    if (!open) return
    list.current?.focus({ preventScroll: true })
    const onPress = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPress)
    return () => document.removeEventListener('pointerdown', onPress)
  }, [open])

  const show = () => {
    setActive(selected)
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
    button.current?.focus({ preventScroll: true })
  }
  const pick = (i: number) => {
    onChange(TOPICS[i].value)
    close()
  }

  const onListKey = (event: KeyboardEvent) => {
    const count = TOPICS.length
    const { key } = event
    if (key === 'Tab') return setOpen(false)
    if (key.length === 1 && /\S/.test(key)) {
      const hit = TOPICS.findIndex((_, s) => TOPICS[(active + s + 1) % count].label.toLowerCase().startsWith(key.toLowerCase()))
      if (hit > -1) setActive((active + hit + 1) % count)
      return
    }
    const actions: Record<string, () => void> = {
      ArrowDown: () => setActive((active + 1) % count),
      ArrowUp: () => setActive((active - 1 + count) % count),
      Home: () => setActive(0),
      End: () => setActive(count - 1),
      Enter: () => pick(active),
      ' ': () => pick(active),
      Escape: close,
    }
    if (!actions[key]) return
    event.preventDefault()
    actions[key]()
  }

  return (
    <div className="bn-field">
      <label className="bn-field__label" id="journal-topic-label" htmlFor="journal-topic-button">Topic</label>
      <input type="hidden" name="topic" value={TOPICS[selected].value} />
      <div className="hl-select" ref={wrap}>
        <button
          ref={button}
          className="bn-field__input hl-select__button"
          id="journal-topic-button"
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls="journal-topic-list"
          aria-labelledby="journal-topic-label journal-topic-button"
          onClick={() => (open ? close() : show())}
          onKeyDown={(event) => {
            if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
            event.preventDefault()
            show()
          }}
        >
          <span className="hl-select__value">{TOPICS[selected].label}</span>
          <svg className="hl-select__chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" /></svg>
        </button>
        <ul
          ref={list}
          className="hl-select__panel"
          id="journal-topic-list"
          role="listbox"
          tabIndex={-1}
          aria-labelledby="journal-topic-label"
          aria-activedescendant={open ? `journal-topic-${TOPICS[active].value}` : undefined}
          onKeyDown={onListKey}
          onBlur={(event) => { if (!wrap.current?.contains(event.relatedTarget)) setOpen(false) }}
        >
          {TOPICS.map((topic, i) => (
            <li
              key={topic.value}
              id={`journal-topic-${topic.value}`}
              className={`hl-select__option${i === active ? ' is-active' : ''}`}
              role="option"
              aria-selected={i === selected}
              onPointerMove={() => setActive(i)}
              onClick={() => pick(i)}
            >
              {topic.label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
