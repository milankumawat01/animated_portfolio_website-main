'use client'
import { useState, type FormEvent } from 'react'
import { Check, Plus, ShieldAlert, X } from 'lucide-react'
import { useFeedback } from '@/components/ui/Feedback'
import {
  approveDraft,
  cancelDraft,
  createDraft,
  formatHubTime,
  type HubCredentials,
  type HubDraft,
  type HubRole,
} from '@/lib/hubApi'

interface DraftsTabProps {
  creds: HubCredentials
  role: HubRole
  drafts: HubDraft[]
  loading: boolean
  onRefresh: () => Promise<void>
  onError: (err: unknown) => void
}

export function DraftsTab({
  creds,
  role,
  drafts,
  loading,
  onRefresh,
  onError,
}: DraftsTabProps) {
  const { confirm, toast } = useFeedback()
  const [to, setTo] = useState('')
  const [text, setText] = useState('')
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!to.trim() || !text.trim()) return
    setSubmitting(true)
    try {
      await createDraft(creds, { to, text, reason })
      setTo('')
      setText('')
      setReason('')
      toast('Draft created (not sent yet)')
      await onRefresh()
    } catch (err) {
      onError(err)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleApprove(draft: HubDraft) {
    const ok = await confirm({
      title: 'Send WhatsApp draft?',
      description: `This will immediately send the message to "${draft.to}":\n\n"${draft.text.slice(0, 180)}${draft.text.length > 180 ? '…' : ''}"`,
      confirmLabel: 'Send now',
    })
    if (!ok) return
    setBusyId(draft.id)
    try {
      await approveDraft(creds, draft.id)
      toast('Draft approved and sent')
      await onRefresh()
    } catch (err) {
      onError(err)
    } finally {
      setBusyId(null)
    }
  }

  async function handleCancel(draft: HubDraft) {
    const ok = await confirm({
      title: 'Cancel draft?',
      description: `Discard the pending draft to "${draft.to}"?`,
      confirmLabel: 'Cancel draft',
      danger: true,
    })
    if (!ok) return
    setBusyId(draft.id)
    try {
      await cancelDraft(creds, draft.id)
      toast('Draft cancelled')
      await onRefresh()
    } catch (err) {
      onError(err)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="hub-panel">
        <div className="hub-panel-head">
          <div>
            <h2>Create WhatsApp Draft</h2>
            <p>Drafts are queued safely for manual approval — nothing sends directly.</p>
          </div>
        </div>
        <form onSubmit={(e) => void handleCreate(e)} style={{ display: 'grid', gap: 12 }}>
          <div className="hub-form-grid">
            <label className="hub-field">
              Recipient (phone or chat_id) *
              <input
                type="text"
                placeholder="919876543210 or 120363...@g.us"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                required
              />
            </label>
            <label className="hub-field">
              Reason / Context
              <input
                type="text"
                placeholder="e.g. Follow-up on homepage revisions"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </label>
            <label className="hub-field full">
              Message text *
              <textarea
                placeholder="Write the WhatsApp message to queue as a draft..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                required
              />
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8 }}>
            <button type="submit" className="hub-btn primary" disabled={submitting}>
              <Plus size={14} />
              {submitting ? 'Creating…' : 'Queue draft'}
            </button>
          </div>
        </form>
      </section>

      <section className="hub-panel">
        <div className="hub-panel-head">
          <div>
            <h2>Draft Queue</h2>
            <p>Review pending and historical WhatsApp drafts.</p>
          </div>
          {role !== 'admin' && (
            <span className="hub-notice">
              <ShieldAlert size={14} />
              Read-only token: Approve &amp; Cancel require ADMIN role.
            </span>
          )}
        </div>

        {loading && !drafts.length ? (
          <div className="skeleton" style={{ height: 140 }} />
        ) : drafts.length === 0 ? (
          <div className="hub-empty">
            <strong>No drafts yet</strong>
            Create a draft above to stage an outgoing WhatsApp message.
          </div>
        ) : (
          <div className="hub-list">
            {drafts.map((draft) => {
              const isActionable =
                !['sent', 'approved', 'cancelled', 'canceled'].includes(draft.status)
              const busy = busyId === draft.id
              return (
                <article className="hub-item" key={draft.id}>
                  <div className="hub-item-top">
                    <div className="hub-item-meta">
                      <span className="hub-mono">{draft.to || 'unknown'}</span>
                      <span className={`hub-status ${draft.status}`}>{draft.status}</span>
                      <span style={{ overflowWrap: 'anywhere' }}>ID: {draft.id}</span>
                      {draft.createdAt && <span>{formatHubTime(draft.createdAt)}</span>}
                    </div>
                    {role === 'admin' && isActionable && (
                      <div className="hub-item-actions">
                        <button
                          type="button"
                          className="hub-btn success sm"
                          disabled={busy}
                          onClick={() => void handleApprove(draft)}
                        >
                          <Check size={13} />
                          Send
                        </button>
                        <button
                          type="button"
                          className="hub-btn danger sm"
                          disabled={busy}
                          onClick={() => void handleCancel(draft)}
                        >
                          <X size={13} />
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="hub-item-body">{draft.text}</p>
                  {draft.reason && (
                    <div className="hub-item-meta">
                      <strong>Reason:</strong> {draft.reason}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
