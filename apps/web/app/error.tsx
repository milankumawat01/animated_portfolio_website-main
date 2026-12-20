'use client'

import Link from 'next/link'
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="min-h-[80svh] bg-bg-primary text-text-primary flex items-center justify-center px-5 py-20">
      <div className="max-w-md w-full text-center space-y-5 p-8 rounded-2xl bg-surface-elevated border border-border shadow-card">
        <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black tracking-tight">Something went wrong</h1>
          <p className="text-sm text-text-secondary leading-relaxed">
            {error.message || 'An unexpected error interrupted this page. Try loading it again.'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="btn-press inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-blue hover:bg-blue-dark text-white text-sm font-semibold w-full sm:w-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Try again
          </button>
          <Link
            href="/"
            className="btn-press inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-border bg-bg-soft hover:border-blue/40 text-text-primary text-sm font-semibold w-full sm:w-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            Back home
          </Link>
        </div>
      </div>
    </main>
  )
}
