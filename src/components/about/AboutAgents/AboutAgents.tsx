import { useState } from 'react'
import type { CSSVars } from '../../../assets/ts/env'
import { AGENTS } from './agents'
import './about-agents.css'

type Agent = (typeof AGENTS)[number]

/* Shows the service icon at rest and the avatar on hover, focus or press.
   Motion: opacity 1 ↔ 0, scale 1 ↔ 0.8, 250ms, cubic-bezier(0.4, 0, 0.2, 1);
   incoming glyph z 1, outgoing z 0. */
function GlyphSwap({ name, role, avatar, icon }: Agent) {
  const [pressed, setPressed] = useState(false)
  return (
    <button className="agent__glyphs" type="button" aria-pressed={pressed} aria-label={`${name}: swap ${role} icon and avatar`} onClick={() => setPressed(!pressed)}>
      <svg className="agent__avatar" viewBox="0 0 12 12" aria-hidden="true"><path d={avatar} /></svg>
      <svg className="agent__icon" viewBox="0 0 12 12" aria-hidden="true"><path d={icon} /></svg>
    </button>
  )
}

export default function AboutAgents() {
  return (
    <div className="agents">
      <h3 className="bn-label agents__label">Site agents · {AGENTS.length}</h3>
      <ul className="agents__stack" role="list">
        {AGENTS.map((agent, i) => (
          <li className="agent" key={agent.id} style={{ '--i': i } as CSSVars}>
            <article className="agent__card bn-card" aria-labelledby={`agent-${agent.id}`}>
              <div className="bn-card__head">
                <span className="bn-card__index">{agent.index}</span>
                <GlyphSwap {...agent} />
              </div>
              <h4 className="agent__name" id={`agent-${agent.id}`}>
                {agent.name} <code className="agent__skill">{agent.skill}</code>
              </h4>
              <p className="agent__desc">{agent.desc}</p>
              <dl className="agent__meta">
                <div>
                  <dt className="bn-label">Department</dt>
                  <dd className="bn-label bn-label--on">{agent.department}</dd>
                </div>
                <div>
                  <dt className="bn-label">Availability</dt>
                  <dd className="bn-label bn-label--on"><span className="bn-dot" aria-hidden="true" /> Always</dd>
                </div>
              </dl>
            </article>
          </li>
        ))}
      </ul>
    </div>
  )
}
