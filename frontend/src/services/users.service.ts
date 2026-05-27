import { api } from './api'
import type { User, UserRole, ApiListResponse, ApiResponse } from '../types'

export interface CreateUserDto {
  email: string
  name: string
  password: string
  role: UserRole
}

export interface UpdateUserDto {
  name?: string
  role?: UserRole
}

export const usersService = {
  async createUser(dto: CreateUserDto): Promise<User> {
    const { data } = await api.post<ApiResponse<User>>('/users', dto)
    return data.data
  },

  async listUsers(page = 1, pageSize = 20): Promise<ApiListResponse<User>> {
    const { data } = await api.get<ApiListResponse<User>>('/users', {
      params: { page, pageSize },
    })
    return data
  },

  async updateUser(userId: string, dto: UpdateUserDto): Promise<User> {
    const { data } = await api.put<ApiResponse<User>>(`/users/${userId}`, dto)
    return data.data
  },
}
