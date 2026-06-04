import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'

interface AppStore {
  token: string | null
  user: User | null
  theme: 'dark' | 'light'
  sidebarOpen: boolean
  setToken: (token: string | null) => void
  setUser: (user: User | null) => void
  setTheme: (theme: 'dark' | 'light') => void
  toggleTheme: () => void
  toggleSidebar: () => void
  logout: () => void
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      theme: 'dark',
      sidebarOpen: true,
      setToken: (token) => {
        set({ token })
        if (token) localStorage.setItem('token', token)
        else localStorage.removeItem('token')
      },
      setUser: (user) => set({ user }),
      setTheme: (theme) => {
        set({ theme })
        document.documentElement.setAttribute('data-theme', theme)
      },
      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark'
        get().setTheme(next)
      },
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      logout: () => {
        localStorage.removeItem('token')
        set({ token: null, user: null })
      },
    }),
    { name: 'ai-email-store', partialize: (s) => ({ token: s.token, theme: s.theme }) }
  )
)
