import { api } from './api'
import type { Squad, ApiListResponse, ApiResponse, SquadMembershipWithUser } from '../types'

export interface CreateSquadDto {
  name: string
  project?: string
  client?: string
}

export interface CreateMembershipDto {
  userId: string
  roleInSquad?: string
}

export interface UpdateMembershipDto {
  roleInSquad?: string
}

export const squadsService = {
  async createSquad(dto: CreateSquadDto): Promise<Squad> {
    const { data } = await api.post<ApiResponse<Squad>>('/squads', dto)
    return data.data
  },

  async listSquads(page = 1, pageSize = 20): Promise<ApiListResponse<Squad>> {
    const { data } = await api.get<ApiListResponse<Squad>>('/squads', {
      params: { page, pageSize },
    })
    return data
  },

  async listMemberships(squadId: string): Promise<SquadMembershipWithUser[]> {
    const { data } = await api.get<ApiResponse<SquadMembershipWithUser[]>>(
      `/squads/${squadId}/memberships`,
    )
    return data.data
  },

  async createMembership(
    squadId: string,
    dto: CreateMembershipDto,
  ): Promise<SquadMembershipWithUser> {
    const { data } = await api.post<ApiResponse<SquadMembershipWithUser>>(
      `/squads/${squadId}/memberships`,
      dto,
    )
    return data.data
  },

  async updateMembership(
    squadId: string,
    membershipId: string,
    dto: UpdateMembershipDto,
  ): Promise<SquadMembershipWithUser> {
    const { data } = await api.put<ApiResponse<SquadMembershipWithUser>>(
      `/squads/${squadId}/memberships/${membershipId}`,
      dto,
    )
    return data.data
  },
}
