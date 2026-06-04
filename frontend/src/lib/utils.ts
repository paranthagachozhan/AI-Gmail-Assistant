import { format, formatDistanceToNow, parseISO } from 'date-fns'
import type { Priority, DraftStatus } from '@/types'

export const formatDate = (iso: string) => {
  try { return format(parseISO(iso), 'MMM d, yyyy') } catch { return iso }
}

export const formatTime = (iso: string) => {
  try { return format(parseISO(iso), 'h:mm a') } catch { return '' }
}

export const formatRelative = (iso: string) => {
  try { return formatDistanceToNow(parseISO(iso), { addSuffix: true }) } catch { return iso }
}

export const formatDateTime = (iso: string) => {
  try { return format(parseISO(iso), 'MMM d, yyyy • h:mm a') } catch { return iso }
}

export const priorityColor: Record<Priority, string> = {
  high:   '#ef4444',
  medium: '#f59e0b',
  low:    '#10b981',
  spam:   '#6b7280',
}

export const priorityBg: Record<Priority, string> = {
  high:   'badge-high',
  medium: 'badge-medium',
  low:    'badge-low',
  spam:   'badge-spam',
}

export const statusBg: Record<DraftStatus, string> = {
  pending:  'badge-pending',
  approved: 'badge-approved',
  rejected: 'badge-rejected',
  sent:     'badge-sent',
}

export const getInitials = (name: string | null, email: string) => {
  if (name) return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
  return email.slice(0, 2).toUpperCase()
}

export const truncate = (str: string, n: number) =>
  str.length > n ? str.slice(0, n) + '…' : str

export const cn = (...classes: (string | undefined | null | false)[]) =>
  classes.filter(Boolean).join(' ')
