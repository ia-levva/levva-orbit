import type { PrismaClient, Prisma } from '@prisma/client'

export type AuditPrismaClient = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>

export interface AuditEventData {
  entityType: string
  entityId: string
  action: string
  actorId?: string
  payload?: Record<string, unknown>
}

export async function createAuditEvent(
  prisma: AuditPrismaClient,
  data: AuditEventData,
): Promise<void> {
  await prisma.auditEvent.create({
    data: {
      entityType: data.entityType,
      entityId: data.entityId,
      action: data.action,
      actorId: data.actorId,
      payload: data.payload as Prisma.InputJsonValue | undefined,
    },
  })
}
