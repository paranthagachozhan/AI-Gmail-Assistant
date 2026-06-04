import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { emailsApi, agentsApi, meetingsApi, analyticsApi, authApi } from '@/services/api'
import toast from 'react-hot-toast'

export const useEmails = (params?: { page?: number; priority?: string; search?: string }) =>
  useQuery({ queryKey: ['emails', params], queryFn: () => emailsApi.list(params).then((r) => r.data) })

export const useEmail = (id: string) =>
  useQuery({ queryKey: ['email', id], queryFn: () => emailsApi.get(id).then((r) => r.data), enabled: !!id })

export const useMeetings = () =>
  useQuery({ queryKey: ['meetings'], queryFn: () => meetingsApi.list().then((r) => r.data) })

export const useAnalytics = () =>
  useQuery({ queryKey: ['analytics'], queryFn: () => analyticsApi.get().then((r) => r.data) })

export const useSettings = () =>
  useQuery({ queryKey: ['settings'], queryFn: () => analyticsApi.getSettings().then((r) => r.data) })

export const useOllamaHealth = () =>
  useQuery({ queryKey: ['ollama-health'], queryFn: () => agentsApi.ollamaHealth().then((r) => r.data), refetchInterval: 30_000 })

export const useClassify = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (emailId: string) => agentsApi.classify(emailId).then((r) => r.data),
    onSuccess: () => { toast.success('Email classified'); qc.invalidateQueries({ queryKey: ['emails'] }) },
    onError: () => toast.error('Classification failed'),
  })
}

export const useGenerateReply = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ emailId, mode }: { emailId: string; mode: string }) =>
      agentsApi.generateReply(emailId, mode).then((r) => r.data),
    onSuccess: () => { toast.success('Reply generated'); qc.invalidateQueries({ queryKey: ['emails'] }) },
    onError: () => toast.error('Reply generation failed'),
  })
}

export const useApprove = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (vars: { draftId: string; action: string; editedContent?: string; notes?: string }) =>
      agentsApi.approve(vars.draftId, vars.action, vars.editedContent, vars.notes).then((r) => r.data),
    onSuccess: (_, v) => {
      const msgs: Record<string, string> = { approved: '✅ Draft approved', rejected: '🚫 Draft rejected', edited: '✏️ Draft saved' }
      toast.success(msgs[v.action] || 'Action completed')
      qc.invalidateQueries({ queryKey: ['emails'] })
    },
    onError: () => toast.error('Action failed'),
  })
}

export const useSendEmail = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (draftId: string) => agentsApi.sendEmail(draftId).then((r) => r.data),
    onSuccess: () => { toast.success('📧 Email sent!'); qc.invalidateQueries({ queryKey: ['emails'] }) },
    onError: () => toast.error('Failed to send email'),
  })
}

export const useScheduleMeeting = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (emailId: string) => meetingsApi.schedule(emailId).then((r) => r.data),
    onSuccess: () => { toast.success('📅 Meeting scheduled!'); qc.invalidateQueries({ queryKey: ['meetings'] }) },
    onError: () => toast.error('Failed to schedule meeting'),
  })
}

export const useFetchGmail = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => emailsApi.fetchGmail().then((r) => r.data),
    onSuccess: () => { toast.success('Gmail sync started'); qc.invalidateQueries({ queryKey: ['emails'] }) },
    onError: () => toast.error('Gmail sync failed'),
  })
}

export const useDemoLogin = () => {
  return useMutation({
    mutationFn: () => authApi.demoLogin().then((r) => r.data),
  })
}
