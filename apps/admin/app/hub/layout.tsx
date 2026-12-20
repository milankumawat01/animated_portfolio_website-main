'use client'
import { Authenticated, Unauthenticated } from 'convex/react'
import { useRouter } from 'next/navigation'
import { useEffect, type ReactNode } from 'react'
import { FeedbackProvider } from '@/components/ui/Feedback'
import { HubShell } from '@/components/hub/HubShell'
import './hub.css'

function RedirectToLogin() {
  const router = useRouter()
  useEffect(() => {
    router.replace('/login')
  }, [router])
  return (
    <div
      style={{
        minHeight: '100vh',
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

export default function HubLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Authenticated>
        <FeedbackProvider>
          <HubShell>{children}</HubShell>
        </FeedbackProvider>
      </Authenticated>
      <Unauthenticated>
        <RedirectToLogin />
      </Unauthenticated>
    </>
  )
}
