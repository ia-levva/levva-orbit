import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ProtectedRoute } from './ProtectedRoute'
import { useAuthStore } from '../features/auth/authStore'
import type { AuthUser } from '../types'

vi.mock('../features/auth/authStore', () => ({
  useAuthStore: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: { error: vi.fn() },
}))

const mockUser: AuthUser = {
  id: '1',
  email: 'user@levva.io',
  name: 'Test User',
  role: 'NEW_COLLABORATOR',
}

function mockStore(overrides: Partial<ReturnType<typeof useAuthStore>>) {
  vi.mocked(useAuthStore).mockReturnValue({
    isAuthenticated: false,
    user: null,
    accessToken: null,
    setAuth: vi.fn(),
    logout: vi.fn(),
    ...overrides,
  })
}

function renderProtectedRoute(
  initialPath = '/protected',
  allowedRoles?: Array<AuthUser['role']>,
) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route path="/onboarding" element={<div>Onboarding</div>} />
          <Route
            path="/protected"
            element={<ProtectedRoute allowedRoles={allowedRoles} />}
          >
            <Route index element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redireciona para /login quando não autenticado', () => {
    mockStore({ isAuthenticated: false, user: null })
    renderProtectedRoute()
    expect(screen.getByText('Login Page')).toBeInTheDocument()
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })

  it('renderiza Outlet quando autenticado sem restrição de papel', () => {
    mockStore({ isAuthenticated: true, user: mockUser })
    renderProtectedRoute()
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('renderiza Outlet quando papel está na lista de allowedRoles', () => {
    mockStore({ isAuthenticated: true, user: mockUser })
    renderProtectedRoute('/protected', ['NEW_COLLABORATOR'])
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('redireciona para dashboard do papel quando papel não é permitido', () => {
    mockStore({ isAuthenticated: true, user: { ...mockUser, role: 'DELIVERY_LEADER' } })
    renderProtectedRoute('/protected', ['NEW_COLLABORATOR'])
    // DELIVERY_LEADER vai para /leadership mas não temos essa rota no test — verifica que Protected Content não aparece
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })

  it('redireciona NEW_COLLABORATOR para /onboarding ao tentar papel indevido', () => {
    mockStore({ isAuthenticated: true, user: mockUser })
    renderProtectedRoute('/protected', ['ADMIN'])
    // NEW_COLLABORATOR → /onboarding
    expect(screen.getByText('Onboarding')).toBeInTheDocument()
  })
})
