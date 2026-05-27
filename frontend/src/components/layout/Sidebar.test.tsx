import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { useAuthStore } from '../../features/auth/authStore'
import type { AuthUser } from '../../types'

vi.mock('../../features/auth/authStore', () => ({
  useAuthStore: vi.fn(),
}))

const makeUser = (role: AuthUser['role']): AuthUser => ({
  id: '1',
  email: 'user@levva.io',
  name: 'Test User',
  role,
})

function mockStore(user: AuthUser | null) {
  vi.mocked(useAuthStore).mockReturnValue({
    user,
    isAuthenticated: user !== null,
    accessToken: null,
    setAuth: vi.fn(),
    logout: vi.fn(),
  })
}

function renderSidebar() {
  return render(
    <MemoryRouter>
      <Sidebar />
    </MemoryRouter>,
  )
}

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('exibe apenas "Minha Jornada" para NEW_COLLABORATOR', () => {
    mockStore(makeUser('NEW_COLLABORATOR'))
    renderSidebar()
    expect(screen.getByText('Minha Jornada')).toBeInTheDocument()
    expect(screen.queryByText('Visão do Time')).not.toBeInTheDocument()
    expect(screen.queryByText('Governança')).not.toBeInTheDocument()
    expect(screen.queryByText('Administração')).not.toBeInTheDocument()
  })

  it('exibe apenas "Visão do Time" para DELIVERY_LEADER', () => {
    mockStore(makeUser('DELIVERY_LEADER'))
    renderSidebar()
    expect(screen.getByText('Visão do Time')).toBeInTheDocument()
    expect(screen.queryByText('Minha Jornada')).not.toBeInTheDocument()
    expect(screen.queryByText('Governança')).not.toBeInTheDocument()
    expect(screen.queryByText('Administração')).not.toBeInTheDocument()
  })

  it('exibe apenas "Governança" para DHO', () => {
    mockStore(makeUser('DHO'))
    renderSidebar()
    expect(screen.getByText('Governança')).toBeInTheDocument()
    expect(screen.queryByText('Minha Jornada')).not.toBeInTheDocument()
    expect(screen.queryByText('Visão do Time')).not.toBeInTheDocument()
    expect(screen.queryByText('Administração')).not.toBeInTheDocument()
  })

  it('exibe "Governança" e "Administração" para ADMIN', () => {
    mockStore(makeUser('ADMIN'))
    renderSidebar()
    expect(screen.getByText('Governança')).toBeInTheDocument()
    expect(screen.getByText('Administração')).toBeInTheDocument()
    expect(screen.queryByText('Minha Jornada')).not.toBeInTheDocument()
    expect(screen.queryByText('Visão do Time')).not.toBeInTheDocument()
  })

  it('não exibe itens de navegação quando não há usuário', () => {
    mockStore(null)
    renderSidebar()
    expect(screen.queryByText('Minha Jornada')).not.toBeInTheDocument()
    expect(screen.queryByText('Visão do Time')).not.toBeInTheDocument()
    expect(screen.queryByText('Governança')).not.toBeInTheDocument()
    expect(screen.queryByText('Administração')).not.toBeInTheDocument()
  })
})
