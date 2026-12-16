/* ========================================================================
   Home · Hola — pillar rows: hover card
   The about-hola Previous-projects plate, for the three pillars. Values
   from about-hola projects.js: follow ≈0.5s power3 at +40 / −120, fade
   0.3s, swap scale 0.8 → 1 over 0.45s (the fade and scale are CSS
   transitions on .pillar.is-showing; this file moves the card).
   Mouse only: touch / coarse pointers get the card in flow (CSS).
   Keyboard focus and reduced motion: the card is pinned beside the row.
   Motion spec: ../MOTION.md → Hola (pillar cards).
   ======================================================================== */
(() => {
  const list = document.querySelector('#pillars .pillar-list');
  if (!list) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const OFFSET = { x: 40, y: -120 };
  const FOLLOW_TAU = 0.11;     // s; exponential catch-up ≈ power3 over 0.5s
  const EDGE = 16;             // keep the card this far inside the viewport
  const SIDE_OVERLAP = 40;     // pinned: how far the card overlaps the row's right end

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [...list.querySelectorAll('.pillar')].map((li) => ({
    li,
    row: li.querySelector('.pillar-row'),
    card: li.querySelector('.pillar-card'),
    x: 0, y: 0,               // current position, viewport px
  }));
  if (!items.length) return;

  let active = null;          // the item whose card is showing
  let pinned = false;         // keyboard / reduced motion: no follow
  let pointer = null;         // last pointer position, viewport px
  let raf = 0, last = 0;

  // keep the card inside the viewport (viewport coordinates)
  const clampToView = (it, x, y) => {
    const w = it.card.offsetWidth, h = it.card.offsetHeight;
    return [
      Math.min(Math.max(EDGE, x), innerWidth - w - EDGE),
      Math.min(Math.max(EDGE, y), innerHeight - h - EDGE),
    ];
  };
  const targetFor = (it) => {
    if (pinned || !pointer) {
      const r = it.row.getBoundingClientRect();
      const w = it.card.offsetWidth, h = it.card.offsetHeight;
      return clampToView(it, r.right - w - SIDE_OVERLAP, r.top + r.height / 2 - h / 2);
    }
    return clampToView(it, pointer.x + OFFSET.x, pointer.y + OFFSET.y);
  };
  // the card is absolute in the list: convert viewport px to list px
  const place = (it) => {
    const p = list.getBoundingClientRect();
    it.card.style.transform = `translate3d(${(it.x - p.left).toFixed(1)}px, ${(it.y - p.top).toFixed(1)}px, 0)`;
  };

  const frame = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    let moving = false;
    for (const it of items) {
      const showing = it === active;
      const fading = !showing && parseFloat(getComputedStyle(it.card).opacity) > 0.01;
      if (!showing && !fading) continue;
      if (showing) {
        const [tx, ty] = targetFor(it);
        if (reduced || pinned) { it.x = tx; it.y = ty; }
        else {
          const k = 1 - Math.exp(-dt / FOLLOW_TAU);
          it.x += (tx - it.x) * k;
          it.y += (ty - it.y) * k;
          if (Math.abs(tx - it.x) > 0.3 || Math.abs(ty - it.y) > 0.3) moving = true;
        }
      } else moving = true;      // keep placing a card while it fades out
      place(it);
    }
    if (moving || active) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const show = (it, { pin = false } = {}) => {
    pinned = pin || reduced;
    if (active === it) { wake(); return; }
    if (active) active.li.classList.remove('is-showing');
    // a newly shown card starts where it will land, so it scales in place
    [it.x, it.y] = targetFor(it);
    place(it);
    active = it;
    it.li.classList.add('is-showing');
    wake();
  };
  const hide = () => {
    if (!active) return;
    active.li.classList.remove('is-showing');
    active = null;
    wake();
  };

  addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY }; if (active && !pinned) wake(); }, { passive: true });
  items.forEach((it) => {
    it.row.addEventListener('pointerenter', (e) => { pointer = { x: e.clientX, y: e.clientY }; show(it); });
    it.row.addEventListener('pointerleave', (e) => {
      // moving between rows: the next row's pointerenter swaps the card
      if (!e.relatedTarget || !e.relatedTarget.closest?.('.pillar-row')) hide();
    });
    it.row.addEventListener('focus', () => { if (!it.row.matches(':hover')) show(it, { pin: true }); });
    it.row.addEventListener('blur', () => { if (active === it && !it.row.matches(':hover')) hide(); });
  });
  addEventListener('scroll', () => { if (active && !active.row.matches(':hover, :focus')) hide(); else if (active) wake(); }, { passive: true });
  addEventListener('resize', () => { if (active) wake(); });
  addEventListener('blur', hide);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
})();
