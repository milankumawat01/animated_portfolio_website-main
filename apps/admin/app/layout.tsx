import type { Metadata, Viewport } from 'next'
import { ConvexAdminProvider } from '@/components/shell/ConvexAdminProvider'
import { ServiceWorkerRegister } from '@/components/shell/ServiceWorkerRegister'
import './admin.css'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f7f9fd',
}

export const metadata: Metadata = {
  title: 'Milan Admin',
  applicationName: 'Milan Admin',
  appleWebApp: {
    capable: true,
    title: 'Milan Admin',
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  robots: { index: false, follow: false },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, fontFamily: 'system-ui, sans-serif' }}>
        <ConvexAdminProvider>{children}</ConvexAdminProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
