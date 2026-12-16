import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSVars } from '../../../assets/ts/env'
import { cornerRows, edgeRows, type Corner, type Edge, type PixelRow } from './pixels'

/* Blocky pixels that spill out of the parent's edges or corners. Place it as
   the last child of a positioned element; the colour is the parent's --px.
   Motion: rows step in, nearest first. opacity 0 → 1, 240ms, steps(2),
   20ms per row, once a quarter is in view; outside the band, in its stacking
   context. Styles: assets/css/shared/pixel-scatter.css. */
const CELL = 16
const CORNER_GRID = 10
const REACH = 5

function Spill({ side, width, height, rows }: { side: string; width: number; height: number; rows: PixelRow[] }) {
  const ref = useRef<SVGSVGElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const svg = ref.current
    if (!svg || shown) return
    const observer = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), { threshold: 0.25 })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [shown])

  return (
    <svg ref={ref} className={`hl-px ${side}${shown ? ' is-in' : ''}`} width={width} height={height} viewBox={`0 0 ${width} ${height}`} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {rows.map(({ row, d }) => (
        <path key={row} d={d} style={{ '--r': row } as CSSVars} />
      ))}
    </svg>
  )
}

export default function PixelScatter({ seed, edges = [], corners = [] }: { seed: string; edges?: Edge[]; corners?: Corner[] }) {
  const probe = useRef<HTMLSpanElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const host = probe.current?.parentElement
    if (!host) return
    // Only redraw when the number of pixel columns changes
    const observer = new ResizeObserver(() => {
      setWidth((old) => (Math.round(old / CELL) === Math.round(host.offsetWidth / CELL) ? old : host.offsetWidth))
    })
    observer.observe(host)
    return () => observer.disconnect()
  }, [])

  const edgeList = edges.join(' ')
  const cornerList = corners.join(' ')
  const spills = useMemo(() => {
    if (!width) return []
    const size = CORNER_GRID * CELL
    return [
      ...(edgeList.split(' ').filter(Boolean) as Edge[]).map((edge) => ({
        side: `hl-px--${edge}`,
        width,
        height: REACH * CELL,
        rows: edgeRows(edge, width, REACH, CELL, seed),
      })),
      ...(cornerList.split(' ').filter(Boolean) as Corner[]).map((corner) => ({
        side: `hl-px--corner hl-px--${corner}`,
        width: size,
        height: size,
        rows: cornerRows(corner, CORNER_GRID, CELL, seed),
      })),
    ]
  }, [width, seed, edgeList, cornerList])

  return (
    <>
      <span ref={probe} hidden />
      {spills.map((spill) => (
        <Spill key={spill.side} {...spill} />
      ))}
    </>
  )
}
