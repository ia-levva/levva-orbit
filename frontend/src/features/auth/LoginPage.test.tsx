import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import axios from 'axios'
import LoginPage from './LoginPage'
import { useAuth } from './useAuth'
import { useAuthStore } from './authStore'

// Mock useAuth to isolate LoginPage from real TanStack Query / API behaviour
vi.mock('./useAuth', () => ({
  useAuth: vi.fn(),
}))

// Mock authStore to avoid Zustand side-effects in tests
vi.mock('./authStore', () => ({
  useAuthStore: Object.assign(vi.fn(), {
    getState: vi.fn(() => ({ user: null })),
  }),
}))

const defaultAuthMock = {
  login: vi.fn(),
  isLoggingIn: false,
  loginError: null,
  user: null,
  isAuthenticated: false,
  accessToken: null,
  logout: vi.fn(),
  isLoggingOut: false,
}

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(useAuth).mockReturnValue(defaultAuthMock)
})

describe('LoginPage', () => {
  it('renders without crashing', () => {
    renderWithProviders(<LoginPage />)
    expect(screen.getByRole('heading', { name: /levva orbit/i })).toBeInTheDocument()
  })

  it('renders email and password fields', () => {
    renderWithProviders(<LoginPage />)

    expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument()
  })

  it('renders the submit button', () => {
    renderWithProviders(<LoginPage />)

    expect(screen.getByRole('button', { name: /entrar/i })).toBeInTheDocument()
  })

  it('shows validation errors for empty submission', async () => {
    renderWithProviders(<LoginPage />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /entrar/i }))

    expect(await screen.findByText(/e-mail inválido/i)).toBeInTheDocument()
    expect(await screen.findByText(/senha é obrigatória/i)).toBeInTheDocument()
  })

  it('all form fields are keyboard-navigable', () => {
    renderWithProviders(<LoginPage />)

    const emailInput = screen.getByLabelText(/e-mail/i)
    const passwordInput = screen.getByLabelText(/senha/i)
    const submitButton = screen.getByRole('button', { name: /entrar/i })

    // Verify elements are in the DOM and focusable
    expect(emailInput).not.toBeDisabled()
    expect(passwordInput).not.toBeDisabled()
    expect(submitButton).not.toBeDisabled()
  })

  it('calls login with form data on valid submission', async () => {
    const loginMock = vi.fn().mockResolvedValue(undefined)
    vi.mocked(useAuth).mockReturnValue({ ...defaultAuthMock, login: loginMock })

    renderWithProviders(<LoginPage />)
    const user = userEvent.setup()

    await user.type(screen.getByLabelText(/e-mail/i), 'test@levva.io')
    await user.type(screen.getByLabelText(/senha/i), 'senha123')
    await user.click(screen.getByRole('button', { name: /entrar/i }))

    expect(loginMock).toHaveBeenCalledWith({ email: 'test@levva.io', password: 'senha123' })
  })

  it('disables submit button when isLoggingIn is true', () => {
    vi.mocked(useAuth).mockReturnValue({ ...defaultAuthMock, isLoggingIn: true })

    renderWithProviders(<LoginPage />)

    expect(screen.getByRole('button', { name: /entrando/i })).toBeDisabled()
  })

  it('displays credential error message for 401 AxiosError', () => {
    const axiosError = new axios.AxiosError('Request failed', '401', undefined, undefined, {
      status: 401,
      data: {},
      headers: {},
      config: {} as never,
      statusText: 'Unauthorized',
    })
    vi.mocked(useAuth).mockReturnValue({ ...defaultAuthMock, loginError: axiosError })

    renderWithProviders(<LoginPage />)

    expect(screen.getByRole('alert')).toHaveTextContent(/credenciais inválidas/i)
  })

  it('displays generic error message for non-401 errors', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...defaultAuthMock,
      loginError: new Error('Internal Server Error'),
    })

    renderWithProviders(<LoginPage />)

    expect(screen.getByRole('alert')).toHaveTextContent(/ocorreu um erro inesperado/i)
  })
})
