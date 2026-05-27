import { useEffect } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { SquadMembershipWithUser } from '../../types'
import { useUsers } from './useUsers'
import { useCreateMembership, useUpdateMembership } from './useSquads'

const createSchema = z.object({
  userId: z.string().uuid('Selecione um usuário'),
  roleInSquad: z.string().max(255).optional(),
})

const editSchema = z.object({
  roleInSquad: z.string().max(255).optional(),
})

type CreateFormData = z.infer<typeof createSchema>
type EditFormData = z.infer<typeof editSchema>

interface MembershipFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  squadId: string
  mode: 'create' | 'edit'
  editingMembership?: SquadMembershipWithUser | null
  existingMemberIds?: string[]
}

export function MembershipFormDialog({
  open,
  onOpenChange,
  squadId,
  mode,
  editingMembership,
  existingMemberIds = [],
}: MembershipFormDialogProps) {
  const isEdit = mode === 'edit'

  const { data: usersData } = useUsers(1, 200)
  const availableUsers = (usersData?.data ?? []).filter(
    (u) => !existingMemberIds.includes(u.id),
  )

  const createMutation = useCreateMembership(squadId)
  const updateMutation = useUpdateMembership(squadId)

  const createForm = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: { userId: '', roleInSquad: '' },
  })

  const editForm = useForm<EditFormData>({
    resolver: zodResolver(editSchema),
    defaultValues: { roleInSquad: '' },
  })

  useEffect(() => {
    if (open) {
      if (isEdit && editingMembership) {
        editForm.reset({ roleInSquad: editingMembership.roleInSquad ?? '' })
      } else {
        createForm.reset({ userId: '', roleInSquad: '' })
      }
    }
  }, [open, isEdit, editingMembership])

  async function onCreateSubmit(data: CreateFormData) {
    try {
      await createMutation.mutateAsync({
        userId: data.userId,
        roleInSquad: data.roleInSquad || undefined,
      })
      toast.success('Membro adicionado com sucesso')
      onOpenChange(false)
    } catch (err: unknown) {
      const apiError = (err as { response?: { data?: { error?: { code?: string } } } })
        ?.response?.data?.error
      if (apiError?.code === 'CONFLICT') {
        toast.error('Usuário já é membro deste squad')
      } else if (apiError?.code === 'NOT_FOUND') {
        toast.error('Usuário ou squad não encontrado')
      } else {
        toast.error('Erro ao adicionar membro')
      }
    }
  }

  async function onEditSubmit(data: EditFormData) {
    if (!editingMembership) return
    try {
      await updateMutation.mutateAsync({
        membershipId: editingMembership.id,
        dto: { roleInSquad: data.roleInSquad || undefined },
      })
      toast.success('Papel atualizado com sucesso')
      onOpenChange(false)
    } catch {
      toast.error('Erro ao atualizar papel')
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar Membro' : 'Adicionar Membro'}</DialogTitle>
        </DialogHeader>

        {isEdit ? (
          <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
            {editingMembership && (
              <div className="space-y-2">
                <Label>Usuário</Label>
                <p className="text-sm text-muted-foreground">
                  {editingMembership.user.name} ({editingMembership.user.email})
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="edit-role">Papel no Squad</Label>
              <Input id="edit-role" {...editForm.register('roleInSquad')} />
              {editForm.formState.errors.roleInSquad && (
                <p className="text-sm text-destructive">
                  {editForm.formState.errors.roleInSquad.message}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Salvando...' : 'Salvar'}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="create-user">Usuário *</Label>
              <Controller
                control={createForm.control}
                name="userId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="create-user">
                      <SelectValue placeholder="Selecione um usuário" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableUsers.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name} — {user.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {createForm.formState.errors.userId && (
                <p className="text-sm text-destructive">
                  {createForm.formState.errors.userId.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-role">Papel no Squad</Label>
              <Input id="create-role" {...createForm.register('roleInSquad')} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Adicionando...' : 'Adicionar'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
