import { Sun, Moon, RefreshCw, Menu, Wifi, WifiOff } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useOllamaHealth, useFetchGmail } from '@/hooks/useApi'

interface HeaderProps { title: string; subtitle?: string }

export default function Header({ title, subtitle }: HeaderProps) {
  const { theme, toggleTheme } = useAppStore()
  const { data: health } = useOllamaHealth()
  const fetchGmail = useFetchGmail()

  return (
    <header className="header">
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.2 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Ollama status */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px',
          background: 'var(--bg-elevated)', borderRadius: 99,
          border: '1px solid var(--border)', fontSize: 12,
        }}>
          {health?.status === 'online'
            ? <Wifi size={13} color="var(--priority-low)" />
            : <WifiOff size={13} color="var(--text-muted)" />}
          <span style={{ color: health?.status === 'online' ? 'var(--priority-low)' : 'var(--text-muted)', fontWeight: 500 }}>
            {health?.status === 'online' ? `${health.model}` : 'Ollama offline'}
          </span>
        </div>

        {/* Sync Gmail */}
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => fetchGmail.mutate()}
          disabled={fetchGmail.isPending}
          title="Sync Gmail"
        >
          <RefreshCw size={14} className={fetchGmail.isPending ? 'spin' : ''} />
          {fetchGmail.isPending ? 'Syncing…' : 'Sync Gmail'}
        </button>

        {/* Theme toggle */}
        <button className="btn btn-ghost btn-icon" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      <style>{`.spin { animation: spin 1s linear infinite } @keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </header>
  )
}
