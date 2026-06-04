import { Mail, AlertTriangle, Clock, Calendar, TrendingUp, Bot, Zap, RefreshCw } from 'lucide-react'
import { useAnalytics } from '@/hooks/useApi'
import { AreaChart, Area, PieChart, Pie, Cell, Tooltip, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { formatDate } from '@/lib/utils'
import { useNavigate } from 'react-router-dom'

const PRIORITY_COLORS = ['#ef4444', '#f59e0b', '#10b981', '#6b7280']

export default function Dashboard() {
  const { data: analytics, isLoading, refetch } = useAnalytics()
  const navigate = useNavigate()

  if (isLoading) return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div className="stats-grid">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="stat-card skeleton" style={{ height: 100 }} />
        ))}
      </div>
    </div>
  )

  const stats = [
    { label: 'Total Emails', value: analytics?.total_emails ?? 0, icon: Mail, color: '#3b82f6', iconBg: 'rgba(59,130,246,0.12)' },
    { label: 'High Priority', value: analytics?.high_priority ?? 0, icon: AlertTriangle, color: '#ef4444', iconBg: 'rgba(239,68,68,0.12)' },
    { label: 'Pending Drafts', value: analytics?.pending_drafts ?? 0, icon: Clock, color: '#f59e0b', iconBg: 'rgba(245,158,11,0.12)' },
    { label: 'Meetings Scheduled', value: analytics?.meetings_scheduled ?? 0, icon: Calendar, color: '#10b981', iconBg: 'rgba(16,185,129,0.12)' },
  ]

  const pieData = [
    { name: 'High', value: analytics?.high_priority ?? 0 },
    { name: 'Medium', value: analytics?.medium_priority ?? 0 },
    { name: 'Low', value: analytics?.low_priority ?? 0 },
    { name: 'Spam', value: analytics?.spam ?? 0 },
  ]

  return (
    <div className="animate-fade-up">
      {/* Demo Banner */}
      <div className="demo-banner">
        <Bot size={16} color="var(--brand-400)" />
        <span><strong style={{ color: 'var(--text-primary)' }}>Demo Mode Active</strong> — Using mock data. Connect Gmail via Settings to process real emails.</span>
        <button className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => navigate('/settings')}>Connect Gmail</button>
      </div>

      {/* Stats */}
      <div className="stats-grid animate-fade-up-delay-1">
        {stats.map(({ label, value, icon: Icon, color, iconBg }) => (
          <div key={label} className="stat-card" style={{ '--accent-color': color, '--icon-color': color, '--icon-bg': iconBg } as React.CSSProperties}>
            <div className="stat-icon"><Icon size={20} /></div>
            <div className="stat-value" style={{ color }}>{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, marginTop: 24 }} className="animate-fade-up-delay-2">
        {/* Area Chart */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>Email Volume</h3>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Last 7 days</p>
            </div>
            <button className="btn btn-ghost btn-icon btn-sm" onClick={() => refetch()}>
              <RefreshCw size={14} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={analytics?.daily_volume ?? []}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickFormatter={(v) => { try { return new Date(v).toLocaleDateString('en', { month: 'short', day: 'numeric' }) } catch { return v } }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: 'var(--text-secondary)' }}
                itemStyle={{ color: '#60a5fa' }}
              />
              <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} fill="url(#areaGrad)" name="Emails" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Priority Distribution</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>AI classification breakdown</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={3} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={PRIORITY_COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            {pieData.map(({ name, value }, i) => (
              <div key={name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: PRIORITY_COLORS[i] }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{name}</span>
                </div>
                <span style={{ fontWeight: 600, color: PRIORITY_COLORS[i] }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, marginTop: 20 }} className="animate-fade-up-delay-3">
        {[
          { label: 'Emails Sent', value: analytics?.sent_emails ?? 0, icon: '📤', color: '#3b82f6' },
          { label: 'Meetings Detected', value: analytics?.meetings_detected ?? 0, icon: '🤝', color: '#8b5cf6' },
          { label: 'Avg Confidence', value: `${((analytics?.avg_confidence ?? 0) * 100).toFixed(0)}%`, icon: '🎯', color: '#10b981' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 22px' }}>
            <div style={{ fontSize: 28 }}>{icon}</div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Agent Pipeline */}
      <div className="card animate-fade-up-delay-3" style={{ marginTop: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>🤖 Agent Pipeline</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, overflowX: 'auto', paddingBottom: 8 }}>
          {[
            { name: 'Email Reader', desc: 'Fetches & validates', icon: '📥', color: '#3b82f6' },
            { name: 'Classifier', desc: 'Priority analysis', icon: '🔍', color: '#f59e0b' },
            { name: 'Reply Generator', desc: 'Draft creation', icon: '✍️', color: '#8b5cf6' },
            { name: 'Meeting Scheduler', desc: 'Calendar detection', icon: '📅', color: '#10b981' },
            { name: 'Approval Agent', desc: 'Human review gate', icon: '✅', color: '#06b6d4' },
          ].map((agent, i, arr) => (
            <div key={agent.name} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <div style={{
                background: `${agent.color}15`, border: `1px solid ${agent.color}30`,
                borderRadius: 12, padding: '12px 16px', textAlign: 'center', minWidth: 130,
              }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{agent.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: agent.color }}>{agent.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{agent.desc}</div>
              </div>
              {i < arr.length - 1 && (
                <div style={{ padding: '0 8px', color: 'var(--text-muted)', fontSize: 18 }}>→</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
