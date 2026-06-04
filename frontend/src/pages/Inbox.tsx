import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Star, Filter, RefreshCw, Mail, ChevronRight } from 'lucide-react'
import { useEmails, useFetchGmail } from '@/hooks/useApi'
import { formatRelative, getInitials, truncate, priorityBg } from '@/lib/utils'
import type { Priority } from '@/types'

const PRIORITY_FILTERS: Array<{ label: string; value: string }> = [
  { label: 'All', value: '' },
  { label: '🔴 High', value: 'high' },
  { label: '🟡 Medium', value: 'medium' },
  { label: '🟢 Low', value: 'low' },
  { label: '🚫 Spam', value: 'spam' },
]

export default function Inbox() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('')
  const [page, setPage] = useState(1)
  const fetchGmail = useFetchGmail()

  const { data, isLoading } = useEmails({
    page, page_size: 20,
    priority: priority || undefined,
    search: search || undefined,
  })

  return (
    <div className="animate-fade-up">
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ maxWidth: 340 }}>
          <Search size={15} color="var(--text-muted)" />
          <input
            placeholder="Search emails…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>

        <div className="filter-tabs">
          {PRIORITY_FILTERS.map(({ label, value }) => (
            <button
              key={value}
              className={`filter-tab ${priority === value ? 'active' : ''}`}
              onClick={() => { setPriority(value); setPage(1) }}
            >{label}</button>
          ))}
        </div>

        <button
          className="btn btn-secondary btn-sm"
          style={{ marginLeft: 'auto' }}
          onClick={() => fetchGmail.mutate()}
          disabled={fetchGmail.isPending}
        >
          <RefreshCw size={14} className={fetchGmail.isPending ? 'spin' : ''} />
          Sync
        </button>
      </div>

      {/* Count */}
      {data && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
          {data.total} email{data.total !== 1 ? 's' : ''} {priority && `· ${priority} priority`}
        </p>
      )}

      {/* List */}
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 90, borderRadius: 12 }} />)}
        </div>
      ) : !data?.emails?.length ? (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>No emails found</h3>
          <p>Try adjusting your filters or sync Gmail</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {data.emails.map((email, i) => {
            const p = email.classification?.priority as Priority | undefined
            return (
              <div
                key={email.id}
                className={`email-card animate-fade-up ${!email.is_read ? 'unread' : ''} ${p === 'high' ? 'high-priority' : ''}`}
                style={{ animationDelay: `${i * 0.04}s` }}
                onClick={() => navigate(`/inbox/${email.id}`)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  {/* Avatar */}
                  <div style={{
                    width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                    background: 'linear-gradient(135deg,var(--brand-700),#7c3aed)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 14, color: '#fff',
                  }}>
                    {getInitials(email.sender_name, email.sender)}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: email.is_read ? 500 : 700, fontSize: 14, color: 'var(--text-primary)' }}>
                        {email.sender_name || email.sender}
                      </span>
                      {p && <span className={`badge badge-${p}`}>{p}</span>}
                      {email.meeting?.meeting_detected && (
                        <span className="badge badge-info">📅 Meeting</span>
                      )}
                      {email.draft_reply && (
                        <span className={`badge badge-${email.draft_reply.status}`}>
                          {email.draft_reply.status === 'pending' ? '✍️ Draft' : email.draft_reply.status}
                        </span>
                      )}
                      {email.is_starred && <Star size={13} color="#f59e0b" fill="#f59e0b" />}
                      <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
                        {formatRelative(email.timestamp)}
                      </span>
                    </div>
                    <div style={{ fontWeight: email.is_read ? 400 : 600, fontSize: 13.5, marginBottom: 4, color: 'var(--text-primary)' }}>
                      {email.subject}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                      {truncate(email.snippet || email.body, 120)}
                    </div>
                    {email.classification && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                        AI confidence: <strong style={{ color: 'var(--text-secondary)' }}>{(email.classification.confidence_score * 100).toFixed(0)}%</strong>
                        {email.classification.reason && ` · ${truncate(email.classification.reason, 80)}`}
                      </div>
                    )}
                  </div>
                  <ChevronRight size={16} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {data && data.total > 20 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ padding: '6px 12px', fontSize: 13, color: 'var(--text-secondary)' }}>
            Page {page} of {Math.ceil(data.total / 20)}
          </span>
          <button className="btn btn-secondary btn-sm" disabled={page * 20 >= data.total} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}

      <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
