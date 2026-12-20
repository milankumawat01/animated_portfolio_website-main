'use client'
import { useState, type FormEvent } from 'react'
import { Send } from 'lucide-react'
import { useFeedback } from '@/components/ui/Feedback'
import {
  formatHubTime,
  sendAsk,
  type HubAsk,
  type HubCredentials,
} from '@/lib/hubApi'

interface AsksTabProps {
  creds: HubCredentials
  asks: HubAsk[]
  loading: boolean
  onRefresh: () => Promise<void>
  onError: (err: unknown) => void
}

export function AsksTab({
  creds,
  asks,
  loading,
  onRefresh,
  onError,
}: AsksTabProps) {
  const { toast } = useFeedback()
  const [question, setQuestion] = useState('')
  const [sending, setSending] = useState(false)

  async function submitQuestion(text: string) {
    if (!text.trim()) return
    setSending(true)
    try {
      await sendAsk(creds, text)
      setQuestion('')
      toast('Telegram ask sent')
      await onRefresh()
    } catch (err) {
      onError(err)
    } finally {
      setSending(false)
    }
  }

  function handleForm(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    void submitQuestion(question)
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <section className="hub-panel">
        <div className="hub-panel-head">
          <div>
            <h2>Send Telegram Ask</h2>
            <p>Trigger a 2-way Q&amp;A prompt to Telegram via the Hub.</p>
          </div>
          <button
            type="button"
            className="hub-btn"
            disabled={sending}
            onClick={() => void submitQuestion('Hub ping test — reply to confirm 2-way Q&A is live.')}
          >
            <Send size={13} />
            Quick test ask
          </button>
        </div>
        <form className="hub-toolbar" onSubmit={handleForm} style={{ marginBottom: 0 }}>
          <input
            type="text"
            className="hub-input"
            aria-label="Telegram question"
            placeholder="Ask a question on Telegram..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
          />
          <button type="submit" className="hub-btn primary" disabled={sending || !question.trim()}>
            <Send size={13} />
            {sending ? 'Sending…' : 'Send ask'}
          </button>
        </form>
      </section>

      <section className="hub-panel">
        <div className="hub-panel-head">
          <div>
            <h2>TG Asks History</h2>
            <p>Pending and answered 2-way Telegram questions.</p>
          </div>
        </div>

        {loading && !asks.length ? (
          <div className="skeleton" style={{ height: 140 }} />
        ) : asks.length === 0 ? (
          <div className="hub-empty">
            <strong>No Telegram asks yet</strong>
            Send a quick test ask above to verify the 2-way loop.
          </div>
        ) : (
          <div className="hub-list">
            {asks.map((ask) => (
              <article className="hub-item" key={ask.id}>
                <div className="hub-item-top">
                  <div className="hub-item-meta">
                    <span className={`hub-status ${ask.status === 'answered' ? 'answered' : 'pending'}`}>
                      {ask.status}
                    </span>
                    <span className="hub-mono">{ask.id}</span>
                    {ask.createdAt && <span>{formatHubTime(ask.createdAt)}</span>}
                  </div>
                  {ask.answeredAt && (
                    <span className="hub-item-meta">Answered {formatHubTime(ask.answeredAt)}</span>
                  )}
                </div>
                <p className="hub-item-body">{ask.question}</p>
                {ask.answer && (
                  <div className="hub-answer">
                    <strong style={{ display: 'block', fontSize: 11, marginBottom: 3, color: 'var(--admin-primary)' }}>
                      Reply
                    </strong>
                    {ask.answer}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
