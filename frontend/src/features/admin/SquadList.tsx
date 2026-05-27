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
import type { Squad } from '../../types'
import { SquadFormDialog } from './SquadFormDialog'
import { MembershipList } from './MembershipList'

interface SquadListProps {
  squads: Squad[]
}

export function SquadList({ squads }: SquadListProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedSquad, setSelectedSquad] = useState<Squad | null>(null)

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setDialogOpen(true)}>Novo Squad</Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Projeto</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Criado em</TableHead>
              <TableHead className="w-[140px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {squads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                  Nenhum squad cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              squads.map((squad) => (
                <TableRow key={squad.id}>
                  <TableCell>{squad.name}</TableCell>
                  <TableCell>{squad.project ?? '—'}</TableCell>
                  <TableCell>{squad.client ?? '—'}</TableCell>
                  <TableCell>
                    {new Date(squad.createdAt).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSelectedSquad((prev) => (prev?.id === squad.id ? null : squad))
                      }
                    >
                      Gerenciar Membros
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {selectedSquad && (
        <div className="mt-6 border rounded-md p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">Membros de: {selectedSquad.name}</h3>
            <Button variant="ghost" onClick={() => setSelectedSquad(null)}>
              Fechar
            </Button>
          </div>
          <MembershipList squadId={selectedSquad.id} squadName={selectedSquad.name} />
        </div>
      )}

      <SquadFormDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}
