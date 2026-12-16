/* Pixel patterns for PixelScatter. Seeded, so each host draws the same
   pattern on every load. */
export type Edge = 'top' | 'bottom'
export type Corner = 'tl' | 'tr' | 'bl' | 'br'
export type PixelRow = { row: number; d: string }

type Cell = [x: number, y: number, w: number, h: number, row: number]

const rng = (seed: number) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261)
const noise2 = (seed: number) => {
  const h = (x: number, y: number) => rng(seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263))()
  const s = (t: number) => t * t * (3 - 2 * t)
  return (x: number, y: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = s(x - xi)
    const yf = s(y - yi)
    const a = h(xi, yi)
    const b = h(xi + 1, yi)
    const c = h(xi, yi + 1)
    const d = h(xi + 1, yi + 1)
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf
  }
}

/* One path per row (far lighter than a rect per cell); the row drives the stagger */
const toRows = (cells: Cell[], size: number): PixelRow[] => {
  const rows = new Map<number, string>()
  cells.forEach(([x, y, w, h, row]) => {
    const d = `M${x * size} ${y * size}h${w * size}v${h * size}h${-w * size}z`
    rows.set(row, (rows.get(row) ?? '') + d)
  })
  return [...rows].sort((a, b) => a[0] - b[0]).map(([row, d]) => ({ row, d }))
}

/* Edge spill, rows counted outward from the edge:
   1. skyline: plateaus 2–6 columns wide, 0–3 rows tall
   2. bites: a few cells knocked out of the skyline's top row
   3. scatter: falls off with distance, gated by noise so strays clump
   4. outliers: rare 1×1 / 2×1 / 2×2 blocks far out */
export function edgeRows(edge: Edge, width: number, reach: number, size: number, seedText: string): PixelRow[] {
  const seed = hash(seedText + edge)
  const cols = Math.ceil(width / size)
  const r = rng(seed)
  const n = noise2(seed)
  const cells: [number, number, number, number][] = []
  const sky: number[] = []

  for (let x = 0; x < cols; ) {
    const run = 2 + Math.floor(r() * 5)
    const height = Math.min(reach - 2, Math.round(Math.pow(n(x / 9, 0.5), 1.1) * 4.6))
    for (let i = 0; i < run && x < cols; i++, x++) sky[x] = height
  }
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < sky[x]; y++) {
      if (y === sky[x] - 1 && y > 0 && r() < 0.14) continue
      cells.push([x, y, 1, 1])
    }
    for (let y = sky[x]; y < reach; y++) {
      const d = y - sky[x] + 1
      const clump = n(x / 3.2, y / 2.2 + 7) > 0.52 ? 1 : 0.18
      if (r() < 0.6 * Math.exp(-d / 1.5) * clump) cells.push([x, y, 1, 1])
    }
    if (r() < 0.018) {
      const y = Math.max(sky[x] + 2, Math.floor(reach * (0.45 + r() * 0.5)) - 1)
      const s = r()
      cells.push([x, y, s < 0.5 ? 1 : 2, s < 0.8 ? 1 : 2])
    }
  }
  return toRows(cells.map(([x, y, w, h]) => [x, edge === 'top' ? reach - y - h : y, w, h, y]), size)
}

/* A cluster that dissolves away from the corner it touches. */
export function cornerRows(corner: Corner, grid: number, size: number, seedText: string): PixelRow[] {
  const seed = hash(seedText + corner)
  const r = rng(seed)
  const n = noise2(seed)
  const core = Math.max(1.2, grid * 0.2)
  const fall = Math.max(1.8, grid * 0.34)
  const fromLeft = corner[1] === 'r'
  const fromTop = corner[0] === 'b'
  const cells: Cell[] = []

  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const d = Math.hypot(x, y)
      const clump = d < core ? 1 : n(x / 2, y / 2) > 0.45 ? 1 : 0.25
      if (d < core || r() < 0.9 * Math.exp(-(d - core) / fall) * clump)
        cells.push([fromLeft ? x : grid - 1 - x, fromTop ? y : grid - 1 - y, 1, 1, Math.max(x, y)])
    }
  }
  return toRows(cells, size)
}
