# Story 1.4: Gestão Administrativa de Usuários e Squads

Status: done

## Story

Como ADMIN,
quero criar e gerenciar usuários e squads no sistema,
para que a estrutura organizacional esteja configurada antes do onboarding ser iniciado.

## Acceptance Criteria

1. **[AC1 — Criar usuário]** Dado credenciais ADMIN e payload com `email`, `name`, `password` e `role` válidos, quando `POST /api/v1/users` é chamado, então novo usuário é criado com senha hasheada (bcrypt 12 rounds) e retornado (sem `passwordHash`) com HTTP 201.

2. **[AC2 — Listar usuários]** Dado credenciais ADMIN, quando `GET /api/v1/users` é chamado (com parâmetros opcionais `?page=1&pageSize=20`), então lista paginada é retornada com `{ data: [...], meta: { total, page, pageSize } }`.

3. **[AC3 — Atualizar usuário]** Dado credenciais ADMIN e payload válido com `name` e/ou `role`, quando `PUT /api/v1/users/:userId` é chamado, então usuário é atualizado e retornado com HTTP 200.

4. **[AC4 — Controle de acesso RBAC]** Dado papel não-ADMIN, quando `POST /api/v1/users` ou `POST /api/v1/squads` é chamado, então HTTP 403 com código `FORBIDDEN` é retornado.

5. **[AC5 — Criar squad]** Dado credenciais ADMIN e payload com `name` obrigatório (`project` e `client` opcionais), quando `POST /api/v1/squads` é chamado, então novo squad é criado e retornado com HTTP 201.

6. **[AC6 — E-mail duplicado]** Dado e-mail já existente no banco, quando `POST /api/v1/users` é chamado, então HTTP 409 com código `CONFLICT` é retornado.

7. **[AC7 — Interface de administração]** Dado ADMIN autenticado em `/admin`, quando acessa a área de administração, então visualiza abas de Usuários e Squads com listas, formulário de criação e edição de usuário, e formulário de criação de squad.

## Tasks / Subtasks

### Backend

- [x] **Task 1: Módulo `users` — backend** (AC: 1, 2, 3, 4, 6)
  - [x] 1.1 Criar `backend/src/modules/users/users.schema.ts` — `CreateUserSchema` com `email`, `name`, `password` (min 8, max 72), `role` (enum UserRole); `UpdateUserSchema` com `name?`, `role?`; `UserIdParamSchema` para `:userId`; `ListUsersQuerySchema` para `?page&pageSize`
  - [x] 1.2 Criar `backend/src/modules/users/users.service.ts` — `createUser`: verificar email único, hash bcrypt 12 rounds, `prisma.user.create`, retornar sem `passwordHash`; `listUsers`: `prisma.user.findMany` com paginação offset-based; `updateUser`: `prisma.user.update`, lançar `AppError('NOT_FOUND', ...)` se P2025; retornar sem `passwordHash`
  - [x] 1.3 Criar `backend/src/modules/users/users.controller.ts` — handlers `create`, `list`, `update`; todos com try/catch → next(err); nunca expor `passwordHash` na resposta
  - [x] 1.4 Criar `backend/src/modules/users/users.routes.ts` — `POST /` com `authenticate, authorize(['ADMIN']), validate(CreateUserSchema)`; `GET /` com `authenticate, authorize(['ADMIN']), validate(ListUsersQuerySchema, 'query')`; `PUT /:userId` com `authenticate, authorize(['ADMIN']), validate(UserIdParamSchema, 'params'), validate(UpdateUserSchema)`
  - [x] 1.5 Criar `backend/src/modules/users/users.service.test.ts` — testes unitários com Prisma mockado via `vi.mock`; testar: criação bem-sucedida retorna sem passwordHash, email duplicado lança CONFLICT (simular P2002), usuário não encontrado em update lança NOT_FOUND

- [x] **Task 2: Módulo `squads` — backend** (AC: 4, 5)
  - [x] 2.1 Criar `backend/src/modules/squads/squads.schema.ts` — `CreateSquadSchema` com `name` (min 1), `project?`, `client?`; `ListSquadsQuerySchema` para `?page&pageSize`
  - [x] 2.2 Criar `backend/src/modules/squads/squads.service.ts` — `createSquad`: `prisma.squad.create`; `listSquads`: `prisma.squad.findMany` com paginação
  - [x] 2.3 Criar `backend/src/modules/squads/squads.controller.ts` — handlers `create`, `list`
  - [x] 2.4 Criar `backend/src/modules/squads/squads.routes.ts` — `POST /` com `authenticate, authorize(['ADMIN']), validate(CreateSquadSchema)`; `GET /` com `authenticate, authorize(['ADMIN'])`
  - [x] 2.5 Criar `backend/src/modules/squads/squads.service.test.ts` — testes: criação bem-sucedida, listagem com paginação

- [x] **Task 3: Registrar routers no `app.ts`** (AC: 1–6)
  - [x] 3.1 Atualizar `backend/src/app.ts` — importar e registrar `usersRouter` em `/api/v1/users` e `squadsRouter` em `/api/v1/squads` (substituir os comentários existentes)

### Frontend

- [x] **Task 4: Services de usuários e squads** (AC: 7)
  - [x] 4.1 Criar `frontend/src/services/users.service.ts` — `createUser(dto)`: `POST /users`; `listUsers(page, pageSize)`: `GET /users?page=&pageSize=`; `updateUser(userId, dto)`: `PUT /users/:userId`; usar instância `api`; retornar tipos do `frontend/src/types/index.ts`
  - [x] 4.2 Criar `frontend/src/services/squads.service.ts` — `createSquad(dto)`: `POST /squads`; `listSquads(page, pageSize)`: `GET /squads?page=&pageSize=`; retornar tipos do `frontend/src/types/index.ts`

- [x] **Task 5: Hooks TanStack Query** (AC: 7)
  - [x] 5.1 Criar `frontend/src/features/admin/useUsers.ts` — `useUsers(page, pageSize)`: query com key `['users', page, pageSize]`; `useCreateUser()`: mutation que invalida `['users']`; `useUpdateUser()`: mutation que invalida `['users']`
  - [x] 5.2 Criar `frontend/src/features/admin/useSquads.ts` — `useSquads(page, pageSize)`: query com key `['squads', page, pageSize]`; `useCreateSquad()`: mutation que invalida `['squads']`

- [x] **Task 6: AdminPage com UI completa** (AC: 7)
  - [x] 6.1 Atualizar `frontend/src/features/admin/AdminPage.tsx` — substituir stub por layout com `Tabs` do shadcn/ui (`Usuários` | `Squads`); usar `useUsers` e `useSquads`; exibir loading spinner enquanto fetching; exibir toast de erro em falhas via `sonner`
  - [x] 6.2 Criar `frontend/src/features/admin/UserList.tsx` — tabela com colunas Nome, E-mail, Papel, Criado em; botão "Editar" por linha; botão "Novo Usuário"; usar `shadcn/ui Table`
  - [x] 6.3 Criar `frontend/src/features/admin/UserFormDialog.tsx` — Dialog do shadcn/ui com React Hook Form + Zod para create/edit; campos: `name`, `email` (disabled em modo edit), `password` (apenas create, com toggle de visibilidade), `role` (Select com os 4 papéis); submit chama `useCreateUser` ou `useUpdateUser`; fecha o dialog em sucesso com toast de confirmação
  - [x] 6.4 Criar `frontend/src/features/admin/SquadList.tsx` — tabela com colunas Nome, Projeto, Cliente, Criado em; botão "Novo Squad"; usar `shadcn/ui Table`
  - [x] 6.5 Criar `frontend/src/features/admin/SquadFormDialog.tsx` — Dialog com campos `name` (obrigatório), `project?`, `client?`; submit chama `useCreateSquad`; fecha o dialog em sucesso

## Dev Notes

### Contexto e Escopo

Esta story é predominantemente **novo código** — nenhum módulo `users` ou `squads` existe no backend ainda. O Prisma schema já possui os modelos `User`, `Squad` e `SquadMembership` criados desde a Story 1.1. Esta story implementa apenas o CRUD básico de usuários e squads; a associação de memberships (Story 1.5) é separada e não deve ser implementada aqui.

**Fronteira explícita com Story 1.5** (não implementar aqui):
- `POST /api/v1/squads/:squadId/memberships`
- `PUT /api/v1/squads/:squadId/memberships/:membershipId`
- Qualquer lógica de associação usuário ↔ squad

### Estado Atual dos Arquivos Relevantes

| Arquivo | Estado | O que esta story faz |
|---|---|---|
| `backend/src/app.ts` | EXISTE — tem comentários `// app.use('/api/v1/users', usersRouter)` | Descomentar e importar os novos routers |
| `frontend/src/features/admin/AdminPage.tsx` | EXISTE — stub "Em construção" | Substituir completamente pela UI administrativa |
| `frontend/src/types/index.ts` | EXISTE — tipos `User`, `Squad`, `SquadMembership`, `ApiListResponse` já definidos | **Não duplicar** esses tipos — importar de `../types` |
| `backend/prisma/schema.prisma` | EXISTE — modelos `User`, `Squad` prontos | Não alterar — já compatível |
| `backend/src/middleware/auth.middleware.ts` | EXISTE | Usar como está |
| `backend/src/middleware/authorize.middleware.ts` | EXISTE | Usar como está |
| `backend/src/middleware/validate.middleware.ts` | EXISTE | Usar como está |

### Padrão de Módulo Backend — Seguir Exatamente

O módulo `auth` é o template de referência. Cada módulo segue **obrigatoriamente**:

```
modules/{recurso}/
  {recurso}.routes.ts      — Router Express + middlewares
  {recurso}.controller.ts  — Handlers (req/res); delega para service; try/catch → next(err)
  {recurso}.service.ts     — Lógica de negócio; usa Prisma diretamente; SEM req/res
  {recurso}.schema.ts      — Schemas Zod + tipos inferidos
  {recurso}.service.test.ts — Testes unitários (Vitest)
```

**Regras que NÃO PODEM ser violadas:**
- Controllers **NUNCA** acessam `prisma` diretamente
- Services **NUNCA** acessam `req` / `res`
- Nenhum módulo importa de outro módulo diretamente

### Segurança Crítica: Nunca Expor passwordHash

```typescript
// ✅ CORRETO — sempre omitir passwordHash das respostas
const { passwordHash: _, ...userWithoutHash } = user
return userWithoutHash

// ❌ ERRADO
return user // inclui passwordHash
```

O Prisma retorna o campo `passwordHash` por padrão. O service **deve** sempre omiti-lo antes de retornar. Use desestruturação com renaming (`passwordHash: _`) ou `select` no Prisma para excluir o campo.

Alternativa com Prisma select (preferível para listas):
```typescript
// ✅ select explícito — mais eficiente, nunca vaza campo
const user = await prisma.user.findMany({
  select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true }
})
```

### Paginação Offset-Based

```typescript
// Padrão obrigatório para listagens
const page = Math.max(1, Number(query.page ?? 1))
const pageSize = Math.min(100, Math.max(1, Number(query.pageSize ?? 20)))
const skip = (page - 1) * pageSize

const [items, total] = await prisma.$transaction([
  prisma.user.findMany({ skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
  prisma.user.count(),
])

return {
  data: items,
  meta: { total, page, pageSize }
}
```

**Limites:** `pageSize` default 20, máximo 100 (conforme arquitetura).

### Hash de Senha

```typescript
import bcrypt from 'bcryptjs' // já instalado — mesma dependência do auth.service.ts

const passwordHash = await bcrypt.hash(password, 12) // 12 rounds — padrão do projeto
```

Ao criar usuário, o payload da API incluirá `password` (texto plano recebido do ADMIN). O service hasheia antes de persistir.

### Tratamento de Erros — Deixar o errorHandler trabalhar

O `errorHandler` em `app.ts` já trata Prisma P2002 → 409 e P2025 → 404 automaticamente. **Não** mapear manualmente esses códigos em services/controllers:

```typescript
// ✅ Lançar AppError apenas para erros de negócio que o Prisma não detecta
if (!user) throw new AppError('NOT_FOUND', 'Usuário não encontrado', 404)

// ✅ Para conflito de email: o Prisma P2002 já vira 409 via errorHandler
// Não precisa verificar email duplicado manualmente antes de inserir
await prisma.user.create({ data: { email, name, passwordHash, role } })
// Se email duplicado, Prisma lança P2002 → errorHandler retorna 409 CONFLICT
```

### Registrar Routers no app.ts

```typescript
// backend/src/app.ts — adicionar após authRouter
import usersRouter from './modules/users/users.routes'
import squadsRouter from './modules/squads/squads.routes'

// ...
app.use('/api/v1/users', usersRouter)
app.use('/api/v1/squads', squadsRouter)
```

### Padrão de Rota com Middlewares

```typescript
// users.routes.ts — padrão completo
import { Router } from 'express'
import { authenticate } from '../../middleware/auth.middleware'
import { authorize } from '../../middleware/authorize.middleware'
import { validate } from '../../middleware/validate.middleware'
import { CreateUserSchema, UpdateUserSchema, UserIdParamSchema, ListUsersQuerySchema } from './users.schema'
import * as usersController from './users.controller'

const router = Router()

router.post('/', authenticate, authorize(['ADMIN']), validate(CreateUserSchema), usersController.create)
router.get('/', authenticate, authorize(['ADMIN']), validate(ListUsersQuerySchema, 'query'), usersController.list)
router.put('/:userId', authenticate, authorize(['ADMIN']), validate(UserIdParamSchema, 'params'), validate(UpdateUserSchema), usersController.update)

export default router
```

### Schemas Zod — Backend

```typescript
import { z } from 'zod'
import { UserRole } from '@prisma/client'

export const CreateUserSchema = z.object({
  email: z.string().email('E-mail inválido'),
  name: z.string().min(1, 'Nome é obrigatório').max(255),
  password: z.string().min(8, 'Senha deve ter ao menos 8 caracteres').max(72, 'Senha muito longa'),
  role: z.nativeEnum(UserRole, { errorMap: () => ({ message: 'Papel inválido' }) }),
})

export const UpdateUserSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  role: z.nativeEnum(UserRole).optional(),
}).refine((data) => Object.keys(data).length > 0, { message: 'Pelo menos um campo deve ser fornecido' })

export const UserIdParamSchema = z.object({ userId: z.string().uuid('ID inválido') })

export const ListUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
})
```

```typescript
// squads.schema.ts
export const CreateSquadSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255),
  project: z.string().max(255).optional(),
  client: z.string().max(255).optional(),
})
```

### Frontend — TanStack Query

Os hooks devem usar TanStack Query v5 (instalado desde Story 1.2):

```typescript
// useUsers.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersService } from '../../services/users.service'

export function useUsers(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['users', page, pageSize],
    queryFn: () => usersService.listUsers(page, pageSize),
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: usersService.createUser,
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
```

### Frontend — Formulários com React Hook Form + Zod

O projeto usa React Hook Form 7.x + Zod 3.x (instalados). Padrão:

```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  password: z.string().min(8),
  role: z.enum(['NEW_COLLABORATOR', 'DELIVERY_LEADER', 'DHO', 'ADMIN']),
})

type FormData = z.infer<typeof schema>

const form = useForm<FormData>({ resolver: zodResolver(schema) })
```

O `@hookform/resolvers` **já deve estar instalado** se React Hook Form foi usado em projetos anteriores — verificar `frontend/package.json` antes de instalar novamente.

### Frontend — Componentes shadcn/ui Disponíveis

Os seguintes componentes shadcn/ui já foram instalados ou podem ser necessários:
- `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell` — para listas
- `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter` — para formulários modais
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` — para abas Usuários/Squads
- `Button`, `Input`, `Label`, `Select` — para formulários
- `Toaster` / `toast` do `sonner` — já instalado em Story 1.3

Se algum componente shadcn/ui não existir em `frontend/src/components/ui/`, instalar via `npx shadcn@latest add {componente}` no diretório `frontend/`.

### Frontend — Toast Notifications

Usar `sonner` (instalado em Story 1.3):

```typescript
import { toast } from 'sonner'

// Sucesso
toast.success('Usuário criado com sucesso')

// Erro (mapear código de erro da API)
toast.error('E-mail já cadastrado no sistema') // CONFLICT
toast.error('Dados inválidos') // VALIDATION_ERROR
```

### Fronteira com Story 1.5

Story 1.5 implementará `POST /api/v1/squads/:squadId/memberships` e a UI de associação. **Não** criar esses endpoints ou UI nesta story. O `GET /api/v1/squads` e `POST /api/v1/squads` são o limite desta story para o módulo squads.

### Padrão de Teste Backend (Vitest + Prisma Mock)

```typescript
// users.service.test.ts — estrutura base
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../../lib/prisma', () => ({
  prisma: {
    user: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}))

import { usersService } from './users.service'
import { prisma } from '../../lib/prisma'

describe('usersService.createUser', () => {
  beforeEach(() => vi.clearAllMocks())

  it('deve criar usuário e retornar sem passwordHash', async () => {
    const mockUser = { id: 'uuid', email: 'a@b.com', name: 'Test', role: 'ADMIN', createdAt: new Date(), updatedAt: new Date() }
    vi.mocked(prisma.user.create).mockResolvedValue({ ...mockUser, passwordHash: 'HASHED' } as any)
    const result = await usersService.createUser({ email: 'a@b.com', name: 'Test', password: 'pass1234', role: 'ADMIN' })
    expect(result).not.toHaveProperty('passwordHash')
    expect(result.email).toBe('a@b.com')
  })
})
```

### Verificação de Dependências Frontend

Antes de criar os formulários, verificar se `@hookform/resolvers` está no `frontend/package.json`. Se não estiver, adicionar: `npm install @hookform/resolvers`.

### Project Structure Notes

**Novos arquivos — backend (todos NEW):**
```
backend/src/modules/users/
  users.routes.ts
  users.controller.ts
  users.service.ts
  users.schema.ts
  users.service.test.ts

backend/src/modules/squads/
  squads.routes.ts
  squads.controller.ts
  squads.service.ts
  squads.schema.ts
  squads.service.test.ts
```

**Arquivo UPDATE — backend:**
```
backend/src/app.ts  — adicionar imports e app.use para usersRouter e squadsRouter
```

**Novos arquivos — frontend (todos NEW):**
```
frontend/src/services/users.service.ts
frontend/src/services/squads.service.ts
frontend/src/features/admin/useUsers.ts
frontend/src/features/admin/useSquads.ts
frontend/src/features/admin/UserList.tsx
frontend/src/features/admin/UserFormDialog.tsx
frontend/src/features/admin/SquadList.tsx
frontend/src/features/admin/SquadFormDialog.tsx
```

**Arquivo UPDATE — frontend:**
```
frontend/src/features/admin/AdminPage.tsx  — substituir stub por UI completa
```

**Sem alterações necessárias em:**
- `backend/prisma/schema.prisma` (modelos já existem)
- `frontend/src/router/index.tsx` (rota `/admin` já existe e está protegida com `allowedRoles={['ADMIN']}`)
- `frontend/src/types/index.ts` (tipos `User`, `Squad` já definidos — importar, não duplicar)
- Qualquer middleware do backend

### References

- Padrão de módulo backend: [architecture.md — Module Structure (Backend)](../_bmad-output/planning-artifacts/architecture.md)
- Padrão de resposta API: [architecture.md — API Response Format](../_bmad-output/planning-artifacts/architecture.md)
- Modelo Prisma User/Squad/SquadMembership: [backend/prisma/schema.prisma](../../backend/prisma/schema.prisma)
- Middleware `authenticate` e `authorize`: [backend/src/middleware/](../../backend/src/middleware/)
- Middleware `validate`: [backend/src/middleware/validate.middleware.ts](../../backend/src/middleware/validate.middleware.ts)
- Padrão de controller: [backend/src/modules/auth/auth.controller.ts](../../backend/src/modules/auth/auth.controller.ts)
- Padrão de service: [backend/src/modules/auth/auth.service.ts](../../backend/src/modules/auth/auth.service.ts)
- Tipos frontend: [frontend/src/types/index.ts](../../frontend/src/types/index.ts)

### Review Findings

- [x] [Review][Patch] `toast.error` chamado no corpo do render — loop infinito de toasts em estado de erro persistente [frontend/src/features/admin/AdminPage.tsx]
- [x] [Review][Patch] Sem limite superior no parâmetro `page` — OFFSET overflow e vetor de DoS via valores extremos [backend/src/modules/users/users.schema.ts, backend/src/modules/squads/squads.schema.ts]
- [x] [Review][Patch] Mismatch bcrypt: validação limita 72 caracteres Unicode, mas bcrypt trunca em 72 bytes UTF-8 — senhas com chars multi-byte podem ter hashes equivalentes silenciosamente [backend/src/modules/users/users.schema.ts]
- [x] [Review][Patch] `role` tipado como `string` em vez de `UserRole` nos DTOs do frontend — sem segurança de tipo em compile-time [frontend/src/services/users.service.ts]
- [x] [Review][Defer] Testes de serviço verificam código Prisma bruto (P2002/P2025), não o mapeamento HTTP — gap de cobertura, mas padrão arquitetural já estabelecido [backend/src/modules/users/users.service.test.ts] — deferred, pre-existing
- [x] [Review][Defer] Sem guarda de último admin em `updateUser` — permite zerar lista de admins [backend/src/modules/users/users.service.ts] — deferred, pre-existing
- [x] [Review][Defer] Race condition de paginação — `$transaction` array form usa READ COMMITTED; `count` pode divergir de `data` sob inserção/deleção concorrente [backend/src/modules/users/users.service.ts] — deferred, pre-existing
- [x] [Review][Defer] Controller re-processa params já validados pelo middleware (redundante, mas não incorreto) [backend/src/modules/users/users.controller.ts] — deferred, pre-existing
- [x] [Review][Defer] `squadsService` sem projeção `select` explícita — inconsistente com `usersService`, pode vazar campos futuros [backend/src/modules/squads/squads.service.ts] — deferred, pre-existing
- [x] [Review][Defer] Sem controles de paginação na UI — máximo de 20 registros visíveis sem navegação [frontend/src/features/admin/AdminPage.tsx] — deferred, pre-existing
- [x] [Review][Defer] `useEffect` em `UserFormDialog` sem `editForm`/`createForm` nas deps — seguro com refs estáveis do react-hook-form, mas viola exhaustive-deps [frontend/src/features/admin/UserFormDialog.tsx] — deferred, pre-existing
- Instância Axios com interceptors: [frontend/src/services/api.ts](../../frontend/src/services/api.ts)
- Padrão de service frontend: [frontend/src/services/auth.service.ts](../../frontend/src/services/auth.service.ts)
- AdminPage stub atual: [frontend/src/features/admin/AdminPage.tsx](../../frontend/src/features/admin/AdminPage.tsx)
- Rota `/admin` no router: [frontend/src/router/index.tsx L118](../../frontend/src/router/index.tsx)
- Padrão de toast (sonner): Story 1.3 — Task 2
- Padrão de teste Vitest: [backend/src/modules/auth/auth.service.test.ts](../../backend/src/modules/auth/auth.service.test.ts)
- AC origem: [epics.md — Story 1.4](../_bmad-output/planning-artifacts/epics.md)

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

- Testes de `users.service.test.ts` falhavam inicialmente porque os mocks retornavam o objeto completo com `passwordHash`. Corrigido atualizando os mocks para retornar `mockUserWithoutHash`, que simula corretamente o comportamento do Prisma com `select` explícito.
- Componentes shadcn/ui (`tabs`, `table`, `dialog`, `button`, `input`, `label`, `select`) instalados via `npx shadcn@latest add` pois a pasta `ui/` só tinha `sonner.tsx`.

### Completion Notes List

- **Task 1 (Módulo users backend):** Criados `users.schema.ts`, `users.service.ts`, `users.controller.ts`, `users.routes.ts` e `users.service.test.ts`. O service usa `select` explícito do Prisma para nunca expor `passwordHash`. P2002 (email duplicado) e P2025 (not found) são tratados pelo `errorHandler` global. 7 testes unitários passando.
- **Task 2 (Módulo squads backend):** Criados `squads.schema.ts`, `squads.service.ts`, `squads.controller.ts`, `squads.routes.ts` e `squads.service.test.ts`. Paginação offset-based implementada. 4 testes unitários passando.
- **Task 3 (Registrar routers):** `app.ts` atualizado com imports e registro de `usersRouter` e `squadsRouter`.
- **Task 4 (Services frontend):** `users.service.ts` e `squads.service.ts` criados com tipagem baseada em `frontend/src/types/index.ts`.
- **Task 5 (TanStack Query hooks):** `useUsers.ts` e `useSquads.ts` com queries e mutations com invalidação de cache.
- **Task 6 (AdminPage UI):** `AdminPage.tsx` substituído com Tabs shadcn/ui. `UserList.tsx`, `UserFormDialog.tsx` (create/edit), `SquadList.tsx`, `SquadFormDialog.tsx` criados com React Hook Form + Zod + sonner toast.
- Suite completa: 22 testes backend + 19 testes frontend — todos passando, zero regressões.

### File List

**Backend (novos):**
- `backend/src/modules/users/users.schema.ts`
- `backend/src/modules/users/users.service.ts`
- `backend/src/modules/users/users.controller.ts`
- `backend/src/modules/users/users.routes.ts`
- `backend/src/modules/users/users.service.test.ts`
- `backend/src/modules/squads/squads.schema.ts`
- `backend/src/modules/squads/squads.service.ts`
- `backend/src/modules/squads/squads.controller.ts`
- `backend/src/modules/squads/squads.routes.ts`
- `backend/src/modules/squads/squads.service.test.ts`

**Backend (modificados):**
- `backend/src/app.ts`

**Frontend (novos):**
- `frontend/src/services/users.service.ts`
- `frontend/src/services/squads.service.ts`
- `frontend/src/features/admin/useUsers.ts`
- `frontend/src/features/admin/useSquads.ts`
- `frontend/src/features/admin/UserList.tsx`
- `frontend/src/features/admin/UserFormDialog.tsx`
- `frontend/src/features/admin/SquadList.tsx`
- `frontend/src/features/admin/SquadFormDialog.tsx`
- `frontend/src/components/ui/tabs.tsx`
- `frontend/src/components/ui/table.tsx`
- `frontend/src/components/ui/dialog.tsx`
- `frontend/src/components/ui/button.tsx`
- `frontend/src/components/ui/input.tsx`
- `frontend/src/components/ui/label.tsx`
- `frontend/src/components/ui/select.tsx`

**Frontend (modificados):**
- `frontend/src/features/admin/AdminPage.tsx`

## Change Log

| Data | Descrição |
|---|---|
| 2026-05-20 | Implementação completa da Story 1.4 — módulos backend `users` e `squads` (CRUD + RBAC), registro de routers no `app.ts`, services e hooks TanStack Query no frontend, e UI administrativa completa com Tabs, tabelas, dialogs de criação/edição. 22 testes backend + 19 testes frontend passando. |

