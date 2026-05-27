import { z } from 'zod'

export const CreateSquadSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255),
  project: z.string().max(255).optional(),
  client: z.string().max(255).optional(),
})

export const ListSquadsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
})

export type CreateSquadDto = z.infer<typeof CreateSquadSchema>
export type ListSquadsQuery = z.infer<typeof ListSquadsQuerySchema>

// ── Membership Schemas ────────────────────────────────────────

export const SquadIdParamSchema = z.object({
  squadId: z.string().uuid('squadId inválido'),
})

export const CreateMembershipSchema = z.object({
  userId: z.string().uuid('userId inválido'),
  roleInSquad: z.string().max(255).optional(),
})

export const UpdateMembershipSchema = z
  .object({
    roleInSquad: z.string().min(1).max(255).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Pelo menos um campo deve ser fornecido',
  })

export const MembershipIdParamSchema = z.object({
  squadId: z.string().uuid('squadId inválido'),
  membershipId: z.string().uuid('membershipId inválido'),
})

export type SquadIdParam = z.infer<typeof SquadIdParamSchema>
export type CreateMembershipDto = z.infer<typeof CreateMembershipSchema>
export type UpdateMembershipDto = z.infer<typeof UpdateMembershipSchema>
export type MembershipIdParam = z.infer<typeof MembershipIdParamSchema>
