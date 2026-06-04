import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'
import Dashboard from '@/pages/Dashboard'
import Inbox from '@/pages/Inbox'
import EmailDetail from '@/pages/EmailDetail'
import DraftReview from '@/pages/DraftReview'
import Meetings from '@/pages/Meetings'
import Analytics from '@/pages/Analytics'
import Settings from '@/pages/Settings'
import Login from '@/pages/Login'

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/':          { title: 'Dashboard',    subtitle: 'AI-powered email intelligence overview' },
  '/inbox':     { title: 'Inbox',        subtitle: 'All emails with AI priority classification' },
  '/drafts':    { title: 'Draft Review', subtitle: 'Approve, edit or reject AI-generated replies' },
  '/meetings':  { title: 'Meetings',     subtitle: 'Detected meeting requests and calendar events' },
  '/analytics': { title: 'Analytics',    subtitle: 'Email processing metrics and insights' },
  '/settings':  { title: 'Settings',     subtitle: 'Configure Gmail, Calendar, model and preferences' },
}

function AppLayout() {
  const { sidebarOpen } = useAppStore()
  const path = window.location.pathname.split('/email')[0] || '/'
  const meta = PAGE_META[path] ?? { title: 'AI Email Assistant', subtitle: '' }

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content" style={{ marginLeft: sidebarOpen ? 'var(--sidebar-width)' : '0' }}>
        <Header title={meta.title} subtitle={meta.subtitle} />
        <main className="page-container" style={{ width: '100%' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inbox" element={<Inbox />} />
            <Route path="/inbox/:id" element={<EmailDetail />} />
            <Route path="/drafts" element={<DraftReview />} />
            <Route path="/drafts/:id" element={<DraftReview />} />
            <Route path="/meetings" element={<Meetings />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  const { theme, token, setToken } = useAppStore()

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    // Auto-grab token from URL (Gmail OAuth callback)
    const params = new URLSearchParams(window.location.search)
    const urlToken = params.get('token')
    if (urlToken) {
      setToken(urlToken)
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [theme, setToken])

  return (
    <BrowserRouter>
      {token ? <AppLayout /> : <Login />}
    </BrowserRouter>
  )
}
