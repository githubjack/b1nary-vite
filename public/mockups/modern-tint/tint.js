/* ========================================================================
   MODERN TINT — tone panel
   Swaps --tone (the paper colour) live. The choice is remembered per browser;
   ?tone=fffdf7 in the URL picks one directly (used for the PNG renders).
   ======================================================================== */
(() => {
  const TONES = [
    { hex: '#FFFDF7', name: 'Warm Ivory', note: 'Inviting and friendly — health, lifestyle, creative.' },
    { hex: '#FAF9F6', name: 'Eggshell', note: 'Classic neutral; gentle warmth, never yellow.' },
    { hex: '#FDFBF7', name: 'Soft Linen', note: 'Delicate and cozy; organic, premium.' },
    { hex: '#F4F1EA', name: 'Warm Alabaster', note: 'Deeper cream; holds structure for cards and sections.' },
    { hex: '#F5F5F0', name: 'Current', note: 'The design system’s paper today, for comparison.' },
  ];
  const KEY = 'binary-tone';
  const root = document.documentElement;

  const fromUrl = new URLSearchParams(location.search).get('tone');
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}
  const pick = (hex) => TONES.find((t) => t.hex.toLowerCase() === `#${String(hex ?? '').replace('#', '')}`.toLowerCase());
  let current = pick(fromUrl) ?? pick(saved) ?? TONES[0];

  const apply = (tone) => {
    current = tone;
    root.style.setProperty('--tone', tone.hex);
    root.dataset.tone = tone.name;
    const note = document.querySelector('.tone-panel__note');
    if (note) note.textContent = tone.note;
    try { localStorage.setItem(KEY, tone.hex); } catch {}
  };
  apply(current); // before first paint of the body (script runs in <head>)

  const build = () => {
    const panel = document.createElement('aside');
    panel.className = 'tone-panel';
    panel.setAttribute('aria-label', 'Paper tone test panel');
    panel.innerHTML = `
      <div class="tone-panel__head">
        <span class="tone-panel__title" id="tone-title">Paper tone</span>
        <button class="tone-panel__toggle" type="button" aria-expanded="true">hide</button>
      </div>
      <fieldset class="tone-panel__list" aria-labelledby="tone-title">
        ${TONES.map((t, i) => `
          <label class="tone-option">
            <input type="radio" name="tone" value="${t.hex}" ${t === current ? 'checked' : ''}>
            <span class="tone-option__chip" style="background:${t.hex}"></span>
            <span class="tone-option__name">${t.name}</span>
            <span class="tone-option__hex">${t.hex}</span>
          </label>`).join('')}
      </fieldset>
      <p class="tone-panel__note">${current.note}</p>`;
    document.body.append(panel);

    panel.addEventListener('change', (e) => {
      const tone = pick(e.target.value);
      if (tone) apply(tone);
    });

    const toggle = panel.querySelector('.tone-panel__toggle');
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'hide' : 'tone';
      panel.toggleAttribute('data-collapsed', !open);
    });

    if (new URLSearchParams(location.search).has('nopanel')) panel.hidden = true;
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
