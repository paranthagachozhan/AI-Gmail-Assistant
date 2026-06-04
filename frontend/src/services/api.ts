import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle auth errors globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/'
    }
    return Promise.reject(err)
  },
)

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  demoLogin: () => api.post('/auth/demo-login'),
  gmailAuth: () => api.get('/auth/gmail'),
  getMe: () => api.get('/auth/me'),
}

// ── Emails ────────────────────────────────────────────────────
export const emailsApi = {
  list: (params?: { page?: number; page_size?: number; priority?: string; search?: string }) =>
    api.get('/emails', { params }),
  get: (id: string) => api.get(`/emails/${id}`),
  fetchGmail: () => api.post('/emails/fetch-gmail'),
}

// ── Agents ────────────────────────────────────────────────────
export const agentsApi = {
  classify: (email_id: string) => api.post('/classify', { email_id }),
  generateReply: (email_id: string, reply_mode = 'professional') =>
    api.post('/generate-reply', { email_id, reply_mode }),
  approve: (draft_id: string, action: string, edited_content?: string, notes?: string) =>
    api.post('/approve', { draft_id, action, edited_content, notes }),
  sendEmail: (draft_id: string) => api.post(`/send-email?draft_id=${draft_id}`),
  processEmail: (email_id: string, reply_mode = 'professional') =>
    api.post(`/process-email?email_id=${email_id}&reply_mode=${reply_mode}`),
  ollamaHealth: () => api.get('/ollama/health'),
  detectMeeting: (email_id: string) => api.get(`/meetings/detect/${email_id}`),
}

// ── Meetings ──────────────────────────────────────────────────
export const meetingsApi = {
  list: () => api.get('/meetings'),
  schedule: (email_id: string) => api.post('/meetings/schedule', { email_id }),
}

// ── Analytics ─────────────────────────────────────────────────
export const analyticsApi = {
  get: () => api.get('/analytics'),
  getSettings: () => api.get('/analytics/settings'),
  updateSettings: (data: Record<string, unknown>) => api.put('/analytics/settings', data),
}
