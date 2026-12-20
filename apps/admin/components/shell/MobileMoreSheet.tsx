'use client'
import { useAuthActions } from '@convex-dev/auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import {
  Briefcase,
  FileText,
  Image as ImageIcon,
  LogOut,
  Settings,
  Sparkles,
  X,
} from 'lucide-react'

const MORE_ITEMS = [
  { href: '/dashboard/blog', label: 'Blog', Icon: FileText },
  { href: '/dashboard/experience', label: 'Experience', Icon: Briefcase },
  { href: '/dashboard/skills', label: 'Skills', Icon: Sparkles },
  { href: '/dashboard/media', label: 'Media', Icon: ImageIcon },
  { href: '/dashboard/settings', label: 'Settings', Icon: Settings },
] as const

export function MobileMoreSheet({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const pathname = usePathname() || '/dashboard'
  const { signOut } = useAuthActions()
  const sheetRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{
    pointerId: number
    startY: number
    lastY: number
    lastTime: number
    velocityY: number
  } | null>(null)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  function resetDrag() {
    dragRef.current = null
    setDragging(false)
    setDragY(0)
  }

  function handlePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (!open || e.button !== 0) return
    const target = e.target as HTMLElement
    // Allow dragging from grab handle/header area (not interfering with links/buttons)
    if (target.closest('a, button')) return
    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: performance.now(),
      velocityY: 0,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const now = performance.now()
    const dy = e.clientY - drag.startY
    const dt = Math.max(1, now - drag.lastTime)
    drag.velocityY = (e.clientY - drag.lastY) / dt
    drag.lastY = e.clientY
    drag.lastTime = now
    setDragY(Math.max(0, dy))
  }

  function handlePointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const height = sheetRef.current?.offsetHeight || 280
    const dy = e.clientY - drag.startY
    const shouldClose = dy > height * 0.3 || (dy > 20 && drag.velocityY > 0.55)
    resetDrag()
    if (shouldClose) onClose()
  }

  return (
    <div
      className={`mobile-more-root${open ? ' is-open' : ''}`}
      aria-hidden={!open}
    >
      <div
        className="mobile-more-scrim"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="More navigation"
        className={`mobile-more-sheet${dragging ? ' is-dragging' : ''}`}
        style={
          open && dragY > 0
            ? { transform: `translate3d(-50%, ${dragY}px, 0)` }
            : undefined
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={resetDrag}
      >
        <div className="mobile-more-grab" aria-hidden="true" />
        <div className="mobile-more-head">
          <span>More</span>
          <button
            type="button"
            className="mobile-more-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        </div>
        <div className="mobile-more-grid">
          {MORE_ITEMS.map(({ href, label, Icon }) => {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={`mobile-more-tile${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <span className="mobile-more-icon">
                  <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span>{label}</span>
              </Link>
            )
          })}
          <button
            type="button"
            className="mobile-more-tile is-danger"
            onClick={() => {
              onClose()
              void signOut()
            }}
          >
            <span className="mobile-more-icon">
              <LogOut size={20} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  )
}
