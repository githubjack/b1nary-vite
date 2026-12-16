import { Children, Fragment, isValidElement, useEffect, useRef, useState, type ElementType, type HTMLAttributes, type ReactNode } from 'react'
import type { CSSVars } from '../../../assets/ts/env'
import Outline from './Outline'

/* Display text that rises word by word as it scrolls into view.
   Motion: translateY 105% → 0, 500ms, cubic-bezier(0.4, 0, 0.2, 1), 40ms per
   word, inside an overflow-hidden mask. Styles: assets/css/shared/reveal.css.

   whole: a word with an outlined letter rises as one. Without it, the outlined
   letter and the letters around it rise one after another. */
type SplitTextProps = HTMLAttributes<HTMLElement> & { as?: ElementType; whole?: boolean; children: ReactNode }

/* Titles arrive as <>…</>, so look inside fragments. */
const flatten = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((node) =>
    isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment ? flatten(node.props.children) : [node],
  )

function split(children: ReactNode, whole: boolean) {
  const out: ReactNode[] = []
  let word: ReactNode[] = []
  let count = 0

  const mask = (content: ReactNode) => {
    const style: CSSVars = { '--w': count }
    count += 1
    return (
      <span className="hl-w" key={count}>
        <span className="hl-w__in" style={style}>{content}</span>
      </span>
    )
  }
  const flush = () => {
    if (word.length === 1) out.push(mask(word[0]))
    else if (word.length && whole) out.push(mask(word))
    // Several pieces: each rises on its own, but the word never breaks across lines
    else if (word.length) out.push(<span className="hl-word" key={`word${count}`}>{word.map(mask)}</span>)
    word = []
  }

  flatten(children).forEach((node, n) => {
    if (typeof node === 'string') {
      node.split(/(\s+)/).forEach((part, i) => {
        if (!part) return
        if (!/^\s+$/.test(part)) return word.push(<Fragment key={`${n}-${i}`}>{part}</Fragment>)
        flush()
        out.push(part)
      })
    } else if (isValidElement(node) && node.type === Outline) {
      word.push(<Fragment key={n}>{node}</Fragment>)
    } else {
      flush()
      out.push(<Fragment key={`x${n}`}>{node}</Fragment>) // e.g. the title's full-stop bit: not masked
    }
  })
  flush()
  return out
}

export default function SplitText({ as: Tag = 'p', whole = false, className = '', children, ...rest }: SplitTextProps) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || shown) return
    const observer = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), { threshold: 0.3 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [shown])

  return (
    <Tag ref={ref} className={`${className} hl-split${shown ? ' is-in' : ''}`.trim()} {...rest}>
      {split(children, whole)}
    </Tag>
  )
}
