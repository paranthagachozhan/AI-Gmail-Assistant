// ── Types ──────────────────────────────────────────────────────
export type Priority = 'high' | 'medium' | 'low' | 'spam'
export type DraftStatus = 'pending' | 'approved' | 'rejected' | 'sent'
export type MeetingStatus = 'suggested' | 'confirmed' | 'cancelled'
export type ReplyMode = 'professional' | 'formal' | 'friendly' | 'concise'

export interface Classification {
  id: string
  priority: Priority
  confidence_score: number
  reason: string | null
  category: string | null
  sentiment: string | null
  created_at: string
}

export interface DraftReply {
  id: string
  draft_reply: string
  edited_reply: string | null
  reply_mode: ReplyMode
  status: DraftStatus
  is_sent: boolean
  sent_at: string | null
  created_at: string
}

export interface Meeting {
  id: string
  email_id: string
  meeting_detected: boolean
  title: string | null
  description: string | null
  date: string | null
  time: string | null
  duration_minutes: string | null
  participants: string | null
  location: string | null
  google_event_id: string | null
  status: MeetingStatus
  created_at: string
  // joined from email
  sender?: string
  sender_name?: string
  subject?: string
}

export interface Email {
  id: string
  gmail_id: string | null
  sender: string
  sender_name: string | null
  subject: string
  body: string
  snippet: string | null
  is_read: boolean
  is_starred: boolean
  is_processed: boolean
  timestamp: string
  created_at: string
  classification: Classification | null
  draft_reply: DraftReply | null
  meeting: Meeting | null
}

export interface EmailListResponse {
  emails: Email[]
  total: number
  page: number
  page_size: number
}

export interface Analytics {
  total_emails: number
  high_priority: number
  medium_priority: number
  low_priority: number
  spam: number
  pending_drafts: number
  approved_drafts: number
  rejected_drafts: number
  sent_emails: number
  meetings_scheduled: number
  meetings_detected: number
  processed_today: number
  avg_confidence: number
  priority_distribution: Record<string, number>
  daily_volume: Array<{ date: string; count: number }>
}

export interface User {
  id: string
  email: string
  name: string | null
  picture: string | null
  is_active: boolean
  role: string
  created_at: string
}

export interface Settings {
  id: string
  ollama_model: string
  reply_mode: ReplyMode
  auto_classify: boolean
  auto_generate_reply: boolean
  max_emails_fetch: string
  gmail_connected: boolean
  calendar_connected: boolean
  notification_email: boolean
  theme: string
  timezone: string
}

export interface OllamaHealth {
  status: 'online' | 'offline'
  model: string
  base_url: string
  message: string
}
