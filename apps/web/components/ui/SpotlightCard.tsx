'use client'

import React, { useRef, useEffect } from 'react'
import Link from 'next/link'

interface SpotlightCardLinkProps extends React.ComponentProps<typeof Link> {
  children: React.ReactNode
}

export function SpotlightCardLink({ className = '', children, onPointerMove, ...props }: SpotlightCardLinkProps) {
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    onPointerMove?.(e)
    if (e.pointerType !== 'mouse') return
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--mx', `${x}px`)
      el.style.setProperty('--my', `${y}px`)
      rafRef.current = null
    })
  }

  return (
    <Link
      {...props}
      onPointerMove={handlePointerMove}
      className={`spotlight-card ${className}`}
    >
      {children}
    </Link>
  )
}
