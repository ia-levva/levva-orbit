import { describe, it, expect, vi, beforeEach } from 'vitest'
import bcrypt from 'bcryptjs'

// Mock prisma BEFORE importing auth.service to intercept its import
vi.mock('../../lib/prisma', () => ({
  prisma: {
    user: { findUnique: vi.fn() },
  },
}))

// Mock config to avoid requiring real env vars in tests
vi.mock('../../config', () => ({
  config: {
    JWT_SECRET: 'test_secret_that_is_long_enough_for_tests_32chars',
    NODE_ENV: 'test',
  },
}))

import { authService } from './auth.service'
import { prisma } from '../../lib/prisma'

const mockUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  email: 'user@levva.io',
  name: 'Test User',
  role: 'NEW_COLLABORATOR' as const,
  passwordHash: '', // filled in beforeEach
  createdAt: new Date(),
  updatedAt: new Date(),
}

beforeEach(async () => {
  vi.clearAllMocks()
  // Use real bcrypt hash — validates the real comparison path
  mockUser.passwordHash = await bcrypt.hash('senha_correta', 1) // rounds=1 for test speed
})

describe('authService.login', () => {
  it('retorna accessToken, refreshToken e dados do usuário para credenciais válidas', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)

    const result = await authService.login('user@levva.io', 'senha_correta')

    expect(result.accessToken).toBeDefined()
    expect(result.refreshToken).toBeDefined()
    expect(result.user.email).toBe('user@levva.io')
    expect(result.user.name).toBe('Test User')
    expect(result.user.role).toBe('NEW_COLLABORATOR')
    // passwordHash must NEVER appear in the returned user object
    expect(result.user).not.toHaveProperty('passwordHash')
  })

  it('lança AUTH_REQUIRED (401) para senha errada', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)

    await expect(authService.login('user@levva.io', 'senha_errada')).rejects.toMatchObject({
      code: 'AUTH_REQUIRED',
      statusCode: 401,
    })
  })

  it('lança AUTH_REQUIRED (401) para e-mail inexistente — sem enumeração de usuários', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)

    await expect(authService.login('nao_existe@levva.io', 'qualquer_senha')).rejects.toMatchObject({
      code: 'AUTH_REQUIRED',
      statusCode: 401,
    })
  })

  it('a mensagem de erro é idêntica para e-mail inexistente e senha errada', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)
    let errorWhenMissingEmail: Error | undefined
    try {
      await authService.login('nao_existe@levva.io', 'qualquer')
    } catch (e) {
      errorWhenMissingEmail = e as Error
    }

    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    let errorWhenWrongPassword: Error | undefined
    try {
      await authService.login('user@levva.io', 'senha_errada')
    } catch (e) {
      errorWhenWrongPassword = e as Error
    }

    expect(errorWhenMissingEmail?.message).toBe(errorWhenWrongPassword?.message)
  })
})

describe('authService.refresh', () => {
  it('retorna novo accessToken para refresh token válido', async () => {
    // Generate a valid refresh token via login
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const { refreshToken } = await authService.login('user@levva.io', 'senha_correta')

    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const result = await authService.refresh(refreshToken)

    expect(result.accessToken).toBeDefined()
  })

  it('lança AUTH_REQUIRED para token com formato inválido', async () => {
    await expect(authService.refresh('token.invalido.aqui')).rejects.toMatchObject({
      code: 'AUTH_REQUIRED',
      statusCode: 401,
    })
  })

  it('lança AUTH_REQUIRED se o usuário não existir mais no banco', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const { refreshToken } = await authService.login('user@levva.io', 'senha_correta')

    // Simulate user deleted from database
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)

    await expect(authService.refresh(refreshToken)).rejects.toMatchObject({
      code: 'AUTH_REQUIRED',
      statusCode: 401,
    })
  })

  it('lança AUTH_REQUIRED para string vazia', async () => {
    await expect(authService.refresh('')).rejects.toMatchObject({
      code: 'AUTH_REQUIRED',
    })
  })
})
