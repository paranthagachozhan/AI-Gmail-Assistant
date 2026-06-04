import { useState, useEffect } from 'react'
import { Save, RefreshCw, Wifi, WifiOff, Mail, Calendar, Bot, Bell, Palette } from 'lucide-react'
import { useSettings, useOllamaHealth } from '@/hooks/useApi'
import { analyticsApi } from '@/services/api'
import { useAppStore } from '@/store/useAppStore'
import toast from 'react-hot-toast'

export default function Settings() {
  const { data: settings, isLoading, refetch } = useSettings()
  const { data: health } = useOllamaHealth()
  const { theme, toggleTheme, logout } = useAppStore()
  const [form, setForm] = useState<Record<string, string | boolean>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (settings) setForm({ ...settings })
  }, [settings])

  const set = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }))

  const save = async () => {
    setSaving(true)
    try {
      await analyticsApi.updateSettings(form)
      toast.success('Settings saved')
      refetch()
    } catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  if (isLoading) return <div className="skeleton" style={{ height: 400, borderRadius: 12 }} />

  const Section = ({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) => (
    <div className="card" style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
        <div style={{ color: 'var(--brand-400)' }}>{icon}</div>
        <h3 style={{ fontSize: 15, fontWeight: 600 }}>{title}</h3>
      </div>
      {children}
    </div>
  )

  const Field = ({ label, help, children }: { label: string; help?: string; children: React.ReactNode }) => (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, paddingBottom: 16, marginBottom: 16, borderBottom: '1px solid var(--border)' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{label}</div>
        {help && <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{help}</div>}
      </div>
      <div style={{ flexShrink: 0 }}>{children}</div>
    </div>
  )

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      style={{
        width: 44, height: 24, borderRadius: 99, border: 'none', cursor: 'pointer',
        background: value ? 'var(--brand-600)' : 'var(--bg-hover)',
        position: 'relative', transition: 'background 0.2s',
      }}
    >
      <div style={{
        width: 18, height: 18, borderRadius: '50%', background: '#fff',
        position: 'absolute', top: 3, transition: 'left 0.2s',
        left: value ? 23 : 3,
      }} />
    </button>
  )

  return (
    <div className="animate-fade-up" style={{ maxWidth: 760 }}>
      {/* Connections */}
      <Section title="Connections" icon={<Wifi size={18} />}>
        <Field label="Gmail" help="Connect your Google account to fetch and send real emails">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {form.gmail_connected
              ? <span className="badge badge-approved">✓ Connected</span>
              : <button className="btn btn-primary btn-sm" onClick={() => window.open('http://localhost:8000/auth/gmail','_self')}>
                  <Mail size={14} /> Connect Gmail
                </button>}
          </div>
        </Field>
        <Field label="Google Calendar" help="Schedule detected meetings directly in your Google Calendar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {form.calendar_connected
              ? <span className="badge badge-approved">✓ Connected</span>
              : <span className="badge badge-pending">Not Connected</span>}
          </div>
        </Field>
        <Field label="Ollama LLM" help="Local AI model powering all agents">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {health?.status === 'online'
              ? <><Wifi size={14} color="var(--priority-low)" /><span className="badge badge-approved">{health.model} Online</span></>
              : <><WifiOff size={14} color="var(--text-muted)" /><span className="badge badge-rejected">Offline</span></>}
          </div>
        </Field>
      </Section>

      {/* Model Settings */}
      <Section title="AI Model Settings" icon={<Bot size={18} />}>
        <Field label="Ollama Model" help="Which LLM to use for all agent tasks">
          <select
            className="input select" style={{ width: 200 }}
            value={String(form.ollama_model ?? 'llama3')}
            onChange={(e) => set('ollama_model', e.target.value)}
          >
            {['llama3', 'llama3:8b', 'llama3:70b', 'mistral', 'mixtral', 'gemma2'].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Default Reply Mode" help="Tone used when generating email replies">
          <select
            className="input select" style={{ width: 180 }}
            value={String(form.reply_mode ?? 'professional')}
            onChange={(e) => set('reply_mode', e.target.value)}
          >
            {['professional', 'formal', 'friendly', 'concise'].map((m) => (
              <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>
            ))}
          </select>
        </Field>
        <Field label="Max Emails to Fetch" help="Number of emails fetched per Gmail sync">
          <select
            className="input select" style={{ width: 120 }}
            value={String(form.max_emails_fetch ?? '50')}
            onChange={(e) => set('max_emails_fetch', e.target.value)}
          >
            {['10', '25', '50', '100'].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </Field>
      </Section>

      {/* Automation */}
      <Section title="Automation" icon={<RefreshCw size={18} />}>
        <Field label="Auto-Classify Emails" help="Automatically classify priority when emails are fetched">
          <Toggle value={Boolean(form.auto_classify)} onChange={(v) => set('auto_classify', v)} />
        </Field>
        <Field label="Auto-Generate Replies" help="Automatically generate draft replies after classification">
          <Toggle value={Boolean(form.auto_generate_reply)} onChange={(v) => set('auto_generate_reply', v)} />
        </Field>
        <Field label="Email Notifications" help="Get notified about high-priority emails">
          <Toggle value={Boolean(form.notification_email)} onChange={(v) => set('notification_email', v)} />
        </Field>
      </Section>

      {/* Appearance */}
      <Section title="Appearance" icon={<Palette size={18} />}>
        <Field label="Theme" help="Switch between dark and light mode">
          <button className="btn btn-secondary btn-sm" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️ Switch to Light' : '🌙 Switch to Dark'}
          </button>
        </Field>
        <Field label="Timezone" help="Used for meeting scheduling and timestamps">
          <select
            className="input select" style={{ width: 200 }}
            value={String(form.timezone ?? 'UTC')}
            onChange={(e) => set('timezone', e.target.value)}
          >
            {['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'].map((tz) => (
              <option key={tz} value={tz}>{tz}</option>
            ))}
          </select>
        </Field>
      </Section>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button className="btn btn-primary" onClick={save} disabled={saving}>
          <Save size={16} /> {saving ? 'Saving…' : 'Save Settings'}
        </button>
        <button className="btn btn-danger btn-sm" onClick={logout} style={{ marginLeft: 'auto' }}>
          Sign Out
        </button>
      </div>
    </div>
  )
}
