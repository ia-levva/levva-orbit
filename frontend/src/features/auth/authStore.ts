import { create } from 'zustand'
import type { AuthUser } from '../../types'

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  isAuthenticated: boolean
  setAuth: (user: AuthUser, accessToken: string) => void
  logout: () => void
}

/**
 * Auth state store — in-memory only.
 * Access token is NEVER persisted to localStorage/sessionStorage (XSS prevention).
 * Refresh token lives in an httpOnly cookie (inaccessible to JS).
 * On page reload, the access token is lost; Story 1.3 will restore it via silent refresh.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  setAuth: (user, accessToken) => set({ user, accessToken, isAuthenticated: true }),
  logout: () => set({ user: null, accessToken: null, isAuthenticated: false }),
}))
