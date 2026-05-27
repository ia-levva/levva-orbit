import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../../lib/prisma', () => ({
  prisma: {
    squad: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
    squadMembership: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    auditEvent: {
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}))

import { squadsService } from './squads.service'
import { prisma } from '../../lib/prisma'
import { AppError } from '../../lib/errors'

const mockSquad = {
  id: '660e8400-e29b-41d4-a716-446655440001',
  name: 'Squad Alpha',
  project: 'Orbit',
  client: 'Levva',
  createdAt: new Date('2026-01-01'),
}

const mockUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'João Silva',
  email: 'joao@levva.io',
  role: 'NEW_COLLABORATOR' as const,
}

const mockMembership = {
  id: '770e8400-e29b-41d4-a716-446655440002',
  userId: mockUser.id,
  squadId: mockSquad.id,
  roleInSquad: 'Dev',
  startDate: new Date('2026-01-01'),
  user: mockUser,
}

beforeEach(() => {
  vi.clearAllMocks()
  // Support both $transaction forms:
  // - array form: prisma.$transaction([p1, p2]) — used by listSquads (overridden per-test via mockResolvedValueOnce)
  // - callback form: prisma.$transaction(async (tx) => { ... }) — used by updateMembership
  vi.mocked(prisma.$transaction).mockImplementation(async (fn: unknown) => {
    if (typeof fn === 'function') {
      return (fn as (tx: typeof prisma) => Promise<unknown>)(prisma)
    }
    return Promise.all(fn as Promise<unknown>[])
  })
})

describe('squadsService.createSquad', () => {
  it('deve criar squad e retornar os dados', async () => {
    vi.mocked(prisma.squad.create).mockResolvedValueOnce(mockSquad as any)

    const result = await squadsService.createSquad({
      name: 'Squad Alpha',
      project: 'Orbit',
      client: 'Levva',
    })

    expect(result.name).toBe('Squad Alpha')
    expect(result.project).toBe('Orbit')
    expect(result.client).toBe('Levva')
  })

  it('deve criar squad apenas com o campo name obrigatório', async () => {
    const minimalSquad = { id: mockSquad.id, name: 'Squad Beta', project: null, client: null, createdAt: new Date() }
    vi.mocked(prisma.squad.create).mockResolvedValueOnce(minimalSquad as any)

    const result = await squadsService.createSquad({ name: 'Squad Beta' })

    expect(result.name).toBe('Squad Beta')
  })
})

describe('squadsService.listSquads', () => {
  it('deve retornar lista paginada com meta', async () => {
    vi.mocked(prisma.$transaction).mockResolvedValueOnce([[mockSquad], 1] as any)

    const result = await squadsService.listSquads(1, 20)

    expect(result.data).toHaveLength(1)
    expect(result.meta).toEqual({ total: 1, page: 1, pageSize: 20 })
  })

  it('deve respeitar os parâmetros de paginação', async () => {
    vi.mocked(prisma.$transaction).mockResolvedValueOnce([[], 0] as any)

    const result = await squadsService.listSquads(3, 5)

    expect(result.meta.page).toBe(3)
    expect(result.meta.pageSize).toBe(5)
  })
})

describe('squadsService.listMemberships', () => {
  it('deve retornar lista de memberships com user incluído', async () => {
    vi.mocked(prisma.squadMembership.findMany).mockResolvedValueOnce([mockMembership] as any)

    const result = await squadsService.listMemberships(mockSquad.id)

    expect(result).toHaveLength(1)
    expect(result[0].user).toEqual(mockUser)
  })
})

describe('squadsService.createMembership', () => {
  it('deve criar membership com sucesso', async () => {
    vi.mocked(prisma.squad.findUnique).mockResolvedValueOnce(mockSquad as any)
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser as any)
    vi.mocked(prisma.squadMembership.create).mockResolvedValueOnce(mockMembership as any)

    const result = await squadsService.createMembership(
      mockSquad.id,
      { userId: mockUser.id, roleInSquad: 'Dev' },
      'actor-id',
    )

    expect(result.id).toBe(mockMembership.id)
    expect(result.user).toEqual(mockUser)
  })

  it('deve lançar NOT_FOUND quando squad não existe', async () => {
    vi.mocked(prisma.squad.findUnique).mockResolvedValueOnce(null)

    await expect(
      squadsService.createMembership(
        'non-existent-squad-id',
        { userId: mockUser.id },
        'actor-id',
      ),
    ).rejects.toMatchObject({ code: 'NOT_FOUND', statusCode: 404 })
  })

  it('deve lançar NOT_FOUND quando usuário não existe', async () => {
    vi.mocked(prisma.squad.findUnique).mockResolvedValueOnce(mockSquad as any)
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)

    await expect(
      squadsService.createMembership(
        mockSquad.id,
        { userId: 'non-existent-user-id' },
        'actor-id',
      ),
    ).rejects.toMatchObject({ code: 'NOT_FOUND', statusCode: 404 })
  })

  it('deve propagar erro P2002 como CONFLICT para usuário já no squad', async () => {
    vi.mocked(prisma.squad.findUnique).mockResolvedValueOnce(mockSquad as any)
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser as any)
    const prismaError = Object.assign(new Error('Unique constraint failed'), { code: 'P2002' })
    vi.mocked(prisma.squadMembership.create).mockRejectedValueOnce(prismaError)

    await expect(
      squadsService.createMembership(mockSquad.id, { userId: mockUser.id }, 'actor-id'),
    ).rejects.toMatchObject({ code: 'P2002' })
  })
})

describe('squadsService.updateMembership', () => {
  it('deve atualizar membership com sucesso e criar audit event', async () => {
    vi.mocked(prisma.squadMembership.findFirst).mockResolvedValueOnce(mockMembership as any)
    vi.mocked(prisma.squadMembership.update).mockResolvedValueOnce({
      ...mockMembership,
      roleInSquad: 'Tech Lead',
    } as any)
    vi.mocked(prisma.auditEvent.create).mockResolvedValueOnce({} as any)

    const result = await squadsService.updateMembership(
      mockSquad.id,
      mockMembership.id,
      { roleInSquad: 'Tech Lead' },
      'actor-id',
    )

    expect(result.roleInSquad).toBe('Tech Lead')
    expect(prisma.auditEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          entityType: 'SquadMembership',
          entityId: mockMembership.id,
          action: 'UPDATED',
          actorId: 'actor-id',
        }),
      }),
    )
  })

  it('deve lançar NOT_FOUND quando membership não existe', async () => {
    vi.mocked(prisma.squadMembership.findFirst).mockResolvedValueOnce(null)

    await expect(
      squadsService.updateMembership(
        mockSquad.id,
        'non-existent-membership-id',
        { roleInSquad: 'Tech Lead' },
        'actor-id',
      ),
    ).rejects.toMatchObject({ code: 'NOT_FOUND', statusCode: 404 })
  })
})
