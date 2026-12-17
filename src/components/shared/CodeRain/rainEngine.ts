import { prefersReducedMotion } from '../../../assets/ts/env'

/* Canvas 2D code rain. Each 14px column runs a falling head with a fading
   trail; a slow "waves" field brightens and dims it, glyphs shimmer and swap,
   heads bloom, and scan lines sit on top. Values: MOTION.md, Hola. */
const CELL = 14
const CONTRAST = 1.15
const SHIMMER = 0.15
const SPEED = 0.4
const SCAN = 0.3
const LEVELS = 10 // alpha buckets: one fillStyle per bucket per frame
const CHARS = '01010101011010010110<>/=+*{}[]'

type Column = { y: number; speed: number; trail: number; wait: number }
type Glyph = { ch: string; next: number; phase: number }
type Palette = { ground: string | null; glyph: string; scan: string }

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = () => CHARS[(Math.random() * CHARS.length) | 0]
const hexToRgb = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`
}

export function startCodeRain(canvas: HTMLCanvasElement, { themed = false, runWhile = () => true }: { themed?: boolean; runWhile?: () => boolean }) {
  const panel = canvas.parentElement
  const ctx = canvas.getContext('2d', { alpha: themed })
  if (!panel || !ctx) return

  const root = document.documentElement
  const reduced = prefersReducedMotion()
  const token = (name: string, fallback: string) => getComputedStyle(root).getPropertyValue(name).trim() || fallback

  const readPalette = (): Palette => {
    if (themed && root.dataset.theme !== 'dark') {
      const glyph = (getComputedStyle(canvas).color.match(/[\d.]+/g) ?? ['75', '85', '99']).slice(0, 3).join(', ')
      return { ground: null, glyph, scan: glyph }
    }
    return { ground: token('--hl-electric', '#2b2622'), glyph: hexToRgb(token('--hl-cream', '#f2f0ec')), scan: token('--hl-rain-scan', '0, 0, 0') }
  }

  let palette = readPalette()
  let w = 0
  let h = 0
  let cols = 0
  let rows = 0
  let columns: Column[] = []
  let grid: Glyph[] = []
  let scanPattern: CanvasPattern | null = null
  let raf = 0
  let last = 0
  let inView = true
  let stopped = false

  const newColumn = (above: boolean): Column => ({ y: above ? -rand(0, rows) : rand(0, rows), speed: rand(6, 14) * SPEED * 2.5, trail: rand(8, 22) | 0, wait: 0 })

  const makeScan = () => {
    scanPattern = null
    if (!palette.ground) return // light, see-through: no scan lines
    const tile = document.createElement('canvas')
    tile.width = 1
    tile.height = 3
    const t = tile.getContext('2d')
    if (!t) return
    t.fillStyle = `rgba(${palette.scan}, ${SCAN * 0.55})`
    t.fillRect(0, 2, 1, 1)
    scanPattern = ctx.createPattern(tile, 'repeat')
  }

  const resize = () => {
    const r = panel.getBoundingClientRect()
    const dpr = Math.min(devicePixelRatio || 1, 2)
    w = Math.max(1, Math.round(r.width))
    h = Math.max(1, Math.round(r.height))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    cols = Math.ceil(w / CELL)
    rows = Math.ceil(h / CELL)
    columns = Array.from({ length: cols }, () => newColumn(false))
    grid = Array.from({ length: cols * rows }, () => ({ ch: pick(), next: rand(0.12, 0.6), phase: rand(0, Math.PI * 2) }))
    makeScan()
  }

  const field = (x: number, y: number, t: number) => {
    const nx = x / cols
    const ny = y / rows
    const v = 0.5 + 0.28 * Math.sin(nx * 5.2 + t * 0.22 + Math.sin(ny * 3.1 + t * 0.15)) + 0.22 * Math.cos(ny * 4.4 - t * 0.17 + nx * 2.3)
    return Math.min(1, Math.max(0, (v - 0.5) * CONTRAST + 0.5))
  }

  const draw = (now: number) => {
    const t = now / 1000
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now

    if (palette.ground) {
      ctx.fillStyle = palette.ground
      ctx.fillRect(0, 0, w, h)
    } else ctx.clearRect(0, 0, w, h)

    const buckets: [number, number, string][][] = Array.from({ length: LEVELS }, () => [])
    const heads: [number, number, string][] = []

    columns.forEach((col, c) => {
      if (col.wait > 0) {
        col.wait -= dt
        return
      }
      col.y += col.speed * dt
      if (col.y - col.trail > rows) {
        Object.assign(col, newColumn(true), { wait: rand(0.3, 2.5) })
        return
      }
      const head = Math.floor(col.y)
      for (let k = 0; k < col.trail; k++) {
        const r = head - k
        if (r < 0 || r >= rows) continue
        const cell = grid[r * cols + c]
        cell.next -= dt
        if (cell.next <= 0) {
          cell.ch = pick()
          cell.next = rand(0.12, 0.6)
        }
        if (k === 0) {
          heads.push([c, r, cell.ch])
          continue
        }
        const fade = 1 - k / col.trail
        const shimmer = 1 + SHIMMER * Math.sin(t * ((Math.PI * 2) / 2.4) + cell.phase)
        const alpha = fade * fade * (0.35 + 0.65 * field(c, r, t)) * shimmer
        const level = Math.min(LEVELS - 1, Math.max(0, Math.round(alpha * (LEVELS - 1))))
        if (level > 0) buckets[level].push([c, r, cell.ch])
      }
    })

    const put = ([c, r, ch]: [number, number, string]) => ctx.fillText(ch, c * CELL + CELL / 2, r * CELL + CELL / 2)
    ctx.font = `${CELL}px "Departure Mono", "JetBrains Mono", ui-monospace, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    buckets.forEach((bucket, level) => {
      if (!bucket.length) return
      ctx.fillStyle = `rgba(${palette.glyph}, ${((level / (LEVELS - 1)) * 0.75).toFixed(3)})`
      bucket.forEach(put)
    })

    ctx.save()
    ctx.shadowColor = `rgba(${palette.glyph}, ${palette.ground ? 0.9 : 0.35})`
    ctx.shadowBlur = 14
    ctx.fillStyle = `rgb(${palette.glyph})`
    heads.forEach(put)
    ctx.restore()

    if (scanPattern) {
      ctx.fillStyle = scanPattern
      ctx.fillRect(0, 0, w, h)
    }
  }

  const running = () => !stopped && inView && !document.hidden && runWhile()
  const loop = (now: number) => {
    raf = 0
    if (!running()) {
      last = 0
      return
    }
    draw(now)
    raf = requestAnimationFrame(loop)
  }
  const wake = () => {
    if (!raf && !reduced && running()) raf = requestAnimationFrame(loop)
  }
  const still = () => draw(performance.now() + 4000)
  const onResize = () => {
    resize()
    if (reduced) still()
  }

  const viewObserver = new IntersectionObserver(
    ([e]) => {
      inView = e.isIntersecting
      wake()
    },
    { rootMargin: '80px 0px' },
  )
  const themeObserver = new MutationObserver(() => {
    palette = readPalette()
    makeScan()
    if (reduced) still()
    else wake()
  })

  document.fonts.load(`${CELL}px "Departure Mono"`).finally(() => {
    if (stopped) return
    resize()
    if (reduced) still()
    else wake()
  })
  viewObserver.observe(panel)
  if (themed) themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  addEventListener('resize', onResize, { passive: true })
  addEventListener('scroll', wake, { passive: true })
  document.addEventListener('visibilitychange', wake)

  return () => {
    stopped = true
    cancelAnimationFrame(raf)
    viewObserver.disconnect()
    themeObserver.disconnect()
    removeEventListener('resize', onResize)
    removeEventListener('scroll', wake)
    document.removeEventListener('visibilitychange', wake)
  }
}
