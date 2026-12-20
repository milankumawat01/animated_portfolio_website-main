'use client'
import { createContext, useContext, useState, type ReactNode } from 'react'
import { Sidebar } from '@/components/shell/Sidebar'
import { MobileBottomNav } from '@/components/shell/MobileBottomNav'

const HubShellContext = createContext<{ menuOpen: boolean; openMenu: () => void; toggleMenu: () => void }>({
  menuOpen: false,
  openMenu: () => {},
  toggleMenu: () => {},
})

export function useHubShell() {
  return useContext(HubShellContext)
}

export function HubShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <HubShellContext.Provider
      value={{
        menuOpen,
        openMenu: () => setMenuOpen(true),
        toggleMenu: () => setMenuOpen((prev) => !prev),
      }}
    >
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
