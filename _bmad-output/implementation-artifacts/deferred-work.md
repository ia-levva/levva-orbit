# Deferred Work

## Deferred from: code review of 1-2-autenticacao-de-usuario (2026-05-19)

- **Refresh tokens não revogados no servidor** — logout apenas remove o cookie; token permanece válido por até 7 dias após logout. Requer token blocklist (Redis ou similar). Priorizar em hardening de segurança.
- **Sem interceptor Axios para refresh automático** — `accessToken` expira em 15 min sem recuperação silenciosa. Responsabilidade explícita da Story 1.3 (interceptors Axios + ProtectedRoute).
- **Estado Zustand perdido no reload de página** — `isAuthenticated` volta a `false` no reload mesmo com cookie de refresh válido. Responsabilidade da Story 1.3 (silent refresh no mount).
- **`logoutMutation.mutateAsync` relança erros nos call sites** — componentes que chamam `logout()` precisam de try/catch ou error boundary. Gerenciar na Story 1.3 junto com navegação pós-logout.
- **Rate limiter in-memory ineficaz em multi-instância** — em deploy com múltiplas réplicas, o limite efetivo é `10 × N` por janela. Substituir por `express-rate-limit` com Redis store ao adicionar infraestrutura de cache.
- **Shared `JWT_SECRET` entre access e refresh token** — spec 1.2 documenta explicitamente como compromisso MVP. Migrar para `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` separados em story de hardening de segurança.

## Deferred from: code review of 1-4-gestao-administrativa-de-usuarios-e-squads (2026-05-21)

- **Testes de serviço verificam P2002/P2025 brutos, não mapeamento HTTP** — `users.service.test.ts` e `squads.service.test.ts` validam apenas que o erro Prisma propaga; nenhum teste em nível de controller/integração verifica `HTTP 409 + { code: 'CONFLICT' }`. Gap de cobertura real, mas o mapeamento já está no errorHandler compartilhado.
- **Sem guarda de último admin em `updateUser`** — `PUT /users/:userId` com `{ role: "COLLABORATOR" }` no único admin cria estado sem administradores, bloqueando todos os endpoints admin-only. Adicionar validação business em story de hardening.
- **Race condition de paginação — `$transaction` READ COMMITTED** — sob inserção/deleção concorrente entre os dois statements da transação, `meta.total` pode divergir de `data.length`. Usar `REPEATABLE READ` ou aceitar como trade-off de performance em story de otimização.
- **Controller re-processa params já validados pelo middleware** — `users.controller.ts` e `squads.controller.ts` aplicam `Math.max/min/Number` em valores que o `validate` middleware já coerceu via Zod. Redundante mas não incorreto. Limpar em refactor.
- **`squadsService` sem projeção `select` explícita** — inconsistente com `usersService` (que usa `USER_SELECT`). Nenhum campo sensível atual, mas padrão fragiliza contra adição futura de campos internos. Adicionar `SQUAD_SELECT` em refactor.
- **Sem controles de paginação na UI** — `useUsers` e `useSquads` chamados com `page=1, pageSize=20` fixos; listas com >20 registros são silenciosamente truncadas. Implementar paginação UI em story dedicada de UX administrativa.
- **`useEffect` em `UserFormDialog` sem `editForm`/`createForm` nas deps** — react-hook-form usa refs estáveis então é seguro hoje, mas viola `exhaustive-deps`. Adicionar à lista de `// eslint-disable-next-line` ou refatorar para `useCallback` em story de qualidade.

## Deferred from: code review of 1-3-shell-autenticado-com-controle-de-acesso-por-papel (2026-05-19)

- **Mesmo `JWT_SECRET` para access e refresh tokens** — reforço do item anterior; audience claims mitigam, mas não substituem secrets distintos. Tratar em story de hardening.
- **`LoginPage` ignora `state.from` do ProtectedRoute** — ProtectedRoute salva a localização anterior em `state.from`, mas o redirect pós-login sempre vai para `getDashboardRoute(role)`. Implementar redirect-back em story futura de UX.
- **`window.location.href` em falha de refresh causa reload completo** — para session expiry isso é aceitável; se quiser evitar flicker, substituir por `router.navigate('/login')` usando a instância exportada do router.
- **`ErrorBoundary` sem `componentDidCatch` para logging/telemetria** — erros de render são engolidos silenciosamente. Adicionar integração com Sentry ou similar em story de observabilidade.

## Deferred from: code review of 1-5-associacao-de-contexto-de-squad (2026-05-26)

- **Sem índices em `audit_events`** — colunas `entity_type`, `entity_id`, `actor_id`, `created_at` sem indexação; consultas de auditoria farão full table scan à medida que a tabela cresce. Criar migration dedicada em story de performance/hardening.
- **`actor_id` em `audit_events` sem FK para `users`** — referência soft; usuários deletados deixam registros de auditoria sem ator rastreável. Decisão de design (audit logs imutáveis tipicamente evitam FK); registrar como trade-off consciente.
- **Sem endpoint DELETE para memberships** — membros podem ser adicionados mas não removidos via API. Adicionar `DELETE /:squadId/memberships/:membershipId` com controle ADMIN e audit event em story futura.
- **Controller `list` re-processa `page`/`pageSize` após validate middleware** — `squads.controller.ts` aplica `Math.max/min/Number` em valores já coercidos pelo Zod. Redundante; limpar em refactor de qualidade junto com `users.controller.ts`.
- **`useUsers(1, 200)` hardcoded no dropdown de membership** — usuários além de 200 ficam invisíveis. Implementar busca server-side por nome ou paginação no select em story de UX administrativa.
- **`useEffect` em `MembershipFormDialog` com `createForm`/`editForm` faltando nas deps** — react-hook-form usa refs estáveis (baixo risco em prática), mas viola `exhaustive-deps`. Resolver junto com o mesmo padrão em `UserFormDialog`.
- **Tipos de auth em `frontend/src/types/index.ts` adicionados em story errada** — `LoginRequest`, `AuthUser`, `LoginResponse`, `RefreshResponse` são dívida da story 1.2. Sem impacto funcional; documentar no backlog de dívida técnica.
- **`$transaction` para dois reads independentes em `listSquads`** — sem benefício de isolamento real; o mesmo padrão existe em `listUsers`. Remover em refactor para clareza.
- **Teste de CONFLICT valida P2002 no nível de serviço, sem cobertura HTTP 409** — `squads.service.test.ts` verifica apenas propagação; nenhum teste de integração confirma `HTTP 409 + { code: 'CONFLICT' }`. Gap já documentado em deferred de 1-4.
