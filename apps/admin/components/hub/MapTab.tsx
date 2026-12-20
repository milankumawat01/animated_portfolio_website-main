'use client'
import { useState, type FormEvent } from 'react'
import { Plus, ShieldAlert } from 'lucide-react'
import { useFeedback } from '@/components/ui/Feedback'
import {
  upsertGroupMap,
  type HubCredentials,
  type HubMapEntry,
  type HubRole,
} from '@/lib/hubApi'

interface MapTabProps {
  creds: HubCredentials
  role: HubRole
  mappings: HubMapEntry[]
  loading: boolean
  onRefresh: () => Promise<void>
  onError: (err: unknown) => void
}

export function MapTab({
  creds,
  role,
  mappings,
  loading,
  onRefresh,
  onError,
}: MapTabProps) {
  const { toast } = useFeedback()
  const [chatId, setChatId] = useState('')
  const [project, setProject] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!chatId.trim() || !project.trim()) return
    setSaving(true)
    try {
      await upsertGroupMap(creds, { chat_id: chatId, project })
      setChatId('')
      setProject('')
      toast('Group mapping saved')
      await onRefresh()
    } catch (err) {
      onError(err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      {role === 'admin' ? (
        <section className="hub-panel">
          <div className="hub-panel-head">
            <div>
              <h2>Add / Update Mapping</h2>
              <p>Link a WhatsApp group chat ID to a project slug.</p>
            </div>
          </div>
          <form className="hub-form-grid" onSubmit={(e) => void handleSave(e)}>
            <label className="hub-field">
              Chat ID *
              <input
                type="text"
                placeholder="120363012345678901@g.us"
                value={chatId}
                onChange={(e) => setChatId(e.target.value)}
                required
              />
            </label>
            <label className="hub-field">
              Project slug *
              <input
                type="text"
                placeholder="e.g. rovezi-site"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                required
              />
            </label>
            <div className="hub-field full" style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="hub-btn primary" disabled={saving}>
                <Plus size={14} />
                {saving ? 'Saving…' : 'Save mapping'}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <div className="hub-notice">
          <ShieldAlert size={14} />
          Read-only token: editing group mappings requires ADMIN role.
        </div>
      )}

      <section className="hub-panel">
        <div className="hub-panel-head">
          <div>
            <h2>Group Map</h2>
            <p>Active chat_id → project mappings used by the Hub.</p>
          </div>
        </div>

        {loading && !mappings.length ? (
          <div className="skeleton" style={{ height: 120 }} />
        ) : mappings.length === 0 ? (
          <div className="hub-empty">
            <strong>No mappings configured</strong>
            {role === 'admin'
              ? 'Add a chat_id → project mapping above.'
              : 'No mappings returned by the Hub.'}
          </div>
        ) : (
          <div className="hub-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Chat ID</th>
                  <th>Project</th>
                  <th>Label</th>
                  {role === 'admin' && <th style={{ width: 90 }}>Action</th>}
                </tr>
              </thead>
              <tbody>
                {mappings.map((entry) => (
                  <tr key={entry.chatId}>
                    <td>
                      <span className="hub-mono">{entry.chatId}</span>
                    </td>
                    <td>
                      <strong>{entry.project}</strong>
                    </td>
                    <td>{entry.label ?? '—'}</td>
                    {role === 'admin' && (
                      <td>
                        <button
                          type="button"
                          className="hub-btn sm"
                          onClick={() => {
                            setChatId(entry.chatId)
                            setProject(entry.project)
                          }}
                        >
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
