'use client'
import { useMemo, useState } from 'react'
import { Filter } from 'lucide-react'
import { useFeedback } from '@/components/ui/Feedback'
import {
  formatHubTime,
  updateEditStatus,
  type HubCredentials,
  type HubEdit,
  type HubEditStatus,
} from '@/lib/hubApi'

interface EditsTabProps {
  creds: HubCredentials
  edits: HubEdit[]
  loading: boolean
  onRefresh: () => Promise<void>
  onOptimisticStatus: (id: string, nextStatus: HubEditStatus) => void
  onError: (err: unknown) => void
}

const STATUS_OPTIONS: { value: HubEditStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
]

export function EditsTab({
  creds,
  edits,
  loading,
  onRefresh,
  onOptimisticStatus,
  onError,
}: EditsTabProps) {
  const { toast } = useFeedback()
  const [projectFilter, setProjectFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | HubEditStatus>('all')
  const [busyId, setBusyId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const slug = projectFilter.trim().toLowerCase()
    return edits.filter((edit) => {
      if (statusFilter !== 'all' && edit.status !== statusFilter) return false
      if (slug && !edit.project.toLowerCase().includes(slug)) return false
      return true
    })
  }, [edits, projectFilter, statusFilter])

  async function handleStatusChange(edit: HubEdit, nextStatus: HubEditStatus) {
    if (nextStatus === edit.status) return
    const previousStatus = edit.status
    setBusyId(edit.id)
    onOptimisticStatus(edit.id, nextStatus)
    try {
      await updateEditStatus(creds, edit.id, nextStatus)
      toast(`Edit marked ${nextStatus.replace('_', ' ')}`)
      await onRefresh()
    } catch (err) {
      onOptimisticStatus(edit.id, previousStatus)
      toast('Could not update edit status — reverted')
      onError(err)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="hub-panel">
      <div className="hub-panel-head">
        <div>
          <h2>Client Edits</h2>
          <p>Captured #project:…#end notes from WhatsApp (7340053710).</p>
        </div>
        <span className="hub-item-meta">
          <Filter size={13} />
          {filtered.length} of {edits.length} shown
        </span>
      </div>

      <div className="hub-toolbar">
        <input
          type="text"
          className="hub-input"
          aria-label="Filter by project slug"
          placeholder="Filter by project slug..."
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
        />
        <select
          className="hub-select"
          aria-label="Filter by edit status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | HubEditStatus)}
        >
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {loading && !edits.length ? (
        <div className="skeleton" style={{ height: 160 }} />
      ) : filtered.length === 0 ? (
        <div className="hub-empty">
          <strong>No matching client edits</strong>
          Try clearing filters or refresh from the Hub.
        </div>
      ) : (
        <div className="hub-list">
          {filtered.map((edit) => (
            <article className="hub-item" key={edit.id}>
              <div className="hub-item-top">
                <div className="hub-item-meta">
                  <span className="hub-mono">#{edit.project}</span>
                  <span className={`hub-status ${edit.status}`}>
                    {edit.status.replace('_', ' ')}
                  </span>
                  <span>From: {edit.sender}</span>
                  {edit.createdAt && <span>{formatHubTime(edit.createdAt)}</span>}
                </div>
                <select
                  className="hub-select hub-status-select"
                  aria-label={`Status for edit ${edit.id}`}
                  value={edit.status}
                  disabled={busyId === edit.id}
                  onChange={(e) =>
                    void handleStatusChange(edit, e.target.value as HubEditStatus)
                  }
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <p className="hub-item-body">{edit.text}</p>
              {edit.chatId && (
                <div className="hub-item-meta">
                  <span>Chat:</span>
                  <span className="hub-mono">{edit.chatId}</span>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
