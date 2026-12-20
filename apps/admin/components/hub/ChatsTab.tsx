'use client'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { MessageSquare, Search, Users } from 'lucide-react'
import {
  HubApiError,
  formatHubTime,
  listChats,
  searchMessages,
  type HubChat,
  type HubCredentials,
  type HubMessage,
} from '@/lib/hubApi'

interface ChatsTabProps {
  creds: HubCredentials
  onError: (err: unknown) => void
}

function isAbortedError(err: unknown): boolean {
  return err instanceof HubApiError && err.status === 0 && err.message === 'Request aborted'
}

export function ChatsTab({ creds, onError }: ChatsTabProps) {
  const [query, setQuery] = useState('')
  const [messages, setMessages] = useState<HubMessage[]>([])
  const [chats, setChats] = useState<HubChat[]>([])
  const [searching, setSearching] = useState(false)
  const [loadingChats, setLoadingChats] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [hasLoadedChats, setHasLoadedChats] = useState(false)

  const searchAbortRef = useRef<AbortController | null>(null)
  const chatsAbortRef = useRef<AbortController | null>(null)
  const searchSeqRef = useRef(0)
  const debounceTimerRef = useRef<number | null>(null)

  const runSearch = useCallback(
    async (searchTerm: string) => {
      searchAbortRef.current?.abort()
      const controller = new AbortController()
      searchAbortRef.current = controller
      const seq = ++searchSeqRef.current

      setSearching(true)
      setHasSearched(true)
      try {
        const result = await searchMessages(creds, searchTerm, 30, controller.signal)
        if (seq !== searchSeqRef.current || controller.signal.aborted) return
        setMessages(result)
      } catch (err) {
        if (seq !== searchSeqRef.current || isAbortedError(err) || controller.signal.aborted) return
        onError(err)
      } finally {
        if (seq === searchSeqRef.current && !controller.signal.aborted) {
          setSearching(false)
        }
      }
    },
    [creds, onError]
  )

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) return
    if (debounceTimerRef.current !== null) window.clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = window.setTimeout(() => {
      void runSearch(query)
    }, 300)
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = null
      }
    }
  }, [query, runSearch])

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) window.clearTimeout(debounceTimerRef.current)
      searchAbortRef.current?.abort()
      chatsAbortRef.current?.abort()
    }
  }, [])

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
    void runSearch(query)
  }

  async function handleListChats() {
    chatsAbortRef.current?.abort()
    const controller = new AbortController()
    chatsAbortRef.current = controller
    setLoadingChats(true)
    setHasLoadedChats(true)
    try {
      const result = await listChats(creds, 50, controller.signal)
      if (!controller.signal.aborted) setChats(result)
    } catch (err) {
      if (!isAbortedError(err) && !controller.signal.aborted) onError(err)
    } finally {
      if (!controller.signal.aborted) setLoadingChats(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="hub-panel">
        <div className="hub-panel-head">
          <div>
            <h2>Chats &amp; FTS5 Search</h2>
            <p>Search indexed WhatsApp messages or fetch recent chats from wacli.</p>
          </div>
          <button
            type="button"
            className="hub-btn"
            disabled={loadingChats}
            onClick={() => void handleListChats()}
          >
            <Users size={14} />
            {loadingChats ? 'Loading chats…' : 'List Chats'}
          </button>
        </div>

        <form className="hub-toolbar" onSubmit={handleSearch}>
          <input
            type="search"
            className="hub-input"
            aria-label="Search WhatsApp messages"
            placeholder="FTS5 query (e.g. invoice, logo, deploy)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="hub-btn primary" disabled={searching}>
            <Search size={14} />
            {searching ? 'Searching…' : 'Search'}
          </button>
        </form>

        <div className="hub-split">
          <div>
            <div className="hub-panel-head" style={{ marginBottom: 10 }}>
              <h2 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <MessageSquare size={14} />
                Messages ({messages.length})
              </h2>
            </div>
            {searching ? (
              <div className="skeleton" style={{ height: 140 }} aria-busy="true" />
            ) : !hasSearched ? (
              <div className="hub-empty">
                <strong>Run a search</strong>
                Type to search automatically, or click Search to load recent messages.
              </div>
            ) : messages.length === 0 ? (
              <div className="hub-empty">
                <strong>No messages found</strong>
                Try a different FTS5 search term.
              </div>
            ) : (
              <div className="hub-list">
                {messages.map((msg) => (
                  <article className="hub-item" key={msg.id}>
                    <div className="hub-item-meta">
                      {msg.sender && <strong>{msg.sender}</strong>}
                      {msg.fromMe && <span className="hub-status in_progress">You</span>}
                      {msg.chatId && <span className="hub-mono">{msg.chatId}</span>}
                      {msg.timestamp && <span>{formatHubTime(msg.timestamp)}</span>}
                    </div>
                    <p className="hub-item-body">{msg.text || '(no text)'}</p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="hub-panel-head" style={{ marginBottom: 10 }}>
              <h2 style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Users size={14} />
                Chats ({chats.length})
              </h2>
            </div>
            {loadingChats ? (
              <div className="skeleton" style={{ height: 140 }} aria-busy="true" />
            ) : !hasLoadedChats ? (
              <div className="hub-empty">
                <strong>Chats not loaded</strong>
                Click &ldquo;List Chats&rdquo; to fetch up to 50 conversations.
              </div>
            ) : chats.length === 0 ? (
              <div className="hub-empty">
                <strong>No chats returned</strong>
                Check if WhatsApp is paired and synced.
              </div>
            ) : (
              <div className="hub-list">
                {chats.map((chat) => (
                  <article className="hub-item" key={chat.id}>
                    <div className="hub-item-top">
                      <strong style={{ fontSize: 13 }}>{chat.name}</strong>
                      <div className="hub-item-meta">
                        {chat.isGroup && <span className="hub-status in_progress">Group</span>}
                        {typeof chat.unreadCount === 'number' && chat.unreadCount > 0 && (
                          <span className="hub-status pending">{chat.unreadCount} unread</span>
                        )}
                      </div>
                    </div>
                    <div className="hub-item-meta">
                      <span className="hub-mono">{chat.id}</span>
                      {chat.lastTimestamp && <span>{formatHubTime(chat.lastTimestamp)}</span>}
                    </div>
                    {chat.lastMessage && (
                      <p className="hub-item-body" style={{ fontSize: 12, color: 'var(--admin-muted)' }}>
                        {chat.lastMessage}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
