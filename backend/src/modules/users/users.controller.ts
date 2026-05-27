import { Request, Response, NextFunction } from 'express'
import { usersService } from './users.service'
import type { CreateUserDto, UpdateUserDto, UserIdParam, ListUsersQuery } from './users.schema'

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dto = req.body as CreateUserDto
    const user = await usersService.createUser(dto)
    res.status(201).json({ data: user })
  } catch (err) {
    next(err)
  }
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as unknown as ListUsersQuery
    const page = Math.max(1, Number(query.page ?? 1))
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize ?? 20)))
    const result = await usersService.listUsers(page, pageSize)
    res.status(200).json(result)
  } catch (err) {
    next(err)
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId } = req.params as unknown as UserIdParam
    const dto = req.body as UpdateUserDto
    const user = await usersService.updateUser(userId, dto)
    res.status(200).json({ data: user })
  } catch (err) {
    next(err)
  }
}
