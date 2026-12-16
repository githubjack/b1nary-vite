/* ========================================================================
   BINARY — landing interactions (shared by the 01–03 variants)
   Copied from Design Research/js/landing.js. Changes: the theme switch is the
   design system's BitToggle (bn-change event), the marquee is the bn-marquee
   component, and the cursor skips the toggle. components/bundle.js (loaded
   first) wires .bn-spot, .bn-toggle and the ShaderField canvas.
   ------------------------------------------------------------------------
   Every effect is a two-state toggle: off → on. All motion is transform /
   opacity only and switches off under prefers-reduced-motion.
   ======================================================================== */

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE_POINTER = matchMedia('(hover: hover) and (pointer: fine)').matches;
const DECRYPT_MS = 380;
const THEME_KEY = `binary-theme-${document.documentElement.dataset.variant ?? 'system'}`;

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/* ---------- Theme switch — the 640ms scene change between state 0 and 1 ---------- */
/* BitToggle: 0 = State_0 · Ink (dark), 1 = State_1 · Paper (light).
   bundle.js flips aria-checked and fires bn-change with detail.value 0|1.
   The new state wipes in from its own side (0 from the left, 1 from the
   right) through a view transition; instant where that's unsupported or
   motion is reduced. */
function initThemeToggle() {
  const toggle = document.querySelector('.theme-toggle');
  const root = document.documentElement;
  if (!toggle) return;

  toggle.setAttribute('aria-checked', String(root.dataset.theme !== 'dark'));

  toggle.addEventListener('bn-change', ({ detail }) => {
    const apply = () => {
      root.dataset.theme = detail.value === 1 ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, root.dataset.theme); } catch {}
    };

    if (REDUCED_MOTION || !document.startViewTransition) {
      apply();
      return;
    }

    // A second click mid-wipe skips the first; only the latest clears the flag
    const target = String(detail.value);
    root.dataset.switchTo = target;
    document.startViewTransition(apply).finished.finally(() => {
      if (root.dataset.switchTo === target) delete root.dataset.switchTo;
    });
  });
}

/* ---------- Binary decrypt — glyphs cycle 0/1, then lock left→right ---------- */
function prepareDecrypt(el) {
  const text = el.textContent.trim();
  el.textContent = '';

  const readable = document.createElement('span');
  readable.className = 'u-sr-only';
  readable.textContent = text;

  const glyphs = document.createElement('span');
  glyphs.setAttribute('aria-hidden', 'true');
  glyphs.textContent = text;

  el.append(readable, glyphs);
  return { text, glyphs, running: false };
}

function runDecrypt(state) {
  if (state.running) return;
  state.running = true;

  const { text, glyphs } = state;
  const start = performance.now();

  const frame = (now) => {
    const progress = clamp((now - start) / DECRYPT_MS);
    const locked = Math.floor(progress * text.length);

    glyphs.textContent = text.slice(0, locked) + text
      .slice(locked)
      .replace(/\S/g, () => (Math.random() < 0.5 ? '0' : '1'));

    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      glyphs.textContent = text;
      state.running = false;
    }
  };

  requestAnimationFrame(frame);
}

function initDecrypt() {
  if (REDUCED_MOTION) return;

  const onEnter = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      runDecrypt(target._decrypt);
      onEnter.unobserve(target);
    });
  }, { threshold: 0.6 });

  document.querySelectorAll('[data-decrypt]').forEach((el) => {
    el._decrypt = prepareDecrypt(el);

    if (el.dataset.decrypt === 'hover') {
      el.addEventListener('pointerenter', () => runDecrypt(el._decrypt));
      el.addEventListener('focus', () => runDecrypt(el._decrypt));
    } else {
      onEnter.observe(el);
    }
  });
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('is-in');
      observer.unobserve(target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
}

/* ---------- Bit dots — the nav row of 6px dots tracks the section in view ----------
   The current section's dot grows to 10px (CSS does the 120ms flip). A band
   across the middle of the viewport decides which section is current. */
function initBitDots() {
  const dots = [...document.querySelectorAll('.nav-bits [data-section]')];
  if (!dots.length) return;

  const setCurrent = (id) => dots.forEach((dot) => dot.classList.toggle('is-current', dot.dataset.section === id));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => { if (isIntersecting) setCurrent(target.id); });
  }, { rootMargin: '-45% 0px -55% 0px' });

  dots.forEach((dot) => {
    const section = document.getElementById(dot.dataset.section);
    if (section) observer.observe(section);
  });
}

/* ---------- Scroll scenes: hero split + split-screen kinetic reveal ---------- */
function initScrollScenes() {
  if (REDUCED_MOTION) return;

  const hero = document.querySelector('.hero');
  const splits = [...document.querySelectorAll('[data-split]')];
  let ticking = false;

  const update = () => {
    ticking = false;
    const viewportH = innerHeight;

    // Hero: panels fully parted at 70% of the pinned distance, leaving a dwell on the headline
    const heroTravel = hero.offsetHeight - viewportH;
    const heroProgress = clamp(-hero.getBoundingClientRect().top / (heroTravel * 0.7));
    document.documentElement.style.setProperty('--p', heroProgress.toFixed(4));

    // Split sections: halves settle at different speeds as the section enters
    splits.forEach((section) => {
      const top = section.getBoundingClientRect().top;
      const entered = clamp((viewportH - top) / (viewportH * 0.85));
      const remaining = (1 - entered) ** 2;
      section.style.setProperty('--s', remaining.toFixed(4));
    });
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', requestUpdate);
  update();

  // Keyboard users: the intro panels would hide focus. On Tab, skip past the
  // split so focus always lands on visible content.
  addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const travel = (hero.offsetHeight - innerHeight) * 0.7;
    if (scrollY < travel) scrollTo({ top: hero.offsetTop + travel + 1, behavior: 'instant' });
  });
}

/* ---------- Inversion cursor — tracks 1:1, no lag ---------- */
function initCursor() {
  if (!FINE_POINTER || REDUCED_MOTION) return;

  const cursor = document.querySelector('.cursor');
  document.body.classList.add('has-cursor');

  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
    // Over the theme rocker the native arrow takes over — hide the blob
    const overSwitch = Boolean(event.target.closest('.theme-toggle'));
    cursor.classList.toggle('is-hidden', overSwitch);
    cursor.classList.toggle('is-active', !overSwitch && Boolean(event.target.closest('a, button')));
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
}

/* ---------- The Bit — 3D cube that follows the story and the cursor ----------
   Each section is a keyframe (a "pose"). Scroll picks the two poses you're
   between; the cube holds a pose while you read and travels between them.
   The cursor adds a lean + look-at on top. Everything is smoothed with a
   frame-rate-independent exponential ease so it can be interrupted at any
   point (.agents/skills/apple-design: interruptibility, response). */
const BIT_FOLLOW = 7;          // smoothing rate for non-spring values (glow)
/* Cube motion runs on a spring: ~0.8 damping ratio gives a gentle settle
   with one soft overshoot — weighty, never wobbly (.agents/skills/apple-design). */
const BIT_SPRING = { stiffness: 110, damping: 17 };
const BIT_SCROLL_TILT = 0.012; // degrees of tip per px/s of scroll speed
const BIT_SCROLL_TILT_MAX = 14;
/* Light comes from the top-left, slightly in front (y is down in CSS). */
const BIT_LIGHT = normalize([-0.4, -0.6, 0.75]);
const BIT_HALF = normalize([BIT_LIGHT[0], BIT_LIGHT[1], BIT_LIGHT[2] + 1]); // half-vector for specular
const BIT_AMBIENT = 0.35;
const BIT_SHININESS = 12;
const BIT_LEAN = 0.04;         // how far the cube drifts toward the cursor (fraction of viewport)
const BIT_TILT = { x: 14, y: 20 }; // look-at tilt toward the cursor, degrees
const BIT_MOBILE = 832;        // below this, park the cube in the corner after the intro
const BIT_HERO_SCALE = 1.15;   // the cube's "full size" pose in the hero
const TAG_ARRIVED = 0.04;      // how close (scale / position) the cube must be to its pose before the tag shows

/* Floating tag that rides with the cube. Any pose with a `tag` shows it.
   The text comes from the in-page eyebrow marked .is-cube-tagged, which is
   visually hidden on desktop; drop the class to keep the eyebrow and lose the tag.
   Spring (stiffness/damping) rather than a duration so it settles
   physically and can be interrupted mid-flight (.agents/skills/apple-design).
   Damping ratio ≈ 0.55 → one soft overshoot, no wobble. */
const TAG_SPRING = { stiffness: 220, damping: 16 };
const TAG_DROP = 18;           // px the tag rises from as it springs in
const TAG_BOB = 5;             // px of idle up/down drift once settled

// The canonical mark files, resolved from this script so every variant page finds them
const LOGO_DIR = new URL('./', document.currentScript.src);
const LOGO_INK = `<img src="${new URL('binary-mark-ink.svg', LOGO_DIR)}" alt="">`;
const LOGO_WHITE = `<img src="${new URL('binary-mark-white.svg', LOGO_DIR)}" alt="">`;

function normalize([x, y, z]) {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

// Face normals in the cube's own space, matching the CSS face transforms
const BIT_FACE_NORMALS = {
  front: [0, 0, 1], back: [0, 0, -1],
  right: [1, 0, 0], left: [-1, 0, 0],
  top: [0, -1, 0], bottom: [0, 1, 0],
};

// Same order as the CSS: rotateX(rx) rotateY(ry) → apply Y first, then X
function rotateNormal([x, y, z], rx, ry) {
  const ay = (ry * Math.PI) / 180;
  const ax = (rx * Math.PI) / 180;
  const x1 = x * Math.cos(ay) + z * Math.sin(ay);
  const z1 = -x * Math.sin(ay) + z * Math.cos(ay);
  return [x1, y * Math.cos(ax) - z1 * Math.sin(ax), y * Math.sin(ax) + z1 * Math.cos(ax)];
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function buildBit() {
  const bit = document.createElement('div');
  bit.className = 'bit';
  bit.setAttribute('aria-hidden', 'true');
  bit.innerHTML = `
    <div class="bit-pos">
      <div class="bit-shadow"></div>
      <div class="bit-cube">
        <div class="bit-core bit-core--z"></div><div class="bit-core bit-core--nz"></div>
        <div class="bit-core bit-core--x"></div><div class="bit-core bit-core--nx"></div>
        <div class="bit-core bit-core--y"></div><div class="bit-core bit-core--ny"></div>
        <div class="bit-face bit-face--front bit-face--dark">0</div>
        <div class="bit-face bit-face--back bit-face--light">1</div>
        <div class="bit-face bit-face--right bit-face--light">${LOGO_INK}</div>
        <div class="bit-face bit-face--left bit-face--dark">${LOGO_WHITE}</div>
        <div class="bit-face bit-face--top bit-face--dark"><span class="led"></span>01</div>
        <div class="bit-face bit-face--bottom bit-face--light">10</div>
      </div>
    </div>
    <p class="bit-tag"></p>`;
  document.body.append(bit);
  return bit;
}

/* Poses in viewport units: x/y offset from centre (fraction of vw/vh),
   s = scale, rx/ry = rotation, glow = accent edge-light 0–1,
   lean = how much the cursor may pull it (0 holds it in place).
   ry keeps increasing so the cube always spins the same way. */
/* ---------- Intro composition — cube + BINARY (+ offer) centred in the frame ----------
   The corner labels (design / engineering, state_0 / state_1) frame the intro.
   The group is: the cube's turned silhouette, a 48px gap (space-4xl), the
   wordmark's cap height, a 16px gap (space-xl), then the offer line if the page
   has one. Spacing is measured on real glyph bounds, not line boxes, so the
   gaps read evenly. Returns the cube's pose y (offset from viewport centre). */
const INTRO_GAP_CUBE = 48;   // space-4xl
const INTRO_GAP_OFFER = 16;  // space-xl
const INTRO_CUBE_BOX = 1.22; // turned cube's visual height ÷ its face size (rx -22°, ry 45°)

function capMetrics(el) {
  const style = getComputedStyle(el);
  const ctx = capMetrics.ctx ??= document.createElement('canvas').getContext('2d');
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const m = ctx.measureText(el.textContent.trim());
  return { ascent: m.fontBoundingBoxAscent, fontDescent: m.fontBoundingBoxDescent, cap: m.actualBoundingBoxAscent, descent: m.actualBoundingBoxDescent };
}

function layoutIntro() {
  const vh = innerHeight;
  const panels = document.querySelector('.hero-panels');
  const word = panels?.querySelector('.hero-wordmark');
  const offer = panels?.querySelector('.hero-offer');
  const top = panels?.querySelector('.hero-panel-label');
  const bottom = panels?.querySelector('.hero-panel-state');
  const cubeSize = document.querySelector('.bit-cube')?.offsetWidth ?? 0;
  if (!word || !cubeSize) return -0.06;

  panels.classList.add('is-centered');

  // Frame = from under the top labels to above the bottom labels
  const frameTop = top ? top.getBoundingClientRect().bottom : 0;
  const frameBottom = bottom && getComputedStyle(bottom).display !== 'none' ? bottom.getBoundingClientRect().top : vh;

  const wm = capMetrics(word);
  const wordH = wm.cap + wm.descent;
  const offerH = offer ? offer.getBoundingClientRect().height : 0;
  const cubeH = cubeSize * INTRO_CUBE_BOX;
  const groupH = cubeH + INTRO_GAP_CUBE + wordH + (offer ? INTRO_GAP_OFFER + offerH : 0);
  const groupTop = frameTop + (frameBottom - frameTop - groupH) / 2;

  // Wordmark: place its cap line, not its line box
  const capTop = groupTop + cubeH + INTRO_GAP_CUBE;
  const lineH = parseFloat(getComputedStyle(word).lineHeight) || parseFloat(getComputedStyle(word).fontSize);
  const halfLeading = (lineH - (wm.ascent + wm.fontDescent)) / 2;
  panels.style.setProperty('--intro-word-y', `${(capTop - wm.ascent + wm.cap - halfLeading).toFixed(1)}px`);
  if (offer) panels.style.setProperty('--intro-offer-y', `${(capTop + wordH + INTRO_GAP_OFFER).toFixed(1)}px`);

  return (groupTop + cubeH / 2 - vh / 2) / vh;
}

function getBitPoses() {
  const vw = innerWidth;
  const vh = innerHeight;
  const maxScroll = document.documentElement.scrollHeight - vh;
  const top = (selector) => document.querySelector(selector).offsetTop;
  const hero = document.querySelector('.hero');
  const heroEnd = hero.offsetTop + (hero.offsetHeight - vh) * 0.7;
  const isMobile = vw < BIT_MOBILE;

  /* Intro pose: cube, wordmark and offer are one group, centred in the frame
     the four corner labels make (see layoutIntro). */
  const introY = layoutIntro();

  // On narrow screens the cube parks bottom-right, small, for the hero hand-off
  const park = (pose) => (isMobile
    ? { ...pose, x: 0.5 - 40 / vw, y: 0.5 - 64 / vh, s: 0.34 }
    : pose);
  // ...then slides out right while content runs full width, back for the footer
  const away = (pose) => (isMobile ? { ...park(pose), x: 0.5 + 80 / vw } : pose);

  /* Card sections: hold in the gutter beside the container, no cursor lean,
     so the cube never drifts over text. Too narrow a gutter → step off-screen. */
  const content = document.querySelector('#services .u-container');
  const contentEnd = content.getBoundingClientRect().right - parseFloat(getComputedStyle(content).paddingInlineEnd);
  const gutter = vw - contentEnd;
  const footprint = (document.querySelector('.bit-cube')?.offsetWidth ?? 160) * 0.45 * 1.5; // rotated diagonal
  const gutterX = gutter >= footprint + 16 ? 0.5 - gutter / 2 / vw : 0.5 + footprint / vw;
  const inGutter = (pose) => (isMobile ? away(pose) : { ...pose, x: gutterX, s: 0.45, lean: 0 });

  // Tags mirror the eyebrow they replace; a page that keeps its eyebrows gets none
  const tagFrom = (selector) => document.querySelector(`${selector} .is-cube-tagged`)?.textContent.trim().toLowerCase();

  return [
    { at: 0, x: 0, y: introY, s: 1, rx: -22, ry: 45, glow: 0 },
    park({ at: heroEnd, x: 0.27, y: 0.02, s: BIT_HERO_SCALE, rx: -26, ry: 145, glow: 0, tag: tagFrom('#top') }),
    away({ at: top('#pillars') - vh * 0.2, x: 0.36, y: -0.2, s: 0.5, rx: 55, ry: 250, glow: 0 }),
    inGutter({ at: top('#services') - vh * 0.1, y: -0.12, rx: -30, ry: 330, glow: 0 }),
    away({ at: top('#manifesto') - vh * 0.1, x: 0.28, y: 0, s: 1.1, rx: -18, ry: 520, glow: 1 }),
    inGutter({ at: top('#testimonials') - vh * 0.1, y: 0.08, rx: 30, ry: 580, glow: 0.2 }),
    tagFrom('#contact') // tagged: the cube stands in for the eyebrow; untagged: it keeps to the gutter
      ? away({ at: top('#contact') - vh * 0.15, x: 0.27, y: 0.04, s: 0.85, rx: -24, ry: 630, glow: 0.35, tag: tagFrom('#contact') })
      : inGutter({ at: top('#contact') - vh * 0.15, y: 0.04, rx: -24, ry: 630, glow: 0.35 }),
    isMobile // the footer's status row sits in the usual park spot, so lift clear of it
      ? { ...park({ at: maxScroll, rx: -90, ry: 720, glow: 0 }), y: 0.5 - 136 / vh }
      : { at: maxScroll, x: 0.32, y: 0.34, s: 0.5, rx: -90, ry: 720, glow: 0 }, // rests beside the footer wordmark (132px wordmark style)
  ].map((pose) => ({ lean: 1, ...pose })).sort((a, b) => a.at - b.at);
}

const lerp = (a, b, t) => a + (b - a) * t;
// Hold each pose for the first/last 20% of the gap, travel through the middle
const travel = (t) => {
  const x = clamp((t - 0.2) / 0.6);
  return x * x * (3 - 2 * x);
};

function poseAt(poses, scroll) {
  if (scroll <= poses[0].at) return poses[0];
  const last = poses[poses.length - 1];
  if (scroll >= last.at) return last;

  const i = poses.findIndex((pose, index) => scroll < poses[index + 1]?.at);
  const from = poses[i];
  const to = poses[i + 1];
  const t = travel((scroll - from.at) / (to.at - from.at));
  const holding = t === 0 ? from : t === 1 ? to : null;

  return {
    ...Object.fromEntries(
      ['x', 'y', 's', 'rx', 'ry', 'glow', 'lean'].map((key) => [key, lerp(from[key], to[key], t)]),
    ),
    tag: holding?.tag,
  };
}

function initBit() {
  if (REDUCED_MOTION) return;

  const bit = buildBit();
  const pos = bit.querySelector('.bit-pos');
  const cube = bit.querySelector('.bit-cube');
  const tag = bit.querySelector('.bit-tag');
  const faces = Object.keys(BIT_FACE_NORMALS).map((name) => ({
    el: bit.querySelector(`.bit-face--${name}`),
    normal: BIT_FACE_NORMALS[name],
  }));

  // Paint each face by how directly it faces the light (Lambert + Blinn specular)
  const light = (rx, ry) => {
    faces.forEach(({ el, normal }) => {
      const n = rotateNormal(normal, rx, ry);
      if (n[2] <= 0) return; // facing away — hidden by backface-visibility
      const diffuse = BIT_AMBIENT + (1 - BIT_AMBIENT) * Math.max(0, dot(n, BIT_LIGHT));
      const spec = Math.max(0, dot(n, BIT_HALF)) ** BIT_SHININESS;
      el.style.setProperty('--light', diffuse.toFixed(3));
      el.style.setProperty('--spec', spec.toFixed(3));
    });
  };
  const tagState = { visible: false, text: '', y: TAG_DROP, vy: 0, opacity: 0 };

  let poses = getBitPoses();
  let cubeSize = cube.offsetWidth; // cached — reading layout every frame forces a reflow
  const refresh = () => { poses = getBitPoses(); cubeSize = cube.offsetWidth; };
  addEventListener('resize', refresh);
  addEventListener('load', refresh);
  document.fonts?.ready.then(refresh);

  const pointer = { x: 0, y: 0 };
  if (FINE_POINTER) {
    addEventListener('pointermove', ({ clientX, clientY }) => {
      pointer.x = (clientX / innerWidth) * 2 - 1;
      pointer.y = (clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }

  const current = { ...poseAt(poses, scrollY) };
  const velocity = { x: 0, y: 0, s: 0, rx: 0, ry: 0 };
  let lastTime = performance.now();
  let lastScroll = scrollY;
  let scrollSpeed = 0;

  const frame = (now) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const seconds = now / 1000;

    // Smoothed scroll speed (px/s) → the cube tips with momentum, then springs back
    const rawSpeed = dt > 0 ? (scrollY - lastScroll) / dt : 0;
    lastScroll = scrollY;
    scrollSpeed += (rawSpeed - scrollSpeed) * (1 - Math.exp(-dt * 10));
    const scrollTilt = clamp(-scrollSpeed * BIT_SCROLL_TILT, -BIT_SCROLL_TILT_MAX, BIT_SCROLL_TILT_MAX);

    const pose = poseAt(poses, scrollY);
    const target = {
      x: pose.x + pointer.x * BIT_LEAN * pose.lean,
      y: pose.y + pointer.y * BIT_LEAN * pose.lean + Math.sin(seconds * 0.9) * 0.006, // gentle float
      s: pose.s,
      rx: pose.rx - pointer.y * BIT_TILT.x + scrollTilt,
      ry: pose.ry + pointer.x * BIT_TILT.y + Math.sin(seconds * 0.5) * 6,
      glow: pose.glow,
    };

    // Spring for position/scale/rotation; plain ease for the glow
    ['x', 'y', 's', 'rx', 'ry'].forEach((key) => {
      const force = BIT_SPRING.stiffness * (target[key] - current[key]) - BIT_SPRING.damping * velocity[key];
      velocity[key] += force * dt;
      current[key] += velocity[key] * dt;
    });
    current.glow += (target.glow - current.glow) * (1 - Math.exp(-dt * BIT_FOLLOW));

    pos.style.transform = `translate3d(${(current.x * innerWidth).toFixed(1)}px, ${(current.y * innerHeight).toFixed(1)}px, 0) scale(${current.s.toFixed(3)})`;
    cube.style.transform = `rotateX(${current.rx.toFixed(2)}deg) rotateY(${current.ry.toFixed(2)}deg)`;
    cube.style.setProperty('--glow', current.glow.toFixed(3));
    light(current.rx, current.ry);

    updateTag(pose, dt, seconds);

    requestAnimationFrame(frame);
  };

  /* Show once the cube has *arrived* at a tagged pose; hide the moment it
     starts travelling on. A new label only swaps in once the old one has
     fully faded, so text never changes while visible. */
  const updateTag = (pose, dt, seconds) => {
    const isDesktop = innerWidth >= BIT_MOBILE;
    const arrived = Math.abs(current.s - pose.s) < TAG_ARRIVED && Math.abs(current.x - pose.x) < TAG_ARRIVED;
    const wanted = isDesktop ? pose.tag : undefined;

    if (tagState.visible && wanted !== tagState.text) {
      tagState.visible = false;
    } else if (!tagState.visible && wanted && arrived) {
      if (wanted === tagState.text || tagState.opacity < 0.01) {
        tagState.text = wanted;
        tag.textContent = wanted;
        tagState.visible = true;
      }
    }

    // Spring the vertical offset toward 0 (in) or TAG_DROP (out)
    const goal = tagState.visible ? 0 : TAG_DROP;
    const force = -TAG_SPRING.stiffness * (tagState.y - goal) - TAG_SPRING.damping * tagState.vy;
    tagState.vy += force * dt;
    tagState.y += tagState.vy * dt;

    // Asymmetric fade: eases in, leaves quickly
    const fadeRate = tagState.visible ? 8 : 20;
    tagState.opacity += ((tagState.visible ? 1 : 0) - tagState.opacity) * (1 - Math.exp(-dt * fadeRate));

    if (tagState.opacity < 0.01 && !tagState.visible) {
      tag.style.opacity = '0';
      return;
    }

    // Anchor the tag's bottom-right corner just above-left of the cube
    const size = cubeSize * current.s;
    const cubeX = innerWidth / 2 + current.x * innerWidth;
    const cubeY = innerHeight / 2 + current.y * innerHeight;
    const bob = Math.sin(seconds * 1.3 + 1) * TAG_BOB * tagState.opacity;
    const x = cubeX - size * 0.22;
    const y = cubeY - size * 0.72 + tagState.y + bob;
    const scale = 1 - (tagState.y / TAG_DROP) * 0.04;

    tag.style.opacity = tagState.opacity.toFixed(3);
    tag.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-100%, -100%) scale(${scale.toFixed(4)})`;
  };

  requestAnimationFrame(frame);
}


/* ---------- Mobile nav (disclosure) ---------- */
function initMobileNav() {
  const button = document.getElementById('navMenu');
  const links = document.getElementById('primaryNav');
  if (!button || !links) return;

  const setOpen = (open) => {
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'close' : 'menu';
    links.classList.toggle('is-open', open);
  };

  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { setOpen(false); button.focus(); }
  });
  matchMedia('(width >= 52rem)').addEventListener('change', () => setOpen(false));
}

/* ---------- Nav dropdown (down arrow → section links) ---------- */
function initNavDrop() {
  const drop = document.querySelector('[data-drop]');
  const toggle = document.getElementById('navDropToggle');
  if (!drop || !toggle) return;

  const setOpen = (open) => toggle.setAttribute('aria-expanded', String(open));
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  drop.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
  drop.addEventListener('focusout', (event) => { if (!drop.contains(event.relatedTarget)) setOpen(false); });
  document.addEventListener('pointerdown', (event) => { if (isOpen() && !drop.contains(event.target)) setOpen(false); });
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) { event.stopPropagation(); setOpen(false); toggle.focus(); }
  }, true);
}

/* ---------- Marquee pause (WCAG 2.2.2) ---------- */
function initMarqueeToggle() {
  const toggle = document.querySelector('.marquee-toggle');
  const marquee = document.querySelector('.bn-marquee');
  if (!toggle || !marquee) return;
  toggle.addEventListener('click', () => {
    const paused = toggle.getAttribute('aria-pressed') !== 'true';
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.textContent = paused ? 'play' : 'pause';
    marquee.classList.toggle('is-paused', paused);
  });
}

initThemeToggle();
initMobileNav();
initNavDrop();
initBitDots();
initMarqueeToggle();
initDecrypt();
initReveal();
initScrollScenes();
initCursor();
initBit();
