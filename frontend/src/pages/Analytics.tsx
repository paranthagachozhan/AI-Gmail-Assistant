import { useAnalytics } from '@/hooks/useApi'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid,
} from 'recharts'

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#6b7280']

export default function Analytics() {
  const { data, isLoading } = useAnalytics()

  if (isLoading) return (
    <div style={{ display: 'grid', gap: 20 }}>
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 300, borderRadius: 12 }} />)}
    </div>
  )

  const pieData = [
    { name: 'High', value: data?.high_priority ?? 0 },
    { name: 'Medium', value: data?.medium_priority ?? 0 },
    { name: 'Low', value: data?.low_priority ?? 0 },
    { name: 'Spam', value: data?.spam ?? 0 },
  ]

  const draftData = [
    { name: 'Pending', value: data?.pending_drafts ?? 0, color: '#f59e0b' },
    { name: 'Approved', value: data?.approved_drafts ?? 0, color: '#10b981' },
    { name: 'Rejected', value: data?.rejected_drafts ?? 0, color: '#ef4444' },
    { name: 'Sent', value: data?.sent_emails ?? 0, color: '#3b82f6' },
  ]

  const tooltipStyle = {
    contentStyle: { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 },
    labelStyle: { color: 'var(--text-secondary)' },
  }

  return (
    <div className="animate-fade-up">
      {/* KPI Strip */}
      <div className="stats-grid" style={{ marginBottom: 28 }}>
        {[
          { label: 'Total Processed', value: data?.total_emails ?? 0, color: '#3b82f6' },
          { label: 'Sent Replies', value: data?.sent_emails ?? 0, color: '#10b981' },
          { label: 'Meetings Found', value: data?.meetings_detected ?? 0, color: '#8b5cf6' },
          { label: 'Avg Confidence', value: `${((data?.avg_confidence ?? 0) * 100).toFixed(0)}%`, color: '#f59e0b' },
        ].map(({ label, value, color }) => (
          <div key={label} className="stat-card">
            <div style={{ fontSize: 30, fontWeight: 800, color }}>{value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500, marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Volume Trend */}
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Email Volume Trend</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Emails received per day (last 7 days)</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data?.daily_volume ?? []}>
              <defs>
                <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickFormatter={(v) => { try { return new Date(v).toLocaleDateString('en',{month:'short',day:'numeric'}) } catch { return v } }} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <Tooltip {...tooltipStyle} itemStyle={{ color: '#60a5fa' }} />
              <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} fill="url(#vol)" name="Emails" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Distribution */}
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Priority Distribution</h3>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>AI classification breakdown</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip {...tooltipStyle} />
              <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Draft Stats */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Draft Reply Statistics</h3>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>Approval workflow outcomes</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={draftData} barSize={48}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
            <Tooltip {...tooltipStyle} />
            <Bar dataKey="value" name="Drafts" radius={[6, 6, 0, 0]}>
              {draftData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Response Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {[
          { label: 'Approval Rate', value: data ? `${((data.approved_drafts / Math.max(data.approved_drafts + data.rejected_drafts, 1)) * 100).toFixed(0)}%` : '—', icon: '✅', color: '#10b981' },
          { label: 'Meetings Confirmed', value: data?.meetings_scheduled ?? 0, icon: '📅', color: '#8b5cf6' },
          { label: 'Processed Today', value: data?.processed_today ?? 0, icon: '⚡', color: '#f59e0b' },
        ].map(({ label, value, icon, color }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px' }}>
            <div style={{ fontSize: 30 }}>{icon}</div>
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500, marginTop: 2 }}>{label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
