import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { useAuthStore } from '../features/auth/authStore'
import type { UserRole } from '../types'
import { getDashboardRoute } from './routes'

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()
  const toastShown = useRef(false)

  const isRoleAllowed = !allowedRoles || (!!user && allowedRoles.includes(user.role))

  // Exibir toast apenas uma vez por tentativa de acesso não autorizado
  useEffect(() => {
    if (isAuthenticated && user && !isRoleAllowed && !toastShown.current) {
      toastShown.current = true
      toast.error('Acesso não autorizado para este papel.')
    }
  }, [isAuthenticated, user, isRoleAllowed])

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!isRoleAllowed && user) {
    return <Navigate to={getDashboardRoute(user.role)} replace />
  }

  return <Outlet />
}
