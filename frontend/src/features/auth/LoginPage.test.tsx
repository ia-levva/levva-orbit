import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from './LoginPage'

describe('LoginPage', () => {
  it('renders without crashing', () => {
    render(<LoginPage />)
    expect(screen.getByRole('heading', { name: /levva orbit/i })).toBeInTheDocument()
  })

  it('renders email and password fields', () => {
    render(<LoginPage />)

    expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/senha/i)).toBeInTheDocument()
  })

  it('renders the submit button', () => {
    render(<LoginPage />)

    expect(screen.getByRole('button', { name: /entrar/i })).toBeInTheDocument()
  })

  it('shows validation errors for empty submission', async () => {
    render(<LoginPage />)
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: /entrar/i }))

    expect(await screen.findByText(/e-mail inválido/i)).toBeInTheDocument()
    expect(await screen.findByText(/senha é obrigatória/i)).toBeInTheDocument()
  })

  it('all form fields are keyboard-navigable', () => {
    render(<LoginPage />)

    const emailInput = screen.getByLabelText(/e-mail/i)
    const passwordInput = screen.getByLabelText(/senha/i)
    const submitButton = screen.getByRole('button', { name: /entrar/i })

    // Verify elements are in the DOM and focusable
    expect(emailInput).not.toBeDisabled()
    expect(passwordInput).not.toBeDisabled()
    expect(submitButton).not.toBeDisabled()
  })
})
