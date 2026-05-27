import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { LoadingSpinner } from '../components/shared/LoadingSpinner'
import { AppLayout } from '../components/layout/AppLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { useAuthStore } from '../features/auth/authStore'
import { getDashboardRoute } from './routes'

// ── Lazy imports ──────────────────────────────────────────────
const LoginPage = lazy(() => import('../features/auth/LoginPage'))
const JourneyPage = lazy(() => import('../features/onboarding/JourneyPage'))
const TeamOverviewPage = lazy(() => import('../features/leadership/TeamOverviewPage'))
const AuditPage = lazy(() => import('../features/governance/AuditPage'))
const AdminPage = lazy(() => import('../features/admin/AdminPage'))

// ── Wrapper de Suspense para lazy pages ──────────────────────
function PageSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

// ── Redirect baseado no papel do usuário autenticado ──────────
function RoleBasedRedirect() {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={getDashboardRoute(user.role)} replace />
}

// ── Rota de /login com redirect se já autenticado ─────────────
function LoginRoute() {
  const { isAuthenticated, user } = useAuthStore()
  if (isAuthenticated && user) {
    return <Navigate to={getDashboardRoute(user.role)} replace />
  }
  return (
    <PageSuspense>
      <LoginPage />
    </PageSuspense>
  )
}

// ── Router ────────────────────────────────────────────────────
export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginRoute />,
  },
  {
    // Área autenticada — ProtectedRoute sem allowedRoles = apenas requer autenticação
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: '/',
            element: <RoleBasedRedirect />,
          },
          {
            path: '/onboarding',
            element: <ProtectedRoute allowedRoles={['NEW_COLLABORATOR', 'ADMIN']} />,
            children: [
              {
                index: true,
                element: (
                  <PageSuspense>
                    <JourneyPage />
                  </PageSuspense>
                ),
              },
            ],
          },
          {
            path: '/leadership',
            element: <ProtectedRoute allowedRoles={['DELIVERY_LEADER', 'ADMIN']} />,
            children: [
              {
                index: true,
                element: (
                  <PageSuspense>
                    <TeamOverviewPage />
                  </PageSuspense>
                ),
              },
            ],
          },
          {
            path: '/governance',
            element: <ProtectedRoute allowedRoles={['DHO', 'ADMIN']} />,
            children: [
              {
                index: true,
                element: (
                  <PageSuspense>
                    <AuditPage />
                  </PageSuspense>
                ),
              },
            ],
          },
          {
            path: '/admin',
            element: <ProtectedRoute allowedRoles={['ADMIN']} />,
            children: [
              {
                index: true,
                element: (
                  <PageSuspense>
                    <AdminPage />
                  </PageSuspense>
                ),
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export { getDashboardRoute }
