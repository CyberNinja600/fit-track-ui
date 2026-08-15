import { create } from 'zustand'
import type { User } from '../types'
import { FITTRACK_ROLES, STORAGE_KEYS } from '../constants'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  setUser: (user: User) => void
  setTokens: (accessToken: string, refreshToken: string) => void
  setAuthenticated: (isAuthenticated: boolean) => void
  setLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
  logout: () => void
  hasRole: (role: string) => boolean
  isFitTrackAdminUser: () => boolean
}

function loadUser(): User | null {
  const raw = localStorage.getItem(STORAGE_KEYS.USER)
  if (!raw) return null
  try {
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: loadUser(),
  accessToken: localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
  refreshToken: localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN),
  isAuthenticated: !!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN) && !!loadUser(),
  isLoading: false,
  error: null,

  setUser: (user: User) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user))
    set({ user, isAuthenticated: true })
  },

  setTokens: (accessToken: string, refreshToken: string) => {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken)
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken)
    set({ accessToken, refreshToken, isAuthenticated: true })
  },

  setAuthenticated: (isAuthenticated: boolean) => set({ isAuthenticated }),

  setLoading: (isLoading: boolean) => set({ isLoading }),

  setError: (error: string | null) => set({ error }),

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.USER)
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, error: null })
  },

  hasRole: (role: string) => {
    return get().user?.roles?.includes(role) ?? false
  },

  isFitTrackAdminUser: () => {
    const user = get().user
    if (!user) return false
    if (user.user_type === 'fittrack_user') return true
    if (user.user_type === 'staff' || user.user_type === 'member') return false
    return user.roles?.some((role) => (FITTRACK_ROLES as readonly string[]).includes(role)) ?? false
  },
}))
