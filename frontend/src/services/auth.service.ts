import { api } from './api'
import type { LoginRequest, LoginResponse, RefreshResponse, AuthUser } from '../types'

export const authService = {
  /**
   * Authenticates the user with email and password.
   * On success, the server sets the httpOnly refresh token cookie automatically.
   */
  async login(credentials: LoginRequest): Promise<{ accessToken: string; user: AuthUser }> {
    const { data } = await api.post<LoginResponse>('/auth/login', credentials)
    return data.data
  },

  /**
   * Exchanges the httpOnly refresh token cookie for a new access token.
   * The cookie is sent automatically because api has withCredentials: true.
   */
  async refresh(): Promise<{ accessToken: string }> {
    const { data } = await api.post<RefreshResponse>('/auth/refresh')
    return data.data
  },

  /**
   * Clears the server-side session (removes the refresh token cookie).
   */
  async logout(): Promise<void> {
    await api.post('/auth/logout')
  },
}
