import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { SquadMembershipWithUser } from '../../types'
import { useMemberships } from './useSquads'
import { MembershipFormDialog } from './MembershipFormDialog'

interface MembershipListProps {
  squadId: string
  squadName: string
}

export function MembershipList({ squadId, squadName }: MembershipListProps) {
  const { data, isLoading, isError } = useMemberships(squadId)
  const memberships: SquadMembershipWithUser[] = data ?? []

  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create')
  const [editingMembership, setEditingMembership] = useState<SquadMembershipWithUser | null>(null)

  function handleAddMember() {
    setDialogMode('create')
    setEditingMembership(null)
    setDialogOpen(true)
  }

  function handleEditMember(membership: SquadMembershipWithUser) {
    setDialogMode('edit')
    setEditingMembership(membership)
    setDialogOpen(true)
  }

  const existingMemberIds = memberships.map((m) => m.userId)

  return (
    <div className="space-y-4" aria-label={`Membros do squad ${squadName}`}>
      <div className="flex justify-end">
        <Button onClick={handleAddMember}>Adicionar Membro</Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Papel no Squad</TableHead>
              <TableHead>Início</TableHead>
              <TableHead className="w-[80px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                  Carregando...
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-destructive py-6">
                  Erro ao carregar membros. Tente novamente.
                </TableCell>
              </TableRow>
            ) : memberships.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                  Nenhum membro neste squad.
                </TableCell>
              </TableRow>
            ) : (
              memberships.map((membership) => (
                <TableRow key={membership.id}>
                  <TableCell>{membership.user.name}</TableCell>
                  <TableCell>{membership.user.email}</TableCell>
                  <TableCell>{membership.roleInSquad ?? '—'}</TableCell>
                  <TableCell>
                    {new Date(membership.startDate).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditMember(membership)}
                    >
                      Editar
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <MembershipFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        squadId={squadId}
        mode={dialogMode}
        editingMembership={editingMembership}
        existingMemberIds={existingMemberIds}
      />
    </div>
  )
}
