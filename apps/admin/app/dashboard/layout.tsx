'use client'
import { Authenticated, Unauthenticated } from 'convex/react'
import { Sidebar } from '@/components/shell/Sidebar'
import { TopBar } from '@/components/shell/TopBar'
import { MobileBottomNav } from '@/components/shell/MobileBottomNav'
import { MobileMoreSheet } from '@/components/shell/MobileMoreSheet'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { FeedbackProvider } from '@/components/ui/Feedback'

function RedirectToLogin() {
  const router = useRouter()
  useEffect(() => {
    router.replace('/login')
  }, [router])
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'system-ui, sans-serif',
        color: '#6b7280',
      }}
    >
      Redirecting…
    </div>
  )
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <>
      <Authenticated>
        <FeedbackProvider>
          <div className="admin-shell">
            <Sidebar open={false} onClose={() => setMenuOpen(false)} />
            <div className="admin-workspace">
              <TopBar menuOpen={menuOpen} onMenu={() => setMenuOpen((prev) => !prev)} />
              <main className="admin-main">{children}</main>
            </div>
            <MobileMoreSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
            <MobileBottomNav
              menuOpen={menuOpen}
              onMore={() => setMenuOpen((prev) => !prev)}
            />
          </div>
        </FeedbackProvider>
      </Authenticated>
      <Unauthenticated>
        <RedirectToLogin />
      </Unauthenticated>
    </>
  )
}
