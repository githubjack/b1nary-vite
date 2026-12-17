import { useRef } from 'react'
import type { CSSVars } from '../../../assets/ts/env'
import CodeRain from '../../shared/CodeRain/CodeRain'
import Reveal from '../../shared/Reveal/Reveal'
import { SplitSectionHead } from '../../shared/SectionHead/SectionHead'
import Outline from '../../shared/SplitText/Outline'
import { usePillarCards } from './usePillarCards'
import './index-pillars.css'

const PILLARS = [
  {
    id: 'design', index: '01', glyph: 'DF', tone: 'ink', scale: 'fine',
    sides: ['Design', 'Functionality'], short: ['Design', 'Function'], joiner: 'and',
    copy: 'A site doesn’t have to be boring to be fast. You get bespoke visual storytelling with lightning-fast load speeds.',
  },
  {
    id: 'templates', index: '10', glyph: 'TC', tone: 'paper', scale: 'medium',
    sides: ['Templates', 'Custom code'], short: ['Templates', 'Custom'], joiner: 'or',
    copy: 'No restrictive themes or rigid templates. Your site is built to match your brand’s identity exactly — nothing borrowed, nothing bolted on.',
  },
  {
    id: 'devices', index: '11', glyph: 'DM', tone: 'ink', scale: 'coarse',
    sides: ['Desktop', 'Mobile'], short: ['Desktop', 'Mobile'], joiner: 'and',
    copy: 'Designed mobile-first, perfected at every viewport. Flawless on the phone in a client’s pocket and the monitor on their desk.',
  },
]

function Ruler({ scale, ends }: { scale: string; ends: string[] }) {
  return (
    <div className={`pillar-pair hl-ruler hl-ruler--${scale}`} aria-hidden="true">
      <div className="hl-ruler__labels">
        <span>{ends[0]}</span>
        <span className="hl-ruler__readout">1+1</span>
        <span>{ends[1]}</span>
      </div>
      <div className="hl-ruler__scale">
        <span className="hl-ruler__band" />
        <span className="hl-ruler__mark hl-ruler__mark--a" />
        <span className="hl-ruler__mark hl-ruler__mark--b" />
      </div>
      <div className="hl-ruler__nums">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} style={{ '--i': i } as CSSVars}>{i.toString(2)}</span>
        ))}
      </div>
    </div>
  )
}

export default function IndexPillars() {
  const list = useRef<HTMLOListElement>(null)
  usePillarCards(list)

  return (
    <section className="pillars" id="pillars" data-split="">
      <SplitSectionHead
        label="01 — no trade-offs"
        title={<>Most projects force a choice. We don’t take <Outline>o</Outline>ne.</>}
        aside={
          <div className="hl-trade-rain" aria-hidden="true">
            <CodeRain themed />
            <span className="hl-trade-rain__state">state_0</span>
          </div>
        }
      >
        “Without compromise” isn’t a tagline — it’s three decisions most agencies make for you, quietly, halfway through the build. Here’s what we refuse to
        trade.
      </SplitSectionHead>

      <ol className="pillar-list u-container" ref={list}>
        {PILLARS.map(({ id, index, glyph, tone, scale, sides, short, joiner, copy }) => (
          <Reveal as="li" className="pillar" key={id}>
            <div className="pillar-row" tabIndex={0} role="group" aria-labelledby={`pillar-${id}-title`} aria-describedby={`pillar-${id}-copy`}>
              <span className="pillar-row__labels" aria-hidden="true">
                <span className="bn-label">{short.join(' · ')}</span>
                <span className="bn-label pillar-row__index">{index}</span>
              </span>
              <h3 className="pillar-title" id={`pillar-${id}-title`}>
                {sides[0]} <span className="u-sr-only">{joiner}</span><span aria-hidden="true">/</span> {sides[1]}
              </h3>
            </div>
            <div className={`pillar-card pillar-card--${tone}`}>
              <div className="pillar-card__head" aria-hidden="true">
                <span className="pillar-card__index">{index}</span>
                <span className="pillar-card__signal" />
              </div>
              <Ruler scale={scale} ends={short} />
              <span className="pillar-card__mark" aria-hidden="true">
                <span className="pillar-card__glyph">{glyph}</span>
              </span>
              <div className="pillar-body">
                <p className="pillar-card__title" aria-hidden="true">{sides.join(' / ')}</p>
                <p id={`pillar-${id}-copy`}>{copy}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}
