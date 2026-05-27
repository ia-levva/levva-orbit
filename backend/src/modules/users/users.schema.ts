import { z } from 'zod'
import { UserRole } from '@prisma/client'

export const CreateUserSchema = z.object({
  email: z.string().email('E-mail inválido'),
  name: z.string().min(1, 'Nome é obrigatório').max(255),
  // bcrypt truncates at 72 UTF-8 bytes — validate byte length, not char length
  password: z
    .string()
    .min(8, 'Senha deve ter ao menos 8 caracteres')
    .max(72, 'Senha muito longa')
    .refine((v) => new TextEncoder().encode(v).length <= 72, {
      message: 'Senha muito longa (máximo 72 bytes)',
    }),
  role: z.nativeEnum(UserRole, { errorMap: () => ({ message: 'Papel inválido' }) }),
})

export const UpdateUserSchema = z
  .object({
    name: z.string().min(1).max(255).optional(),
    role: z.nativeEnum(UserRole).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Pelo menos um campo deve ser fornecido' })

export const UserIdParamSchema = z.object({ userId: z.string().uuid('ID inválido') })

export const ListUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
})

export type CreateUserDto = z.infer<typeof CreateUserSchema>
export type UpdateUserDto = z.infer<typeof UpdateUserSchema>
export type UserIdParam = z.infer<typeof UserIdParamSchema>
export type ListUsersQuery = z.infer<typeof ListUsersQuerySchema>
