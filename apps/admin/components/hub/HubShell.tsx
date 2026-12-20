'use client'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { Sidebar } from '@/components/shell/Sidebar'
import { MobileBottomNav } from '@/components/shell/MobileBottomNav'

const HubShellContext = createContext<{ openMenu: () => void }>({
  openMenu: () => {},
})

export function useHubShell() {
  return useContext(HubShellContext)
}

export function HubShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <HubShellContext.Provider value={{ openMenu: () => setMenuOpen(true) }}>
      <div className="admin-shell">
        <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
        <div className="admin-workspace">
          <main className="admin-main">{children}</main>
        </div>
        <MobileBottomNav
          menuOpen={menuOpen}
          onMore={() => setMenuOpen((prev) => !prev)}
        />
      </div>
    </HubShellContext.Provider>
  )
}
