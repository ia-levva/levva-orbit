import bcrypt from 'bcryptjs'
import { prisma } from '../../lib/prisma'
import type { CreateUserDto, UpdateUserDto } from './users.schema'

const USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const

export const usersService = {
  async createUser(dto: CreateUserDto) {
    const passwordHash = await bcrypt.hash(dto.password, 12)

    const user = await prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        passwordHash,
        role: dto.role,
      },
      select: USER_SELECT,
    })

    return user
  },

  async listUsers(page: number, pageSize: number) {
    const skip = (page - 1) * pageSize

    const [items, total] = await prisma.$transaction([
      prisma.user.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        select: USER_SELECT,
      }),
      prisma.user.count(),
    ])

    return {
      data: items,
      meta: { total, page, pageSize },
    }
  },

  async updateUser(userId: string, dto: UpdateUserDto) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: dto,
      select: USER_SELECT,
    })

    return user
  },
}
