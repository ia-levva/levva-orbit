---
stepsCompleted:
  - step-01-init
  - step-02-context
  - step-03-starter
  - step-04-decisions
  - step-05-patterns
  - step-06-structure
  - step-07-validation
  - step-08-complete
inputDocuments:
  - generated_artifacts/Brief Executivo — Levva Orbit.md
  - _bmad-output/planning-artifacts/prd.md
workflowType: 'architecture'
project_name: 'Levva Orbit'
user_name: 'Marcelo Pinheiro'
date: '2026-05-15'
lastStep: 8
status: 'complete'
completedAt: '2026-05-15'
---

# Architecture Decision Document — Levva Orbit

**Autor:** Marcelo Pinheiro
**Data:** 2026-05-15

---

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**

O PRD define 36 requisitos funcionais organizados em 7 categorias, cobrindo o ciclo completo de onboarding de colaboradores em squads estratégicos:

| Categoria | Requisitos | Implicação Arquitetural Principal |
|---|---|---|
| Gestão de Usuário e Contexto | FR1–FR5 | RBAC com 4 papéis; associação usuário-squad-jornada |
| Orquestração de Jornada | FR6–FR11 | Máquina de estado para jornadas; recálculo de status |
| Pendências e Desbloqueio | FR12–FR16 | Entidade pendência com ciclo de vida e sinalização de risco |
| Recomendações Explicáveis | FR17–FR22 | Modelo de recomendação com tipo, fonte, justificativa e revisão humana |
| Prontidão e Visibilidade | FR23–FR27 | Cálculo de status de prontidão com critérios versionados |
| Governança, Auditoria e Suporte | FR28–FR32 | Trilha auditável append-only; versionamento de regras |
| Integração Operacional | FR33–FR36 | API REST para ingestão de dados com validação de schema e idempotência |

**Non-Functional Requirements:**

| Área | Requisitos | Implicação Arquitetural |
|---|---|---|
| Performance | NFR1–NFR3 | Tela autenticada ≤ 2,5s; ações críticas ≤ 1s; consultas de squad ≤ 2s |
| Segurança | NFR4–NFR7 | TLS em trânsito; dados em repouso criptografados; trilha auditável |
| Escalabilidade | NFR8–NFR9 | Suporte a 10× usuários; arquitetura expansível sem reescrita |
| Acessibilidade | NFR10–NFR12 | WCAG 2.1 AA nos fluxos críticos |
| Integração | NFR13–NFR15 | Validação de schema; idempotência; recuperação de falhas |

**Scale & Complexity:**

- Primary domain: web_app full-stack
- Complexity level: medium
- Project context: greenfield
- Architectural components estimados: ~12 módulos de domínio

### Technical Constraints & Dependencies

- Aplicação interna autenticada — sem necessidade de SEO
- Desktop-first com responsividade mínima para tablet/notebook
- Suporte a Chrome e Edge (versões correntes); Firefox moderno como secundário
- Sem integrações com software de terceiros no MVP
- Autenticação interna à aplicação (sem provedores OAuth externos)
- Setup completo gerenciado por Docker Compose
- Stack definida: React + shadcn/ui + Tailwind (frontend), Node.js + Express.js (backend), PostgreSQL (banco de dados)

### Cross-Cutting Concerns Identified

1. **Autenticação e Autorização** — todas as rotas protegidas; RBAC por papel de usuário
2. **Auditoria** — eventos críticos registrados em todas as operações sensíveis
3. **Explicabilidade** — 100% das recomendações com tipo, fonte e justificativa
4. **Validação de Dados** — validação de schema em toda fronteira de entrada
5. **Tratamento de Erros** — padrão consistente em toda a API e interface
6. **Rastreabilidade de Estado** — máquina de estado explícita para jornadas e pendências

---

## Foundation Technology Stack

### Stack Decisions

A stack foi definida pelo usuário. As decisões complementares seguiram o critério da escolha mais simples.

| Camada | Tecnologia | Versão | Justificativa |
|---|---|---|---|
| Frontend — Framework | React | 18.x | Definido pelo usuário |
| Frontend — Build | Vite | 6.x | Padrão mais simples para React SPA |
| Frontend — Linguagem | TypeScript | 5.x | Segurança de tipos; padrão de mercado |
| Frontend — UI Components | shadcn/ui | latest | Definido pelo usuário |
| Frontend — Estilização | Tailwind CSS | 4.x | Definido pelo usuário |
| Frontend — Roteamento | React Router | 6.x | Solução padrão para React SPA |
| Frontend — Server State | TanStack Query | 5.x | Solução mais simples para cache/fetch de dados do servidor |
| Frontend — Auth State | Zustand | 5.x | State management mínimo para estado de autenticação |
| Frontend — HTTP Client | Axios | 1.x | Interceptors para token refresh; simples de configurar |
| Frontend — Forms | React Hook Form + Zod | 7.x / 3.x | Validação e formulários sem overhead |
| Backend — Runtime | Node.js | 22 LTS | Definido pelo usuário |
| Backend — Framework | Express.js | 5.x | Definido pelo usuário |
| Backend — Linguagem | TypeScript | 5.x | Consistência com frontend; type safety |
| Backend — ORM | Prisma | 6.x | ORM mais simples para TypeScript + PostgreSQL |
| Backend — Validação | Zod | 3.x | Compartilhamento de schemas com frontend |
| Backend — Senhas | bcryptjs | 2.x | Hashing seguro sem dependência nativa |
| Backend — JWT | jsonwebtoken | 9.x | JWT simples e maduro |
| Backend — Logging | pino | 9.x | Logging estruturado de baixo overhead |
| Banco de Dados | PostgreSQL | 16 | Definido pelo usuário |
| Infraestrutura | Docker Compose | v2 | Orquestração de todos os serviços incluindo integração front-backend |
| Servidor HTTP (prod) | nginx | 1.27-alpine | Serve frontend estático e proxy para /api |

### Decisões Não Incluídas no MVP

- Redis / cache distribuído — não necessário para escala do MVP
- Message queues / eventos assíncronos — complexidade desnecessária
- CDN — aplicação interna
- CI/CD pipeline automatizado — fora do escopo de MVP
- Monitoramento de APM (Datadog, Sentry) — pode ser adicionado posteriormente

---

## Core Architectural Decisions

### Decision Priority Analysis

**Decisões Críticas (Bloqueiam Implementação):**

1. Arquitetura do sistema: monolito simples com separação frontend/backend
2. Modelo de autenticação: JWT com refresh token via httpOnly cookie
3. Modelo de autorização: RBAC com 4 papéis
4. Design da API: REST com prefixo `/api/v1`
5. Schema do banco de dados: Prisma schema como fonte única de verdade

**Decisões Importantes (Moldam Arquitetura):**

1. ORM: Prisma (migrations automáticas, type-safety)
2. Validação: Zod em todas as fronteiras de entrada
3. Tratamento de erros: middleware centralizado no Express
4. State management: TanStack Query para server state, Zustand para auth

**Decisões Diferidas (Pós-MVP):**

- Multi-tenancy — aplicação inicia com contexto de uma organização
- Real-time updates (WebSocket) — status pode ser obtido por polling simples
- Full-text search — busca básica via Prisma/SQL é suficiente no MVP

### Data Architecture

**Banco de Dados: PostgreSQL 16**

- ORM: Prisma 6.x com TypeScript
- Migrations gerenciadas via `prisma migrate` — fonte única de verdade para schema
- Conexão única por instância backend; pool gerenciado pelo Prisma
- Dados em repouso: volumes Docker persistidos; backup fora do escopo do MVP
- Soft-delete não utilizado por padrão — auditoria via `AuditEvent` para rastreabilidade

**Schema Central (entidades principais):**

```
users                  — usuários com papéis (NEW_COLLABORATOR, DELIVERY_LEADER, DHO, ADMIN)
squads                 — squads/times
squad_memberships      — associação usuário-squad com papel no squad
onboarding_journeys    — jornada de onboarding por usuário+squad
step_templates         — templates de passos de jornada com criticidade e dependências
journey_steps          — instâncias de passos vinculadas a uma jornada
pending_items          — pendências com tipo, criticidade, responsável e status
recommendations        — recomendações com tipo, fonte, justificativa e versionamento
human_reviews          — registro de revisões humanas em pontos sensíveis
readiness_events       — histórico de status de prontidão por jornada
audit_events           — trilha auditável append-only de eventos críticos
```

### Authentication & Security

**Modelo de Autenticação: JWT Interno**

- Login por email + senha; senha armazenada como hash bcrypt (rounds: 12)
- Access token: JWT de curta duração (15 minutos), payload contém `userId` e `role`
- Refresh token: JWT de longa duração (7 dias), armazenado em httpOnly cookie (SameSite=Strict, Secure em produção)
- Renovação silenciosa: frontend renova access token automaticamente via interceptor Axios quando receber 401
- Logout invalida refresh token via remoção do cookie; sem blacklist de tokens no MVP

**Modelo de Autorização: RBAC por Papel**

| Papel | Acesso |
|---|---|
| `NEW_COLLABORATOR` | Própria jornada e pendências; visualização de recomendações |
| `DELIVERY_LEADER` | Visão de status por squad; intervenção em pendências críticas |
| `DHO` | Gestão de regras, orientações e trilha de auditoria; revisão humana |
| `ADMIN` | Acesso total; gestão de usuários e squads |

- Autorização implementada como middleware no Express (`authorize(roles)`)
- Queries do Prisma sempre filtradas por `userId` ou `squadId` quando aplicável (row-level security em código)

**Segurança de Transporte:**

- HTTPS/TLS terminado no nginx em produção
- CORS configurado no Express para `FRONTEND_URL` definida via variável de ambiente
- Helmet.js para headers HTTP de segurança
- Rate limiting no Express (`express-rate-limit`) em rotas de autenticação

### API & Communication Patterns

**Design da API: REST**

- Prefixo: `/api/v1`
- Recursos em substantivos plurais, kebab-case: `/api/v1/onboarding-journeys`
- IDs como UUIDs no path: `/api/v1/journeys/:journeyId`
- Versionamento explícito na URL (não em headers)
- Documentação: não gerada automaticamente no MVP; arquitetura autodescritiva por convenção

**Comunicação Frontend → Backend:**

- Axios com baseURL configurado por variável de ambiente `VITE_API_URL`
- Em desenvolvimento: `http://localhost:3001/api/v1`
- Em produção: `/api/v1` (nginx faz proxy de `/api` para o backend)
- Interceptors Axios gerenciam token refresh e logout automático por 401 persistente

### Frontend Architecture

**Estrutura: SPA com Roteamento Client-Side**

- React Router v6 com layout aninhado para área autenticada
- Rotas protegidas via componente `<ProtectedRoute>` que verifica estado de autenticação Zustand
- Lazy loading de páginas via `React.lazy` para otimização de bundle

**Server State: TanStack Query v5**

- Todas as chamadas à API gerenciadas como queries/mutations do TanStack Query
- Cache automático; revalidação em foco de janela desabilitada (comportamento corporativo)
- Invalidação de cache por mutation em padrão otimista somente quando seguro

**UI State: Zustand v5**

- Store mínima para estado de autenticação (`user`, `isAuthenticated`, `setUser`, `logout`)
- Estado de UI local (modais, formulários) gerenciado com `useState` diretamente

### Infrastructure & Deployment

**Docker Compose — Serviços:**

| Serviço | Imagem | Função |
|---|---|---|
| `db` | postgres:16-alpine | Banco de dados PostgreSQL |
| `backend` | build: ./backend | API REST Node.js/Express |
| `frontend` | build: ./frontend | nginx servindo SPA + proxy /api |

**Integração frontend-backend no Docker Compose:**

- Em produção: nginx serve o build estático do React e faz proxy reverso de `/api/*` para `backend:3001`
- Em desenvolvimento: frontend roda como Vite dev server (porta 5173), CORS habilitado no backend
- Rede Docker interna `app-network` isola os serviços do host; apenas nginx expõe porta 80

---

## Implementation Patterns & Consistency Rules

### Naming Patterns

**Banco de Dados (Prisma Schema):**

- Nomes de modelos: PascalCase singular (`User`, `OnboardingJourney`, `PendingItem`)
- Nomes de tabelas geradas: snake_case plural (`users`, `onboarding_journeys`, `pending_items`)
- Colunas: camelCase no schema Prisma → snake_case no banco (`createdAt` → `created_at`)
- Foreign keys: `{modelName}Id` em camelCase (`userId`, `journeyId`)
- Enums: SCREAMING_SNAKE_CASE (`NEW_COLLABORATOR`, `AT_RISK`, `CRITICAL`)

**API (Express):**

- Endpoints: `/api/v1/{recurso-plural-kebab-case}`
- Parâmetros de rota: `:camelCaseId` (`:journeyId`, `:stepId`)
- Query parameters: camelCase (`?pageSize=20&sortBy=createdAt`)
- Nenhum verbo em URLs (errado: `/api/v1/journeys/calculate-readiness` → certo: `POST /api/v1/journeys/:id/readiness`)

**Código TypeScript (Backend):**

- Arquivos: `{recurso}.{tipo}.ts` em camelCase (`auth.service.ts`, `journeys.controller.ts`)
- Classes/Interfaces/Types: PascalCase (`JourneyService`, `CreateJourneyDto`)
- Funções/variáveis: camelCase (`getUserById`, `journeyStatus`)
- Constantes globais: SCREAMING_SNAKE_CASE (`JWT_EXPIRES_IN`, `MAX_PAGE_SIZE`)

**Código TypeScript (Frontend):**

- Componentes: PascalCase (`JourneyStepCard.tsx`, `ReadinessBadge.tsx`)
- Hooks: prefixo `use` + camelCase (`useJourney.ts`, `usePendingItems.ts`)
- Services: `{recurso}.service.ts` em camelCase
- Arquivos de store: `{domínio}Store.ts` (`authStore.ts`)
- Diretórios de feature: kebab-case (`pending-items/`, `onboarding/`)

### API Response Format

**Resposta de Sucesso — Recurso Único:**

```json
{
  "data": {
    "id": "uuid",
    "...": "propriedades do recurso"
  }
}
```

**Resposta de Sucesso — Coleção:**

```json
{
  "data": [...],
  "meta": {
    "total": 42,
    "page": 1,
    "pageSize": 20
  }
}
```

**Resposta de Erro:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Mensagem legível em português",
    "details": { "field": "email", "issue": "Email inválido" }
  }
}
```

**Códigos de Erro Padronizados:**

| Código | HTTP Status | Uso |
|---|---|---|
| `AUTH_REQUIRED` | 401 | Token ausente ou expirado |
| `FORBIDDEN` | 403 | Permissão insuficiente |
| `NOT_FOUND` | 404 | Recurso não encontrado |
| `VALIDATION_ERROR` | 400 | Schema de entrada inválido |
| `CONFLICT` | 409 | Conflito de estado (ex: jornada já existe) |
| `INTERNAL_ERROR` | 500 | Erro inesperado do servidor |

### HTTP Status Codes

- `200 OK` — GET e PUT bem-sucedidos
- `201 Created` — POST bem-sucedido com recurso criado (retorna recurso no body)
- `204 No Content` — DELETE bem-sucedido (sem body)
- `400 Bad Request` — Validação Zod falhou
- `401 Unauthorized` — Token ausente/inválido/expirado
- `403 Forbidden` — Usuário autenticado sem permissão
- `404 Not Found` — Recurso não existe
- `409 Conflict` — Estado conflitante
- `500 Internal Server Error` — Erro não tratado

### Data Formats

- Datas: ISO 8601 com timezone (`2026-05-15T10:30:00.000Z`)
- UUIDs: lowercase com hífens (`550e8400-e29b-41d4-a716-446655440000`)
- Booleanos: `true`/`false` (nunca `1`/`0`)
- Paginação: offset-based via `?page=1&pageSize=20`; default pageSize: 20; máximo: 100
- JSON fields: camelCase nas respostas da API

### Module Structure (Backend)

Cada módulo de domínio segue estrutura fixa:

```
modules/{recurso}/
  {recurso}.routes.ts      — definição de rotas Express + middlewares
  {recurso}.controller.ts  — funções de handler (req/res); delega para service
  {recurso}.service.ts     — lógica de negócio; usa Prisma diretamente
  {recurso}.schema.ts      — schemas Zod para validação de entrada
  {recurso}.types.ts       — tipos TypeScript adicionais do módulo (opcional)
```

**Regras do módulo:**

- Controllers nunca acessam Prisma diretamente — delegam para service
- Services nunca acessam `req`/`res` — recebem apenas dados de entrada
- Schemas Zod são reutilizados em controller e em testes
- Nenhum módulo importa de outro módulo diretamente — passam por services exportados

### Error Handling Patterns

**Backend:**

- Classe `AppError` para erros de negócio conhecidos: `throw new AppError('NOT_FOUND', 'Jornada não encontrada', 404)`
- Middleware `errorHandler` centralizado no `app.ts` captura todos os erros
- Erros Zod são convertidos para `VALIDATION_ERROR` pelo middleware
- Erros Prisma (`P2002`, `P2025`) são mapeados para `CONFLICT`/`NOT_FOUND`
- Erros não tratados retornam `INTERNAL_ERROR` sem vazar stack trace em produção

**Frontend:**

- TanStack Query captura erros de mutation/query automaticamente
- Componente `ErrorBoundary` envolve a área autenticada
- Toast notifications (shadcn/ui Toaster) para erros de ação do usuário
- Erros 401 disparam logout automático via interceptor Axios

### Test Patterns

- Testes co-localizados: `{arquivo}.test.ts` no mesmo diretório do arquivo testado
- Framework: Vitest (frontend e backend)
- Backend: testes unitários de service com Prisma mockado via `vitest.mock`
- Frontend: testes de componente com Testing Library + MSW para mock de API
- Nenhum teste de banco real no MVP (sem test containers)

### Audit Pattern

Todo evento crítico de negócio é registrado na tabela `audit_events`:

```typescript
// Padrão de chamada em services
await prisma.auditEvent.create({
  data: {
    entityType: 'OnboardingJourney',
    entityId: journey.id,
    action: 'STATUS_CHANGED',
    actorId: currentUser.id,
    payload: { from: 'ONBOARDING', to: 'AT_RISK' }
  }
})
```

Audit events são append-only — nunca atualizados ou deletados.

---

## Project Structure & Boundaries

### Requirements to Architecture Mapping

| Categoria FR | Módulo Backend | Feature Frontend |
|---|---|---|
| Gestão de Usuário e Contexto | `users`, `squads` | `auth`, `profile` |
| Orquestração de Jornada | `journeys`, `journey-steps` | `onboarding` |
| Pendências e Desbloqueio | `pending-items` | `pending-items` |
| Recomendações Explicáveis | `recommendations` | `onboarding` (embedded) |
| Prontidão e Visibilidade | `readiness` | `readiness`, `leadership` |
| Governança, Auditoria e Suporte | `governance` | `governance` |
| Integração Operacional | `integration` (rotas dedicadas) | N/A (API only) |

### Complete Project Directory Structure

```
levva-orbit/
├── docker-compose.yml              # Produção: db + backend + frontend(nginx)
├── docker-compose.dev.yml          # Dev: substitui frontend por Vite, adiciona volumes
├── .env.example                    # Template de variáveis de ambiente raiz
├── README.md
│
├── frontend/
│   ├── Dockerfile                  # Build multi-stage: node(build) → nginx(serve)
│   ├── nginx.conf                  # Serve SPA + proxy /api → backend:3001
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── components.json             # Configuração do shadcn/ui
│   ├── index.html
│   ├── .env.example                # VITE_API_URL
│   └── src/
│       ├── main.tsx
│       ├── App.tsx                 # Provider wrapper + RouterProvider
│       ├── router/
│       │   └── index.tsx           # Definição de todas as rotas + ProtectedRoute
│       ├── components/
│       │   ├── ui/                 # Componentes gerados pelo shadcn/ui (Button, Card, etc.)
│       │   ├── layout/
│       │   │   ├── AppLayout.tsx   # Shell autenticado: Sidebar + Header + Outlet
│       │   │   ├── Sidebar.tsx
│       │   │   └── Header.tsx
│       │   └── shared/
│       │       ├── StatusBadge.tsx         # Badge de JourneyStatus
│       │       ├── CriticalityBadge.tsx    # Badge de Criticality
│       │       ├── RecommendationCard.tsx  # Card de recomendação com tipo+fonte+justificativa
│       │       ├── ErrorBoundary.tsx
│       │       └── LoadingSpinner.tsx
│       ├── features/
│       │   ├── auth/
│       │   │   ├── LoginPage.tsx
│       │   │   ├── authStore.ts            # Zustand: { user, isAuthenticated }
│       │   │   └── useAuth.ts              # Hook que expõe authStore + login/logout
│       │   ├── onboarding/
│       │   │   ├── JourneyPage.tsx         # Visão principal da jornada do colaborador
│       │   │   ├── StepList.tsx            # Lista de passos ordenados por criticidade
│       │   │   ├── StepCard.tsx            # Card de passo com status + recomendações
│       │   │   ├── ExceptionModal.tsx      # Modal para registrar exceção com justificativa
│       │   │   └── useJourney.ts           # Query: GET /api/v1/journeys/:id
│       │   ├── pending-items/
│       │   │   ├── PendingItemsPage.tsx
│       │   │   ├── PendingItemCard.tsx
│       │   │   ├── ReclassifyModal.tsx
│       │   │   └── usePendingItems.ts      # Query: GET /api/v1/pending-items
│       │   ├── readiness/
│       │   │   ├── ReadinessWidget.tsx     # Widget de status de prontidão
│       │   │   └── useReadiness.ts         # Query: GET /api/v1/journeys/:id/readiness
│       │   ├── leadership/
│       │   │   ├── TeamOverviewPage.tsx    # Visão de liderança: grid de status por pessoa
│       │   │   ├── PersonStatusCard.tsx
│       │   │   └── useTeamStatus.ts        # Query: GET /api/v1/squads/:id/readiness
│       │   └── governance/
│       │       ├── AuditPage.tsx           # Trilha de auditoria para DHO
│       │       ├── RuleManagementPage.tsx  # Gestão de regras e orientações
│       │       ├── HumanReviewPage.tsx     # Fila de revisão humana
│       │       └── useGovernance.ts
│       ├── hooks/
│       │   └── useDebounce.ts
│       ├── services/
│       │   ├── api.ts                      # Instância Axios + interceptors (token refresh)
│       │   ├── auth.service.ts
│       │   ├── journeys.service.ts
│       │   ├── pending-items.service.ts
│       │   ├── readiness.service.ts
│       │   └── governance.service.ts
│       ├── lib/
│       │   └── utils.ts                    # cn() + formatDate + formatStatus
│       └── types/
│           └── index.ts                    # Tipos compartilhados do domínio (DTOs de resposta)
│
└── backend/
    ├── Dockerfile                          # Build: node:22-alpine; produção sem devDependencies
    ├── package.json
    ├── tsconfig.json
    ├── .env.example                        # DATABASE_URL, JWT_SECRET, PORT, NODE_ENV, FRONTEND_URL
    ├── prisma/
    │   ├── schema.prisma                   # Schema fonte de verdade
    │   └── migrations/                     # Migrations geradas pelo prisma migrate
    └── src/
        ├── server.ts                       # Cria e inicia o servidor HTTP (listen)
        ├── app.ts                          # Cria Express app; registra middlewares e routers
        ├── config/
        │   └── index.ts                    # Lê e valida variáveis de ambiente via Zod
        ├── middleware/
        │   ├── auth.middleware.ts          # Valida Bearer token JWT; popula req.user
        │   ├── authorize.middleware.ts     # Verifica papel do usuário: authorize(['DHO', 'ADMIN'])
        │   ├── error.middleware.ts         # Converte AppError e erros Prisma/Zod para resposta JSON
        │   └── validate.middleware.ts      # Valida req.body/params/query com schema Zod
        ├── modules/
        │   ├── auth/
        │   │   ├── auth.routes.ts          # POST /auth/login, POST /auth/refresh, POST /auth/logout
        │   │   ├── auth.controller.ts
        │   │   ├── auth.service.ts
        │   │   └── auth.schema.ts          # LoginDto Zod schema
        │   ├── users/
        │   │   ├── users.routes.ts         # GET /users, POST /users, GET /users/:id, PUT /users/:id
        │   │   ├── users.controller.ts
        │   │   ├── users.service.ts
        │   │   └── users.schema.ts
        │   ├── squads/
        │   │   ├── squads.routes.ts
        │   │   ├── squads.controller.ts
        │   │   ├── squads.service.ts
        │   │   └── squads.schema.ts
        │   ├── journeys/
        │   │   ├── journeys.routes.ts      # GET/POST /journeys, GET /journeys/:id, etc.
        │   │   ├── journeys.controller.ts
        │   │   ├── journeys.service.ts     # Inclui lógica de recálculo de status
        │   │   └── journeys.schema.ts
        │   ├── journey-steps/
        │   │   ├── journey-steps.routes.ts # PUT /journey-steps/:id/complete, /exception
        │   │   ├── journey-steps.controller.ts
        │   │   ├── journey-steps.service.ts
        │   │   └── journey-steps.schema.ts
        │   ├── pending-items/
        │   │   ├── pending-items.routes.ts
        │   │   ├── pending-items.controller.ts
        │   │   ├── pending-items.service.ts
        │   │   └── pending-items.schema.ts
        │   ├── recommendations/
        │   │   ├── recommendations.routes.ts
        │   │   ├── recommendations.controller.ts
        │   │   ├── recommendations.service.ts
        │   │   └── recommendations.schema.ts
        │   ├── readiness/
        │   │   ├── readiness.routes.ts     # GET /journeys/:id/readiness, PUT /readiness-criteria
        │   │   ├── readiness.controller.ts
        │   │   ├── readiness.service.ts    # Lógica de cálculo de prontidão
        │   │   └── readiness.schema.ts
        │   └── governance/
        │       ├── governance.routes.ts    # GET /audit-events, POST /human-reviews, GET /rules
        │       ├── governance.controller.ts
        │       ├── governance.service.ts
        │       └── governance.schema.ts
        ├── lib/
        │   ├── prisma.ts                   # Singleton do PrismaClient
        │   ├── jwt.ts                      # signAccessToken, signRefreshToken, verifyToken
        │   ├── errors.ts                   # Classe AppError + mapa de erros Prisma
        │   └── audit.ts                    # Helper createAuditEvent(prisma, data)
        └── types/
            └── index.ts                    # Extensão do Request Express (req.user), enums
```

### Docker Compose — Configuração Completa

**`docker-compose.yml` (Produção):**

```yaml
services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: levva_orbit
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - app-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d levva_orbit"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: unless-stopped
    environment:
      DATABASE_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/levva_orbit
      JWT_SECRET: ${JWT_SECRET}
      PORT: 3001
      NODE_ENV: production
      FRONTEND_URL: http://frontend
    depends_on:
      db:
        condition: service_healthy
    networks:
      - app-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    restart: unless-stopped
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - app-network

networks:
  app-network:

volumes:
  postgres_data:
```

**`docker-compose.dev.yml` (Desenvolvimento — usar com `docker compose -f docker-compose.yml -f docker-compose.dev.yml up`):**

```yaml
services:
  db:
    ports:
      - "5432:5432"

  backend:
    build:
      context: ./backend
      target: dev
    environment:
      NODE_ENV: development
      FRONTEND_URL: http://localhost:5173
    ports:
      - "3001:3001"
    volumes:
      - ./backend/src:/app/src
      - ./backend/prisma:/app/prisma

  frontend:
    build:
      context: ./frontend
      target: dev
    ports:
      - "5173:5173"
    environment:
      VITE_API_URL: http://localhost:3001
    volumes:
      - ./frontend/src:/app/src
```

**`frontend/nginx.conf` (proxy /api → backend):**

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        proxy_pass http://backend:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Prisma Schema Principal

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  NEW_COLLABORATOR
  DELIVERY_LEADER
  DHO
  ADMIN
}

enum JourneyStatus {
  ONBOARDING
  AT_RISK
  BLOCKED
  READY
}

enum StepStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  EXCEPTION
}

enum Criticality {
  CRITICAL
  HIGH
  MEDIUM
  LOW
}

enum PendingStatus {
  OPEN
  IN_PROGRESS
  RESOLVED
  WAIVED
}

enum RecommendationType {
  RULE
  GUIDANCE
  SUGGESTION
}

model User {
  id           String   @id @default(uuid())
  email        String   @unique
  name         String
  passwordHash String   @map("password_hash")
  role         UserRole
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  squadMemberships   SquadMembership[]
  journeys           OnboardingJourney[]
  responsibleItems   PendingItem[]
  humanReviews       HumanReview[]

  @@map("users")
}

model Squad {
  id        String   @id @default(uuid())
  name      String
  project   String?
  client    String?
  createdAt DateTime @default(now()) @map("created_at")

  memberships SquadMembership[]
  journeys    OnboardingJourney[]

  @@map("squads")
}

model SquadMembership {
  id          String   @id @default(uuid())
  userId      String   @map("user_id")
  squadId     String   @map("squad_id")
  roleInSquad String?  @map("role_in_squad")
  startDate   DateTime @default(now()) @map("start_date")

  user  User  @relation(fields: [userId], references: [id])
  squad Squad @relation(fields: [squadId], references: [id])

  @@map("squad_memberships")
}

model OnboardingJourney {
  id          String        @id @default(uuid())
  userId      String        @map("user_id")
  squadId     String        @map("squad_id")
  status      JourneyStatus @default(ONBOARDING)
  startedAt   DateTime      @default(now()) @map("started_at")
  completedAt DateTime?     @map("completed_at")

  user            User              @relation(fields: [userId], references: [id])
  squad           Squad             @relation(fields: [squadId], references: [id])
  steps           JourneyStep[]
  pendingItems    PendingItem[]
  readinessEvents ReadinessEvent[]

  @@map("onboarding_journeys")
}

model StepTemplate {
  id               String       @id @default(uuid())
  name             String
  description      String
  criticality      Criticality
  defaultOwnerRole UserRole?    @map("default_owner_role")
  orderIndex       Int          @map("order_index")
  dependsOnIds     String[]     @map("depends_on_ids")

  journeySteps    JourneyStep[]
  recommendations Recommendation[]

  @@map("step_templates")
}

model JourneyStep {
  id             String      @id @default(uuid())
  journeyId      String      @map("journey_id")
  stepTemplateId String      @map("step_template_id")
  status         StepStatus  @default(PENDING)
  completedAt    DateTime?   @map("completed_at")
  exceptionNote  String?     @map("exception_note")

  journey      OnboardingJourney @relation(fields: [journeyId], references: [id])
  stepTemplate StepTemplate      @relation(fields: [stepTemplateId], references: [id])
  humanReviews HumanReview[]

  @@map("journey_steps")
}

model PendingItem {
  id            String        @id @default(uuid())
  journeyId     String        @map("journey_id")
  title         String
  description   String?
  type          String
  criticality   Criticality
  status        PendingStatus @default(OPEN)
  responsibleId String?       @map("responsible_id")
  resolvedAt    DateTime?     @map("resolved_at")
  createdAt     DateTime      @default(now()) @map("created_at")

  journey     OnboardingJourney @relation(fields: [journeyId], references: [id])
  responsible User?             @relation(fields: [responsibleId], references: [id])

  @@map("pending_items")
}

model Recommendation {
  id             String             @id @default(uuid())
  stepTemplateId String?            @map("step_template_id")
  type           RecommendationType
  source         String
  justification  String
  content        String
  version        Int                @default(1)
  ownerId        String?            @map("owner_id")
  publishedAt    DateTime           @default(now()) @map("published_at")
  supersededAt   DateTime?          @map("superseded_at")

  stepTemplate StepTemplate? @relation(fields: [stepTemplateId], references: [id])
  humanReviews HumanReview[]

  @@map("recommendations")
}

model HumanReview {
  id               String   @id @default(uuid())
  reviewerId       String   @map("reviewer_id")
  journeyStepId    String?  @map("journey_step_id")
  recommendationId String?  @map("recommendation_id")
  decision         String
  justification    String
  createdAt        DateTime @default(now()) @map("created_at")

  reviewer       User            @relation(fields: [reviewerId], references: [id])
  journeyStep    JourneyStep?    @relation(fields: [journeyStepId], references: [id])
  recommendation Recommendation? @relation(fields: [recommendationId], references: [id])

  @@map("human_reviews")
}

model ReadinessEvent {
  id         String        @id @default(uuid())
  journeyId  String        @map("journey_id")
  status     JourneyStatus
  reason     String
  assessedAt DateTime      @default(now()) @map("assessed_at")

  journey OnboardingJourney @relation(fields: [journeyId], references: [id])

  @@map("readiness_events")
}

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

### API Routes Summary

```
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout

GET    /api/v1/users                         [ADMIN]
POST   /api/v1/users                         [ADMIN]
GET    /api/v1/users/:userId                 [ADMIN, próprio usuário]
PUT    /api/v1/users/:userId                 [ADMIN]

GET    /api/v1/squads                        [ADMIN, DELIVERY_LEADER]
POST   /api/v1/squads                        [ADMIN]
GET    /api/v1/squads/:squadId               [ADMIN, DELIVERY_LEADER]
GET    /api/v1/squads/:squadId/readiness     [DELIVERY_LEADER, DHO, ADMIN]

GET    /api/v1/journeys                      [NEW_COLLABORATOR: própria; LEADER+: filtro por squad]
POST   /api/v1/journeys                      [ADMIN, DHO]
GET    /api/v1/journeys/:journeyId           [próprio colaborador, LEADER+]
GET    /api/v1/journeys/:journeyId/readiness [próprio colaborador, LEADER+]

PUT    /api/v1/journey-steps/:stepId/complete    [NEW_COLLABORATOR]
PUT    /api/v1/journey-steps/:stepId/exception   [NEW_COLLABORATOR, DHO]

GET    /api/v1/pending-items                 [filtrado por journeyId ou squadId via query]
POST   /api/v1/pending-items                 [NEW_COLLABORATOR, DELIVERY_LEADER]
PUT    /api/v1/pending-items/:itemId         [responsável ou LEADER+]
PUT    /api/v1/pending-items/:itemId/reclassify [DELIVERY_LEADER, DHO, ADMIN]

GET    /api/v1/recommendations               [filtrado por stepTemplateId]
POST   /api/v1/recommendations               [DHO, ADMIN]
PUT    /api/v1/recommendations/:id           [DHO, ADMIN] — cria nova versão

GET    /api/v1/audit-events                  [DHO, ADMIN]
POST   /api/v1/human-reviews                 [DHO, ADMIN]
GET    /api/v1/human-reviews                 [DHO, ADMIN]

POST   /api/v1/integration/collaborators     [integração externa com API key]
POST   /api/v1/integration/pending-items     [integração externa com API key]
```

### Integration Boundaries

**Frontend → Backend:**

- Toda comunicação via HTTP REST através da instância Axios configurada em `services/api.ts`
- Nenhum acesso direto ao banco de dados pelo frontend
- Em produção: nginx roteia `/api/*` para backend; sem exposição direta do backend na rede pública

**Backend → Database:**

- Acesso exclusivamente via PrismaClient singleton em `lib/prisma.ts`
- Nenhuma query SQL raw (exceto migrations e eventuais índices específicos declarados no schema)

**Backend → Frontend (respostas):**

- Apenas JSON estruturado conforme padrão de resposta definido
- Sem server-side rendering; frontend é SPA pura

---

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**

Todas as decisões tecnológicas são compatíveis entre si. Prisma 6.x com TypeScript 5.x funciona com Node.js 22 LTS. Express 5.x é compatível com o ecossistema de middlewares utilizado. React 18.x com Vite 6.x e TanStack Query 5.x não apresentam conflitos. shadcn/ui com Tailwind CSS 4.x é a combinação canônica documentada. JWT via `jsonwebtoken` é compatível com Node.js 22. Docker Compose v2 suporta todas as funcionalidades utilizadas (healthcheck, depends_on, multi-stage build).

**Pattern Consistency:**

Os padrões de naming são consistentes entre banco de dados (snake_case via Prisma `@map`), API (camelCase JSON) e código TypeScript (camelCase/PascalCase). O formato de resposta da API é uniforme em todos os módulos. O padrão de módulo backend (`routes + controller + service + schema`) elimina ambiguidade de onde colocar cada responsabilidade.

**Structure Alignment:**

A estrutura de diretórios do frontend organiza por feature, garantindo coesão. A estrutura do backend organiza por módulo de domínio, alinhada com as categorias de FRs do PRD. Docker Compose separa claramente os serviços com rede interna, expondo apenas a porta 80 do nginx para o host.

### Requirements Coverage Validation ✅

**Functional Requirements:**

| Categoria | Cobertura |
|---|---|
| FR1–FR5 (Gestão de Usuário) | Módulos `users` + `squads`; RBAC via middleware `authorize` |
| FR6–FR11 (Orquestração de Jornada) | Módulo `journeys` + `journey-steps`; máquina de estado em `journeys.service.ts` |
| FR12–FR16 (Pendências) | Módulo `pending-items`; sinalização de risco no `readiness.service.ts` |
| FR17–FR22 (Recomendações Explicáveis) | Módulo `recommendations`; campos `type`, `source`, `justification` obrigatórios no schema |
| FR23–FR27 (Prontidão) | Módulo `readiness`; `ReadinessEvent` para histórico; critérios versionados |
| FR28–FR32 (Governança) | Módulo `governance`; `AuditEvent` append-only; versionamento de `Recommendation` |
| FR33–FR36 (Integração) | Rotas `/api/v1/integration/*`; validação Zod + idempotência por design |

**Non-Functional Requirements:**

| NFR | Cobertura |
|---|---|
| NFR1–NFR3 (Performance) | PostgreSQL 16 + índices Prisma; Vite bundle splitting; TanStack Query cache |
| NFR4–NFR7 (Segurança) | TLS no nginx; bcrypt; JWT httpOnly cookie; Helmet.js; auditoria completa |
| NFR8–NFR9 (Escalabilidade) | Prisma connection pool; estrutura modular expansível sem reescrita |
| NFR10–NFR12 (Acessibilidade) | shadcn/ui tem suporte nativo a WCAG 2.1 AA; navegação por teclado embutida |
| NFR13–NFR15 (Integração) | Zod schema validation; `CONFLICT`/`NOT_FOUND` para idempotência; erros explícitos |

### Implementation Readiness Validation ✅

- Stack definida com versões específicas — nenhum agente precisará escolher tecnologias
- Estrutura de diretórios completa e específica — nenhuma ambiguidade sobre onde criar arquivos
- Padrões de naming exaustivos — nenhum conflito de nomenclatura entre implementações
- Formato de API documentado — responses consistentes em todos os endpoints
- Schema Prisma completo — banco de dados totalmente definido antes da implementação
- Docker Compose documentado — ambiente reproduzível sem configuração manual

### Gap Analysis

**Gaps Intencionalmente Excluídos do MVP:**

- Estratégia de backup do PostgreSQL — operacional, fora do escopo técnico do MVP
- CI/CD pipeline — configuração de infraestrutura separada
- Monitoramento e alertas de produção — pós-MVP
- Estratégia de migração de dados de sistemas legados — não se aplica (greenfield)

---

## Next Steps

Com a arquitetura completa, o próximo passo recomendado é a criação dos **Epics e User Stories** com `bmad-create-epics-and-stories`, usando este documento como referência técnica para os critérios de aceite e as decisões de implementação.

Para começar a implementação diretamente, utilize `bmad-dev-story` com referência a este documento de arquitetura para garantir consistência entre todos os agentes de implementação.