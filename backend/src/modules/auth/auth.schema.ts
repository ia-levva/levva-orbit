import { z } from 'zod'

export const LoginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Senha é obrigatória').max(72, 'Senha muito longa'),
})

export type LoginDto = z.infer<typeof LoginSchema>
