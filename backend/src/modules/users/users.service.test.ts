import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock prisma BEFORE importing users.service to intercept its import
vi.mock('../../lib/prisma', () => ({
  prisma: {
    user: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}))

import { usersService } from './users.service'
import { prisma } from '../../lib/prisma'

const mockUser = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  email: 'admin@levva.io',
  name: 'Admin User',
  role: 'ADMIN' as const,
  passwordHash: 'hashed_password',
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
}

const mockUserWithoutHash = {
  id: mockUser.id,
  email: mockUser.email,
  name: mockUser.name,
  role: mockUser.role,
  createdAt: mockUser.createdAt,
  updatedAt: mockUser.updatedAt,
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('usersService.createUser', () => {
  it('deve criar usuário e retornar sem passwordHash', async () => {
    vi.mocked(prisma.user.create).mockResolvedValueOnce(mockUserWithoutHash as any)

    const result = await usersService.createUser({
      email: 'admin@levva.io',
      name: 'Admin User',
      password: 'senha1234',
      role: 'ADMIN',
    })

    expect(result).not.toHaveProperty('passwordHash')
    expect(result.email).toBe('admin@levva.io')
    expect(result.name).toBe('Admin User')
    expect(result.role).toBe('ADMIN')
  })

  it('deve chamar prisma.user.create com passwordHash (não password em texto plano)', async () => {
    vi.mocked(prisma.user.create).mockResolvedValueOnce(mockUserWithoutHash as any)

    await usersService.createUser({
      email: 'admin@levva.io',
      name: 'Admin User',
      password: 'senha1234',
      role: 'ADMIN',
    })

    const callArg = vi.mocked(prisma.user.create).mock.calls[0][0]
    expect(callArg.data).not.toHaveProperty('password')
    expect(callArg.data).toHaveProperty('passwordHash')
    expect(callArg.data.passwordHash).not.toBe('senha1234')
  })

  it('deve lançar CONFLICT (409) quando email já existe (P2002)', async () => {
    const { Prisma } = await import('@prisma/client')
    const p2002Error = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: '5.0.0',
    })
    vi.mocked(prisma.user.create).mockRejectedValueOnce(p2002Error)

    await expect(
      usersService.createUser({
        email: 'duplicate@levva.io',
        name: 'Dup User',
        password: 'senha1234',
        role: 'ADMIN',
      }),
    ).rejects.toMatchObject({ code: 'P2002' })
  })
})

describe('usersService.listUsers', () => {
  it('deve retornar lista paginada com meta', async () => {
    vi.mocked(prisma.$transaction).mockResolvedValueOnce([[mockUserWithoutHash], 1] as any)

    const result = await usersService.listUsers(1, 20)

    expect(result.data).toHaveLength(1)
    expect(result.data[0]).not.toHaveProperty('passwordHash')
    expect(result.meta).toEqual({ total: 1, page: 1, pageSize: 20 })
  })

  it('deve respeitar os parâmetros de paginação', async () => {
    vi.mocked(prisma.$transaction).mockResolvedValueOnce([[], 0] as any)

    const result = await usersService.listUsers(2, 10)

    expect(result.meta.page).toBe(2)
    expect(result.meta.pageSize).toBe(10)
  })
})

describe('usersService.updateUser', () => {
  it('deve atualizar usuário e retornar sem passwordHash', async () => {
    const updatedUser = { ...mockUserWithoutHash, name: 'Updated Name' }
    vi.mocked(prisma.user.update).mockResolvedValueOnce(updatedUser as any)

    const result = await usersService.updateUser(mockUser.id, { name: 'Updated Name' })

    expect(result).not.toHaveProperty('passwordHash')
    expect(result.name).toBe('Updated Name')
  })

  it('deve lançar NOT_FOUND (404) quando usuário não existe (P2025)', async () => {
    const { Prisma } = await import('@prisma/client')
    const p2025Error = new Prisma.PrismaClientKnownRequestError('Record to update not found', {
      code: 'P2025',
      clientVersion: '5.0.0',
    })
    vi.mocked(prisma.user.update).mockRejectedValueOnce(p2025Error)

    await expect(
      usersService.updateUser('non-existent-id', { name: 'Test' }),
    ).rejects.toMatchObject({ code: 'P2025' })
  })
})
