import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Check, X, Edit2, Send, ArrowLeft, Bot, RotateCcw } from 'lucide-react'
import { useEmails, useApprove, useSendEmail, useGenerateReply } from '@/hooks/useApi'
import { formatRelative, getInitials, priorityBg } from '@/lib/utils'
import type { Priority, Email } from '@/types'
import toast from 'react-hot-toast'

function DraftCard({ email, onAction }: { email: Email; onAction: () => void }) {
  const approve = useApprove()
  const send = useSendEmail()
  const regen = useGenerateReply()
  const [editing, setEditing] = useState(false)
  const [editedText, setEditedText] = useState(email.draft_reply?.edited_reply || email.draft_reply?.draft_reply || '')
  const draft = email.draft_reply
  if (!draft) return null
  const p = email.classification?.priority as Priority | undefined

  const handleApprove = () => approve.mutate({ draftId: draft.id, action: 'approved' }, { onSuccess: onAction })
  const handleReject = () => approve.mutate({ draftId: draft.id, action: 'rejected' }, { onSuccess: onAction })
  const handleSaveEdit = () => {
    approve.mutate({ draftId: draft.id, action: 'edited', editedContent: editedText }, {
      onSuccess: () => { setEditing(false); onAction() }
    })
  }
  const handleSend = () => {
    if (draft.status !== 'approved') { toast.error('Approve draft before sending'); return }
    send.mutate(draft.id, { onSuccess: onAction })
  }

  return (
    <div className="card" style={{ borderLeft: p ? `3px solid var(--priority-${p})` : undefined }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{
          width: 44, height: 44, borderRadius: 10, flexShrink: 0,
          background: 'linear-gradient(135deg,var(--brand-700),#7c3aed)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: 16, color: '#fff',
        }}>
          {getInitials(email.sender_name, email.sender)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>{email.sender_name || email.sender}</span>
            {p && <span className={`badge badge-${p}`}>{p}</span>}
            <span className={`badge badge-${draft.status}`} style={{ marginLeft: 'auto' }}>{draft.status}</span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{email.subject}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{formatRelative(email.timestamp)}</div>
        </div>
      </div>

      {/* Original */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 8 }}>Original Email</div>
        <div style={{
          background: 'var(--bg-elevated)', borderRadius: 8, padding: '12px 16px',
          fontSize: 13, lineHeight: 1.7, color: 'var(--text-muted)',
          maxHeight: 120, overflow: 'hidden', position: 'relative',
        }}>
          {email.body.slice(0, 300)}…
        </div>
      </div>

      {/* Draft */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Bot size={14} color="var(--brand-400)" />
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            AI Generated Reply · {draft.reply_mode}
          </span>
          <button className="btn btn-ghost btn-icon btn-sm" style={{ marginLeft: 'auto' }}
            onClick={() => regen.mutate({ emailId: email.id, mode: draft.reply_mode })} disabled={regen.isPending} title="Regenerate">
            <RotateCcw size={13} className={regen.isPending ? 'spin' : ''} />
          </button>
          {!editing && draft.status === 'pending' && (
            <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
              <Edit2 size={13} /> Edit
            </button>
          )}
        </div>

        {editing ? (
          <div>
            <textarea
              className="input textarea"
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              style={{ minHeight: 180, fontSize: 13, lineHeight: 1.7 }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn btn-primary btn-sm" onClick={handleSaveEdit} disabled={approve.isPending}>
                <Check size={13} /> Save Changes
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div style={{
            background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.15)',
            borderRadius: 10, padding: '16px 20px',
            fontSize: 13.5, lineHeight: 1.8, color: 'var(--text-secondary)',
            whiteSpace: 'pre-wrap',
          }}>
            {draft.edited_reply || draft.draft_reply}
          </div>
        )}
      </div>

      {/* Actions */}
      {draft.status === 'pending' && !editing && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-success btn-sm" onClick={handleApprove} disabled={approve.isPending}>
            <Check size={14} /> Approve
          </button>
          <button className="btn btn-danger btn-sm" onClick={handleReject} disabled={approve.isPending}>
            <X size={14} /> Reject
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
            <Edit2 size={14} /> Edit Reply
          </button>
        </div>
      )}
      {draft.status === 'approved' && !draft.is_sent && (
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="badge badge-approved">✓ Approved</span>
          <button className="btn btn-primary btn-sm" onClick={handleSend} disabled={send.isPending}>
            <Send size={14} /> {send.isPending ? 'Sending…' : 'Send Email'}
          </button>
        </div>
      )}
      {draft.is_sent && <span className="badge badge-sent">📤 Sent</span>}
      {draft.status === 'rejected' && <span className="badge badge-rejected">✗ Rejected</span>}

      <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

export default function DraftReview() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('pending')
  const { data, isLoading, refetch } = useEmails({ page_size: 50 })

  const emails = (data?.emails ?? []).filter(e => {
    if (!e.draft_reply) return false
    if (id) return e.id === id
    if (filter === 'all') return true
    return e.draft_reply.status === filter
  })

  return (
    <div className="animate-fade-up">
      {id && (
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/drafts')} style={{ marginBottom: 16 }}>
          <ArrowLeft size={15} /> All Drafts
        </button>
      )}

      {!id && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div className="filter-tabs">
            {['pending', 'approved', 'rejected', 'sent', 'all'].map((s) => (
              <button key={s} className={`filter-tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>
            {emails.length} draft{emails.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {isLoading ? (
        [...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 280, borderRadius: 12, marginBottom: 16 }} />)
      ) : emails.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✍️</div>
          <h3>No {filter !== 'all' ? filter : ''} drafts</h3>
          <p>Drafts appear here after AI processes your emails</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {emails.map((email) => (
            <DraftCard key={email.id} email={email} onAction={() => refetch()} />
          ))}
        </div>
      )}
    </div>
  )
}
