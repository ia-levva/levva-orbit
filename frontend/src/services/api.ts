import axios from 'axios'
import { useAuthStore } from '../features/auth/authStore'
import type { AuthUser } from '../types'
import { decodeJwtPayload } from '../lib/utils'

const BASE_URL = `${import.meta.env.VITE_API_URL ?? ''}/api/v1`

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request: anexar Bearer token ──────────────────────────────
api.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// ── Response: renovação silenciosa em 401 ────────────────────
let isRefreshing = false
type QueueEntry = { resolve: (token: string) => void; reject: (err: unknown) => void }
let failedQueue: QueueEntry[] = []

function processQueue(error: unknown, token: string | null = null): void {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(token!)
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as typeof error.config & { _retry?: boolean }

    // Não tentar refresh para a própria rota de refresh (evita loop infinito)
    const isRefreshRoute = originalRequest?.url?.includes('/auth/refresh')

    if (error.response?.status === 401 && !originalRequest?._retry && !isRefreshRoute) {
      if (isRefreshing) {
        // Enfileirar esta requisição até o refresh completar
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          originalRequest._retry = true
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        // Chamada DIRETA (sem `api` nem `authService`) para evitar import circular e loop
        const response = await axios.post(
          `${BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true, timeout: 10000 },
        )
        const { accessToken } = response.data.data as { accessToken: string }

        const payload = decodeJwtPayload<{
          sub: string
          email: string
          name: string
          role: AuthUser['role']
        }>(accessToken)
        useAuthStore.getState().setAuth(
          { id: payload.sub, email: payload.email, name: payload.name, role: payload.role },
          accessToken,
        )

        processQueue(null, accessToken)
        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        useAuthStore.getState().logout()
        // Redirecionar para /login sem depender do React Router (fora do contexto)
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)
