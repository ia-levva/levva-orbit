import { useEffect } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { useUsers } from './useUsers'
import { useSquads } from './useSquads'
import { UserList } from './UserList'
import { SquadList } from './SquadList'

export default function AdminPage() {
  const usersQuery = useUsers()
  const squadsQuery = useSquads()

  useEffect(() => {
    if (usersQuery.isError) {
      toast.error('Erro ao carregar usuários')
    }
  }, [usersQuery.isError])

  useEffect(() => {
    if (squadsQuery.isError) {
      toast.error('Erro ao carregar squads')
    }
  }, [squadsQuery.isError])

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Administração</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Gerencie usuários e squads da organização
        </p>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Usuários</TabsTrigger>
          <TabsTrigger value="squads">Squads</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          {usersQuery.isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground text-sm">Carregando usuários...</p>
            </div>
          ) : (
            <UserList users={usersQuery.data?.data ?? []} />
          )}
        </TabsContent>

        <TabsContent value="squads" className="mt-4">
          {squadsQuery.isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground text-sm">Carregando squads...</p>
            </div>
          ) : (
            <SquadList squads={squadsQuery.data?.data ?? []} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

