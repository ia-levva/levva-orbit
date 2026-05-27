import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  squadsService,
  type CreateSquadDto,
  type CreateMembershipDto,
  type UpdateMembershipDto,
} from '../../services/squads.service'

export function useSquads(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['squads', page, pageSize],
    queryFn: () => squadsService.listSquads(page, pageSize),
  })
}

export function useCreateSquad() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dto: CreateSquadDto) => squadsService.createSquad(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['squads'] }),
  })
}

export function useMemberships(squadId: string) {
  return useQuery({
    queryKey: ['memberships', squadId],
    queryFn: () => squadsService.listMemberships(squadId),
    enabled: !!squadId,
  })
}

export function useCreateMembership(squadId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dto: CreateMembershipDto) => squadsService.createMembership(squadId, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['memberships', squadId] }),
  })
}

export function useUpdateMembership(squadId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      membershipId,
      dto,
    }: {
      membershipId: string
      dto: UpdateMembershipDto
    }) => squadsService.updateMembership(squadId, membershipId, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['memberships', squadId] }),
  })
}
