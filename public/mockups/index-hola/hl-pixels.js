/* ========================================================================
   VARIANT — Home · Hola: pixel scatter
   Draws blocky pixel "spill" as inline SVG:
     data-px="top bottom"   → a stepped skyline of the host's colour that
                               breaks out of that edge, then scatters away
     data-px-corner="tr bl" → a pixel cluster dissolving out of a corner
   Colour comes from CSS (--px on the host, fallback --signal-solid), so
   both modes recolour without a redraw. Seeded per host, so the pattern
   is the same on every load and only redraws when the width changes.

   Motion (spec: ../MOTION.md → Hola): each row of pixels is its own
   <path> carrying --r (rows out from the edge / rings out from the
   corner). When the svg scrolls into view it gets .is-in and the rows
   step in: opacity 0 → 1, 240ms, steps(2), 20ms × --r, nearest first.
   Reveals once; a resize redraw comes back already revealed.
   ======================================================================== */
(() => {
  const CELL = 16;                                  // 8pt grid × 2 (data-px-cell overrides)
  const NS = 'http://www.w3.org/2000/svg';

  // small seeded PRNG + 1D/2D value noise
  const rng = (seed) => () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (s) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  const noise2 = (seed) => {
    const h = (x, y) => rng(seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263))();
    const s = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = s(x - xi), yf = s(y - yi);
      const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
      return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
    };
  };

  const svgOf = (w, h, cls) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', cls);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    return svg;
  };
  // one <path> per row (far lighter than a <rect> per cell); --r drives the stagger
  const rowsOf = (cells, C, rowOf) => {
    const rows = new Map();
    cells.forEach((c) => { const r = rowOf(c); rows.has(r) || rows.set(r, []); rows.get(r).push(c); });
    return [...rows].sort((a, b) => a[0] - b[0]).map(([r, list]) => {
      const p = pathOf(list, C);
      p.style.setProperty('--r', r);
      return p;
    });
  };
  const pathOf = (cells, C) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', cells.map(([x, y, w = 1, h = 1]) =>
      `M${x * C} ${y * C}h${w * C}v${h * C}h${-w * C}z`).join(''));
    return p;
  };

  /* Edge spill. Rows count outward from the edge (row 0 touches it).
     1. Skyline: plateaus 2–6 columns wide, 0–3 rows tall.
     2. Bites: a few cells knocked out of the skyline's top row.
     3. Scatter: probability falls off with distance and is gated by 2D
        noise, so stray pixels clump instead of spraying evenly.
     4. Outliers: rare 1×1 / 2×1 / 2×2 blocks out at the far rows.      */
  const edgeCells = (cols, reach, seed) => {
    const r = rng(seed), n = noise2(seed);
    const cells = [], sky = [];
    for (let x = 0; x < cols;) {
      const run = 2 + Math.floor(r() * 5);
      const hgt = Math.min(reach - 2, Math.round(Math.pow(n(x / 9, 0.5), 1.1) * 4.6));
      for (let i = 0; i < run && x < cols; i++, x++) sky[x] = hgt;
    }
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < sky[x]; y++) {
        if (y === sky[x] - 1 && y > 0 && r() < 0.14) continue;          // bite
        cells.push([x, y]);
      }
      for (let y = sky[x]; y < reach; y++) {
        const d = y - sky[x] + 1;
        const clump = n(x / 3.2, y / 2.2 + 7) > 0.52 ? 1 : 0.18;
        if (r() < 0.6 * Math.exp(-d / 1.5) * clump) cells.push([x, y]);
      }
      if (r() < 0.018) {                                                // outlier
        const y = Math.max(sky[x] + 2, Math.floor(reach * (0.45 + r() * 0.5)) - 1);
        const s = r();
        cells.push(s < 0.5 ? [x, y] : s < 0.8 ? [x, y, 2, 1] : [x, y, 2, 2]);
      }
    }
    return cells;
  };

  // corner cluster on a size×size grid; (0,0) is the outer corner
  // core and falloff scale with size: a 6-cell cluster keeps its original look
  // (core 1.2, falloff 1.8), a 10-cell one gets a solid core ~2 cells across
  const cornerCells = (size, seed) => {
    const r = rng(seed), n = noise2(seed), cells = [];
    const core = Math.max(1.2, size * 0.2), fall = Math.max(1.8, size * 0.34);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const d = Math.hypot(x, y);
      if (d < core) { cells.push([x, y]); continue; }
      const clump = n(x / 2, y / 2) > 0.45 ? 1 : 0.25;
      if (r() < 0.9 * Math.exp(-(d - core) / fall) * clump) cells.push([x, y]);
    }
    return cells;
  };

  const draw = (host) => {
    host.querySelectorAll(':scope > .hl-px').forEach((s) => s.remove());
    const w = host.offsetWidth;
    if (!w) return;
    const id = host.id || host.className;
    const reach = +(host.dataset.pxReach || 5);
    const C = +(host.dataset.pxCell || CELL);
    const cols = Math.ceil(w / C);
    host.style.setProperty('--px-cell', C + 'px');

    (host.dataset.px || '').split(/\s+/).filter(Boolean).forEach((edge) => {
      const svg = svgOf(w, reach * C, `hl-px hl-px--${edge}`);   // svg clips the last part-column
      let cells = edgeCells(cols, reach, hash(id + edge)).map(([x, y, cw = 1, ch = 1]) => [x, y, cw, ch, y]);
      if (edge === 'top') cells = cells.map(([x, y, cw, ch, r]) => [x, reach - y - ch, cw, ch, r]);
      svg.append(...rowsOf(cells, C, (c) => c[4]));
      host.append(svg);
    });

    (host.dataset.pxCorner || '').split(/\s+/).filter(Boolean).forEach((c) => {
      const size = +(host.dataset.pxSize || 6);
      const svg = svgOf(size * C, size * C, `hl-px hl-px--corner hl-px--${c}`);
      // (0,0) is the dense origin: put it on the svg corner that touches
      // the host, so the cluster grows outwards, away from the element
      const flipX = c[1] === 'r', flipY = c[0] === 'b';
      const cells = cornerCells(size, hash(id + c)).map(([x, y]) =>
        [flipX ? x : size - 1 - x, flipY ? y : size - 1 - y, 1, 1, Math.max(x, y)]);
      svg.append(...rowsOf(cells, C, (cell) => cell[4]));
      host.append(svg);
    });

    host.querySelectorAll(':scope > .hl-px').forEach((svg) => {
      if (revealed.get(host)?.has(svg.classList.item(svg.classList.length - 1))) svg.classList.add('is-in');
      else io.observe(svg);
    });
  };

  // reveal once, when a spill is a quarter in view
  const revealed = new WeakMap();                    // host → Set of revealed spill classes
  // no IntersectionObserver (very old browsers): show spills at once
  const io = !('IntersectionObserver' in window) ? { observe: (svg) => svg.classList.add('is-in') } :
  new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    target.classList.add('is-in');
    io.unobserve(target);
    const host = target.parentElement;
    revealed.has(host) || revealed.set(host, new Set());
    revealed.get(host).add(target.classList.item(target.classList.length - 1));
  }), { threshold: 0.25 });

  const hosts = document.querySelectorAll('[data-px], [data-px-corner]');
  const widths = new WeakMap();
  // no ResizeObserver: draw once at load size
  if (!('ResizeObserver' in window)) { hosts.forEach(draw); return; }
  const ro = new ResizeObserver((entries) => entries.forEach(({ target }) => {
    const w = Math.round(target.offsetWidth / CELL);
    if (widths.get(target) === w) return;              // only redraw on a new column count
    widths.set(target, w);
    draw(target);
  }));
  hosts.forEach((h) => ro.observe(h));
})();
