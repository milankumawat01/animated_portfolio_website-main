'use client'
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from 'react'
import {
  FilePenLine,
  Link2,
  LogOut,
  MapPin,
  Menu,
  MessageCircleQuestion,
  MessageSquareText,
  Radio,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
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
  type HubMapEntry,
  type HubStatus,
} from '@/lib/hubApi'

type TabId = 'drafts' | 'edits' | 'chats' | 'asks' | 'map'

const STORAGE_EVENT = 'rovezi-hub-storage-change'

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

function ConnectScreen({ initialUrl }: { initialUrl: string }) {
  const { openMenu } = useHubShell()
  const [url, setUrl] = useState(initialUrl)
  const [token, setToken] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')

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
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="hub-page">
      <div className="hub-mobile-only">
        <button
          type="button"
          className="hub-mobile-menu"
          aria-label="Open navigation"
          onClick={openMenu}
        >
          <Menu size={18} />
        </button>
      </div>
      <div className="hub-connect-wrap">
        <form className="hub-connect-card" onSubmit={(e) => void handleConnect(e)}>
          <div className="hub-connect-icon">
            <Radio size={24} />
          </div>
          <div>
            <h1>WhatsApp &amp; Telegram Hub</h1>
            <p>
              Connect directly from your browser to the Rovezi Hub API. Token is stored only in{' '}
              <code>localStorage</code> — zero Hub data touches Convex.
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
  const { openMenu } = useHubShell()
  const { confirm, toast } = useFeedback()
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

  const creds = useMemo<HubCredentials | null>(
    () => (storedToken ? { baseUrl: normalizeHubUrl(storedUrl), token: storedToken } : null),
    [storedToken, storedUrl]
  )

  const handleApiError = useCallback((err: unknown) => {
    if (err instanceof HubApiError && err.status === 401) {
      setError('Token rejected (401 Unauthorized). Click Logout and enter a valid Hub token.')
      return
    }
    setError(err instanceof Error ? err.message : 'Hub API request failed')
  }, [])

  const refreshAll = useCallback(async () => {
    if (!creds) return
    setLoading(true)
    setError('')
    setStatusError('')
    try {
      const [statusRes, draftsRes, editsRes, asksRes, mapRes] = await Promise.allSettled([
        getHubStatus(creds),
        listDrafts(creds),
        listEdits(creds),
        listAsks(creds),
        getGroupMap(creds),
      ])

      if (statusRes.status === 'fulfilled') {
        setStatus(statusRes.value)
      } else {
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
        (r): r is PromiseRejectedResult => r.status === 'rejected'
      )
      if (firstErr) {
        handleApiError(firstErr.reason)
      }
    } finally {
      setLoading(false)
    }
  }, [creds, handleApiError])

  useEffect(() => {
    if (!creds) return
    let active = true
    void (async () => {
      await Promise.resolve()
      if (active) await refreshAll()
    })()
    return () => {
      active = false
    }
  }, [creds, refreshAll])

  async function handleLogout() {
    const ok = await confirm({
      title: 'Disconnect Hub token?',
      description: 'This removes the saved Hub token from browser localStorage.',
      confirmLabel: 'Logout',
      danger: true,
    })
    if (!ok) return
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
      <div className="hub-page">
        <div className="skeleton" style={{ height: 84 }} />
        <div className="skeleton" style={{ height: 280 }} />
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
          <button
            type="button"
            className="hub-mobile-menu"
            aria-label="Open navigation"
            onClick={openMenu}
          >
            <Menu size={18} />
          </button>
          <div className="hub-header-title">
            <h1>WhatsApp &amp; Telegram Hub</h1>
            <p>Direct browser connection · zero Convex bandwidth</p>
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
            <RefreshCw size={13} />
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <button
            type="button"
            className="hub-btn danger"
            onClick={() => void handleLogout()}
          >
            <LogOut size={13} />
            Logout
          </button>
        </div>
      </div>

      {error && (
        <div className="cms-error" role="alert">
          {error}
        </div>
      )}

      <nav className="hub-tabs" aria-label="Hub sections">
        {tabs.map((item) => {
          const IconComp = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`hub-tab${active ? ' active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => setTab(item.id)}
            >
              <IconComp size={15} />
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="hub-tab-count">{item.count}</span>
              )}
            </button>
          )
        })}
      </nav>

      {tab === 'drafts' && (
        <DraftsTab
          creds={creds}
          role={role}
          drafts={drafts}
          loading={loading}
          onRefresh={refreshAll}
          onError={handleApiError}
        />
      )}

      {tab === 'edits' && (
        <EditsTab
          creds={creds}
          edits={edits}
          loading={loading}
          onRefresh={refreshAll}
          onError={handleApiError}
        />
      )}

      {tab === 'chats' && <ChatsTab creds={creds} onError={handleApiError} />}

      {tab === 'asks' && (
        <AsksTab
          creds={creds}
          asks={asks}
          loading={loading}
          onRefresh={refreshAll}
          onError={handleApiError}
        />
      )}

      {tab === 'map' && (
        <MapTab
          creds={creds}
          role={role}
          mappings={mappings}
          loading={loading}
          onRefresh={refreshAll}
          onError={handleApiError}
        />
      )}
    </div>
  )
}
