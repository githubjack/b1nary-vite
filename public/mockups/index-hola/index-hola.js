/* ========================================================================
   VARIANT — Home · Hola: masked word reveal
   Section titles and the closing title rise word by word (translateY
   105% → 0, 500ms, cubic-bezier(0.4, 0, 0.2, 1), 40ms per word).
   Words are grouped across nodes, so a word with an outlined letter
   (M<span class="hl-outline">o</span>st) stays one unbreakable piece.
   The hero title is left alone: the intro panels already reveal it.
   Spec: ../MOTION.md → Hola.
   ======================================================================== */
(() => {
  const targets = document.querySelectorAll('.bn-section-head__title, .contact-title');

  targets.forEach((el) => {
    let w = 0;
    const out = document.createDocumentFragment();
    let group = null;                       // the word being built

    const flush = () => {
      if (!group) return;
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'hl-w';
      inner.className = 'hl-w__in';
      inner.style.setProperty('--w', w++);
      inner.append(group);
      outer.append(inner);
      out.append(outer);
      group = null;
    };
    const add = (node) => { (group ??= document.createDocumentFragment()).append(node); };

    [...el.childNodes].forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { flush(); out.append(part); }
          else add(document.createTextNode(part));
        });
      } else {
        add(node);                          // e.g. span.hl-outline: part of the current word
      }
    });
    flush();
    el.replaceChildren(out);
    el.classList.add('hl-split');
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  targets.forEach((t) => io.observe(t));
})();

/* ========================================================================
   Intro layout fix (Hola only; landing.js itself is left as shipped).
   landing.js centres the cube + wordmark by measuring the corner labels with
   getBoundingClientRect(). It re-measures on resize, load and fonts.ready —
   and if that happens while the page is scrolled, the labels are slid away
   with the panels (--p > 0), so the intro is laid out off-screen and stays
   wrong when you scroll back to the top (also after a reload part-way down,
   where the browser restores the scroll position).
   Fix: after any of those, if the panels aren't closed, re-run the layout
   with --p held at 0 for that one synchronous call. landing.js's scroll
   loop repaints on the next frame, so nothing flickers.
   ======================================================================== */
(() => {
  const root = document.documentElement;
  if (!document.querySelector('.hero-panels')) return;
  let busy = false;

  const relayoutIntro = () => {
    const p = parseFloat(root.style.getPropertyValue('--p')) || 0;
    if (p === 0 || busy) return;           // panels closed: landing.js measured correctly
    busy = true;
    const prev = root.style.getPropertyValue('--p');
    root.style.setProperty('--p', '0');
    dispatchEvent(new Event('resize'));    // landing.js refresh → layoutIntro() with the panels in place
    root.style.setProperty('--p', prev);
    busy = false;
  };
  const later = () => setTimeout(relayoutIntro, 0);  // after landing.js's own handler

  addEventListener('resize', () => { if (!busy) later(); });
  addEventListener('load', later);
  document.fonts?.ready.then(later);
})();


/* ========================================================================
   Failsafe: landing.js adds .is-in to [data-reveal] blocks as they scroll
   in. If it never runs (blocked, failed to load, threw), those blocks
   would stay at opacity 0 for good. So any block that has been in view
   for 1.2s without .is-in gets it here. When landing.js works, it has
   already added the class and this changes nothing.
   ======================================================================== */
(() => {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    return;
  }
  const failsafe = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
    clearTimeout(target._revealFailsafe);
    if (!isIntersecting) return;
    target._revealFailsafe = setTimeout(() => {
      target.classList.add('is-in');
      failsafe.unobserve(target);
    }, 1200);
  }));
  document.querySelectorAll('[data-reveal]').forEach((el) => failsafe.observe(el));
})();
