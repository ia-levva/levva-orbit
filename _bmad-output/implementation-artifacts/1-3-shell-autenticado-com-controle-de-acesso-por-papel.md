# Story 1.3: Shell Autenticado com Controle de Acesso por Papel

Status: done

## Story

Como usuário autenticado,
quero ser direcionado à área correta da aplicação após o login com navegação adaptada ao meu papel,
para que eu acesse apenas as funcionalidades relevantes à minha responsabilidade.

## Acceptance Criteria

1. **[AC1 — Proteção de rotas]** Dado um usuário não autenticado, quando tenta acessar qualquer rota protegida, então é redirecionado para `/login`.

2. **[AC2 — Redirect pós-login por papel]** Dado login bem-sucedido, quando o frontend recebe o access token, então armazena no Zustand (`authStore`) e redireciona para o dashboard inicial correspondente ao papel:
   - `NEW_COLLABORATOR` → `/onboarding`
   - `DELIVERY_LEADER` → `/leadership`
   - `DHO` → `/governance`
   - `ADMIN` → `/admin`

3. **[AC3 — Interceptor Axios para renovação silenciosa]** Dado resposta HTTP 401 de uma chamada API, quando o interceptor Axios detecta o erro, então tenta renovar o token via `POST /api/v1/auth/refresh`; se renovado, reexecuta a requisição original; se falhar, faz logout automático e redireciona para `/login`.

4. **[AC4 — Sidebar por papel]** Dado papel `NEW_COLLABORATOR`, quando o app shell renderiza, então o Sidebar exibe apenas itens de navegação de onboarding; dado papel `DELIVERY_LEADER`, exibe itens de liderança; dado `DHO`, exibe itens de governança; dado `ADMIN`, exibe itens de governança e administração. *(AC corrigido em code review 2026-05-19: DHO acessa apenas `/governance`; acesso a `/admin` é restrito a `ADMIN`.)*

5. **[AC5 — Proteção por papel]** Dado acesso direto a uma rota restrita por papel, quando o usuário não possui o papel necessário, então é redirecionado ao dashboard inicial com mensagem de acesso não autorizado (toast).

## Tasks / Subtasks

- [x] **Task 1: Atualizar payload do access token (backend)** (AC: 2, 3)
  - [x] 1.1 Atualizar `backend/src/lib/jwt.ts` — adicionar `name: string` ao `AccessTokenPayload`
  - [x] 1.2 Atualizar `backend/src/modules/auth/auth.service.ts` — incluir `name` no `signAccessToken({ sub, email, name, role })`

- [x] **Task 2: Instalar e configurar shadcn/ui Sonner (toast)** (AC: 5)
  - [x] 2.1 Executar `npx shadcn@latest add sonner` no diretório `frontend/` — instala `sonner` e cria `frontend/src/components/ui/sonner.tsx`

- [x] **Task 3: Interceptors Axios em `api.ts`** (AC: 3)
  - [x] 3.1 Atualizar `frontend/src/services/api.ts` — adicionar request interceptor: anexar `Authorization: Bearer {accessToken}` lendo de `useAuthStore.getState()`
  - [x] 3.2 Atualizar `frontend/src/services/api.ts` — adicionar response interceptor: capturar 401, serializar refreshes (padrão `isRefreshing + failedQueue`), tentar renovar token via `axios.post` direto (sem `authService`, evitando import circular), reexecutar ou logout + redirect

- [x] **Task 4: Componente `ProtectedRoute`** (AC: 1, 5)
  - [x] 4.1 Criar `frontend/src/router/ProtectedRoute.tsx` — verificar `isAuthenticated` do `authStore`; redirecionar para `/login` se não autenticado
  - [x] 4.2 Suportar prop `allowedRoles?: UserRole[]` — se papel não permitido, exibir toast de erro e redirecionar para `getDashboardRoute(user.role)`

- [x] **Task 5: Componentes shared de infraestrutura** (AC: N/A — infraestrutura futura)
  - [x] 5.1 Criar `frontend/src/components/shared/LoadingSpinner.tsx` — componente puramente visual sem hooks de estado externo
  - [x] 5.2 Criar `frontend/src/components/shared/ErrorBoundary.tsx` — class component com fallback de erro

- [x] **Task 6: Layout shell autenticado** (AC: 4)
  - [x] 6.1 Criar `frontend/src/components/layout/AppLayout.tsx` — shell com `<aside>` (Sidebar) + `<main>` (Outlet) + `<header>` (Header)
  - [x] 6.2 Criar `frontend/src/components/layout/Sidebar.tsx` — nav items filtrados pelo `user.role` do authStore; usar `NavLink` para active state
  - [x] 6.3 Criar `frontend/src/components/layout/Header.tsx` — exibir `user.name ?? user.email`; botão de logout via `useAuth().logout`

- [x] **Task 7: Páginas placeholder para rotas futuras** (AC: 2, 4)
  - [x] 7.1 Criar `frontend/src/features/onboarding/JourneyPage.tsx` — stub; será implementado em Story 2.1
  - [x] 7.2 Criar `frontend/src/features/leadership/TeamOverviewPage.tsx` — stub; será implementado em Story 5.2
  - [x] 7.3 Criar `frontend/src/features/governance/AuditPage.tsx` — stub; será implementado em Story 6.1
  - [x] 7.4 Criar `frontend/src/features/admin/AdminPage.tsx` — stub; será implementado em Story 1.4

- [x] **Task 8: Inicialização silenciosa de sessão + Toaster no `App.tsx`** (AC: 2, 3)
  - [x] 8.1 Atualizar `frontend/src/App.tsx` — adicionar `tryRestoreSession` no `useEffect` do mount: tentar refresh para restaurar sessão após recarga de página; exibir `LoadingSpinner` enquanto pendente
  - [x] 8.2 Atualizar `frontend/src/App.tsx` — adicionar `<Toaster />` do shadcn/ui Sonner

- [x] **Task 9: Atualizar Router** (AC: 1, 2, 4, 5)
  - [x] 9.1 Atualizar `frontend/src/router/index.tsx` — adicionar `getDashboardRoute(role)` helper exportado
  - [x] 9.2 Atualizar `frontend/src/router/index.tsx` — substituir rotas atuais: envolver em `<ProtectedRoute>`, montar `<AppLayout>` com rotas filhas protegidas por papel
  - [x] 9.3 Adicionar `RoleBasedRedirect` para `/` (redirect baseado em papel) e redirecionar `/login` se já autenticado

- [x] **Task 10: Atualizar `LoginPage.tsx` — redirect pós-login** (AC: 2)
  - [x] 10.1 Atualizar `frontend/src/features/auth/LoginPage.tsx` — adicionar `useNavigate` + chamar `getDashboardRoute(user.role)` após login bem-sucedido

- [x] **Task 11: Testes** (AC: todos)
  - [x] 11.1 Criar `frontend/src/router/ProtectedRoute.test.tsx` — testar: não autenticado redireciona para `/login`; papel correto renderiza Outlet; papel errado redireciona para dashboard
  - [x] 11.2 Criar `frontend/src/components/layout/Sidebar.test.tsx` — testar: cada papel exibe exatamente os itens corretos de navegação

### Review Findings

**Gerado em: 2026-05-19**

- [x] [Review][Decision] DHO Sidebar não exibe item "Administração" — AC4 corrigido: DHO acessa apenas `/governance`; acesso a `/admin` é restrito a `ADMIN`. Implementação mantida. [`frontend/src/components/layout/Sidebar.tsx`]

- [x] [Review][Patch] JWT payload decodificado com `atob` sem normalização base64url — JWTs usam base64**url** (`-` e `_`); `atob` só aceita base64 padrão, podendo falhar ou corromper dados [`frontend/src/services/api.ts`, `frontend/src/App.tsx`]
- [x] [Review][Patch] Lógica de decode JWT duplicada em dois lugares — mesmo bloco `split('.')[1]` → `atob` → `JSON.parse` → `setAuth` copiado em `api.ts` e `App.tsx`; extrair para utilitário compartilhado [`frontend/src/services/api.ts:hunk`, `frontend/src/App.tsx:hunk`]
- [x] [Review][Patch] `RoleBasedRedirect` retorna `null` sem fallback quando `user` é `null` — usuário autenticado sem user populado no store vê tela branca em `/` [`frontend/src/router/index.tsx`]
- [x] [Review][Patch] `getDashboardRoute` sem `default` no switch — novo role futuro retornaria `undefined`, causando `navigate(undefined)` silencioso [`frontend/src/router/routes.ts`]
- [x] [Review][Patch] `isRoleAllowed = true` quando `user` é `null` — `!allowedRoles || !user || ...` lê como "permitido se não há usuário"; seguro hoje porque `!isAuthenticated` guarda antes, mas é lógica invertida e frágil [`frontend/src/router/ProtectedRoute.tsx`]
- [x] [Review][Patch] Sem timeout no POST `/auth/refresh` no interceptor — se o servidor não responder, `isRefreshing` trava `true` para sempre e `failedQueue` cresce indefinidamente [`frontend/src/services/api.ts`]
- [x] [Review][Patch] Sem timeout em `tryRestoreSession` — se o servidor não responder, `authInitialized` nunca vira `true` e a tela de loading fica presa indefinidamente [`frontend/src/App.tsx`]
- [x] [Review][Patch] Requests enfileiradas reexecutadas sem `_retry = true` — se o retry de um request enfileirado receber 401, entra no fluxo de refresh novamente [`frontend/src/services/api.ts`]
- [x] [Review][Patch] `Header.tsx` usa `||` ao invés de `??` para exibir `user.name` — spec exige `user.name ?? user.email`; `||` falha para string vazia `""` [`frontend/src/components/layout/Header.tsx`]

- [x] [Review][Defer] Mesmo `JWT_SECRET` para tokens de access e refresh — design pré-existente; audience claims mitigam o risco [`backend/src/lib/jwt.ts`] — deferred, pre-existing
- [x] [Review][Defer] `LoginPage` ignora `state.from` — ProtectedRoute armazena a localização mas LoginPage não usa para redirect-back; fora do escopo desta story [`frontend/src/features/auth/LoginPage.tsx`] — deferred, pre-existing
- [x] [Review][Defer] `window.location.href` em falha de refresh causa reload completo — aceitável para evento de segurança (session expiry); limpa todo estado do frontend intencionalmente [`frontend/src/services/api.ts`] — deferred, pre-existing
- [x] [Review][Defer] `ErrorBoundary` sem `componentDidCatch` para logging/telemetria — fora do escopo desta story [`frontend/src/components/shared/ErrorBoundary.tsx`] — deferred, pre-existing

## Dev Notes

### Visão Geral

Esta story completa o ciclo de autenticação do Epic 1. **O backend está 100% pronto** (middlewares `authenticate` e `authorize` criados em Story 1.2). Esta story é predominantemente frontend, com uma pequena adição aditiva ao backend (campo `name` no JWT).

**Responsabilidades desta story:**
1. `name` no access token JWT (backend — mudança aditiva)
2. Interceptors Axios: attachment de token em requests + renovação silenciosa em 401
3. Restauração de sessão ao recarregar a página
4. Componente `ProtectedRoute` com verificação de `isAuthenticated` e `allowedRoles`
5. Shell autenticado: `AppLayout` + `Sidebar` (navegação por papel) + `Header`
6. Redirect pós-login baseado em `user.role`
7. Páginas placeholder para features dos Epics 2–7

**Fronteira explícita com Story 1.2** (não reimplementar):

| O que Story 1.2 entregou | Arquivo | Status |
|---|---|---|
| `authStore` (Zustand: `user`, `accessToken`, `isAuthenticated`, `setAuth`, `logout`) | `features/auth/authStore.ts` | ✅ PRONTO |
| `authService.login/refresh/logout` | `services/auth.service.ts` | ✅ PRONTO |
| `useAuth` hook (login/logout mutations) | `features/auth/useAuth.ts` | ✅ PRONTO |
| `LoginPage.tsx` (form funcional, sem redirect) | `features/auth/LoginPage.tsx` | ✅ PRONTO — precisa de redirect em 10.1 |
| Interceptors Axios | `services/api.ts` | ❌ NÃO implementado — comentário explícito no arquivo |
| `ProtectedRoute` | `router/` | ❌ NÃO existe — comentário em `router/index.tsx` |
| `AppLayout`, `Sidebar`, `Header` | `components/layout/` | ❌ NÃO existe — diretório `components/` não criado |

---

### Task 1 — JWT payload com `name` (backend)

**Por que:** O frontend precisa restaurar a sessão após recarga de página decodificando o JWT (sem chamada extra ao banco). O payload atual não inclui `name`, impossibilitando exibir o nome no `Header`.

**Arquivo: `backend/src/lib/jwt.ts`** (UPDATE — apenas interface)

```typescript
// Antes:
export interface AccessTokenPayload {
  sub: string
  email: string
  role: UserRole
}

// Depois:
export interface AccessTokenPayload {
  sub: string
  email: string
  name: string       // ← ADICIONAR
  role: UserRole
}
```

**Arquivo: `backend/src/modules/auth/auth.service.ts`** (UPDATE — apenas a chamada `signAccessToken` na função `login`)

```typescript
// Antes:
const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role })

// Depois:
const accessToken = signAccessToken({ sub: user.id, email: user.email, name: user.name, role: user.role })
```

> **Compatibilidade:** Mudança aditiva. O `auth.middleware.ts` lê o payload via `verifyToken<AccessTokenPayload>()` e usa apenas `sub`, `email`, `role` — não quebra nenhum código existente. Testes de `auth.service.test.ts` podem precisar atualizar mocks se verificarem o payload do token gerado.

> **Não altere** `signRefreshToken` nem `refresh()` — o refresh token não precisa do `name`.

---

### Task 2 — shadcn/ui Sonner

```bash
# No diretório frontend/ (dentro do container ou ambiente local):
npx shadcn@latest add sonner
```

Isso instala `sonner` como dependência e cria `frontend/src/components/ui/sonner.tsx`.

Imports:
```typescript
// Em App.tsx:
import { Toaster } from './components/ui/sonner'
// <Toaster /> no JSX

// Em ProtectedRoute.tsx e onde houver toast:
import { toast } from 'sonner'
// toast.error('Mensagem')
```

---

### Task 3 — Interceptors Axios

**Arquivo: `frontend/src/services/api.ts`** (UPDATE — substituir completamente)

**Problema crítico: import circular.**
- `auth.service.ts` importa `api` (para fazer requisições)
- Se o response interceptor de `api.ts` importar `authService` para chamar `refresh()`, cria-se ciclo
- **Solução:** O interceptor chama `axios.post(BASE_URL + '/auth/refresh')` diretamente, sem usar a instância `api` nem `authService`

**Padrão `isRefreshing + failedQueue`:**
Sem este padrão, se 3 chamadas falharem com 401 simultaneamente, o frontend dispara 3 refreshes paralelos, causando condição de corrida. O padrão serializa os refreshes.

```typescript
import axios from 'axios'
import { useAuthStore } from '../features/auth/authStore'
import type { AuthUser } from '../types'

const BASE_URL = `${import.meta.env.VITE_API_URL ?? ''}/api/v1`

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request: anexar Bearer token ──────────────────────────────
api.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// ── Response: renovação silenciosa em 401 ────────────────────
let isRefreshing = false
type QueueEntry = { resolve: (token: string) => void; reject: (err: unknown) => void }
let failedQueue: QueueEntry[] = []

function processQueue(error: unknown, token: string | null = null): void {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(token!)
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as typeof error.config & { _retry?: boolean }

    // Não tentar refresh para a própria rota de refresh (evita loop infinito)
    const isRefreshRoute = originalRequest?.url?.includes('/auth/refresh')

    if (error.response?.status === 401 && !originalRequest?._retry && !isRefreshRoute) {
      if (isRefreshing) {
        // Enfileirar esta requisição até o refresh completar
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return api(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        // Chamada DIRETA (sem `api` nem `authService`) para evitar import circular e loop
        const response = await axios.post(
          `${BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        )
        const { accessToken } = response.data.data as { accessToken: string }

        // Decodificar payload do JWT para restaurar user no store
        const payloadB64 = accessToken.split('.')[1]
        const payload = JSON.parse(atob(payloadB64)) as {
          sub: string
          email: string
          name: string
          role: AuthUser['role']
        }
        useAuthStore.getState().setAuth(
          { id: payload.sub, email: payload.email, name: payload.name, role: payload.role },
          accessToken,
        )

        processQueue(null, accessToken)
        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        useAuthStore.getState().logout()
        // Redirecionar para /login sem depender do React Router (fora do contexto)
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  },
)
```

> **`window.location.href = '/login'`:** Usado intencionalmente no interceptor pois ele está fora do contexto React Router. Em um componente, usaríamos `useNavigate()`. O hard redirect limpa o estado da aplicação de forma segura.

> **`atob(payloadB64)`:** Decodifica o payload Base64URL do JWT sem verificar assinatura. Seguro no cliente porque o token veio do servidor e será verificado em toda requisição autenticada subsequente.

---

### Task 4 — ProtectedRoute

**Arquivo: `frontend/src/router/ProtectedRoute.tsx`** (NOVO)

```typescript
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { useAuthStore } from '../features/auth/authStore'
import type { UserRole } from '../types'
import { getDashboardRoute } from './index'

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()
  const toastShown = useRef(false)

  const isRoleAllowed = !allowedRoles || !user || allowedRoles.includes(user.role)

  // Exibir toast apenas uma vez por tentativa de acesso não autorizado
  useEffect(() => {
    if (isAuthenticated && user && !isRoleAllowed && !toastShown.current) {
      toastShown.current = true
      toast.error('Acesso não autorizado para este papel.')
    }
  }, [isAuthenticated, user, isRoleAllowed])

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (!isRoleAllowed && user) {
    return <Navigate to={getDashboardRoute(user.role)} replace />
  }

  return <Outlet />
}
```

> **`state={{ from: location }}`:** Preserva a URL original no redirect para `/login`. Pode ser usado no futuro para redirecionar de volta após login.

> **`toastShown` ref:** Evita que o toast seja disparado múltiplas vezes em re-renders enquanto o redirect ainda não foi processado.

---

### Task 5 — Componentes Shared

**`frontend/src/components/shared/LoadingSpinner.tsx`** (NOVO)

```typescript
export function LoadingSpinner() {
  return (
    <div
      role="status"
      aria-label="Carregando"
      className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-primary"
    />
  )
}
```

> **Importante:** Componente puramente visual. Não usa hooks do TanStack Query nem do React Router. É importado em `App.tsx` ANTES do `QueryClientProvider` ser renderizado.

**`frontend/src/components/shared/ErrorBoundary.tsx`** (NOVO)

```typescript
import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex items-center justify-center h-full">
            <p className="text-destructive">Algo deu errado. Por favor, recarregue a página.</p>
          </div>
        )
      )
    }
    return this.props.children
  }
}
```

---

### Task 6 — AppLayout, Sidebar, Header

**`frontend/src/components/layout/AppLayout.tsx`** (NOVO)

```typescript
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { ErrorBoundary } from '../shared/ErrorBoundary'

export function AppLayout() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
```

**`frontend/src/components/layout/Sidebar.tsx`** (NOVO)

```typescript
import { NavLink } from 'react-router-dom'
import { useAuthStore } from '../../features/auth/authStore'
import type { UserRole } from '../../types'

interface NavItem {
  label: string
  path: string
}

const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  NEW_COLLABORATOR: [{ label: 'Minha Jornada', path: '/onboarding' }],
  DELIVERY_LEADER: [{ label: 'Visão do Time', path: '/leadership' }],
  DHO: [{ label: 'Governança', path: '/governance' }],
  ADMIN: [
    { label: 'Governança', path: '/governance' },
    { label: 'Administração', path: '/admin' },
  ],
}

export function Sidebar() {
  const { user } = useAuthStore()
  const items = user ? NAV_ITEMS[user.role] : []

  return (
    <aside className="w-64 border-r bg-card flex flex-col shrink-0">
      <div className="h-14 flex items-center px-4 border-b">
        <span className="font-bold text-foreground">Levva Orbit</span>
      </div>
      <nav className="flex-1 p-2" aria-label="Navegação principal">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
```

**`frontend/src/components/layout/Header.tsx`** (NOVO)

```typescript
import { useAuth } from '../../features/auth/useAuth'

export function Header() {
  const { user, logout, isLoggingOut } = useAuth()

  return (
    <header className="h-14 shrink-0 border-b flex items-center justify-between px-6 bg-card">
      <div />
      <div className="flex items-center gap-4">
        {user && (
          <span className="text-sm text-muted-foreground">
            {user.name || user.email}
          </span>
        )}
        <button
          onClick={() => void logout()}
          disabled={isLoggingOut}
          className="text-sm font-medium text-foreground hover:text-destructive transition-colors disabled:opacity-50"
          aria-label="Sair da conta"
        >
          {isLoggingOut ? 'Saindo...' : 'Sair'}
        </button>
      </div>
    </header>
  )
}
```

> **`useAuth()` no Header:** O hook usa `useMutation` do TanStack Query. Funciona corretamente pois `AppLayout` é renderizado dentro do `<QueryClientProvider>` em `App.tsx`.

---

### Task 7 — Páginas Placeholder

**IMPORTANTE:** Estes são stubs temporários. NÃO adicione lógica real — será totalmente substituído nos respectivos Epics.

Template para cada arquivo:
```typescript
export default function XxxPage() {
  return (
    <div className="flex items-center justify-center h-full">
      <p className="text-muted-foreground text-sm">Em construção.</p>
    </div>
  )
}
```

| Arquivo | Substituído em |
|---|---|
| `frontend/src/features/onboarding/JourneyPage.tsx` | Story 2.1 |
| `frontend/src/features/leadership/TeamOverviewPage.tsx` | Story 5.2 |
| `frontend/src/features/governance/AuditPage.tsx` | Story 6.1 |
| `frontend/src/features/admin/AdminPage.tsx` | Story 1.4 |

---

### Task 8 — App.tsx: restauração de sessão + Toaster

**Arquivo: `frontend/src/App.tsx`** (UPDATE — substituir completamente)

**Cenário crítico:** Usuário recarrega a página. O `authStore` é resetado (in-memory). O refresh token cookie httpOnly ainda existe no browser. Sem a inicialização, o usuário seria redirecionado para `/login` mesmo com sessão válida.

```typescript
import { useState, useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router-dom'
import axios from 'axios'
import { router } from './router'
import { Toaster } from './components/ui/sonner'
import { LoadingSpinner } from './components/shared/LoadingSpinner'
import { useAuthStore } from './features/auth/authStore'
import type { AuthUser } from './types'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

// Chamada direta (sem `api`) para evitar que o interceptor cause loop
async function tryRestoreSession(): Promise<void> {
  try {
    const BASE_URL = `${import.meta.env.VITE_API_URL ?? ''}/api/v1`
    const response = await axios.post(
      `${BASE_URL}/auth/refresh`,
      {},
      { withCredentials: true },
    )
    const { accessToken } = response.data.data as { accessToken: string }
    const payloadB64 = accessToken.split('.')[1]
    const payload = JSON.parse(atob(payloadB64)) as {
      sub: string
      email: string
      name: string
      role: AuthUser['role']
    }
    useAuthStore.getState().setAuth(
      { id: payload.sub, email: payload.email, name: payload.name, role: payload.role },
      accessToken,
    )
  } catch {
    // Sem cookie de refresh válido — usuário precisa fazer login
  }
}

function App() {
  const [authInitialized, setAuthInitialized] = useState(false)

  useEffect(() => {
    tryRestoreSession().finally(() => setAuthInitialized(true))
  }, [])

  if (!authInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>
  )
}

export default App
```

> **Sequência de inicialização:** `tryRestoreSession` → (se ok) `setAuth` → `setAuthInitialized(true)` → `RouterProvider` renderiza com estado autenticado.

> **O `Toaster` está fora do `RouterProvider`** mas dentro do `QueryClientProvider`. O Sonner não precisa do Router context.

---

### Task 9 — Router atualizado

**Arquivo: `frontend/src/router/index.tsx`** (UPDATE — substituir completamente)

```typescript
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { LoadingSpinner } from '../components/shared/LoadingSpinner'
import { AppLayout } from '../components/layout/AppLayout'
import { ProtectedRoute } from './ProtectedRoute'
import type { UserRole } from '../types'
import { useAuthStore } from '../features/auth/authStore'

// ── Lazy imports ──────────────────────────────────────────────
const LoginPage = lazy(() => import('../features/auth/LoginPage'))
const JourneyPage = lazy(() => import('../features/onboarding/JourneyPage'))
const TeamOverviewPage = lazy(() => import('../features/leadership/TeamOverviewPage'))
const AuditPage = lazy(() => import('../features/governance/AuditPage'))
const AdminPage = lazy(() => import('../features/admin/AdminPage'))

// ── Helper: rota de dashboard por papel ──────────────────────
export function getDashboardRoute(role: UserRole): string {
  switch (role) {
    case 'NEW_COLLABORATOR':
      return '/onboarding'
    case 'DELIVERY_LEADER':
      return '/leadership'
    case 'DHO':
      return '/governance'
    case 'ADMIN':
      return '/admin'
  }
}

// ── Wrapper de Suspense para lazy pages ──────────────────────
function PageSuspense({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

// ── Redirect baseado no papel do usuário autenticado ──────────
function RoleBasedRedirect() {
  const { user } = useAuthStore()
  if (!user) return null
  return <Navigate to={getDashboardRoute(user.role)} replace />
}

// ── Rota de /login com redirect se já autenticado ─────────────
function LoginRoute() {
  const { isAuthenticated, user } = useAuthStore()
  if (isAuthenticated && user) {
    return <Navigate to={getDashboardRoute(user.role)} replace />
  }
  return (
    <PageSuspense>
      <LoginPage />
    </PageSuspense>
  )
}

// ── Router ────────────────────────────────────────────────────
export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginRoute />,
  },
  {
    // Área autenticada — ProtectedRoute sem allowedRoles = apenas requer autenticação
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: '/',
            element: <RoleBasedRedirect />,
          },
          {
            path: '/onboarding',
            element: (
              <ProtectedRoute allowedRoles={['NEW_COLLABORATOR', 'ADMIN']} />
            ),
            children: [
              {
                index: true,
                element: (
                  <PageSuspense>
                    <JourneyPage />
                  </PageSuspense>
                ),
              },
            ],
          },
          {
            path: '/leadership',
            element: <ProtectedRoute allowedRoles={['DELIVERY_LEADER', 'ADMIN']} />,
            children: [
              {
                index: true,
                element: (
                  <PageSuspense>
                    <TeamOverviewPage />
                  </PageSuspense>
                ),
              },
            ],
          },
          {
            path: '/governance',
            element: <ProtectedRoute allowedRoles={['DHO', 'ADMIN']} />,
            children: [
              {
                index: true,
                element: (
                  <PageSuspense>
                    <AuditPage />
                  </PageSuspense>
                ),
              },
            ],
          },
          {
            path: '/admin',
            element: <ProtectedRoute allowedRoles={['ADMIN']} />,
            children: [
              {
                index: true,
                element: (
                  <PageSuspense>
                    <AdminPage />
                  </PageSuspense>
                ),
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])
```

> **Acesso por papel:** `ADMIN` tem acesso a todas as rotas. `DHO` não tem acesso a `/leadership` nem `/onboarding` (seguindo o princípio de menor privilégio). Se requisitos mudarem, basta adicionar o papel ao array `allowedRoles`.

> **`LoginRoute` protegido:** Se usuário já autenticado tentar acessar `/login`, é redirecionado para seu dashboard. Evita login duplo.

---

### Task 10 — LoginPage: redirect pós-login

**Arquivo: `frontend/src/features/auth/LoginPage.tsx`** (UPDATE — apenas `onSubmit` e imports)

Adicionar imports no topo:
```typescript
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from './authStore'
import { getDashboardRoute } from '../../router'
```

Adicionar no corpo do componente:
```typescript
const navigate = useNavigate()
```

Atualizar `onSubmit`:
```typescript
const onSubmit = async (data: LoginFormData) => {
  try {
    await login(data)
    // Ler o estado atualizado do store diretamente (não via hook — já foi atualizado pelo onSuccess)
    const { user } = useAuthStore.getState()
    if (user) {
      navigate(getDashboardRoute(user.role), { replace: true })
    }
  } catch {
    // Erro capturado em loginError via TanStack Query — nenhuma ação necessária aqui
  }
}
```

> **Por que `useAuthStore.getState()` e não `user` do hook?** Após `await login(data)`, o `onSuccess` do mutation já chamou `setAuth` e atualizou o store. Mas o `user` retornado pelo hook `useAuth()` é o snapshot do estado no momento da renderização anterior — pode estar stale. O `getState()` lê o valor atual do store de forma síncrona.

> **Alternativa:** Usar `navigate` dentro do `onSuccess` do mutation em `useAuth.ts`. Mas isso acoplaria o hook de autenticação ao React Router, violando o princípio de separação. A abordagem atual (navegar no `onSubmit` após `await`) é a correta.

---

### Estado atual dos arquivos a modificar/criar

| Arquivo | Operação | Estado atual relevante |
|---|---|---|
| `backend/src/lib/jwt.ts` | UPDATE | `AccessTokenPayload` sem `name` |
| `backend/src/modules/auth/auth.service.ts` | UPDATE | `signAccessToken` sem `name: user.name` |
| `frontend/src/services/api.ts` | UPDATE | Sem interceptors — comentário explícito: "Story 1.3 will add" |
| `frontend/src/router/index.tsx` | UPDATE | Só `/login`, `/ → /login`, `* → /login` — comentário: "ProtectedRoute in Story 1.3" |
| `frontend/src/features/auth/LoginPage.tsx` | UPDATE | `onSubmit` sem navigate — comentário: "Redirect will be handled in Story 1.3" |
| `frontend/src/App.tsx` | UPDATE | Sem init de sessão, sem Toaster |
| `frontend/src/router/ProtectedRoute.tsx` | NOVO | — |
| `frontend/src/components/layout/AppLayout.tsx` | NOVO | — |
| `frontend/src/components/layout/Sidebar.tsx` | NOVO | — |
| `frontend/src/components/layout/Header.tsx` | NOVO | — |
| `frontend/src/components/shared/LoadingSpinner.tsx` | NOVO | — |
| `frontend/src/components/shared/ErrorBoundary.tsx` | NOVO | — |
| `frontend/src/features/onboarding/JourneyPage.tsx` | NOVO (stub) | — |
| `frontend/src/features/leadership/TeamOverviewPage.tsx` | NOVO (stub) | — |
| `frontend/src/features/governance/AuditPage.tsx` | NOVO (stub) | — |
| `frontend/src/features/admin/AdminPage.tsx` | NOVO (stub) | — |

---

### Armadilhas Críticas a Evitar

1. **Import circular `api.ts` ↔ `auth.service.ts`:** O response interceptor e o `tryRestoreSession` do `App.tsx` NUNCA devem importar `authService` nem usar a instância `api`. Usar `axios.post(BASE_URL + '/auth/refresh', {}, { withCredentials: true })` diretamente.

2. **Múltiplos refreshes paralelos:** Sempre implementar o padrão `isRefreshing + failedQueue`. Sem isso, 3 chamadas 401 simultâneas disparariam 3 refreshes, causando race condition e possível logout indevido.

3. **Toast em loop por re-renders:** O `ProtectedRoute` usa `useRef(toastShown)` para garantir que o toast de "acesso não autorizado" seja exibido apenas uma vez por tentativa.

4. **`LoadingSpinner` com dependências externas:** O `LoadingSpinner` é renderizado em `App.tsx` ANTES do `QueryClientProvider`. Ele não pode chamar nenhum hook do TanStack Query.

5. **`useNavigate` fora do RouterProvider:** O `tryRestoreSession` e o response interceptor do `api.ts` estão fora do contexto React Router — não podem usar `useNavigate`. Usar `window.location.href = '/login'` no interceptor e não navegar no `tryRestoreSession` (o router faz o redirect automaticamente via `ProtectedRoute`).

6. **Não remover comentários de orientação em `app.ts` (backend):** O `app.ts` do backend tem `// app.use('/api/v1/users', usersRouter)` etc. Não remover — são guias para Stories 1.4+.

7. **Não implementar lógica real nas páginas placeholder:** `JourneyPage`, `TeamOverviewPage`, `AuditPage`, `AdminPage` devem ser stubs mínimos. A lógica real é responsabilidade dos Epics 2–7 e Story 1.4.

---

### Padrões de Teste

**Framework:** Vitest + Testing Library (ver `frontend/vitest.config.ts`)

**Setup global:** `frontend/src/test/setup.ts` — apenas `@testing-library/jest-dom` (sem MSW configurado, mas `msw@2.x` está instalado em `devDependencies`)

**Wrapper padrão para testes com React Query** (extraído de `LoginPage.test.tsx`):
```typescript
function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
}
```

**Para testes com React Router** (MemoryRouter):
```typescript
import { MemoryRouter, Route, Routes } from 'react-router-dom'

function renderWithRouter(initialPath = '/') {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="*" element={<ProtectedRoute />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  )
}
```

**Mock do `useAuthStore`:**
```typescript
vi.mock('../features/auth/authStore', () => ({
  useAuthStore: vi.fn(),
}))

vi.mocked(useAuthStore).mockReturnValue({
  isAuthenticated: false,
  user: null,
  // ... resto do estado
})
```

**Para testar `Sidebar` por papel:**
```typescript
// Testar NEW_COLLABORATOR
vi.mocked(useAuthStore).mockReturnValue({ user: { role: 'NEW_COLLABORATOR', ... }, isAuthenticated: true, ... })
render(<MemoryRouter><Sidebar /></MemoryRouter>)
expect(screen.getByText('Minha Jornada')).toBeInTheDocument()
expect(screen.queryByText('Visão do Time')).not.toBeInTheDocument()
```

---

### Requisitos não-funcionais atendidos

- **NFR5 (menor privilégio):** Rotas protegidas por `allowedRoles`; cada papel vê apenas o que é permitido
- **NFR10/NFR11 (acessibilidade):**
  - `<nav aria-label="Navegação principal">` no Sidebar
  - `<main>` semântico no AppLayout
  - `role="status"` no LoadingSpinner
  - `aria-label="Sair da conta"` no botão de logout
  - Navegação por teclado: `NavLink` e `button` são natively focusable

---

### Referências

- [Epics — Story 1.3 ACs](_bmad-output/planning-artifacts/epics.md#story-13-shell-autenticado-com-controle-de-acesso-por-papel)
- [Arquitetura — Frontend Architecture](_bmad-output/planning-artifacts/architecture.md#frontend-architecture)
- [Arquitetura — Auth & Security](_bmad-output/planning-artifacts/architecture.md#authentication--security)
- [Arquitetura — Project Structure](_bmad-output/planning-artifacts/architecture.md#complete-project-directory-structure)
- [Story 1.2 Dev Notes — Fronteira com 1.3](_bmad-output/implementation-artifacts/1-2-autenticacao-de-usuario.md#visão-geral)
- [api.ts atual — comentários para 1.3](frontend/src/services/api.ts)
- [router/index.tsx atual — comentário para ProtectedRoute](frontend/src/router/index.tsx)
- [LoginPage.tsx atual — comentário para redirect](frontend/src/features/auth/LoginPage.tsx)

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6

### Debug Log References

- Dependência circular entre `ProtectedRoute.tsx` e `router/index.tsx` resolvida extraindo `getDashboardRoute` para `router/routes.ts` com re-export em `index.tsx`.
- `LoginPage.test.tsx` atualizado para usar `MemoryRouter` após adição de `useNavigate` na Task 10.

### Completion Notes List

- **Task 1:** Adicionado `name: string` ao `AccessTokenPayload` em `jwt.ts`; atualizado `signAccessToken` no `login()` e `refresh()` de `auth.service.ts`. Testes de backend passam sem alteração.
- **Task 2:** Sonner instalado via `npx shadcn@latest add sonner`; criado `frontend/src/components/ui/sonner.tsx`.
- **Task 3:** `api.ts` substituído com request interceptor (Bearer token) e response interceptor (401 → refresh com padrão `isRefreshing + failedQueue`). Chamada direta `axios.post` evita import circular. Logout + `window.location.href` ao falhar refresh.
- **Task 4:** `ProtectedRoute.tsx` criado com verificação de `isAuthenticated` e `allowedRoles`. Toast de acesso negado com `useRef` para evitar loop.
- **Task 5:** `LoadingSpinner.tsx` (puramente visual, sem hooks externos) e `ErrorBoundary.tsx` (class component) criados em `components/shared/`.
- **Task 6:** `AppLayout.tsx`, `Sidebar.tsx` (nav filtrada por papel com `NavLink`) e `Header.tsx` (nome/email + botão logout) criados em `components/layout/`.
- **Task 7:** Quatro páginas placeholder stub criadas: `JourneyPage`, `TeamOverviewPage`, `AuditPage`, `AdminPage`.
- **Task 8:** `App.tsx` atualizado com `tryRestoreSession` (chamada direta axios para evitar loop de interceptor), `LoadingSpinner` durante init, e `<Toaster />` do Sonner.
- **Task 9:** `router/index.tsx` substituído com `getDashboardRoute` (via `routes.ts`), `ProtectedRoute` aninhado, `AppLayout`, `RoleBasedRedirect`, `LoginRoute` (redirect se já autenticado), rotas por papel com `allowedRoles`.
- **Task 10:** `LoginPage.tsx` atualizado com `useNavigate` e `useAuthStore.getState()` para redirect pós-login baseado em papel.
- **Task 11:** 10 novos testes criados: 5 em `ProtectedRoute.test.tsx` e 5 em `Sidebar.test.tsx`. Todos passando. Total: 30 testes (19 frontend + 11 backend).

### File List

**Backend (modificados):**
- `backend/src/lib/jwt.ts`
- `backend/src/modules/auth/auth.service.ts`

**Frontend (modificados):**
- `frontend/src/services/api.ts`
- `frontend/src/router/index.tsx`
- `frontend/src/features/auth/LoginPage.tsx`
- `frontend/src/features/auth/LoginPage.test.tsx`
- `frontend/src/App.tsx`

**Frontend (criados):**
- `frontend/src/router/routes.ts`
- `frontend/src/router/ProtectedRoute.tsx`
- `frontend/src/router/ProtectedRoute.test.tsx`
- `frontend/src/components/layout/AppLayout.tsx`
- `frontend/src/components/layout/Sidebar.tsx`
- `frontend/src/components/layout/Sidebar.test.tsx`
- `frontend/src/components/layout/Header.tsx`
- `frontend/src/components/shared/LoadingSpinner.tsx`
- `frontend/src/components/shared/ErrorBoundary.tsx`
- `frontend/src/features/onboarding/JourneyPage.tsx`
- `frontend/src/features/leadership/TeamOverviewPage.tsx`
- `frontend/src/features/governance/AuditPage.tsx`
- `frontend/src/features/admin/AdminPage.tsx`
- `frontend/src/components/ui/sonner.tsx` (gerado por shadcn)

## Change Log

- 2026-05-19: Story 1.3 implementada — shell autenticado com proteção de rotas, redirect por papel, interceptors Axios, restauração de sessão e sidebar adaptativa. 30 testes passando.
