import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Inbox, FileText, Calendar,
  BarChart3, Settings, Bot, Mail, ChevronLeft, Zap,
} from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/inbox', icon: Inbox, label: 'Inbox' },
  { to: '/drafts', icon: FileText, label: 'Draft Review' },
  { to: '/meetings', icon: Calendar, label: 'Meetings' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useAppStore()
  const location = useLocation()

  return (
    <aside className="sidebar" style={{ transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)' }}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Bot size={20} color="#fff" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.2 }}>AI Email</div>
          <div style={{ fontWeight: 500, fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.2 }}>Assistant</div>
        </div>
        <button
          onClick={toggleSidebar}
          className="btn btn-ghost btn-icon"
          style={{ opacity: 0.5, padding: 4 }}
          title="Collapse sidebar"
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => cn('nav-item', isActive && 'active')}
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}

        <div className="nav-section-label" style={{ marginTop: 16 }}>Agents</div>
        <div className="nav-item" style={{ cursor: 'default', opacity: 0.7 }}>
          <Zap size={17} color="var(--brand-400)" />
          <span style={{ fontSize: 12 }}>5 Agents Active</span>
          <span className="nav-badge">●</span>
        </div>
      </nav>

      {/* Footer */}
      <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg,var(--brand-600),#7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0,
          }}>D</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>Demo User</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              demo@aiassistant.dev
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
