import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Bot, Calendar, Send, Zap } from 'lucide-react'
import { useEmail, useClassify, useGenerateReply } from '@/hooks/useApi'
import { formatDateTime, getInitials, priorityBg } from '@/lib/utils'
import type { Priority } from '@/types'

export default function EmailDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: email, isLoading } = useEmail(id!)
  const classify = useClassify()
  const generateReply = useGenerateReply()

  if (isLoading) return (
    <div>
      <div className="skeleton" style={{ height: 48, borderRadius: 12, marginBottom: 20 }} />
      <div className="skeleton" style={{ height: 300, borderRadius: 12 }} />
    </div>
  )
  if (!email) return <div className="empty-state"><h3>Email not found</h3></div>

  const p = email.classification?.priority as Priority | undefined

  return (
    <div className="animate-fade-up" style={{ maxWidth: 860 }}>
      {/* Back */}
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('/inbox')} style={{ marginBottom: 20 }}>
        <ArrowLeft size={15} /> Back to Inbox
      </button>

      {/* Email Header */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 12, flexShrink: 0,
            background: 'linear-gradient(135deg,var(--brand-700),#7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 18, color: '#fff',
          }}>
            {getInitials(email.sender_name, email.sender)}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>{email.subject}</h2>
              {p && <span className={`badge badge-${p}`}>{p} priority</span>}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
              From: <strong style={{ color: 'var(--text-primary)' }}>{email.sender_name || email.sender}</strong>
              {' · '}<span style={{ color: 'var(--text-muted)' }}>{email.sender}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{formatDateTime(email.timestamp)}</div>
          </div>
        </div>

        {/* Body */}
        <div style={{
          background: 'var(--bg-elevated)', borderRadius: 10, padding: '20px 24px',
          fontSize: 14, lineHeight: 1.8, color: 'var(--text-secondary)',
          whiteSpace: 'pre-wrap', wordBreak: 'break-word',
        }}>
          {email.body}
        </div>
      </div>

      {/* AI Analysis */}
      {email.classification ? (
        <div className="card" style={{ marginBottom: 16, borderLeft: `3px solid var(--priority-${p})` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Bot size={18} color="var(--brand-400)" />
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>AI Analysis</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 16 }}>
            {[
              { label: 'Priority', value: <span className={`badge badge-${p}`}>{p}</span> },
              { label: 'Confidence', value: `${(email.classification.confidence_score * 100).toFixed(0)}%` },
              { label: 'Category', value: email.classification.category || '—' },
              { label: 'Sentiment', value: email.classification.sentiment || '—' },
            ].map(({ label, value }) => (
              <div key={label} style={{ background: 'var(--bg-elevated)', borderRadius: 8, padding: '12px 16px' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{value}</div>
              </div>
            ))}
          </div>
          {email.classification.reason && (
            <div style={{ marginTop: 14, padding: '12px 16px', background: 'var(--bg-elevated)', borderRadius: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
              💡 {email.classification.reason}
            </div>
          )}
        </div>
      ) : (
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bot size={18} color="var(--text-muted)" />
              <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Email not yet classified</span>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => classify.mutate(email.id)} disabled={classify.isPending}>
              <Zap size={14} /> {classify.isPending ? 'Classifying…' : 'Classify Now'}
            </button>
          </div>
        </div>
      )}

      {/* Meeting */}
      {email.meeting?.meeting_detected && (
        <div className="card" style={{ marginBottom: 16, borderLeft: '3px solid #10b981' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <Calendar size={18} color="#10b981" />
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Meeting Detected</h3>
            <span className={`badge badge-${email.meeting.status}`} style={{ marginLeft: 'auto' }}>{email.meeting.status}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12 }}>
            {[
              { label: 'Title', value: email.meeting.title || '—' },
              { label: 'Date', value: email.meeting.date || '—' },
              { label: 'Time', value: email.meeting.time || '—' },
              { label: 'Duration', value: email.meeting.duration_minutes ? `${email.meeting.duration_minutes} min` : '—' },
            ].map(({ label, value }) => (
              <div key={label} style={{ background: 'var(--bg-elevated)', borderRadius: 8, padding: '10px 14px' }}>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Draft Reply */}
      {email.draft_reply ? (
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Send size={18} color="var(--brand-400)" />
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>AI Draft Reply</h3>
            <span className={`badge badge-${email.draft_reply.status}`} style={{ marginLeft: 'auto' }}>{email.draft_reply.status}</span>
          </div>
          <div style={{
            background: 'var(--bg-elevated)', borderRadius: 10, padding: '18px 22px',
            fontSize: 14, lineHeight: 1.8, color: 'var(--text-secondary)',
            whiteSpace: 'pre-wrap', marginBottom: 16,
          }}>
            {email.draft_reply.edited_reply || email.draft_reply.draft_reply}
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => navigate(`/drafts/${email.id}`)}>
            <Send size={14} /> Review & Approve Draft
          </button>
        </div>
      ) : (
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: 14 }}>No draft reply generated</span>
            <button className="btn btn-primary btn-sm" onClick={() => generateReply.mutate({ emailId: email.id, mode: 'professional' })} disabled={generateReply.isPending}>
              <Bot size={14} /> {generateReply.isPending ? 'Generating…' : 'Generate Reply'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
