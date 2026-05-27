import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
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
import { useCreateSquad } from './useSquads'

const schema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255),
  project: z.string().max(255).optional(),
  client: z.string().max(255).optional(),
})

type FormData = z.infer<typeof schema>

interface SquadFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SquadFormDialog({ open, onOpenChange }: SquadFormDialogProps) {
  const createMutation = useCreateSquad()

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', project: '', client: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({ name: '', project: '', client: '' })
    }
  }, [open])

  async function onSubmit(data: FormData) {
    try {
      const dto = {
        name: data.name,
        project: data.project || undefined,
        client: data.client || undefined,
      }
      await createMutation.mutateAsync(dto)
      toast.success('Squad criado com sucesso')
      onOpenChange(false)
    } catch {
      toast.error('Erro ao criar squad')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Novo Squad</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="squad-name">Nome *</Label>
            <Input id="squad-name" {...form.register('name')} />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="squad-project">Projeto</Label>
            <Input id="squad-project" {...form.register('project')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="squad-client">Cliente</Label>
            <Input id="squad-client" {...form.register('client')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Criando...' : 'Criar Squad'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
