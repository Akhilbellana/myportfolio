import React, { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../utils/decodeText'

interface SplashSquaresProps {
  color?: string
  columns?: number
  phoneColumns?: number
}

export const SplashSquares: React.FC<SplashSquaresProps> = ({
  color = '#0B0A0F',
  columns = 16,
  phoneColumns = 8,
}) => {
  const [cells, setCells] = useState<number[] | null>(null)
  const [grid, setGrid] = useState({ cols: columns, size: 90 })
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDone(true)
      return
    }
    const w = window.innerWidth
    const h = window.innerHeight
    const cols = w < 810 ? phoneColumns : columns
    const size = w / cols
    const rows = Math.ceil(h / size)

    setGrid({ cols, size })
    setCells(Array.from({ length: cols * rows }, () => Math.floor(Math.random() * 6)))

    const timers = [0, 1, 2, 3, 4, 5].map((i) =>
      window.setTimeout(() => setStep(i + 1), 200 + i * 85)
    )
    timers.push(window.setTimeout(() => setDone(true), 1200))

    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [columns, phoneColumns])

  if (done) return null

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        pointerEvents: 'none',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: `repeat(${grid.cols}, 1fr)`,
        gridAutoRows: `${grid.size}px`,
        background: cells ? 'transparent' : color,
      }}
    >
      {cells &&
        cells.map((val, idx) => (
          <i
            key={idx}
            style={{
              background: color,
              visibility: val < step ? 'hidden' : 'visible',
            }}
          />
        ))}
    </div>
  )
}

export const MenuSquaresReveal: React.FC<{ color?: string; columns?: number }> = ({
  color = '#0B0A0F',
  columns = 8,
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const [grid, setGrid] = useState<{ size: number; cells: number[] } | null>(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const w = el.clientWidth || window.innerWidth
    const h = el.clientHeight || window.innerHeight
    const size = w / columns
    const rows = Math.ceil(h / size)
    setGrid({
      size,
      cells: Array.from({ length: columns * rows }, () => Math.floor(Math.random() * 6)),
    })
    const timers = [0, 1, 2, 3, 4, 5].map((i) =>
      window.setTimeout(() => setStep(i + 1), i * 50)
    )
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [columns])

  const reduced = prefersReducedMotion()

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gridAutoRows: `${grid?.size ?? 50}px`,
        background: !grid || reduced || step >= 6 ? color : 'transparent',
        pointerEvents: 'none',
      }}
    >
      {grid &&
        !reduced &&
        step < 6 &&
        grid.cells.map((val, idx) => (
          <i
            key={idx}
            style={{
              background: color,
              visibility: val < step ? 'visible' : 'hidden',
            }}
          />
        ))}
    </div>
  )
}

