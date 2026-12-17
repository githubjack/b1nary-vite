import { clamp, hasFinePointer, lerp } from '../../../assets/ts/env'

/* Cube engine. Each Home section is a pose; scroll picks the two poses you're
   between, the cube holds a pose while you read and travels between them, and
   the cursor adds a lean and a look-at. Position, scale and rotation run on a
   spring (damping ratio ≈ 0.8: one soft overshoot), so it can be interrupted
   anywhere. Stacking: .bit z 61, over the intro panels (60). */
const SPRING = { stiffness: 110, damping: 17 }
const GLOW_RATE = 7
const SCROLL_TILT = 0.012 // degrees per px/s of scroll speed
const SCROLL_TILT_MAX = 14
const LEAN = 0.04 // drift toward the cursor, fraction of the viewport
const TILT = { x: 14, y: 20 } // look-at, degrees
const MOBILE = 832 // below this the cube parks in the corner after the intro
const HERO_SCALE = 1.15

/* Tag: springs up 18px with one soft overshoot (damping ratio ≈ 0.55) */
const TAG_SPRING = { stiffness: 220, damping: 16 }
const TAG_DROP = 18
const TAG_BOB = 5
const TAG_ARRIVED = 0.04

/* Intro spacing, measured on glyph bounds rather than line boxes */
const INTRO_GAP = 48
const INTRO_CUBE_BOX = 1.22 // turned cube's visual height ÷ its face size

type Vec3 = [number, number, number]
type Motion = { x: number; y: number; s: number; rx: number; ry: number }
type Pose = Motion & { at: number; glow: number; lean: number; tag?: string }

const normalize = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/* Light from the top-left, slightly in front (y is down in CSS) */
const LIGHT = normalize([-0.4, -0.6, 0.75])
const HALF = normalize([LIGHT[0], LIGHT[1], LIGHT[2] + 1])
const AMBIENT = 0.35
const SHININESS = 12

const FACES: Record<string, Vec3> = {
  front: [0, 0, 1],
  back: [0, 0, -1],
  right: [1, 0, 0],
  left: [-1, 0, 0],
  top: [0, -1, 0],
  bottom: [0, 1, 0],
}

// Same order as the CSS transform: rotateX(rx) rotateY(ry), so Y first, then X
const rotate = ([x, y, z]: Vec3, rx: number, ry: number): Vec3 => {
  const ay = (ry * Math.PI) / 180
  const ax = (rx * Math.PI) / 180
  const x1 = x * Math.cos(ay) + z * Math.sin(ay)
  const z1 = -x * Math.sin(ay) + z * Math.cos(ay)
  return [x1, y * Math.cos(ax) - z1 * Math.sin(ax), y * Math.sin(ax) + z1 * Math.cos(ax)]
}

const capMetrics = (el: HTMLElement) => {
  const style = getComputedStyle(el)
  const ctx = document.createElement('canvas').getContext('2d')!
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  const m = ctx.measureText(el.textContent?.trim() ?? '')
  return { ascent: m.fontBoundingBoxAscent, fontDescent: m.fontBoundingBoxDescent, cap: m.actualBoundingBoxAscent, descent: m.actualBoundingBoxDescent }
}

/* Centres cube + wordmark in the frame the four corner labels make. Returns
   the cube's y offset. Measured with the panels closed (--p 0), whatever the
   current scroll, so a resize or reload part-way down can't misplace it. */
function layoutIntro(cubeSize: number) {
  const panels = document.querySelector<HTMLElement>('.hero-panels')
  const word = panels?.querySelector<HTMLElement>('.hero-wordmark')
  if (!panels || !word || !cubeSize) return -0.06

  const root = document.documentElement
  const p = root.style.getPropertyValue('--p')
  root.style.setProperty('--p', '0')
  panels.classList.add('is-centered')

  const top = panels.querySelector('.hero-panel-label')
  const bottom = panels.querySelector('.hero-panel-state')
  const frameTop = top ? top.getBoundingClientRect().bottom : 0
  const frameBottom = bottom && getComputedStyle(bottom).display !== 'none' ? bottom.getBoundingClientRect().top : innerHeight

  const metrics = capMetrics(word)
  const cubeHeight = cubeSize * INTRO_CUBE_BOX
  const groupHeight = cubeHeight + INTRO_GAP + metrics.cap + metrics.descent
  const groupTop = frameTop + (frameBottom - frameTop - groupHeight) / 2

  // Place the wordmark's cap line, not its line box
  const style = getComputedStyle(word)
  const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize)
  const halfLeading = (lineHeight - (metrics.ascent + metrics.fontDescent)) / 2
  const capTop = groupTop + cubeHeight + INTRO_GAP
  panels.style.setProperty('--intro-word-y', `${(capTop - metrics.ascent + metrics.cap - halfLeading).toFixed(1)}px`)

  if (p) root.style.setProperty('--p', p)
  else root.style.removeProperty('--p')
  return (groupTop + cubeHeight / 2 - innerHeight / 2) / innerHeight
}

function getPoses(cubeSize: number): Pose[] {
  const vw = innerWidth
  const vh = innerHeight
  const maxScroll = document.documentElement.scrollHeight - vh
  const top = (id: string) => document.getElementById(id)?.offsetTop ?? 0
  const tagOf = (id: string) => document.querySelector(`#${id} .is-cube-tagged`)?.textContent?.trim().toLowerCase()
  const hero = document.getElementById('top')
  const heroEnd = hero ? hero.offsetTop + (hero.offsetHeight - vh) * 0.7 : 0
  const isMobile = vw < MOBILE
  const introY = layoutIntro(cubeSize)

  type Draft = Partial<Pose> & Pick<Pose, 'at' | 'rx' | 'ry' | 'glow'>
  // Narrow screens: park bottom-right for the hero hand-off, then slide out
  const park = (pose: Draft): Draft => (isMobile ? { ...pose, x: 0.5 - 40 / vw, y: 0.5 - 64 / vh, s: 0.34 } : pose)
  const away = (pose: Draft): Draft => (isMobile ? { ...park(pose), x: 0.5 + 80 / vw } : pose)

  /* Card sections: sit in the gutter beside the container, no lean, so the
     cube never drifts over text. Too narrow a gutter: step off screen. */
  const content = document.querySelector<HTMLElement>('#services .u-container')
  const contentEnd = content ? content.getBoundingClientRect().right - parseFloat(getComputedStyle(content).paddingInlineEnd) : vw
  const gutter = vw - contentEnd
  const footprint = (cubeSize || 160) * 0.45 * 1.5
  const gutterX = gutter >= footprint + 16 ? 0.5 - gutter / 2 / vw : 0.5 + footprint / vw
  const inGutter = (pose: Draft): Draft => (isMobile ? away(pose) : { ...pose, x: gutterX, s: 0.45, lean: 0 })

  const drafts: Draft[] = [
    { at: 0, x: 0, y: introY, s: 1, rx: -22, ry: 45, glow: 0 },
    park({ at: heroEnd, x: 0.27, y: 0.02, s: HERO_SCALE, rx: -26, ry: 145, glow: 0, tag: tagOf('top') }),
    away({ at: top('pillars') - vh * 0.2, x: 0.36, y: -0.2, s: 0.5, rx: 55, ry: 250, glow: 0 }),
    inGutter({ at: top('services') - vh * 0.1, y: -0.12, rx: -30, ry: 330, glow: 0 }),
    away({ at: top('manifesto') - vh * 0.1, x: 0.28, y: 0, s: 1.1, rx: -18, ry: 520, glow: 1 }),
    inGutter({ at: top('testimonials') - vh * 0.1, y: 0.08, rx: 30, ry: 580, glow: 0.2 }),
    away({ at: top('contact') - vh * 0.15, x: 0.27, y: 0.04, s: 0.85, rx: -24, ry: 630, glow: 0.35, tag: tagOf('contact') }),
    isMobile // lift clear of the footer's status row
      ? { ...park({ at: maxScroll, rx: -90, ry: 720, glow: 0 }), y: 0.5 - 136 / vh }
      : { at: maxScroll, x: 0.32, y: 0.34, s: 0.5, rx: -90, ry: 720, glow: 0 },
  ]
  return drafts.map((pose) => ({ lean: 1, x: 0, y: 0, s: 1, ...pose })).sort((a, b) => a.at - b.at)
}

// Hold each pose for the first and last 20% of the gap, travel through the middle
const travel = (t: number) => {
  const x = clamp((t - 0.2) / 0.6)
  return x * x * (3 - 2 * x)
}

function poseAt(poses: Pose[], scroll: number): Pose {
  const last = poses[poses.length - 1]
  if (scroll <= poses[0].at) return poses[0]
  if (scroll >= last.at) return last
  const i = poses.findIndex((_, n) => scroll < (poses[n + 1]?.at ?? Infinity))
  const from = poses[i]
  const to = poses[i + 1]
  const t = travel((scroll - from.at) / (to.at - from.at))
  const mix = (key: 'x' | 'y' | 's' | 'rx' | 'ry' | 'glow' | 'lean') => lerp(from[key], to[key], t)
  return {
    at: scroll, x: mix('x'), y: mix('y'), s: mix('s'), rx: mix('rx'), ry: mix('ry'), glow: mix('glow'), lean: mix('lean'),
    tag: t === 0 ? from.tag : t === 1 ? to.tag : undefined,
  }
}

export function startBit(bit: HTMLElement) {
  const pos = bit.querySelector<HTMLElement>('.bit-pos')!
  const cube = bit.querySelector<HTMLElement>('.bit-cube')!
  const tag = bit.querySelector<HTMLElement>('.bit-tag')!
  const faces = Object.entries(FACES).map(([name, normal]) => ({ el: bit.querySelector<HTMLElement>(`.bit-face--${name}`)!, normal }))

  // Cached: reading layout every frame would force a reflow
  let cubeSize = cube.offsetWidth
  let poses = getPoses(cubeSize)
  const refresh = () => {
    cubeSize = cube.offsetWidth
    poses = getPoses(cubeSize)
  }

  const pointer = { x: 0, y: 0 }
  const onPointer = ({ clientX, clientY }: PointerEvent) => {
    pointer.x = (clientX / innerWidth) * 2 - 1
    pointer.y = (clientY / innerHeight) * 2 - 1
  }

  const current = { ...poseAt(poses, scrollY) }
  const velocity: Motion = { x: 0, y: 0, s: 0, rx: 0, ry: 0 }
  const label = { visible: false, text: '', y: TAG_DROP, vy: 0, opacity: 0 }
  let lastTime = performance.now()
  let lastScroll = scrollY
  let scrollSpeed = 0
  let raf = 0

  // Paint each face by how directly it meets the light (Lambert + Blinn specular)
  const light = () => {
    faces.forEach(({ el, normal }) => {
      const n = rotate(normal, current.rx, current.ry)
      if (n[2] <= 0) return
      el.style.setProperty('--light', (AMBIENT + (1 - AMBIENT) * Math.max(0, dot(n, LIGHT))).toFixed(3))
      el.style.setProperty('--spec', (Math.max(0, dot(n, HALF)) ** SHININESS).toFixed(3))
    })
  }

  /* Shows once the cube has arrived at a tagged pose and hides as it leaves.
     New text only swaps in once the old one has fully faded. */
  const updateTag = (pose: Pose, dt: number, seconds: number) => {
    const wanted = innerWidth >= MOBILE ? pose.tag : undefined
    const arrived = Math.abs(current.s - pose.s) < TAG_ARRIVED && Math.abs(current.x - pose.x) < TAG_ARRIVED
    if (label.visible && wanted !== label.text) label.visible = false
    else if (!label.visible && wanted && arrived && (wanted === label.text || label.opacity < 0.01)) {
      label.text = wanted
      tag.textContent = wanted
      label.visible = true
    }

    const force = -TAG_SPRING.stiffness * (label.y - (label.visible ? 0 : TAG_DROP)) - TAG_SPRING.damping * label.vy
    label.vy += force * dt
    label.y += label.vy * dt
    // Eases in, leaves quickly
    label.opacity += ((label.visible ? 1 : 0) - label.opacity) * (1 - Math.exp(-dt * (label.visible ? 8 : 20)))
    if (label.opacity < 0.01 && !label.visible) {
      tag.style.opacity = '0'
      return
    }

    // The tag's bottom-right corner sits just above-left of the cube
    const size = cubeSize * current.s
    const x = innerWidth / 2 + current.x * innerWidth - size * 0.22
    const bob = Math.sin(seconds * 1.3 + 1) * TAG_BOB * label.opacity
    const y = innerHeight / 2 + current.y * innerHeight - size * 0.72 + label.y + bob
    tag.style.opacity = label.opacity.toFixed(3)
    tag.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-100%, -100%) scale(${(1 - (label.y / TAG_DROP) * 0.04).toFixed(4)})`
  }

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000)
    lastTime = now
    const seconds = now / 1000

    // Scroll speed tips the cube with momentum, then it springs back
    const rawSpeed = dt > 0 ? (scrollY - lastScroll) / dt : 0
    lastScroll = scrollY
    scrollSpeed += (rawSpeed - scrollSpeed) * (1 - Math.exp(-dt * 10))
    const scrollTilt = clamp(-scrollSpeed * SCROLL_TILT, -SCROLL_TILT_MAX, SCROLL_TILT_MAX)

    const pose = poseAt(poses, scrollY)
    const target: Motion = {
      x: pose.x + pointer.x * LEAN * pose.lean,
      y: pose.y + pointer.y * LEAN * pose.lean + Math.sin(seconds * 0.9) * 0.006,
      s: pose.s,
      rx: pose.rx - pointer.y * TILT.x + scrollTilt,
      ry: pose.ry + pointer.x * TILT.y + Math.sin(seconds * 0.5) * 6,
    }
    for (const key of ['x', 'y', 's', 'rx', 'ry'] as const) {
      velocity[key] += (SPRING.stiffness * (target[key] - current[key]) - SPRING.damping * velocity[key]) * dt
      current[key] += velocity[key] * dt
    }
    current.glow += (pose.glow - current.glow) * (1 - Math.exp(-dt * GLOW_RATE))

    pos.style.transform = `translate3d(${(current.x * innerWidth).toFixed(1)}px, ${(current.y * innerHeight).toFixed(1)}px, 0) scale(${current.s.toFixed(3)})`
    cube.style.transform = `rotateX(${current.rx.toFixed(2)}deg) rotateY(${current.ry.toFixed(2)}deg)`
    cube.style.setProperty('--glow', current.glow.toFixed(3))
    light()
    updateTag(pose, dt, seconds)
    raf = requestAnimationFrame(frame)
  }

  // Sections can change height (fonts, images, narrow layouts): re-read the poses
  const sizeObserver = new ResizeObserver(refresh)
  sizeObserver.observe(document.body)
  addEventListener('resize', refresh)
  if (hasFinePointer()) addEventListener('pointermove', onPointer, { passive: true })
  document.fonts.ready.then(() => bit.isConnected && refresh())
  raf = requestAnimationFrame(frame)

  return () => {
    cancelAnimationFrame(raf)
    sizeObserver.disconnect()
    removeEventListener('resize', refresh)
    removeEventListener('pointermove', onPointer)
  }
}
