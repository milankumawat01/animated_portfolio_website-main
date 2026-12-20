'use client'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import {
  FilePenLine,
  Link2,
  LogOut,
  MapPin,
  MessageCircleQuestion,
  MessageSquareText,
  Radio,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useAuthToken } from '@convex-dev/auth/react'
import { useFeedback } from '@/components/ui/Feedback'
import { useHubShell } from '@/components/hub/HubShell'
import { DraftsTab } from '@/components/hub/DraftsTab'
import { EditsTab } from '@/components/hub/EditsTab'
import { ChatsTab } from '@/components/hub/ChatsTab'
import { AsksTab } from '@/components/hub/AsksTab'
import { MapTab } from '@/components/hub/MapTab'
import {
  DEFAULT_HUB_URL,
  HUB_TOKEN_KEY,
  HUB_URL_KEY,
  HubApiError,
  getGroupMap,
  getHubStatus,
  listAsks,
  listDrafts,
  listEdits,
  normalizeHubUrl,
  type HubAsk,
  type HubCredentials,
  type HubDraft,
  type HubEdit,
  type HubEditStatus,
  type HubMapEntry,
  type HubStatus,
} from '@/lib/hubApi'

type TabId = 'drafts' | 'edits' | 'chats' | 'asks' | 'map'

const TAB_ORDER: TabId[] = ['drafts', 'edits', 'chats', 'asks', 'map']
const STORAGE_EVENT = 'rovezi-hub-storage-change'

function isAbortedError(err: unknown): boolean {
  return err instanceof HubApiError && err.status === 0 && err.message === 'Request aborted'
}

function subscribeStorage(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener(STORAGE_EVENT, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(STORAGE_EVENT, callback)
  }
}

function getTokenSnapshot() {
  return window.localStorage.getItem(HUB_TOKEN_KEY) ?? ''
}

function getUrlSnapshot() {
  return window.localStorage.getItem(HUB_URL_KEY) ?? DEFAULT_HUB_URL
}

function getServerToken() {
  return null
}

function getServerUrl() {
  return DEFAULT_HUB_URL
}

function saveCredentials(baseUrl: string, token: string) {
  const cleanUrl = normalizeHubUrl(baseUrl)
  window.localStorage.setItem(HUB_URL_KEY, cleanUrl)
  window.localStorage.setItem(HUB_TOKEN_KEY, token.trim())
  window.dispatchEvent(new Event(STORAGE_EVENT))
}

function clearCredentials() {
  window.localStorage.removeItem(HUB_TOKEN_KEY)
  window.dispatchEvent(new Event(STORAGE_EVENT))
}

function HamburgerButton({
  menuOpen,
  onToggle,
}: {
  menuOpen: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className="hub-mobile-menu"
      aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
      aria-expanded={menuOpen}
      onClick={onToggle}
    >
      <span className={`menu-morph${menuOpen ? ' is-open' : ''}`} aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
    </button>
  )
}

function ConnectScreen({ initialUrl }: { initialUrl: string }) {
  const { menuOpen, toggleMenu } = useHubShell()
  const [url, setUrl] = useState(initialUrl)
  const [token, setToken] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const shakeTimerRef = useRef<number | null>(null)
  const [shaking, setShaking] = useState(false)

  useEffect(() => () => {
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current)
  }, [])

  function triggerShake() {
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current)
    setShaking(false)
    window.requestAnimationFrame(() => {
      setShaking(true)
      shakeTimerRef.current = window.setTimeout(() => setShaking(false), 320)
    })
  }

  async function handleConnect(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!token.trim()) return
    const cleanUrl = normalizeHubUrl(url)
    setChecking(true)
    setError('')
    try {
      await getHubStatus({ baseUrl: cleanUrl, token: token.trim() })
      saveCredentials(cleanUrl, token.trim())
    } catch (err) {
      if (err instanceof HubApiError && err.status === 401) {
        setError('Invalid Hub token (401 Unauthorized). Check the token and try again.')
      } else {
        setError(err instanceof Error ? err.message : 'Could not connect to Hub API.')
      }
      triggerShake()
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="hub-page">
      <div className="hub-mobile-only">
        <HamburgerButton menuOpen={menuOpen} onToggle={toggleMenu} />
      </div>
      <div className="hub-connect-wrap">
        <form
          className={`hub-connect-card${shaking ? ' is-shaking' : ''}`}
          onSubmit={(e) => void handleConnect(e)}
        >
          <div className="hub-connect-icon">
            <Radio size={24} />
          </div>
          <div>
            <h1>WhatsApp &amp; Telegram Hub</h1>
            <p>
              Connect directly from your browser to the Rovezi Hub API. Token is stored only in{' '}
              <code>localStorage</code> so zero Hub data touches Convex.
            </p>
          </div>
          <label className="hub-field">
            Hub API Base URL
            <input
              type="url"
              placeholder="https://wa.rovezi.tech"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
          </label>
          <label className="hub-field">
            Bearer Token
            <div style={{ display: 'flex', gap: 6, minWidth: 0 }}>
              <input
                type={showToken ? 'text' : 'password'}
                placeholder="Paste Hub API token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                autoComplete="off"
                required
                style={{ flex: 1, minWidth: 0 }}
              />
              <button
                type="button"
                className="hub-btn"
                onClick={() => setShowToken((prev) => !prev)}
                aria-label={showToken ? 'Hide token' : 'Show token'}
                style={{ flexShrink: 0 }}
              >
                {showToken ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>
          {error && (
            <p className="cms-error" role="alert" style={{ margin: 0 }}>
              {error}
            </p>
          )}
          <button
            type="submit"
            className="hub-btn primary"
            style={{ height: 42 }}
            disabled={checking || !token.trim()}
          >
            <Link2 size={15} />
            {checking ? 'Connecting…' : 'Connect to Hub'}
          </button>
        </form>
      </div>
    </div>
  )
}

export function HubDashboard() {
  const { menuOpen, toggleMenu } = useHubShell()
  const { confirm, toast } = useFeedback()
  const convexAuthToken = useAuthToken()
  const storedToken = useSyncExternalStore(subscribeStorage, getTokenSnapshot, getServerToken)
  const storedUrl = useSyncExternalStore(subscribeStorage, getUrlSnapshot, getServerUrl)

  const [tab, setTab] = useState<TabId>('drafts')
  const [status, setStatus] = useState<HubStatus | null>(null)
  const [statusError, setStatusError] = useState('')
  const [drafts, setDrafts] = useState<HubDraft[]>([])
  const [edits, setEdits] = useState<HubEdit[]>([])
  const [asks, setAsks] = useState<HubAsk[]>([])
  const [mappings, setMappings] = useState<HubMapEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const tabsRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({})
  const [indicator, setIndicator] = useState<{
    left: number
    top: number
    width: number
    height: number
    ready: boolean
  }>({ left: 0, top: 0, width: 0, height: 0, ready: false })

  const activeControllersRef = useRef<Set<AbortController>>(new Set())

  const effectiveToken = storedToken || convexAuthToken || ''
  const usingAdminSession = !storedToken && Boolean(convexAuthToken)

  const creds = useMemo<HubCredentials | null>(
    () => (effectiveToken ? { baseUrl: normalizeHubUrl(storedUrl), token: effectiveToken } : null),
    [effectiveToken, storedUrl]
  )

  const trackController = useCallback(() => {
    const controller = new AbortController()
    activeControllersRef.current.add(controller)
    return {
      controller,
      release: () => {
        activeControllersRef.current.delete(controller)
      },
    }
  }, [])

  useEffect(() => {
    const controllers = activeControllersRef.current
    return () => {
      for (const c of controllers) c.abort()
      controllers.clear()
    }
  }, [])

  const handleApiError = useCallback((err: unknown) => {
    if (isAbortedError(err)) return
    if (err instanceof HubApiError && err.status === 401) {
      setError('Token rejected (401 Unauthorized). Click Logout and enter a valid Hub token.')
      return
    }
    setError(err instanceof Error ? err.message : 'Hub API request failed')
  }, [])

  const refreshAll = useCallback(async () => {
    if (!creds) return
    const { controller, release } = trackController()
    setLoading(true)
    setError('')
    setStatusError('')
    try {
      const [statusRes, draftsRes, editsRes, asksRes, mapRes] = await Promise.allSettled([
        getHubStatus(creds, controller.signal),
        listDrafts(creds, controller.signal),
        listEdits(creds, undefined, controller.signal),
        listAsks(creds, controller.signal),
        getGroupMap(creds, controller.signal),
      ])

      if (controller.signal.aborted) return

      if (statusRes.status === 'fulfilled') {
        setStatus(statusRes.value)
      } else if (!isAbortedError(statusRes.reason)) {
        setStatus(null)
        setStatusError(
          statusRes.reason instanceof Error ? statusRes.reason.message : 'Status unavailable'
        )
        if (statusRes.reason instanceof HubApiError && statusRes.reason.status === 401) {
          handleApiError(statusRes.reason)
          return
        }
      }

      if (draftsRes.status === 'fulfilled') setDrafts(draftsRes.value)
      if (editsRes.status === 'fulfilled') setEdits(editsRes.value)
      if (asksRes.status === 'fulfilled') setAsks(asksRes.value)
      if (mapRes.status === 'fulfilled') setMappings(mapRes.value)

      const firstErr = [draftsRes, editsRes, asksRes, mapRes].find(
        (r): r is PromiseRejectedResult => r.status === 'rejected' && !isAbortedError(r.reason)
      )
      if (firstErr) {
        handleApiError(firstErr.reason)
      }
    } finally {
      release()
      if (!controller.signal.aborted) setLoading(false)
    }
  }, [creds, handleApiError, trackController])

  const refreshDrafts = useCallback(async () => {
    if (!creds) return
    const { controller, release } = trackController()
    try {
      const data = await listDrafts(creds, controller.signal)
      if (!controller.signal.aborted) {
        setDrafts(data)
        setError('')
      }
    } catch (err) {
      if (!controller.signal.aborted) handleApiError(err)
    } finally {
      release()
    }
  }, [creds, handleApiError, trackController])

  const refreshEdits = useCallback(async () => {
    if (!creds) return
    const { controller, release } = trackController()
    try {
      const data = await listEdits(creds, undefined, controller.signal)
      if (!controller.signal.aborted) {
        setEdits(data)
        setError('')
      }
    } catch (err) {
      if (!controller.signal.aborted) handleApiError(err)
    } finally {
      release()
    }
  }, [creds, handleApiError, trackController])

  const refreshAsks = useCallback(async () => {
    if (!creds) return
    const { controller, release } = trackController()
    try {
      const data = await listAsks(creds, controller.signal)
      if (!controller.signal.aborted) {
        setAsks(data)
        setError('')
      }
    } catch (err) {
      if (!controller.signal.aborted) handleApiError(err)
    } finally {
      release()
    }
  }, [creds, handleApiError, trackController])

  const refreshMap = useCallback(async () => {
    if (!creds) return
    const { controller, release } = trackController()
    try {
      const data = await getGroupMap(creds, controller.signal)
      if (!controller.signal.aborted) {
        setMappings(data)
        setError('')
      }
    } catch (err) {
      if (!controller.signal.aborted) handleApiError(err)
    } finally {
      release()
    }
  }, [creds, handleApiError, trackController])

  const setEditStatusLocal = useCallback((id: string, nextStatus: HubEditStatus) => {
    setEdits((prev) => prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)))
  }, [])

  useEffect(() => {
    if (!creds) return
    const timer = window.setTimeout(() => {
      void refreshAll()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [creds, refreshAll])

  const measureIndicator = useCallback(() => {
    const activeEl = tabRefs.current[tab]
    if (!activeEl) return
    setIndicator({
      left: activeEl.offsetLeft,
      top: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
      ready: true,
    })
  }, [tab])

  useLayoutEffect(() => {
    measureIndicator()
  }, [measureIndicator, drafts.length, edits.length, asks.length, mappings.length, creds])

  useEffect(() => {
    const container = tabsRef.current
    if (!container || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measureIndicator())
    observer.observe(container)
    return () => observer.disconnect()
  }, [measureIndicator, creds])

  function handleTabKeyDown(e: ReactKeyboardEvent<HTMLButtonElement>, currentId: TabId) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const idx = TAB_ORDER.indexOf(currentId)
    const nextIdx =
      e.key === 'ArrowRight'
        ? (idx + 1) % TAB_ORDER.length
        : (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length
    const nextId = TAB_ORDER[nextIdx]
    setTab(nextId)
    tabRefs.current[nextId]?.focus()
  }

  async function handleLogout() {
    const ok = await confirm({
      title: 'Disconnect Hub token?',
      description: 'This removes the saved Hub token from browser localStorage.',
      confirmLabel: 'Logout',
      danger: true,
    })
    if (!ok) return
    for (const c of activeControllersRef.current) c.abort()
    activeControllersRef.current.clear()
    clearCredentials()
    setStatus(null)
    setDrafts([])
    setEdits([])
    setAsks([])
    setMappings([])
    setError('')
    toast('Hub token cleared')
  }

  if (storedToken === null) {
    return (
      <div className="hub-page" aria-busy="true" aria-label="Loading Hub">
        <div className="skeleton" style={{ height: 84, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 50, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 220, borderRadius: 12 }} />
        <div className="skeleton" style={{ height: 220, borderRadius: 12 }} />
      </div>
    )
  }

  if (!creds) {
    return <ConnectScreen initialUrl={storedUrl} />
  }

  const role = status?.role ?? 'read'
  const waBadgeClass = status ? status.waState : statusError ? 'error' : 'unknown'
  const waBadgeLabel = status
    ? `WA: ${status.label}`
    : statusError
      ? 'WA: Offline'
      : 'WA: Checking…'

  const pendingDraftCount = drafts.filter(
    (d) => !['sent', 'approved', 'cancelled', 'canceled'].includes(d.status)
  ).length
  const pendingEditCount = edits.filter((e) => e.status === 'pending').length
  const pendingAskCount = asks.filter((a) => a.status !== 'answered').length

  const tabs: { id: TabId; label: string; icon: typeof FilePenLine; count?: number }[] = [
    { id: 'drafts', label: 'Drafts', icon: FilePenLine, count: pendingDraftCount || drafts.length },
    { id: 'edits', label: 'Client Edits', icon: MessageSquareText, count: pendingEditCount || edits.length },
    { id: 'chats', label: 'Chats & Search', icon: Radio },
    { id: 'asks', label: 'TG Asks', icon: MessageCircleQuestion, count: pendingAskCount || asks.length },
    { id: 'map', label: 'Group Map', icon: MapPin, count: mappings.length },
  ]

  return (
    <div className="hub-page">
      <div className="hub-header">
        <div className="hub-header-left">
          <HamburgerButton menuOpen={menuOpen} onToggle={toggleMenu} />
          <div className="hub-header-title">
            <h1>WhatsApp &amp; Telegram Hub</h1>
            <p>Direct browser connection with zero Convex bandwidth.</p>
          </div>
        </div>

        <div className="hub-header-meta">
          <span className={`hub-pill ${waBadgeClass}`} title={statusError || waBadgeLabel}>
            <span className="hub-pill-dot" />
            {waBadgeLabel}
          </span>
          <span className={`hub-pill ${role === 'admin' ? 'role-admin' : 'role-read'}`}>
            <ShieldCheck size={12} />
            {role.toUpperCase()}
          </span>
          <span className="hub-url-tag" title={creds.baseUrl}>
            {creds.baseUrl}
          </span>
          <button
            type="button"
            className="hub-btn"
            disabled={loading}
            onClick={() => void refreshAll()}
          >
            <RefreshCw size={13} className={loading ? 'is-spinning' : undefined} />
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          {usingAdminSession ? (
            <span className="hub-url-tag" title="Authenticated automatically via your Admin session">
              Admin SSO
            </span>
          ) : (
            <button
              type="button"
              className="hub-btn danger"
              onClick={() => void handleLogout()}
            >
              <LogOut size={13} />
              Logout
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="cms-error" role="alert">
          {error}
        </div>
      )}

      <div className="hub-tabs" role="tablist" aria-label="Hub sections" ref={tabsRef}>
        <span
          className="hub-tabs-indicator"
          aria-hidden="true"
          style={{
            opacity: indicator.ready ? 1 : 0,
            width: indicator.width,
            height: indicator.height,
            transform: `translate(${indicator.left}px, ${indicator.top}px)`,
          }}
        />
        {tabs.map((item) => {
          const IconComp = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[item.id] = el
              }}
              id={`hub-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`hub-panel-${item.id}`}
              tabIndex={active ? 0 : -1}
              className={`hub-tab${active ? ' active' : ''}`}
              onClick={() => setTab(item.id)}
              onKeyDown={(e) => handleTabKeyDown(e, item.id)}
            >
              <IconComp size={15} />
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="hub-tab-count">{item.count}</span>
              )}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" id={`hub-panel-${tab}`} aria-labelledby={`hub-tab-${tab}`}>
        {tab === 'drafts' && (
          <DraftsTab
            creds={creds}
            role={role}
            drafts={drafts}
            loading={loading}
            onRefresh={refreshDrafts}
            onError={handleApiError}
          />
        )}

        {tab === 'edits' && (
          <EditsTab
            creds={creds}
            edits={edits}
            loading={loading}
            onRefresh={refreshEdits}
            onOptimisticStatus={setEditStatusLocal}
            onError={handleApiError}
          />
        )}

        {tab === 'chats' && <ChatsTab creds={creds} onError={handleApiError} />}

        {tab === 'asks' && (
          <AsksTab
            creds={creds}
            asks={asks}
            loading={loading}
            onRefresh={refreshAsks}
            onError={handleApiError}
          />
        )}

        {tab === 'map' && (
          <MapTab
            creds={creds}
            role={role}
            mappings={mappings}
            loading={loading}
            onRefresh={refreshMap}
            onError={handleApiError}
          />
        )}
      </div>
    </div>
  )
}
