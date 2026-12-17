import type { PreviousProject } from './previousProjects'

/* Draws a hover plate on canvas: the client's logo (or the brand's initials)
   on a 1-bit dither, with the name, year and role below. Plates alternate
   dark and paper down the list. Returns a PNG data URL. */
const W = 640
const H = 800
const PAD = 40
const MIN_PX = 16
const CELL = 20
const TEXT_BAND = 580
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 'monospace'

const initials = (text: string) => {
  const words = text.split(/\s+/).filter(Boolean)
  return (words.length > 1 ? words[0][0] + words[1][0] : text.slice(0, 2)).toUpperCase()
}

/* Long names stay on the plate: shrink to a floor, then wrap or clip */
const fit = (g: CanvasRenderingContext2D, text: string, maxWidth: number, weight: number, px: number, family: string) => {
  for (let size = px; size >= MIN_PX; size--) {
    g.font = `${weight} ${size}px ${family}`
    if (g.measureText(text).width <= maxWidth) return
  }
}
const clip = (g: CanvasRenderingContext2D, text: string, maxWidth: number) => {
  if (g.measureText(text).width <= maxWidth) return text
  let out = text
  while (out && g.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1)
  return `${out.trimEnd()}…`
}
const wrap = (g: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) => {
  const lines: string[] = []
  let line = ''
  text.split(/\s+/).forEach((word) => {
    const next = line ? `${line} ${word}` : word
    if (line && g.measureText(next).width > maxWidth) {
      lines.push(line)
      line = word
    } else line = next
  })
  if (line) lines.push(line)
  const kept = lines.slice(0, maxLines)
  if (lines.length > maxLines) kept[maxLines - 1] += ` ${lines.slice(maxLines).join(' ')}`
  return kept.map((l) => clip(g, l, maxWidth))
}

export function drawPlate(project: PreviousProject, index: number, logo?: HTMLImageElement) {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')
  if (!g) return ''

  const dark = index % 2 === 0
  const ground = dark ? '#1c1b19' : '#f4f1ea'
  const fore = dark ? '#f4f1ea' : '#1c1b19'
  const muted = dark ? '#9a968e' : '#67635c'
  const mono = token('--font-mono')

  g.fillStyle = ground
  g.fillRect(0, 0, W, H)
  g.fillStyle = fore
  g.globalAlpha = 0.16
  for (let y = 0; y < TEXT_BAND / CELL; y++) {
    for (let x = 0; x < W / CELL; x++) {
      const field = 0.04 + 0.32 * ((x / (W / CELL)) * 0.4 + (y / (H / CELL)) * 0.6)
      if (BAYER[y % 4][x % 4] / 16 < field) g.fillRect(x * CELL + 8, y * CELL + 8, 4, 4)
    }
  }
  g.globalAlpha = 1

  g.font = `400 26px ${mono}`
  g.fillText((index + 1).toString(2).padStart(2, '0'), PAD, 64)
  g.fillStyle = '#67fd5a'
  g.fillRect(W - 56, 46, 16, 16)

  const centreY = 320
  if (logo) {
    const k = Math.min(300 / logo.naturalWidth, 300 / logo.naturalHeight)
    g.drawImage(logo, W / 2 - (logo.naturalWidth * k) / 2, centreY - (logo.naturalHeight * k) / 2, logo.naturalWidth * k, logo.naturalHeight * k)
  } else {
    g.fillStyle = fore
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `400 220px ${token('--font-pixel')}`
    g.fillText(initials(project.brand), W / 2, centreY)
  }

  const textWidth = W - PAD * 2
  const title = project.brand.toUpperCase()
  const role = project.role.toUpperCase()
  g.textAlign = 'left'
  g.textBaseline = 'alphabetic'
  g.fillStyle = fore
  fit(g, title, textWidth, 700, 24, mono)
  g.fillText(clip(g, title, textWidth), PAD, 620)
  g.fillStyle = muted
  g.font = `400 22px ${mono}`
  g.fillText(project.year, PAD, 654)
  fit(g, role, textWidth, 400, 22, mono)
  wrap(g, role, textWidth, 2).forEach((line, n) => g.fillText(line, PAD, 712 + n * 30))
  return canvas.toDataURL('image/png')
}

/** Draws every plate up front (fonts first), so a swap never decodes mid-hover. */
export async function drawPlates(projects: PreviousProject[]) {
  const mono = token('--font-mono')
  await Promise.all([`400 220px ${token('--font-pixel')}`, `700 24px ${mono}`, `400 22px ${mono}`].map((font) => document.fonts.load(font).catch(() => null)))
  return Promise.all(
    projects.map(async (project, i) => {
      const logo = new Image()
      if (project.logo) logo.src = project.logo
      const loaded = project.logo ? await logo.decode().then(() => true, () => false) : false
      const url = drawPlate(project, i, loaded ? logo : undefined)
      const warm = new Image()
      warm.src = url
      await warm.decode().catch(() => null)
      return url
    }),
  )
}
