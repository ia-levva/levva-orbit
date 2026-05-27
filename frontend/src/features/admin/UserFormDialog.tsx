import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff } from 'lucide-react'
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
import type { User } from '../../types'
import { useCreateUser, useUpdateUser } from './useUsers'

const createSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(8, 'Senha deve ter ao menos 8 caracteres').max(72),
  role: z.enum(['NEW_COLLABORATOR', 'DELIVERY_LEADER', 'DHO', 'ADMIN'], {
    errorMap: () => ({ message: 'Papel inválido' }),
  }),
})

const editSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255),
  role: z.enum(['NEW_COLLABORATOR', 'DELIVERY_LEADER', 'DHO', 'ADMIN'], {
    errorMap: () => ({ message: 'Papel inválido' }),
  }),
})

type CreateFormData = z.infer<typeof createSchema>
type EditFormData = z.infer<typeof editSchema>

const ROLE_OPTIONS = [
  { value: 'NEW_COLLABORATOR', label: 'Novo Colaborador' },
  { value: 'DELIVERY_LEADER', label: 'Líder de Delivery' },
  { value: 'DHO', label: 'DHO' },
  { value: 'ADMIN', label: 'Admin' },
]

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingUser: User | null
}

export function UserFormDialog({ open, onOpenChange, editingUser }: UserFormDialogProps) {
  const isEdit = editingUser !== null
  const [showPassword, setShowPassword] = useState(false)

  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser()

  const createForm = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: { name: '', email: '', password: '', role: 'NEW_COLLABORATOR' },
  })

  const editForm = useForm<EditFormData>({
    resolver: zodResolver(editSchema),
    defaultValues: { name: '', role: 'NEW_COLLABORATOR' },
  })

  useEffect(() => {
    if (open) {
      if (isEdit && editingUser) {
        editForm.reset({ name: editingUser.name, role: editingUser.role as EditFormData['role'] })
      } else {
        createForm.reset({ name: '', email: '', password: '', role: 'NEW_COLLABORATOR' })
      }
      setShowPassword(false)
    }
  }, [open, isEdit, editingUser])

  async function onCreateSubmit(data: CreateFormData) {
    try {
      await createMutation.mutateAsync(data)
      toast.success('Usuário criado com sucesso')
      onOpenChange(false)
    } catch (err: unknown) {
      const apiError = (err as { response?: { data?: { error?: { code?: string } } } })
        ?.response?.data?.error
      if (apiError?.code === 'CONFLICT') {
        toast.error('E-mail já cadastrado no sistema')
      } else {
        toast.error('Erro ao criar usuário')
      }
    }
  }

  async function onEditSubmit(data: EditFormData) {
    if (!editingUser) return
    try {
      await updateMutation.mutateAsync({ userId: editingUser.id, dto: data })
      toast.success('Usuário atualizado com sucesso')
      onOpenChange(false)
    } catch {
      toast.error('Erro ao atualizar usuário')
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar Usuário' : 'Novo Usuário'}</DialogTitle>
        </DialogHeader>

        {isEdit ? (
          <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-email">E-mail</Label>
              <Input id="edit-email" value={editingUser?.email ?? ''} disabled />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-name">Nome</Label>
              <Input id="edit-name" {...editForm.register('name')} />
              {editForm.formState.errors.name && (
                <p className="text-sm text-destructive">{editForm.formState.errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-role">Papel</Label>
              <Select
                value={editForm.watch('role')}
                onValueChange={(v) => editForm.setValue('role', v as EditFormData['role'])}
              >
                <SelectTrigger id="edit-role">
                  <SelectValue placeholder="Selecione o papel" />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {editForm.formState.errors.role && (
                <p className="text-sm text-destructive">{editForm.formState.errors.role.message}</p>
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
              <Label htmlFor="create-name">Nome</Label>
              <Input id="create-name" {...createForm.register('name')} />
              {createForm.formState.errors.name && (
                <p className="text-sm text-destructive">{createForm.formState.errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-email">E-mail</Label>
              <Input id="create-email" type="email" {...createForm.register('email')} />
              {createForm.formState.errors.email && (
                <p className="text-sm text-destructive">{createForm.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-password">Senha</Label>
              <div className="relative">
                <Input
                  id="create-password"
                  type={showPassword ? 'text' : 'password'}
                  {...createForm.register('password')}
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {createForm.formState.errors.password && (
                <p className="text-sm text-destructive">{createForm.formState.errors.password.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-role">Papel</Label>
              <Select
                value={createForm.watch('role')}
                onValueChange={(v) => createForm.setValue('role', v as CreateFormData['role'])}
              >
                <SelectTrigger id="create-role">
                  <SelectValue placeholder="Selecione o papel" />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {createForm.formState.errors.role && (
                <p className="text-sm text-destructive">{createForm.formState.errors.role.message}</p>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Criando...' : 'Criar Usuário'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
