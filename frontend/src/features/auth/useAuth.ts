import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from './authStore'
import { authService } from '../../services/auth.service'
import type { LoginRequest } from '../../types'

/**
 * Hook that exposes auth state and login/logout mutations.
 *
 * Boundary with Story 1.3:
 * - This hook provides login/logout functionality and auth state.
 * - Story 1.3 adds: Axios interceptors for silent token refresh,
 *   ProtectedRoute, AppLayout, Sidebar, and post-login redirect.
 */
export function useAuth() {
  const { user, isAuthenticated, accessToken, setAuth, logout: logoutStore } = useAuthStore()

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: ({ user, accessToken }) => {
      setAuth(user, accessToken)
    },
  })

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      // Always clear local state, even if the API call fails
      logoutStore()
    },
  })

  return {
    user,
    isAuthenticated,
    accessToken,
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    isLoggingOut: logoutMutation.isPending,
  }
}
