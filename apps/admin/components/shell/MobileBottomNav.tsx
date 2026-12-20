'use client'
import type { CSSProperties } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  FolderKanban,
  Home,
  MessageSquare,
  MoreHorizontal,
  Users,
} from 'lucide-react'

type TabItem = {
  key: string
  label: string
  href?: string
  icon: 'home' | 'projects' | 'leads' | 'hub' | 'more'
}

const TABS: TabItem[] = [
  { key: 'home', label: 'Home', href: '/dashboard', icon: 'home' },
  { key: 'projects', label: 'Projects', href: '/dashboard/projects', icon: 'projects' },
  { key: 'leads', label: 'Leads', href: '/dashboard/leads', icon: 'leads' },
  { key: 'hub', label: 'Hub', href: '/hub', icon: 'hub' },
  { key: 'more', label: 'More', icon: 'more' },
]

function TabIcon({ icon }: { icon: TabItem['icon'] }) {
  const props = { size: 20, strokeWidth: 1.9, 'aria-hidden': true as const }
  switch (icon) {
    case 'home':
      return <Home {...props} />
    case 'projects':
      return <FolderKanban {...props} />
    case 'leads':
      return <Users {...props} />
    case 'hub':
      return <MessageSquare {...props} />
    case 'more':
      return <MoreHorizontal {...props} />
  }
}

function getActiveIndex(pathname: string, menuOpen: boolean): number {
  if (menuOpen) return 4
  if (pathname === '/dashboard') return 0
  if (pathname.startsWith('/dashboard/projects')) return 1
  if (pathname.startsWith('/dashboard/leads')) return 2
  if (pathname.startsWith('/hub')) return 3
  return 4
}

export function MobileBottomNav({
  onMore,
  menuOpen = false,
}: {
  onMore: () => void
  menuOpen?: boolean
}) {
  const pathname = usePathname() || '/dashboard'
  const activeIndex = getActiveIndex(pathname, menuOpen)

  const pillStyle = { '--idx': activeIndex } as CSSProperties

  return (
    <nav className="mobile-bottom-nav" aria-label="Primary mobile navigation">
      <div className="mobile-bottom-nav-track">
        <span
          className="mobile-bottom-nav-pill"
          style={pillStyle}
          aria-hidden="true"
        />
        {TABS.map((tab, idx) => {
          const isActive = idx === activeIndex
          if (!tab.href) {
            return (
              <button
                key={tab.key}
                type="button"
                className={`mobile-bottom-nav-item${isActive ? ' is-active' : ''}`}
                aria-expanded={menuOpen}
                aria-label="Open more navigation"
                onClick={onMore}
              >
                <TabIcon icon={tab.icon} />
                <span>{tab.label}</span>
              </button>
            )
          }

          const isCurrentRoute =
            tab.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(tab.href)

          return (
            <Link
              key={tab.key}
              href={tab.href}
              className={`mobile-bottom-nav-item${isActive ? ' is-active' : ''}`}
              aria-current={isCurrentRoute ? 'page' : undefined}
            >
              <TabIcon icon={tab.icon} />
              <span>{tab.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
