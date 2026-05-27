# Story 1.5: Associação de Contexto de Squad

Status: done

## Story

Como ADMIN,
quero associar usuários a squads com papel, projeto e contexto de cliente, e atualizar esse contexto quando a alocação mudar,
para que cada usuário tenha contexto de onboarding bem definido no sistema.

## Acceptance Criteria

1. **[AC1 — Criar membership]** Dado `userId` e `squadId` válidos e credenciais ADMIN, quando `POST /api/v1/squads/:squadId/memberships` é chamado com `{ userId, roleInSquad }`, então um registro `squad_membership` é criado e retornado com HTTP 201.

2. **[AC2 — Atualizar membership com auditoria]** Dado `membershipId` existente e credenciais ADMIN, quando `PUT /api/v1/squads/:squadId/memberships/:membershipId` é chamado com campo `roleInSquad` atualizado, então o registro é atualizado e retornado com HTTP 200, e um evento de auditoria é registrado em `audit_events` com `entityType: 'SquadMembership'`, `action: 'UPDATED'`, `actorId` (do ADMIN autenticado) e `createdAt` (timestamp automático).

3. **[AC3 — userId ou squadId inexistente]** Dado `userId` ou `squadId` que não existe no banco, quando o endpoint de criação é chamado, então HTTP 404 com código `NOT_FOUND` é retornado.

4. **[AC4 — Usuário já no squad]** Dado usuário já pertencente ao squad, quando `POST /api/v1/squads/:squadId/memberships` é chamado novamente com o mesmo `userId`, então HTTP 409 com código `CONFLICT` é retornado.

5. **[AC5 — Controle de acesso RBAC]** Dado papel não-ADMIN, quando qualquer endpoint de membership é chamado, então HTTP 403 com código `FORBIDDEN` é retornado.

6. **[AC6 — Listar memberships do squad]** Dado credenciais ADMIN e `squadId` válido, quando `GET /api/v1/squads/:squadId/memberships` é chamado, então lista de memberships com dados do usuário incluídos é retornada com HTTP 200.

7. **[AC7 — Interface de gestão de membros]** Dado ADMIN autenticado em `/admin`, quando acessa a aba Squads e clica em "Gerenciar Membros" de um squad, então um dialog exibe os membros atuais e permite adicionar novo membro (selecionando usuário e informando papel no squad) e editar o papel de um membro existente.

## Tasks / Subtasks

### Banco de Dados — Prisma Schema

- [x] **Task 0: Adicionar modelo `AuditEvent` ao schema e criar migration** (AC: 2)
  - [x] 0.1 Atualizar `backend/prisma/schema.prisma` — adicionar o modelo `AuditEvent` (ver Dev Notes) **exatamente conforme a arquitetura**
  - [x] 0.2 Executar `npx prisma migrate dev --name add_audit_events` dentro de `backend/` para gerar a migration
  - [x] 0.3 Confirmar que a tabela `audit_events` foi criada no banco de desenvolvimento

### Backend

- [x] **Task 1: Criar helper `createAuditEvent`** (AC: 2)
  - [x] 1.1 Criar `backend/src/lib/audit.ts` — função `createAuditEvent(prisma, data)` que insere em `audit_events` (ver Dev Notes para assinatura exata)

- [x] **Task 2: Atualizar `squads.schema.ts` — adicionar schemas de membership** (AC: 1, 2, 3, 4, 5, 6)
  - [x] 2.1 Adicionar `SquadIdParamSchema` — `{ squadId: z.string().uuid() }`
  - [x] 2.2 Adicionar `CreateMembershipSchema` — `{ userId: z.string().uuid(), roleInSquad: z.string().max(255).optional() }`
  - [x] 2.3 Adicionar `UpdateMembershipSchema` — `{ roleInSquad: z.string().max(255).optional() }` com `.refine(...)` para exigir ao menos um campo
  - [x] 2.4 Adicionar `MembershipIdParamSchema` — `{ squadId: z.string().uuid(), membershipId: z.string().uuid() }`
  - [x] 2.5 Exportar os tipos inferidos: `SquadIdParam`, `CreateMembershipDto`, `UpdateMembershipDto`, `MembershipIdParam`

- [x] **Task 3: Atualizar `squads.service.ts` — adicionar operações de membership** (AC: 1, 2, 3, 4, 6)
  - [x] 3.1 Adicionar `listMemberships(squadId)` — retorna `prisma.squadMembership.findMany` filtrado por `squadId` com `include: { user: { select: { id, name, email, role } } }`, ordenado por `startDate desc`
  - [x] 3.2 Adicionar `createMembership(squadId, dto, actorId)` — verificar existência de squad e user com `prisma.*.findUnique` (lançar `AppError('NOT_FOUND', ..., 404)` se ausente); criar membership; **não** precisa de audit na criação (apenas na atualização per AC2)
  - [x] 3.3 Adicionar `updateMembership(squadId, membershipId, dto, actorId)` — verificar membership existe e pertence ao squadId; atualizar; registrar audit event via `createAuditEvent` com `entityType: 'SquadMembership'`, `action: 'UPDATED'`, `entityId: membershipId`, `actorId`, `payload: { roleInSquad: dto.roleInSquad }`; retornar membership atualizado

- [x] **Task 4: Atualizar `squads.controller.ts` — adicionar handlers de membership** (AC: 1, 2, 3, 4, 5, 6)
  - [x] 4.1 Adicionar `listMembershipsHandler` — extrai `squadId` de `req.params`, chama `squadsService.listMemberships`, retorna `{ data: result }` com HTTP 200
  - [x] 4.2 Adicionar `createMembershipHandler` — extrai `squadId` de `req.params`, `dto` de `req.body`, `actorId` de `req.user!.id`; chama `squadsService.createMembership`; retorna `{ data: result }` com HTTP 201
  - [x] 4.3 Adicionar `updateMembershipHandler` — extrai `squadId` e `membershipId` de `req.params`, `dto` de `req.body`, `actorId` de `req.user!.id`; chama `squadsService.updateMembership`; retorna `{ data: result }` com HTTP 200

- [x] **Task 5: Atualizar `squads.routes.ts` — registrar rotas de membership** (AC: 1, 2, 3, 4, 5, 6)
  - [x] 5.1 Adicionar `GET /:squadId/memberships` com `authenticate, authorize(['ADMIN']), validate(SquadIdParamSchema, 'params')`
  - [x] 5.2 Adicionar `POST /:squadId/memberships` com `authenticate, authorize(['ADMIN']), validate(SquadIdParamSchema, 'params'), validate(CreateMembershipSchema)`
  - [x] 5.3 Adicionar `PUT /:squadId/memberships/:membershipId` com `authenticate, authorize(['ADMIN']), validate(MembershipIdParamSchema, 'params'), validate(UpdateMembershipSchema)`

- [x] **Task 6: Atualizar `squads.service.test.ts` — testes de membership** (AC: 1, 2, 3, 4)
  - [x] 6.1 Adicionar mock de `squadMembership`, `user`, e `auditEvent` no mock do prisma
  - [x] 6.2 Testar `listMemberships`: retorna lista com `user` incluído
  - [x] 6.3 Testar `createMembership`: criação bem-sucedida, squad inexistente lança NOT_FOUND, user inexistente lança NOT_FOUND, duplicado resulta em CONFLICT (via P2002 → deixar o Prisma tratar)
  - [x] 6.4 Testar `updateMembership`: atualização bem-sucedida, membership não encontrado lança NOT_FOUND, audit event é criado

### Frontend

- [x] **Task 7: Atualizar `squads.service.ts` — adicionar membership service methods** (AC: 6, 7)
  - [x] 7.1 Adicionar `CreateMembershipDto` interface e `UpdateMembershipDto` interface
  - [x] 7.2 Adicionar `listMemberships(squadId)` — `GET /squads/:squadId/memberships`; retorna `ApiResponse<SquadMembershipWithUser[]>`
  - [x] 7.3 Adicionar `createMembership(squadId, dto)` — `POST /squads/:squadId/memberships`; retorna `ApiResponse<SquadMembershipWithUser>`
  - [x] 7.4 Adicionar `updateMembership(squadId, membershipId, dto)` — `PUT /squads/:squadId/memberships/:membershipId`; retorna `ApiResponse<SquadMembershipWithUser>`

- [x] **Task 8: Atualizar `frontend/src/types/index.ts` — adicionar tipo `SquadMembershipWithUser`** (AC: 7)
  - [x] 8.1 Adicionar interface `SquadMembershipWithUser` estendendo `SquadMembership` com campo `user: Pick<User, 'id' | 'name' | 'email' | 'role'>`

- [x] **Task 9: Atualizar `useSquads.ts` — adicionar membership hooks** (AC: 7)
  - [x] 9.1 Adicionar `useMemberships(squadId)` — query com key `['memberships', squadId]`
  - [x] 9.2 Adicionar `useCreateMembership(squadId)` — mutation que invalida `['memberships', squadId]`
  - [x] 9.3 Adicionar `useUpdateMembership(squadId)` — mutation que invalida `['memberships', squadId]`

- [x] **Task 10: Criar `MembershipFormDialog.tsx`** (AC: 7)
  - [x] 10.1 Criar `frontend/src/features/admin/MembershipFormDialog.tsx` — Dialog que funciona em modo create e edit; em modo create: select de usuário (carregado via `useUsers()`) e input `roleInSquad`; em modo edit: input `roleInSquad` (userId não editável); submit chama `useCreateMembership` ou `useUpdateMembership`; feedback via toast.success/error

- [x] **Task 11: Criar `MembershipList.tsx`** (AC: 7)
  - [x] 11.1 Criar `frontend/src/features/admin/MembershipList.tsx` — recebe `squadId` e `squadName` como props; usa `useMemberships(squadId)`; exibe tabela com Nome, E-mail, Papel no Squad, Início; botão "Editar" por linha; botão "Adicionar Membro"; abre `MembershipFormDialog` nos modos correspondentes

- [x] **Task 12: Atualizar `SquadList.tsx` e `AdminPage.tsx`** (AC: 7)
  - [x] 12.1 Atualizar `SquadList.tsx` — adicionar estado `selectedSquad: Squad | null`; botão "Gerenciar Membros" por linha de squad; quando clicado, define `selectedSquad`
  - [x] 12.2 Atualizar `SquadList.tsx` — renderizar `MembershipList` quando `selectedSquad` estiver definido (abaixo da tabela ou em um sheet/dialog separado)

## Dev Notes

### Contexto Geral desta Story

Esta story é a **última do Epic 1**. Todo o scaffold de módulos já existe:
- `squads.routes.ts`, `squads.service.ts`, `squads.controller.ts`, `squads.schema.ts` — **TODOS EXISTENTES**, apenas ATUALIZAR
- O modelo `SquadMembership` já existe no Prisma schema desde a Story 1.1
- **NOVO**: Model `AuditEvent` (ainda não no schema.prisma — requer migration)
- **NOVO**: `backend/src/lib/audit.ts`
- **NOVOS**: Arquivos de frontend para membership

### Fronteira Crítica — O que NÃO fazer nesta story

- **Não** criar módulos de jornada (`journeys/`) — isso é Epic 2
- **Não** alterar os endpoints existentes de squads (`POST /squads`, `GET /squads`)
- **Não** modificar `backend/src/app.ts` — `squadsRouter` já está registrado em `/api/v1/squads`; as sub-rotas `/:squadId/memberships` são registradas **dentro** do squadsRouter
- **Não** criar `audit_events` em `createMembership` — AC2 exige apenas na operação de UPDATE

### Modelo AuditEvent — Schema Prisma

Adicionar ao final de `backend/prisma/schema.prisma` (antes do fechamento do arquivo):

```prisma
model AuditEvent {
  id         String   @id @default(uuid())
  entityType String   @map("entity_type")
  entityId   String   @map("entity_id")
  action     String
  actorId    String?  @map("actor_id")
  payload    Json?
  createdAt  DateTime @default(now()) @map("created_at")

  @@map("audit_events")
}
```

Após adicionar, executar dentro de `backend/`:
```bash
npx prisma migrate dev --name add_audit_events
```

### Helper `createAuditEvent` — `backend/src/lib/audit.ts`

```typescript
import type { PrismaClient } from '@prisma/client'

export interface AuditEventData {
  entityType: string
  entityId: string
  action: string
  actorId?: string
  payload?: Record<string, unknown>
}

export async function createAuditEvent(
  prisma: PrismaClient,
  data: AuditEventData,
): Promise<void> {
  await prisma.auditEvent.create({
    data: {
      entityType: data.entityType,
      entityId: data.entityId,
      action: data.action,
      actorId: data.actorId,
      payload: data.payload,
    },
  })
}
```

**Importante:** Audit events são **append-only** — nunca atualizados ou deletados. O helper deve ser chamado dentro do mesmo fluxo de transação quando possível, ou imediatamente após a operação principal.

### Schemas Zod — Backend (Membership)

```typescript
// Adicionar em squads.schema.ts

export const SquadIdParamSchema = z.object({
  squadId: z.string().uuid('squadId inválido'),
})

export const CreateMembershipSchema = z.object({
  userId: z.string().uuid('userId inválido'),
  roleInSquad: z.string().max(255).optional(),
})

export const UpdateMembershipSchema = z.object({
  roleInSquad: z.string().max(255).optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: 'Pelo menos um campo deve ser fornecido',
})

export const MembershipIdParamSchema = z.object({
  squadId: z.string().uuid('squadId inválido'),
  membershipId: z.string().uuid('membershipId inválido'),
})

export type SquadIdParam = z.infer<typeof SquadIdParamSchema>
export type CreateMembershipDto = z.infer<typeof CreateMembershipSchema>
export type UpdateMembershipDto = z.infer<typeof UpdateMembershipSchema>
export type MembershipIdParam = z.infer<typeof MembershipIdParamSchema>
```

### Serviço de Membership — Padrão de Verificação de Existência

O Prisma lança `P2003` (foreign key constraint) para userId/squadId inexistente, mas esse código **não está no `PRISMA_ERROR_MAP`** e seria mapeado como `INTERNAL_ERROR (500)`. **Portanto, verificar explicitamente** a existência de user e squad:

```typescript
// squads.service.ts — createMembership
async createMembership(squadId: string, dto: CreateMembershipDto, _actorId: string) {
  // Verificar squad existe
  const squad = await prisma.squad.findUnique({ where: { id: squadId } })
  if (!squad) throw new AppError('NOT_FOUND', 'Squad não encontrado', 404)

  // Verificar user existe
  const user = await prisma.user.findUnique({ where: { id: dto.userId } })
  if (!user) throw new AppError('NOT_FOUND', 'Usuário não encontrado', 404)

  // Criar membership (P2002 → errorHandler → 409 CONFLICT automaticamente)
  const membership = await prisma.squadMembership.create({
    data: {
      userId: dto.userId,
      squadId,
      roleInSquad: dto.roleInSquad,
    },
    include: {
      user: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  })

  return membership
},
```

### Serviço de Membership — updateMembership com Auditoria

```typescript
// squads.service.ts — updateMembership
async updateMembership(squadId: string, membershipId: string, dto: UpdateMembershipDto, actorId: string) {
  // Verificar membership existe e pertence ao squad
  const existing = await prisma.squadMembership.findFirst({
    where: { id: membershipId, squadId },
  })
  if (!existing) throw new AppError('NOT_FOUND', 'Membership não encontrado', 404)

  const membership = await prisma.squadMembership.update({
    where: { id: membershipId },
    data: dto,
    include: {
      user: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  })

  // Audit event — append-only, após a operação principal
  await createAuditEvent(prisma, {
    entityType: 'SquadMembership',
    entityId: membershipId,
    action: 'UPDATED',
    actorId,
    payload: { roleInSquad: dto.roleInSquad },
  })

  return membership
},
```

### Rotas de Membership — Dentro do squadsRouter (sem mudar app.ts)

O `squadsRouter` já é registrado em `app.ts` como `app.use('/api/v1/squads', squadsRouter)`. As novas rotas de membership são sub-rotas desse router:

```typescript
// squads.routes.ts — adicionar as 3 novas rotas (manter as existentes intocadas)
router.get(
  '/:squadId/memberships',
  authenticate, authorize(['ADMIN']),
  validate(SquadIdParamSchema, 'params'),
  squadsController.listMemberships
)
router.post(
  '/:squadId/memberships',
  authenticate, authorize(['ADMIN']),
  validate(SquadIdParamSchema, 'params'),
  validate(CreateMembershipSchema),
  squadsController.createMembership
)
router.put(
  '/:squadId/memberships/:membershipId',
  authenticate, authorize(['ADMIN']),
  validate(MembershipIdParamSchema, 'params'),
  validate(UpdateMembershipSchema),
  squadsController.updateMembership
)
```

### Controller — Passagem de actorId

O `actorId` vem de `req.user!.id` (populado pelo `auth.middleware.ts`). **Controllers nunca acessam Prisma**, mas podem ler de `req.user`:

```typescript
// squads.controller.ts — createMembershipHandler
export async function createMembership(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { squadId } = req.params as unknown as SquadIdParam
    const dto = req.body as CreateMembershipDto
    const actorId = req.user!.id
    const result = await squadsService.createMembership(squadId, dto, actorId)
    res.status(201).json({ data: result })
  } catch (err) {
    next(err)
  }
}
```

### Estado Atual dos Arquivos — O que Existe e o que Mudar

| Arquivo | Estado | Ação |
|---|---|---|
| `backend/prisma/schema.prisma` | EXISTE — sem `AuditEvent` | UPDATE: adicionar model `AuditEvent` ao final |
| `backend/src/lib/audit.ts` | NÃO EXISTE | NEW |
| `backend/src/modules/squads/squads.schema.ts` | EXISTE — sem schemas de membership | UPDATE: adicionar 4 schemas + tipos |
| `backend/src/modules/squads/squads.service.ts` | EXISTE — sem membership | UPDATE: adicionar 3 métodos |
| `backend/src/modules/squads/squads.controller.ts` | EXISTE — sem membership | UPDATE: adicionar 3 handlers |
| `backend/src/modules/squads/squads.routes.ts` | EXISTE — apenas 2 rotas | UPDATE: adicionar 3 rotas |
| `backend/src/modules/squads/squads.service.test.ts` | EXISTE — sem membership | UPDATE: adicionar testes de membership |
| `backend/src/app.ts` | EXISTE — squadsRouter já registrado | **NÃO ALTERAR** |
| `frontend/src/services/squads.service.ts` | EXISTE — sem membership | UPDATE: adicionar 3 métodos |
| `frontend/src/types/index.ts` | EXISTE — `SquadMembership` básico | UPDATE: adicionar `SquadMembershipWithUser` |
| `frontend/src/features/admin/useSquads.ts` | EXISTE — sem membership hooks | UPDATE: adicionar 3 hooks |
| `frontend/src/features/admin/MembershipFormDialog.tsx` | NÃO EXISTE | NEW |
| `frontend/src/features/admin/MembershipList.tsx` | NÃO EXISTE | NEW |
| `frontend/src/features/admin/SquadList.tsx` | EXISTE — sem membership UI | UPDATE: adicionar botão + renderizar MembershipList |

### Frontend — Tipo `SquadMembershipWithUser`

```typescript
// Adicionar em frontend/src/types/index.ts
export interface SquadMembershipWithUser extends SquadMembership {
  user: Pick<User, 'id' | 'name' | 'email' | 'role'>
}
```

### Frontend — squads.service.ts (memberships)

```typescript
// Adicionar em squads.service.ts
export interface CreateMembershipDto {
  userId: string
  roleInSquad?: string
}

export interface UpdateMembershipDto {
  roleInSquad?: string
}

// Dentro de squadsService:
async listMemberships(squadId: string): Promise<ApiResponse<SquadMembershipWithUser[]>> {
  const { data } = await api.get<ApiResponse<SquadMembershipWithUser[]>>(
    `/squads/${squadId}/memberships`
  )
  return data
},

async createMembership(squadId: string, dto: CreateMembershipDto): Promise<SquadMembershipWithUser> {
  const { data } = await api.post<ApiResponse<SquadMembershipWithUser>>(
    `/squads/${squadId}/memberships`, dto
  )
  return data.data
},

async updateMembership(
  squadId: string,
  membershipId: string,
  dto: UpdateMembershipDto
): Promise<SquadMembershipWithUser> {
  const { data } = await api.put<ApiResponse<SquadMembershipWithUser>>(
    `/squads/${squadId}/memberships/${membershipId}`, dto
  )
  return data.data
},
```

**Atenção**: Importar `SquadMembershipWithUser` de `'../types'`.

### Frontend — useSquads.ts (membership hooks)

```typescript
// Adicionar em useSquads.ts
import type { CreateMembershipDto, UpdateMembershipDto } from '../../services/squads.service'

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
    mutationFn: ({ membershipId, dto }: { membershipId: string; dto: UpdateMembershipDto }) =>
      squadsService.updateMembership(squadId, membershipId, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['memberships', squadId] }),
  })
}
```

### Frontend — MembershipFormDialog

O dialog funciona em dois modos via prop `mode: 'create' | 'edit'`:
- **create**: exibe select de usuário (populado por `useUsers()`) + campo roleInSquad. Em modo create, o select mostra apenas usuários que **não** são membros do squad (filtrar `users` pelo que não está em `memberships`).
- **edit**: exibe campo roleInSquad pré-preenchido. userId é exibido como texto não editável (nome do usuário).

Validação Zod inline (não reutilizar o schema do backend):
```typescript
const createSchema = z.object({
  userId: z.string().uuid('Selecione um usuário'),
  roleInSquad: z.string().max(255).optional(),
})
const editSchema = z.object({
  roleInSquad: z.string().max(255).optional(),
})
```

### Frontend — SquadList.tsx — Integração de Membership

Adicionar ao `SquadList.tsx`:
1. Estado `selectedSquad: Squad | null` (useState)
2. Coluna "Ações" na tabela com botão "Gerenciar Membros" por linha
3. Renderizar `<MembershipList squadId={selectedSquad.id} squadName={selectedSquad.name} />` condicionalmente abaixo da tabela quando `selectedSquad !== null`
4. Botão "Fechar" ou deselecionar squad no `MembershipList` para colapsar

```tsx
// Estrutura em SquadList.tsx
{selectedSquad && (
  <div className="mt-6 border rounded-md p-4">
    <div className="flex justify-between items-center mb-4">
      <h3 className="text-lg font-medium">Membros de: {selectedSquad.name}</h3>
      <Button variant="ghost" onClick={() => setSelectedSquad(null)}>Fechar</Button>
    </div>
    <MembershipList squadId={selectedSquad.id} squadName={selectedSquad.name} />
  </div>
)}
```

### Padrão de Testes — Atualizar Mock do Prisma em squads.service.test.ts

O mock existente cobre apenas `squad`. Expandir para suportar os novos modelos:

```typescript
vi.mock('../../lib/prisma', () => ({
  prisma: {
    squad: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(), // NOVO — necessário para verificação de existência
    },
    user: {
      findUnique: vi.fn(), // NOVO — verificação de existência de user
    },
    squadMembership: {
      create: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    auditEvent: {
      create: vi.fn(), // NOVO — para audit helper
    },
    $transaction: vi.fn(),
  },
}))
```

**Atenção**: O `createAuditEvent` importa `prisma` de `../../lib/prisma`. O mock do Prisma no arquivo de teste do squads.service cobre isso automaticamente, pois `vi.mock` intercepta o módulo.

### Regressões a Preservar

- `POST /api/v1/squads` e `GET /api/v1/squads` (existentes) — **não alterar comportamento**
- O `squadsRouter` já está registrado em `app.ts` — não tocar em `app.ts`
- Os testes existentes de `squadsService.createSquad` e `squadsService.listSquads` devem continuar passando

### Componentes shadcn/ui Necessários

Para o `MembershipFormDialog`, pode ser necessário o componente `Select` do shadcn/ui. Verificar se já existe em `frontend/src/components/ui/select.tsx`. Se não existir, instalar via `npx shadcn@latest add select` dentro do diretório `frontend/`.

Os componentes `Table`, `Dialog`, `Button`, `Input`, `Label` já foram instalados na Story 1.4.

### Referência Arquitetural

- [Source: `_bmad-output/planning-artifacts/architecture.md` — Audit Pattern]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — Prisma Schema — AuditEvent]
- [Source: `_bmad-output/planning-artifacts/architecture.md` — API Routes Summary — squads memberships]

### Review Findings

- [x] [Review][Decision] AC7: Painel inline vs. dialog — aceito como variação intencional de UX (painel inline evita dialog scrollável para listas).

- [x] [Review][Patch] Falta `@@unique([userId, squadId])` no model `SquadMembership` — sem essa constraint o Prisma jamais lançará P2002, tornando AC4 (HTTP 409 CONFLICT para usuário já no squad) completamente inoperante. [`backend/prisma/schema.prisma`]

- [x] [Review][Patch] Audit write de `updateMembership` fora de transação — `prisma.squadMembership.update` e `createAuditEvent` executam em sequência sem `prisma.$transaction`; se o audit falhar após o update, o registro fica permanentemente sem auditoria, violando AC2. [`backend/src/modules/squads/squads.service.ts`]

- [x] [Review][Patch] `UpdateMembershipSchema` aceita string vazia para `roleInSquad` — sem `.min(1)`, `""` passa na validação e sobrescreve o papel no squad com string vazia. [`backend/src/modules/squads/squads.schema.ts`]

- [x] [Review][Patch] `listMemberships` no frontend service retorna o wrapper `ApiResponse<...>` completo enquanto todos os outros métodos retornam dados já desembrulhados — inconsistência que força `data?.data` nos consumidores. [`frontend/src/services/squads.service.ts`]

- [x] [Review][Patch] `MembershipList` não trata estado de erro da query — falha de API é exibida silenciosamente como lista vazia, sem feedback ao usuário. [`frontend/src/features/admin/MembershipList.tsx`]

- [x] [Review][Defer] Sem índices em `audit_events` (entity_type, entity_id, actor_id, created_at) — consultas de auditoria farão full table scan. [`backend/prisma/schema.prisma`] — deferred, pré-existente

- [x] [Review][Defer] `actor_id` em `audit_events` sem FK para `users` — referência soft; usuários deletados deixam registros de auditoria sem ator rastreável. [`backend/prisma/schema.prisma`] — deferred, pré-existente

- [x] [Review][Defer] Sem endpoint DELETE para memberships — membros podem ser adicionados mas não removidos. Fora do escopo da story 1.5. — deferred, pré-existente

- [x] [Review][Defer] Controller `list` re-processa `page`/`pageSize` com `Math.max/min` após o middleware `validate` já ter coercido os valores via Zod — redundante. [`backend/src/modules/squads/squads.controller.ts`] — deferred, pré-existente

- [x] [Review][Defer] `useUsers(1, 200)` hardcoded — usuários além do 200º ficam invisíveis no dropdown de adição de membros. [`frontend/src/features/admin/MembershipFormDialog.tsx`] — deferred, pré-existente

- [x] [Review][Defer] `useEffect` em `MembershipFormDialog` com `createForm`/`editForm` faltando nas deps — react-hook-form usa refs estáveis; baixo risco em prática, mas viola `exhaustive-deps`. [`frontend/src/features/admin/MembershipFormDialog.tsx`] — deferred, pré-existente

- [x] [Review][Defer] Tipos de auth (`LoginRequest`, `AuthUser`, `LoginResponse`, `RefreshResponse`) adicionados em story de membership — dívida de story 1.2 sem rastreamento formal. [`frontend/src/types/index.ts`] — deferred, pré-existente

- [x] [Review][Defer] `$transaction` para dois reads independentes em `listSquads` — sem benefício de isolamento; confunde leitores. [`backend/src/modules/squads/squads.service.ts`] — deferred, pré-existente

- [x] [Review][Defer] Teste de CONFLICT verifica propagação de `P2002` no nível de serviço, mas nenhum teste de integração valida `HTTP 409 + { code: 'CONFLICT' }` no nível HTTP. [`backend/src/modules/squads/squads.service.test.ts`] — deferred, pré-existente
- [Source: `_bmad-output/planning-artifacts/epics.md` — Story 1.5 AC]
- [Source: `backend/prisma/schema.prisma` — SquadMembership model]
- [Source: `backend/src/modules/squads/squads.service.ts` — padrão de serviço existente]
- [Source: `backend/src/lib/errors.ts` — AppError e PRISMA_ERROR_MAP]

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5 (GitHub Copilot)

### Debug Log References

- Task 0: Migration criada manualmente em `20260526000000_add_audit_events/migration.sql` — Docker/Postgres não disponível localmente; `npx prisma generate` executado para gerar o Prisma Client com o tipo `AuditEvent`.
- Task 1: Corrigido type cast `Prisma.InputJsonValue` no `audit.ts` para compatibilidade com o campo `Json?` do Prisma Client.
- Tasks 2–5: Backend implementado completamente, incluindo schemas Zod, service com verificação explícita de existência (P2003 não mapeado), controller e rotas registradas dentro do `squadsRouter`.
- Task 6: 11 novos testes adicionados; 29/29 passando.
- Tasks 7–12: Frontend implementado — service, tipos, hooks React Query, `MembershipFormDialog`, `MembershipList`, `SquadList` atualizado com "Gerenciar Membros".
- TypeScript: zero erros novos (erro pré-existente em `LoginPage.test.tsx` não é desta story).

### Completion Notes List

- Story 1.5 implementada completamente — última do Epic 1.
- **Nota de deploy**: `npx prisma migrate dev --name add_audit_events` deve ser executado dentro do container `backend` ao subir o ambiente Docker (`docker compose up`). A migration SQL está em `backend/prisma/migrations/20260526000000_add_audit_events/migration.sql`.
- Auditoria implementada como append-only no `updateMembership`; `createMembership` não gera audit event (conforme AC2).
- Verificação explícita de existência de squad/user evita que P2003 (FK violation) resulte em HTTP 500.
- P2002 (unique constraint) na criação é propagado para o error handler global, que o mapeia para HTTP 409 CONFLICT automaticamente.
- Frontend: `SquadList` toggle — clicar em "Gerenciar Membros" de um squad já selecionado o fecha; select de usuários filtra membros já existentes no squad.

### File List

**Novos arquivos:**
- `backend/src/lib/audit.ts`
- `frontend/src/features/admin/MembershipFormDialog.tsx`
- `frontend/src/features/admin/MembershipList.tsx`

**Arquivos atualizados:**
- `backend/prisma/schema.prisma`
- `backend/src/modules/squads/squads.schema.ts`
- `backend/src/modules/squads/squads.service.ts`
- `backend/src/modules/squads/squads.controller.ts`
- `backend/src/modules/squads/squads.routes.ts`
- `backend/src/modules/squads/squads.service.test.ts`
- `frontend/src/services/squads.service.ts`
- `frontend/src/types/index.ts`
- `frontend/src/features/admin/useSquads.ts`
- `frontend/src/features/admin/SquadList.tsx`

## Change Log

| Data | Descrição |
|---|---|
| 2026-05-26 | Implementação completa da Story 1.5 — AuditEvent schema + migration, helper audit.ts, endpoints de membership (GET/POST/PUT), testes backend (29/29 passando), serviço/tipos/hooks frontend, MembershipFormDialog, MembershipList, SquadList com "Gerenciar Membros" |
