'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthActions } from '@convex-dev/auth/react'
import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { Icon, type IconName } from './icons'

const groups: { label?: string; items: { label: string; href: string; icon: IconName }[] }[] = [
  { items: [{ label: 'Dashboard', href: '/dashboard', icon: 'dashboard' }] },
  { label: 'Content', items: [
    { label: 'Projects', href: '/dashboard/projects', icon: 'projects' },
    { label: 'Blog', href: '/dashboard/blog', icon: 'blog' },
    { label: 'Experience', href: '/dashboard/experience', icon: 'experience' },
    { label: 'Skills', href: '/dashboard/skills', icon: 'skills' },
    { label: 'Media', href: '/dashboard/media', icon: 'media' },
  ] },
  { label: 'CRM', items: [{ label: 'Leads', href: '/dashboard/leads', icon: 'leads' }] },
  { label: 'Comms', items: [{ label: 'Hub', href: '/hub', icon: 'hub' }] },
]
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()
  const { signOut } = useAuthActions()
  const asideRef = useRef<HTMLElement>(null)
  const gestureRef = useRef<{
    startX: number
    startY: number
    startTime: number
    lastX: number
    lastTime: number
    axis: 'none' | 'x' | 'y'
  } | null>(null)
  const [dragOffset, setDragOffset] = useState(0)
  const [dragging, setDragging] = useState(false)

  useEffect(() => { onClose() }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  function onTouchStart(event: TouchEvent<HTMLElement>) {
    if (!open || event.touches.length !== 1) return
    const touch = event.touches[0]
    const now = performance.now()
    gestureRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: now,
      lastX: touch.clientX,
      lastTime: now,
      axis: 'none',
    }
  }

  function onTouchMove(event: TouchEvent<HTMLElement>) {
    const g = gestureRef.current
    if (!g || !open || event.touches.length !== 1) return
    const touch = event.touches[0]
    const dx = touch.clientX - g.startX
    const dy = touch.clientY - g.startY

    if (g.axis === 'none') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (g.axis === 'x') setDragging(true)
    }

    if (g.axis === 'y') return

    g.lastX = touch.clientX
    g.lastTime = performance.now()
    setDragOffset(Math.min(0, dx))
  }

  function onTouchEnd() {
    const g = gestureRef.current
    gestureRef.current = null
    if (!g || g.axis !== 'x') {
      setDragging(false)
      setDragOffset(0)
      return
    }
    const dx = Math.min(0, g.lastX - g.startX)
    const dt = Math.max(1, g.lastTime - g.startTime)
    const vx = (g.lastX - g.startX) / dt
    const width = asideRef.current?.offsetWidth || 260
    const shouldClose = dx < -width * 0.3 || vx < -0.6

    setDragging(false)
    setDragOffset(0)
    if (shouldClose) onClose()
  }

  const dragStyle = dragging && dragOffset < 0 ? { transform: `translateX(${dragOffset}px)` } : undefined

  return <>
    {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={onClose} />}
    <aside
      ref={asideRef}
      className={`admin-sidebar${open ? ' is-open' : ''}${dragging ? ' is-dragging' : ''}`}
      style={dragStyle}
      aria-label="Admin navigation"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
    >
      <div className="sidebar-brand"><span className="brand-avatar">MK</span><span><strong>Milan Admin</strong><small>Portfolio CMS</small></span><button type="button" className="sidebar-close" aria-label="Close navigation" onClick={onClose}><Icon name="close" size={18} /></button></div>
      <nav className="sidebar-nav">{groups.map((group, index) => <div className="nav-group" key={index}>
        {group.label && <span className="nav-heading">{group.label}</span>}
        {group.items.map(item => { const active = item.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.href); return <Link key={item.href} href={item.href} className={`nav-link${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}><Icon name={item.icon} /><span>{item.label}</span></Link> })}
      </div>)}</nav>
      <div className="sidebar-bottom"><span className="nav-heading">System</span><Link href="/dashboard/settings" className={`nav-link${pathname === '/dashboard/settings' ? ' active' : ''}`}><Icon name="settings" />Settings</Link><button className="nav-link" onClick={() => void signOut()}><Icon name="logout" />Sign out</button></div>
    </aside>
  </>
}
