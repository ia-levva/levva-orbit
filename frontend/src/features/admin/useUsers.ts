import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersService, type UpdateUserDto } from '../../services/users.service'
import type { CreateUserDto } from '../../services/users.service'

export function useUsers(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['users', page, pageSize],
    queryFn: () => usersService.listUsers(page, pageSize),
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dto: CreateUserDto) => usersService.createUser(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, dto }: { userId: string; dto: UpdateUserDto }) =>
      usersService.updateUser(userId, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })
}
