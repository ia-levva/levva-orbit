import { prisma } from '../../lib/prisma'
import { AppError } from '../../lib/errors'
import { createAuditEvent } from '../../lib/audit'
import type { CreateSquadDto, CreateMembershipDto, UpdateMembershipDto } from './squads.schema'

export const squadsService = {
  async createSquad(dto: CreateSquadDto) {
    const squad = await prisma.squad.create({
      data: {
        name: dto.name,
        project: dto.project,
        client: dto.client,
      },
    })

    return squad
  },

  async listSquads(page: number, pageSize: number) {
    const skip = (page - 1) * pageSize

    const [items, total] = await prisma.$transaction([
      prisma.squad.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.squad.count(),
    ])

    return {
      data: items,
      meta: { total, page, pageSize },
    }
  },

  async listMemberships(squadId: string) {
    return prisma.squadMembership.findMany({
      where: { squadId },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { startDate: 'desc' },
    })
  },

  async createMembership(squadId: string, dto: CreateMembershipDto, _actorId: string) {
    const squad = await prisma.squad.findUnique({ where: { id: squadId } })
    if (!squad) throw new AppError('NOT_FOUND', 'Squad não encontrado', 404)

    const user = await prisma.user.findUnique({ where: { id: dto.userId } })
    if (!user) throw new AppError('NOT_FOUND', 'Usuário não encontrado', 404)

    const membership = await prisma.squadMembership.create({
      data: {
        userId: dto.userId,
        squadId,
        roleInSquad: dto.roleInSquad,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    })

    return membership
  },

  async updateMembership(
    squadId: string,
    membershipId: string,
    dto: UpdateMembershipDto,
    actorId: string,
  ) {
    const existing = await prisma.squadMembership.findFirst({
      where: { id: membershipId, squadId },
    })
    if (!existing) throw new AppError('NOT_FOUND', 'Membership não encontrado', 404)

    const membership = await prisma.$transaction(async (tx) => {
      const updated = await tx.squadMembership.update({
        where: { id: membershipId },
        data: dto,
        include: {
          user: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      })

      await createAuditEvent(tx, {
        entityType: 'SquadMembership',
        entityId: membershipId,
        action: 'UPDATED',
        actorId,
        payload: { roleInSquad: dto.roleInSquad },
      })

      return updated
    })

    return membership
  },
}
