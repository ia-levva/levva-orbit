import axios from 'axios'

/**
 * Base Axios instance for all API calls.
 *
 * Base URL:
 * - Development: uses VITE_API_URL env var (http://localhost:3001)
 * - Production:  falls back to /api/v1 (nginx proxy handles routing)
 *
 * Auth interceptors (token refresh + auto-logout on 401) will be added
 * in Story 1.3 once the auth module is implemented.
 */
export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? ''}/api/v1`,
  withCredentials: true, // Required for httpOnly refresh token cookie
  headers: {
    'Content-Type': 'application/json',
  },
})

// Story 1.3 will add:
// api.interceptors.request.use(...)  — attach access token from authStore
// api.interceptors.response.use(...) — handle 401 with silent token refresh
