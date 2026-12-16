/* Small helpers used by every animated component. Read at call time, so a
   change of system setting is picked up on the next mount. */
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const hasFinePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Inline style that also accepts CSS custom properties. */
export type CSSVars = React.CSSProperties & Record<`--${string}`, string | number>
