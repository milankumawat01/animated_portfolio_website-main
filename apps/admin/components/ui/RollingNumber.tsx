'use client'

import { useEffect, useState } from 'react'

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return reduced
}

export function RollingNumber({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  const reduced = usePrefersReducedMotion()
  const safe = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0
  const formatted = safe.toLocaleString('en-US')

  if (reduced) {
    return <span className={`rolling-number${className ? ` ${className}` : ''}`}>{formatted}</span>
  }

  const chars = formatted.split('')

  return (
    <span className={`rolling-number${className ? ` ${className}` : ''}`}>
      <span className="sr-only">{formatted}</span>
      <span className="rolling-number-visual" aria-hidden="true">
        {chars.map((char, index) => {
          const digit = char >= '0' && char <= '9' ? Number(char) : null
          if (digit === null) {
            return (
              <span key={`sep-${index}`} className="rolling-sep">
                {char}
              </span>
            )
          }
          return (
            <span key={`pos-${chars.length - index}`} className="rolling-digit">
              <span
                className="rolling-strip"
                style={{ transform: `translateY(${-digit * 10}%)` }}
              >
                {DIGITS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
