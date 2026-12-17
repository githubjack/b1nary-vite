import { Fragment } from 'react'

/* Decorative scrolling band: hidden from screen readers, so give the same
   words as real text beside it. Styles: assets/css/shared/marquee.css. */

/** Client names, numbered in binary. The list runs twice for a seamless loop. */
export default function Marquee({ items, paused }: { items: string[]; paused: boolean }) {
  return (
    <div className={`bn-marquee${paused ? ' is-paused' : ''}`}>
      <div className="bn-marquee__track" aria-hidden="true">
        {[0, 1].map((run) =>
          items.map((item, i) => (
            <Fragment key={`${run}-${item}`}>
              <span className="bn-marquee__item">{item}</span>
              <span className="bn-marquee__sep">{(i + 1).toString(2).padStart(2, '0')}</span>
            </Fragment>
          )),
        )}
      </div>
    </div>
  )
}

/** Quiet words split by alternating / and \ separators. */
export function WordMarquee({ words }: { words: string[] }) {
  return (
    <div className="marquee-agent" aria-hidden="true">
      <div className="marquee-agent__track">
        {[0, 1, 2, 3].map((run) => (
          <div className="marquee-agent__item" key={run}>
            <span className="marquee-agent__text">
              {words.map((word, i) => (
                <Fragment key={word}>
                  {i > 0 && ' '}
                  {word} <span className="marquee-agent__sep">{i % 2 ? '\\' : '/'}</span>
                </Fragment>
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
