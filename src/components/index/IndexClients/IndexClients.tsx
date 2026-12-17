import { useState } from 'react'
import Marquee from '../../shared/Marquee/Marquee'
import PixelScatter from '../../shared/PixelScatter/PixelScatter'
import './index-clients.css'

const CLIENTS = [
  'Activision', 'Kiss FM', 'HarperCollins', 'New Musical Express', 'Euromoney', 'National Express', 'McDonald’s', 'HSBC', 'First Direct',
  'Sky Player', 'Sandoz', 'Nissan', 'Wrigley’s', 'Expedia', 'PlayStation', 'Cheltenham & Gloucester', 'AIB', 'Ogilvy & Mather', 'Philips',
  'Bestinvest', 'Razorfish', 'VCCP', 'TBWA', 'TUI', 'National Archives',
]

export default function IndexClients() {
  const [paused, setPaused] = useState(false)
  return (
    <section className="clients" id="clients" aria-labelledby="clients-title">
      <div className="u-container clients-head">
        <span className="bn-label" id="clients-title">Trusted by brands &amp; agencies</span>
        <button className="bn-btn marquee-toggle" type="button" aria-pressed={paused} aria-label="Pause the client names" onClick={() => setPaused(!paused)}>
          {paused ? 'play' : 'pause'}
        </button>
      </div>
      <div className="hl-glass-wrap">
        <div className="hl-glass-bed" data-px-corner="" aria-hidden="true">
          <PixelScatter seed="clients-bed" corners={['tl', 'br']} />
        </div>
        <div className="hl-glass">
          <ul className="u-sr-only">
            {CLIENTS.map((name) => <li key={name}>{name}</li>)}
          </ul>
          <Marquee items={CLIENTS} paused={paused} />
        </div>
      </div>
    </section>
  )
}
