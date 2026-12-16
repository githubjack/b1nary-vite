/* ========================================================================
   Home · Hola — binary code rain in the intro's blue (state 0) panel.
   A Canvas2D take on "Amber ASCII Code Rain" (21st.dev), re-coloured to the
   Hola system: electric-blue ground #1A33FF, deep-blue shadows #0B1BA6,
   cream glyphs #F2F0EC, set in Departure Mono (--font-pixel).

   Pipeline (from the effect's recipe):
   1. Source: a procedural "waves" field (speed 14, zoom 50) gives each cell a
      luminance, contrast 115 — it brightens and dims the rain.
   2. Grid: 14px cells. Each column runs a falling head with a fading trail
      ("matrix" mode); glyphs are binary 0/1 with a few code symbols.
   3. Colour: monochrome in the tint (cream), alpha from trail × field.
   4. Animation: shimmer — ±15% brightness and random glyph swaps (animSpeed 40).
   5. Post: bloom on the heads (30%), scan lines (30%).
   Runs on every canvas.hl-rain: the intro's blue panel (paused once the
   panels slide away, --p ≥ 1) and the "No trade-offs" side panel (runs only
   while on screen). Paused when the tab is hidden; one still frame when
   motion is reduced. Motion spec: ../MOTION.md → Hola (code rain).
   ======================================================================== */
(() => {
  // themed: in light mode (State_1) the canvas is see-through and the glyphs
  // take the canvas element's own CSS colour (--ink-muted, #4b5563)
  const mount = (canvas, panel, onScreen, { themed = false } = {}) => {
  const ctx = canvas.getContext('2d', { alpha: themed });
  if (!ctx) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- parameters (from the effect, mapped to the design system) ---- */
  const CELL = 14;                      // cellSize
  // colours come from the palette primitives in index-hola.css
  const css = getComputedStyle(document.documentElement);
  const hex = (name, fallback) => (css.getPropertyValue(name).trim() || fallback);
  const rgbOf = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const rgbOfCss = (c) => (c.match(/[\d.]+/g) || [75, 85, 99]).slice(0, 3).map(Number);   // "rgb(75, 85, 99)"
  const BG = hex('--hl-electric', '#1a33ff');               // bgMode solid: the panel's electric blue
  const GLYPH = rgbOf(hex('--hl-cream', '#f2f0ec'));        // tint (cream), overlayBlend color
  // scan-line tint: optional --hl-rain-scan ("r, g, b"); default deep blue
  const SCAN_RGB = (hex('--hl-rain-scan', '6, 16, 130')).split(',').map(Number);
  const root = document.documentElement;
  // the palette for the current theme: blue ground + cream glyphs, or (themed,
  // light mode) no ground + the canvas's own muted grey
  let pal = null;
  const palette = () => {
    const light = themed && root.dataset.theme !== 'dark';
    pal = light
      ? { bg: null, glyph: rgbOfCss(getComputedStyle(canvas).color), scan: null }
      : { bg: BG, glyph: GLYPH, scan: SCAN_RGB };
    pal.scan ??= pal.glyph;
  };
  palette();
  const CONTRAST = 1.15;                // contrast 115
  const SHIMMER = 0.15;                 // animIntensity 15
  const SPEED = 0.4;                    // animSpeed 40 → rows/s scale
  const SCAN = 0.3;                     // scanLines 30
  const BLOOM = 0.3;                    // bloom 30
  const CHARS = '0101010101101001' + '0110' + '<>/=+*{}[]';  // mostly binary, a little code
  const LEVELS = 10;                    // alpha buckets (one fillStyle per bucket per frame)

  let w = 0, h = 0, dpr = 1, cols = 0, rows = 0, columns = [], grid = [], scanPattern = null;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = () => CHARS[(Math.random() * CHARS.length) | 0];

  const newColumn = (startAbove = true) => ({
    y: startAbove ? -rand(0, rows) : rand(0, rows),   // head row (float)
    speed: rand(6, 14) * SPEED * 2.5,                  // rows per second
    trail: rand(8, 22) | 0,
    wait: 0,                                            // seconds before respawn
  });

  const makeScan = () => {
    // themed, light mode: no scan lines, so the panel stays fully see-through
    if (!pal.bg) { scanPattern = null; return; }
    // scan lines: 1px dark line every 3px, cached as a pattern
    const s = document.createElement('canvas');
    s.width = 1; s.height = 3;
    const sc = s.getContext('2d');
    sc.fillStyle = `rgba(${pal.scan.join(', ')}, ${SCAN * 0.55})`;
    sc.fillRect(0, 2, 1, 1);
    scanPattern = ctx.createPattern(s, 'repeat');
  };

  const resize = () => {
    const r = panel.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = Math.max(1, Math.round(r.width));
    h = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / CELL);
    rows = Math.ceil(h / CELL);
    columns = Array.from({ length: cols }, () => newColumn(false));
    grid = Array.from({ length: cols * rows }, () => ({ ch: pick(), next: rand(0.12, 0.6), phase: rand(0, Math.PI * 2) }));

    makeScan();
  };

  // "waves" source field, 0..1, contrast applied
  const field = (x, y, t) => {
    const nx = x / cols, ny = y / rows;
    let v = 0.5
      + 0.28 * Math.sin(nx * 5.2 + t * 0.22 + Math.sin(ny * 3.1 + t * 0.15))
      + 0.22 * Math.cos(ny * 4.4 - t * 0.17 + nx * 2.3);
    v = (v - 0.5) * CONTRAST + 0.5;
    return Math.min(1, Math.max(0, v));
  };

  const buckets = Array.from({ length: LEVELS }, () => []);
  let last = 0;

  const draw = (now) => {
    const t = now / 1000;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;

    if (pal.bg) { ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, w, h); }
    else ctx.clearRect(0, 0, w, h);                 // themed, light mode: see-through
    buckets.forEach((b) => (b.length = 0));
    const heads = [];

    for (let c = 0; c < cols; c++) {
      const col = columns[c];
      if (col.wait > 0) { col.wait -= dt; continue; }
      col.y += col.speed * dt;
      if (col.y - col.trail > rows) {               // fell off: respawn above after a pause
        Object.assign(col, newColumn(true), { wait: rand(0.3, 2.5) });
        continue;
      }
      const head = Math.floor(col.y);
      for (let k = 0; k < col.trail; k++) {
        const r = head - k;
        if (r < 0 || r >= rows) continue;
        const cell = grid[r * cols + c];
        cell.next -= dt;
        if (cell.next <= 0) { cell.ch = pick(); cell.next = rand(0.12, 0.6); }   // shimmer: glyph swap
        const fade = 1 - k / col.trail;                                          // trail
        const shimmer = 1 + SHIMMER * Math.sin(t * (Math.PI * 2 / 2.4) + cell.phase);
        const a = fade * fade * (0.35 + 0.65 * field(c, r, t)) * shimmer;
        if (k === 0) { heads.push([c, r, cell.ch]); continue; }
        const level = Math.min(LEVELS - 1, Math.max(0, Math.round(a * (LEVELS - 1))));
        if (level > 0) buckets[level].push(c, r, cell.ch);
      }
    }

    ctx.font = `${CELL}px "Departure Mono", "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // trails, batched by alpha level
    for (let l = 1; l < LEVELS; l++) {
      const b = buckets[l];
      if (!b.length) continue;
      ctx.fillStyle = `rgba(${pal.glyph[0]}, ${pal.glyph[1]}, ${pal.glyph[2]}, ${(l / (LEVELS - 1) * 0.75).toFixed(3)})`;
      for (let i = 0; i < b.length; i += 3) ctx.fillText(b[i + 2], b[i] * CELL + CELL / 2, b[i + 1] * CELL + CELL / 2);
    }

    // heads, with bloom
    ctx.save();
    ctx.shadowColor = `rgba(${pal.glyph[0]}, ${pal.glyph[1]}, ${pal.glyph[2]}, ${(pal.bg ? 0.9 : 0.35) * BLOOM / 0.3})`;
    ctx.shadowBlur = 14 * BLOOM / 0.3;
    ctx.fillStyle = `rgb(${pal.glyph[0]}, ${pal.glyph[1]}, ${pal.glyph[2]})`;
    for (const [c, r, ch] of heads) ctx.fillText(ch, c * CELL + CELL / 2, r * CELL + CELL / 2);
    ctx.restore();

    // scan lines
    if (scanPattern) { ctx.fillStyle = scanPattern; ctx.fillRect(0, 0, w, h); }
  };

  /* ---- run loop: only while this canvas's host is on screen ---- */
  let raf = 0;
  const visible = () => onScreen() && !document.hidden;
  const loop = (now) => {
    raf = 0;
    if (!visible()) { last = 0; return; }
    draw(now);
    raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && !reduced && visible()) raf = requestAnimationFrame(loop); };

  const start = () => {
    resize();
    if (reduced) { draw(performance.now() + 4000); return; }   // one still frame
    wake();
  };

  if (themed) {
    new MutationObserver(() => {
      palette(); makeScan();
      if (reduced) draw(performance.now() + 4000); else wake();
    }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }
  (document.fonts?.load(`${CELL}px "Departure Mono"`) ?? Promise.resolve()).finally(start);
  addEventListener('resize', () => { resize(); if (reduced) draw(performance.now() + 4000); }, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  return wake;
  };

  const root = document.documentElement;

  // 1. intro: the blue (state 0) panel, live until the panels slide away
  const hero = document.querySelector('.hero-panel--0');
  const heroCanvas = hero?.querySelector('.hl-rain');
  if (heroCanvas) mount(heroCanvas, hero, () => (parseFloat(root.style.getPropertyValue('--p')) || 0) < 1);

  // 2. "No trade-offs": the panel on the right of the section head, live while in view
  const side = document.querySelector('.hl-trade-rain');
  const sideCanvas = side?.querySelector('.hl-rain');
  if (sideCanvas) {
    let inView = false;
    const wake = mount(sideCanvas, side, () => inView, { themed: true });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; wake(); }, { rootMargin: '80px 0px' }).observe(side);
  }
})();
