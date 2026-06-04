import { Calendar, Clock, Users, CheckCircle, XCircle, PlusCircle } from 'lucide-react'
import { useMeetings, useScheduleMeeting } from '@/hooks/useApi'
import { formatDate } from '@/lib/utils'
import type { Meeting } from '@/types'

export default function Meetings() {
  const { data, isLoading } = useMeetings()
  const schedule = useScheduleMeeting()

  const meetings: Meeting[] = data?.meetings ?? []
  const confirmed = meetings.filter((m) => m.status === 'confirmed')
  const suggested = meetings.filter((m) => m.status === 'suggested')

  return (
    <div className="animate-fade-up">
      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total Detected', value: meetings.length, color: '#3b82f6', icon: '📊' },
          { label: 'Confirmed', value: confirmed.length, color: '#10b981', icon: '✅' },
          { label: 'Suggested', value: suggested.length, color: '#f59e0b', icon: '💡' },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ fontSize: 28 }}>{icon}</div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isLoading ? (
        [...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 12, marginBottom: 12 }} />)
      ) : meetings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📅</div>
          <h3>No meetings detected</h3>
          <p>The AI will automatically detect meeting requests in your emails</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Suggested */}
          {suggested.length > 0 && (
            <>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: '#f59e0b' }}>●</span> AI Suggested Meetings
              </h3>
              {suggested.map((meeting) => (
                <MeetingCard key={meeting.id} meeting={meeting} onSchedule={() => schedule.mutate(meeting.email_id)} isScheduling={schedule.isPending} />
              ))}
            </>
          )}

          {/* Confirmed */}
          {confirmed.length > 0 && (
            <>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-muted)', margin: '16px 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: '#10b981' }}>●</span> Confirmed Meetings
              </h3>
              {confirmed.map((meeting) => (
                <MeetingCard key={meeting.id} meeting={meeting} confirmed />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function MeetingCard({ meeting, onSchedule, isScheduling, confirmed }: {
  meeting: Meeting; onSchedule?: () => void; isScheduling?: boolean; confirmed?: boolean
}) {
  const participants = (() => {
    try { return JSON.parse(meeting.participants || '[]') } catch { return [] }
  })()

  return (
    <div className="card" style={{ borderLeft: `3px solid ${confirmed ? '#10b981' : '#f59e0b'}` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12, flexShrink: 0,
          background: confirmed ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 22,
        }}>
          📅
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
            <h4 style={{ fontSize: 15, fontWeight: 600 }}>{meeting.title || 'Meeting'}</h4>
            <span className={`badge badge-${meeting.status}`}>{meeting.status}</span>
            {meeting.google_event_id && <span className="badge badge-info">📆 On Calendar</span>}
          </div>

          {meeting.subject && (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
              Re: {meeting.subject}
            </p>
          )}

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {meeting.date && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                <Calendar size={13} color="var(--brand-400)" />
                {formatDate(meeting.date + 'T00:00:00')}
              </div>
            )}
            {meeting.time && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                <Clock size={13} color="#f59e0b" />
                {meeting.time} · {meeting.duration_minutes || '60'} min
              </div>
            )}
            {participants.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                <Users size={13} color="#8b5cf6" />
                {participants.slice(0, 2).join(', ')}{participants.length > 2 ? ` +${participants.length - 2}` : ''}
              </div>
            )}
          </div>
        </div>

        {!confirmed && onSchedule && (
          <button
            className="btn btn-success btn-sm"
            onClick={onSchedule}
            disabled={isScheduling}
            style={{ flexShrink: 0 }}
          >
            <PlusCircle size={14} />
            {isScheduling ? 'Scheduling…' : 'Add to Calendar'}
          </button>
        )}
        {confirmed && (
          <div style={{ flexShrink: 0 }}>
            <CheckCircle size={22} color="#10b981" />
          </div>
        )}
      </div>
    </div>
  )
}
