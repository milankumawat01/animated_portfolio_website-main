export const DEFAULT_HUB_URL = (
  process.env.NEXT_PUBLIC_HUB_URL || 'https://wa.rovezi.tech'
).replace(/\/+$/, '')

export const HUB_TOKEN_KEY = 'rovezi_hub_token'
export const HUB_URL_KEY = 'rovezi_hub_url'

export type HubRole = 'admin' | 'read'
export type WaConnectionState = 'live' | 'paired' | 'unpaired' | 'unknown'
export type HubEditStatus = 'pending' | 'in_progress' | 'done'

export interface HubStatus {
  waState: WaConnectionState
  role: HubRole
  label: string
  raw: Record<string, unknown>
}

export interface HubDraft {
  id: string
  to: string
  text: string
  reason: string
  status: string
  createdAt?: string
  updatedAt?: string
}

export interface HubEdit {
  id: string
  project: string
  sender: string
  text: string
  status: HubEditStatus
  chatId?: string
  createdAt?: string
}

export interface HubMessage {
  id: string
  chatId?: string
  sender?: string
  text: string
  timestamp?: string
  fromMe?: boolean
}

export interface HubChat {
  id: string
  name: string
  unreadCount?: number
  lastMessage?: string
  lastTimestamp?: string
  isGroup?: boolean
}

export interface HubAsk {
  id: string
  question: string
  answer?: string
  status: 'pending' | 'answered' | string
  createdAt?: string
  answeredAt?: string
}

export interface HubMapEntry {
  chatId: string
  project: string
  label?: string
}

export interface HubCredentials {
  baseUrl: string
  token: string
}

export class HubApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'HubApiError'
    this.status = status
  }
}

export function normalizeHubUrl(input: string): string {
  const trimmed = input.trim().replace(/\/+$/, '')
  return trimmed || DEFAULT_HUB_URL
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function str(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return fallback
}

function optStr(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) return value
  if (typeof value === 'number') return String(value)
  return undefined
}

const DEFAULT_HUB_TIMEOUT_MS = 15_000

function isAbortError(err: unknown): boolean {
  return (
    (err instanceof DOMException && err.name === 'AbortError') ||
    (err instanceof Error && err.name === 'AbortError')
  )
}

async function hubFetch<T = unknown>(
  creds: HubCredentials,
  path: string,
  init: RequestInit = {},
  timeoutMs = DEFAULT_HUB_TIMEOUT_MS
): Promise<T> {
  const url = `${normalizeHubUrl(creds.baseUrl)}${path}`
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${creds.token.trim()}`)
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const controller = new AbortController()
  let timedOut = false
  const callerSignal = init.signal
  const onCallerAbort = () => controller.abort(callerSignal?.reason)

  if (callerSignal) {
    if (callerSignal.aborted) {
      throw new HubApiError('Request aborted', 0)
    }
    callerSignal.addEventListener('abort', onCallerAbort, { once: true })
  }

  const timer = globalThis.setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  let res: Response
  try {
    res = await fetch(url, {
      ...init,
      headers,
      mode: 'cors',
      cache: 'no-store',
      signal: controller.signal,
    })
  } catch (err) {
    if (timedOut) {
      throw new HubApiError(`Hub API request timed out after ${Math.round(timeoutMs / 1000)}s`, 408)
    }
    if (callerSignal?.aborted || isAbortError(err)) {
      throw new HubApiError('Request aborted', 0)
    }
    const detail = err instanceof Error ? err.message : 'Network error'
    throw new HubApiError(`Could not reach Hub API (${detail})`, 0)
  } finally {
    globalThis.clearTimeout(timer)
    callerSignal?.removeEventListener('abort', onCallerAbort)
  }

  const text = await res.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!res.ok) {
    const message =
      (isRecord(data) && (optStr(data.error) || optStr(data.message))) ||
      (typeof data === 'string' && data.trim()) ||
      `Request failed (${res.status})`
    throw new HubApiError(message, res.status)
  }

  return data as T
}

function extractArray(raw: unknown, keys: string[]): unknown[] {
  if (Array.isArray(raw)) return raw
  if (!isRecord(raw)) return []
  for (const key of keys) {
    const value = raw[key]
    if (Array.isArray(value)) return value
  }
  if (isRecord(raw.data)) {
    for (const key of keys) {
      const value = raw.data[key]
      if (Array.isArray(value)) return value
    }
  }
  if (Array.isArray(raw.data)) return raw.data
  return []
}

function normalizeWaState(raw: Record<string, unknown>): WaConnectionState {
  const waObj = isRecord(raw.wa) ? raw.wa : isRecord(raw.data) ? raw.data : raw
  const stateStr = (
    optStr(waObj.state) ||
    optStr(waObj.status) ||
    optStr(raw.state) ||
    optStr(raw.status) ||
    ''
  ).toLowerCase()

  if (
    waObj.live === true ||
    waObj.connected === true ||
    waObj.ready === true ||
    raw.live === true ||
    raw.connected === true ||
    ['live', 'connected', 'open', 'ready'].includes(stateStr)
  ) {
    return 'live'
  }
  if (
    waObj.paired === true ||
    waObj.authenticated === true ||
    raw.paired === true ||
    ['paired', 'authenticated', 'syncing'].includes(stateStr)
  ) {
    return 'paired'
  }
  if (
    waObj.paired === false ||
    waObj.connected === false ||
    ['unpaired', 'disconnected', 'logged_out', 'offline'].includes(stateStr)
  ) {
    return 'unpaired'
  }
  return 'unknown'
}

function normalizeRole(raw: Record<string, unknown>): HubRole {
  const authObj = isRecord(raw.auth) ? raw.auth : isRecord(raw.data) ? raw.data : raw
  const roleStr = (optStr(raw.role) || optStr(authObj.role) || '').toLowerCase()
  return roleStr === 'admin' ? 'admin' : 'read'
}

export async function getHubStatus(
  creds: HubCredentials,
  signal?: AbortSignal
): Promise<HubStatus> {
  let raw: unknown
  try {
    raw = await hubFetch(creds, '/api/status', { signal })
  } catch (err) {
    if (err instanceof HubApiError && err.status === 404) {
      raw = await hubFetch(creds, '/api/wa/status', { signal })
    } else {
      throw err
    }
  }
  const obj = isRecord(raw) ? raw : {}
  const waState = normalizeWaState(obj)
  const role = normalizeRole(obj)
  const label =
    waState === 'live'
      ? 'Live'
      : waState === 'paired'
        ? 'Paired'
        : waState === 'unpaired'
          ? 'Unpaired'
          : 'Unknown'
  return { waState, role, label, raw: obj }
}

function normalizeDraft(item: unknown, index: number): HubDraft {
  const obj = isRecord(item) ? item : {}
  return {
    id: str(obj.id ?? obj.draft_id ?? obj._id, `draft-${index}`),
    to: str(obj.to ?? obj.recipient ?? obj.chat_id ?? obj.chatId),
    text: str(obj.text ?? obj.message ?? obj.body),
    reason: str(obj.reason ?? obj.note ?? obj.context),
    status: str(obj.status, 'pending').toLowerCase(),
    createdAt: optStr(obj.created_at ?? obj.createdAt ?? obj.ts),
    updatedAt: optStr(obj.updated_at ?? obj.updatedAt),
  }
}

export async function listDrafts(
  creds: HubCredentials,
  signal?: AbortSignal
): Promise<HubDraft[]> {
  const raw = await hubFetch(creds, '/api/wa/drafts', { signal })
  return extractArray(raw, ['drafts', 'items']).map(normalizeDraft)
}

export async function createDraft(
  creds: HubCredentials,
  input: { to: string; text: string; reason: string }
): Promise<HubDraft> {
  const raw = await hubFetch(creds, '/api/wa/drafts', {
    method: 'POST',
    body: JSON.stringify({
      to: input.to.trim(),
      text: input.text.trim(),
      reason: input.reason.trim(),
    }),
  })
  const obj = isRecord(raw) && isRecord(raw.draft) ? raw.draft : raw
  return normalizeDraft(obj, 0)
}

export async function approveDraft(creds: HubCredentials, id: string): Promise<void> {
  await hubFetch(creds, `/api/wa/drafts/${encodeURIComponent(id)}/approve`, {
    method: 'POST',
    body: JSON.stringify({}),
  })
}

export async function cancelDraft(creds: HubCredentials, id: string): Promise<void> {
  await hubFetch(creds, `/api/wa/drafts/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
    body: JSON.stringify({}),
  })
}

function normalizeEditStatus(value: unknown): HubEditStatus {
  const s = str(value, 'pending').toLowerCase()
  if (s === 'in_progress' || s === 'in-progress') return 'in_progress'
  if (s === 'done' || s === 'completed' || s === 'resolved') return 'done'
  return 'pending'
}

function normalizeEdit(item: unknown, index: number): HubEdit {
  const obj = isRecord(item) ? item : {}
  return {
    id: str(obj.id ?? obj.edit_id ?? obj._id, `edit-${index}`),
    project: str(obj.project ?? obj.slug ?? obj.project_slug, 'unassigned'),
    sender: str(obj.sender ?? obj.from ?? obj.author, 'unknown'),
    text: str(obj.text ?? obj.body ?? obj.content ?? obj.message),
    status: normalizeEditStatus(obj.status),
    chatId: optStr(obj.chat_id ?? obj.chatId),
    createdAt: optStr(obj.created_at ?? obj.createdAt ?? obj.timestamp ?? obj.ts),
  }
}

export async function listEdits(
  creds: HubCredentials,
  filters?: { project?: string; status?: HubEditStatus | 'all' },
  signal?: AbortSignal
): Promise<HubEdit[]> {
  const params = new URLSearchParams()
  if (filters?.project?.trim()) params.set('project', filters.project.trim())
  if (filters?.status && filters.status !== 'all') params.set('status', filters.status)
  const qs = params.toString()
  const raw = await hubFetch(creds, `/api/wa/edits${qs ? `?${qs}` : ''}`, { signal })
  return extractArray(raw, ['edits', 'items']).map(normalizeEdit)
}

export async function updateEditStatus(
  creds: HubCredentials,
  id: string,
  status: HubEditStatus
): Promise<void> {
  await hubFetch(creds, `/api/wa/edits/${encodeURIComponent(id)}/status`, {
    method: 'POST',
    body: JSON.stringify({ status }),
  })
}

function normalizeMessage(item: unknown, index: number): HubMessage {
  const obj = isRecord(item) ? item : {}
  const id = str(obj.id ?? obj.msg_id ?? obj.message_id ?? obj.key_id, `msg-${index}`)
  const text = str(obj.text ?? obj.body ?? obj.content ?? obj.message ?? obj.caption)
  return {
    id,
    chatId: optStr(obj.chat_id ?? obj.chatId ?? obj.chat_jid ?? obj.chat),
    sender: optStr(obj.sender_name ?? obj.sender ?? obj.from ?? obj.push_name ?? obj.author),
    text,
    timestamp: optStr(obj.timestamp ?? obj.ts ?? obj.created_at ?? obj.date),
    fromMe: typeof obj.from_me === 'boolean' ? obj.from_me : typeof obj.fromMe === 'boolean' ? obj.fromMe : undefined,
  }
}

export async function searchMessages(
  creds: HubCredentials,
  query: string,
  limit = 30,
  signal?: AbortSignal
): Promise<HubMessage[]> {
  const params = new URLSearchParams({ limit: String(limit) })
  if (query.trim()) params.set('q', query.trim())
  const raw = await hubFetch(creds, `/api/wa/messages?${params.toString()}`, { signal })
  return extractArray(raw, ['messages', 'items', 'results']).map(normalizeMessage)
}

function normalizeChat(item: unknown, index: number): HubChat {
  const obj = isRecord(item) ? item : {}
  const id = str(obj.jid ?? obj.chat_id ?? obj.chatId ?? obj.id, `chat-${index}`)
  const name = str(obj.name ?? obj.title ?? obj.subject ?? obj.push_name ?? id, id)
  return {
    id,
    name,
    unreadCount: typeof obj.unread_count === 'number' ? obj.unread_count : typeof obj.unreadCount === 'number' ? obj.unreadCount : undefined,
    lastMessage: optStr(obj.last_message ?? obj.lastMessage ?? obj.snippet),
    lastTimestamp: optStr(obj.last_message_time ?? obj.last_ts ?? obj.updated_at ?? obj.timestamp),
    isGroup: typeof obj.is_group === 'boolean' ? obj.is_group : id.endsWith('@g.us'),
  }
}

export async function listChats(
  creds: HubCredentials,
  limit = 50,
  signal?: AbortSignal
): Promise<HubChat[]> {
  const raw = await hubFetch(creds, `/api/wa/chats?limit=${encodeURIComponent(String(limit))}`, {
    signal,
  })
  return extractArray(raw, ['chats', 'items']).map(normalizeChat)
}

function normalizeAsk(item: unknown, index: number): HubAsk {
  const obj = isRecord(item) ? item : {}
  const answer = optStr(obj.answer ?? obj.reply ?? obj.response)
  const rawStatus = optStr(obj.status)?.toLowerCase()
  return {
    id: str(obj.id ?? obj.ask_id ?? obj._id, `ask-${index}`),
    question: str(obj.question ?? obj.text ?? obj.prompt ?? obj.message),
    answer,
    status: rawStatus || (answer ? 'answered' : 'pending'),
    createdAt: optStr(obj.created_at ?? obj.createdAt ?? obj.ts),
    answeredAt: optStr(obj.answered_at ?? obj.answeredAt),
  }
}

export async function listAsks(
  creds: HubCredentials,
  signal?: AbortSignal
): Promise<HubAsk[]> {
  const raw = await hubFetch(creds, '/api/asks', { signal })
  return extractArray(raw, ['asks', 'items']).map(normalizeAsk)
}

export async function sendAsk(creds: HubCredentials, question: string): Promise<HubAsk> {
  const raw = await hubFetch(creds, '/api/ask', {
    method: 'POST',
    body: JSON.stringify({ question: question.trim() }),
  })
  const obj = isRecord(raw) && isRecord(raw.ask) ? raw.ask : raw
  return normalizeAsk(obj, 0)
}

export async function getGroupMap(
  creds: HubCredentials,
  signal?: AbortSignal
): Promise<HubMapEntry[]> {
  const raw = await hubFetch(creds, '/api/wa/map', { signal })

  const fromRecord = (record: Record<string, unknown>): HubMapEntry[] =>
    Object.entries(record).map(([chatId, val]) => {
      if (isRecord(val)) {
        return {
          chatId,
          project: str(val.project ?? val.slug),
          label: optStr(val.label ?? val.name),
        }
      }
      return { chatId, project: str(val) }
    })

  const fromArray = (arr: unknown[]): HubMapEntry[] =>
    arr.map((item, idx) => {
      const obj = isRecord(item) ? item : {}
      return {
        chatId: str(obj.chat_id ?? obj.chatId ?? obj.jid ?? obj.id, `map-${idx}`),
        project: str(obj.project ?? obj.slug),
        label: optStr(obj.label ?? obj.name),
      }
    })

  if (Array.isArray(raw)) return fromArray(raw)
  if (!isRecord(raw)) return []
  for (const key of ['map', 'mappings', 'items', 'data']) {
    const val = raw[key]
    if (Array.isArray(val)) return fromArray(val)
    if (isRecord(val)) return fromRecord(val)
  }
  const filtered = Object.fromEntries(
    Object.entries(raw).filter(([k]) => !['ok', 'status', 'error', 'count'].includes(k))
  )
  return fromRecord(filtered)
}

export async function upsertGroupMap(
  creds: HubCredentials,
  input: { chat_id: string; project: string }
): Promise<void> {
  await hubFetch(creds, '/api/wa/map', {
    method: 'POST',
    body: JSON.stringify({
      chat_id: input.chat_id.trim(),
      project: input.project.trim(),
    }),
  })
}

export function formatHubTime(value?: string): string {
  if (!value) return '—'
  const numeric = Number(value)
  const date = Number.isFinite(numeric)
    ? new Date(numeric < 1e12 ? numeric * 1000 : numeric)
    : new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
