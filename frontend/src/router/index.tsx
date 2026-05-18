import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'

const LoginPage = lazy(() => import('../features/auth/LoginPage'))

// ProtectedRoute will be implemented in Story 1.3 with authStore integration.
// For now all authenticated routes redirect to /login.

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <Suspense fallback={<div>Carregando...</div>}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    // Default redirect: unauthenticated users go to /login
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    // Catch-all: redirect unknown routes to /login
    path: '*',
    element: <Navigate to="/login" replace />,
  },
])
