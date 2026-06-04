import { Bot, Mail, Zap, Lock } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { useDemoLogin } from '@/hooks/useApi'

export default function Login() {
  const { setToken, setUser } = useAppStore()
  const login = useDemoLogin()

  const handleDemo = async () => {
    const data = await login.mutateAsync()
    setToken(data.access_token)
    setUser(data.user)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-base)',
      backgroundImage: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(59,130,246,0.15), transparent)',
    }}>
      <div className="animate-fade-up" style={{ width: '100%', maxWidth: 440, padding: '0 24px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: 'linear-gradient(135deg,var(--brand-600),#7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', boxShadow: '0 8px 32px rgba(37,99,235,0.4)',
          }}>
            <Bot size={32} color="#fff" />
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800 }}>AI Email Assistant</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: 15 }}>
            Agentic AI powered email management
          </p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 32 }}>
          {/* Features */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 32 }}>
            {[
              { icon: <Zap size={16} />, color: '#f59e0b', text: '5 AI agents working in parallel' },
              { icon: <Mail size={16} />, color: '#3b82f6', text: 'Gmail integration & smart classification' },
              { icon: <Bot size={16} />, color: '#8b5cf6', text: 'Llama 3 powered reply generation' },
              { icon: <Lock size={16} />, color: '#10b981', text: 'Human-in-the-loop approval workflow' },
            ].map(({ icon, color, text }) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                  background: `${color}1a`, color, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>{icon}</div>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{text}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '13px' }}
              onClick={handleDemo}
              disabled={login.isPending}
            >
              <Zap size={17} />
              {login.isPending ? 'Signing in…' : 'Continue with Demo Mode'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '4px 0' }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>or</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            </div>

            <button
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'center', padding: '13px' }}
              onClick={() => window.open('http://localhost:8000/auth/gmail', '_self')}
            >
              <svg width="17" height="17" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google Gmail
            </button>
          </div>

          <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', marginTop: 20, lineHeight: 1.6 }}>
            Demo mode uses mock data. Connect Gmail for real email processing.<br />
            Built with LangGraph + Llama 3 + FastAPI.
          </p>
        </div>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 12, color: 'var(--text-muted)' }}>
          Portfolio project — AI Engineer showcase
        </p>
      </div>
    </div>
  )
}
