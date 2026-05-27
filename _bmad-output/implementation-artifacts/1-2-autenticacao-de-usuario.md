# Story 1.2: Autenticação de Usuário (Login, Refresh e Logout)

Status: done

## Story

Como usuário do sistema,
quero fazer login com meu e-mail e senha e ter minha sessão mantida com segurança,
para que apenas eu possa acessar meus dados e a sessão seja renovada automaticamente.

## Acceptance Criteria

1. **[AC1 — Login com credenciais válidas]** Dado e-mail e senha válidos, quando `POST /api/v1/auth/login` é chamado, então um access token JWT (15 min) é retornado no body com `{ data: { accessToken, user } }` e um refresh token JWT (7 dias) é definido como cookie `httpOnly`, `SameSite=Strict`, `Secure` em produção.

2. **[AC2 — Renovação de token]** Dado um refresh token válido no cookie, quando `POST /api/v1/auth/refresh` é chamado, então um novo access token é retornado com `{ data: { accessToken } }` e HTTP 200.

3. **[AC3 — Refresh sem cookie válido]** Dado um refresh token ausente ou inválido, quando `POST /api/v1/auth/refresh` é chamado, então HTTP 401 com código `AUTH_REQUIRED` é retornado.

4. **[AC4 — Logout]** Dado uma sessão autenticada, quando `POST /api/v1/auth/logout` é chamado, então o cookie `refresh_token` é removido e a resposta retorna HTTP 204 (sem body).

5. **[AC5 — Hash de senha]** Dado uma senha durante criação de usuário, quando armazenada no banco, então é persistida como hash bcrypt com 12 rounds e nunca em texto plano.

6. **[AC6 — Sem enumeração de usuários]** Dado senha incorreta OU e-mail inexistente, quando `POST /api/v1/auth/login` é chamado, então HTTP 401 é retornado com `AUTH_REQUIRED` e mensagem `"Credenciais inválidas"` — sem revelar se o e-mail existe.

7. **[AC7 — Rate limiting]** Dado chamadas excessivas para endpoints de autenticação, quando o limite de 10 requisições por 15 minutos for atingido, então HTTP 429 é retornado com mensagem de orientação.

8. **[AC8 — Frontend: conexão do formulário]** Dado o formulário de login preenchido com credenciais válidas, quando o usuário submete, então a chamada `POST /api/v1/auth/login` é realizada, o token e dados do usuário são armazenados no `authStore` (Zustand) e uma mensagem de erro acessível é exibida em caso de falha.

## Tasks / Subtasks

- [x] **Task 1: Biblioteca JWT** (AC: 1, 2, 3)
  - [x] 1.1 Criar `backend/src/lib/jwt.ts` — `signAccessToken`, `signRefreshToken`, `verifyToken` com tipos explícitos

- [x] **Task 2: Instalar e configurar cookie-parser** (AC: 2, 3, 4)
  - [x] 2.1 Instalar `cookie-parser` e `@types/cookie-parser` como dependências do backend
  - [x] 2.2 Registrar `cookieParser()` middleware em `backend/src/app.ts` antes dos routers

- [x] **Task 3: Módulo de autenticação — Backend** (AC: 1, 2, 3, 4, 5, 6)
  - [x] 3.1 Criar `backend/src/modules/auth/auth.schema.ts` — schema Zod para `LoginDto`
  - [x] 3.2 Criar `backend/src/modules/auth/auth.service.ts` — lógica: `login`, `refresh`, (logout sem estado)
  - [x] 3.3 Criar `backend/src/modules/auth/auth.controller.ts` — handlers: `login`, `refresh`, `logout`
  - [x] 3.4 Criar `backend/src/modules/auth/auth.routes.ts` — rotas com rate limiter + `validate` middleware

- [x] **Task 4: Middlewares de autenticação e autorização** (AC: N/A — infraestrutura para stories 1.3+)
  - [x] 4.1 Criar `backend/src/middleware/auth.middleware.ts` — valida Bearer token; popula `req.user`
  - [x] 4.2 Criar `backend/src/middleware/authorize.middleware.ts` — verifica papel: `authorize(['DHO', 'ADMIN'])`

- [x] **Task 5: Registrar auth router em app.ts** (AC: 1, 2, 3, 4, 7)
  - [x] 5.1 Importar e montar `authRouter` em `backend/src/app.ts` em `/api/v1/auth`

- [x] **Task 6: Frontend — Auth store e serviço** (AC: 8)
  - [x] 6.1 Criar `frontend/src/features/auth/authStore.ts` — Zustand store: `user`, `accessToken`, `isAuthenticated`, `setAuth`, `logout`
  - [x] 6.2 Criar `frontend/src/services/auth.service.ts` — `login(credentials)`, `refresh()`, `logout()`
  - [x] 6.3 Criar `frontend/src/features/auth/useAuth.ts` — hook com `useMutation` para login/logout

- [x] **Task 7: Atualizar LoginPage e tipos** (AC: 8)
  - [x] 7.1 Atualizar `frontend/src/features/auth/LoginPage.tsx` — conectar `onSubmit` ao `useAuth().login`; exibir erro em caso de falha; gerenciar estado de loading
  - [x] 7.2 Atualizar `frontend/src/types/index.ts` — adicionar `LoginRequest`, `LoginResponse`, `AuthUser`

- [x] **Task 8: Testes** (AC: todos)
  - [x] 8.1 Criar `backend/src/modules/auth/auth.service.test.ts` — testes unitários de service com prisma mockado
  - [x] 8.2 Atualizar `frontend/src/features/auth/LoginPage.test.tsx` — mockar `useAuth`; adicionar casos de erro e loading

## Dev Notes

### Visão Geral

Esta story implementa o sistema de autenticação completo da plataforma. O backend recebe login por e-mail/senha, valida via bcrypt, emite access token JWT (15min) no body e refresh token JWT (7d) como cookie httpOnly. O frontend conecta o formulário de login à API, armazena credenciais no Zustand store e exibe erros acessíveis.

**Fronteira com Story 1.3:** Os interceptors Axios (renovação silenciosa de token em 401), o componente `ProtectedRoute`, o `AppLayout`/`Sidebar`/`Header` com navegação por papel, e o redirect pós-login são responsabilidade da Story 1.3. Esta story apenas cria o mecanismo de autenticação e o authStore.

---

### Nova Dependência a Instalar

`cookie-parser` NÃO está no `backend/package.json` atual. É obrigatório para ler cookies no Express.

```bash
# Dentro do container ou no ambiente de dev local:
npm install cookie-parser
npm install --save-dev @types/cookie-parser
```

Registrar ANTES dos routers em `backend/src/app.ts`:
```typescript
import cookieParser from 'cookie-parser'
// ...
app.use(cookieParser())
```

> **IMPORTANTE:** Manter a ordem dos middlewares em `app.ts`:
> 1. `helmet()` → 2. `cors(...)` → 3. `express.json()` → 4. `cookieParser()` → 5. Health route → 6. Auth router → 7. `errorHandler`

---

### Arquivo: `backend/src/lib/jwt.ts` (NOVO)

```typescript
import jwt from 'jsonwebtoken'
import { config } from '../config'
import { UserRole } from '@prisma/client'

export interface AccessTokenPayload {
  sub: string       // userId
  email: string
  role: UserRole
}

export interface RefreshTokenPayload {
  sub: string       // userId
}

export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '15m' })
}

export function signRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken<T = AccessTokenPayload>(token: string): T {
  return jwt.verify(token, config.JWT_SECRET) as T
}
```

> **Nota de segurança MVP:** Access e refresh tokens usam o mesmo `JWT_SECRET`. Em produção futura, use segredos separados (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`). Documentar como tech debt.

---

### Arquivo: `backend/src/modules/auth/auth.schema.ts` (NOVO)

```typescript
import { z } from 'zod'

export const LoginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
})

export type LoginDto = z.infer<typeof LoginSchema>
```

---

### Arquivo: `backend/src/modules/auth/auth.service.ts` (NOVO)

Responsabilidades:
- `login(email, password)`: busca usuário por email, compara senha com bcrypt, emite tokens
- `refresh(token)`: verifica refresh token, busca usuário no banco, emite novo access token
- Sem estado servidor — logout é apenas sinalização (cookie removido pelo controller)

**Regra de segurança CRÍTICA — sem enumeração de usuários:**
Se o e-mail não existir OU se a senha estiver errada → mesmo erro `AUTH_REQUIRED` com `"Credenciais inválidas"`. NÃO retorne mensagens diferentes para os dois casos.

**Implementação segura com timing attack prevention:**
Para evitar timing attacks mesmo quando o usuário não existe, realize a comparação bcrypt mesmo com hash falso:

```typescript
// auth.service.ts
import bcrypt from 'bcryptjs'
import { prisma } from '../../lib/prisma'
import { AppError } from '../../lib/errors'
import { signAccessToken, signRefreshToken, verifyToken, RefreshTokenPayload } from '../../lib/jwt'

// Dummy hash usado quando o usuário não existe — evita timing attack
const DUMMY_HASH = '$2a$12$LCY0MefVIEc3lMPbDi1k.u0JaFjBYVt5n6Pyl9j5hxr8'

export const authService = {
  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } })

    // Always compare — prevents timing-based user enumeration
    const hash = user?.passwordHash ?? DUMMY_HASH
    const isValid = await bcrypt.compare(password, hash)

    if (!user || !isValid) {
      throw new AppError('AUTH_REQUIRED', 'Credenciais inválidas', 401)
    }

    const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role })
    const refreshToken = signRefreshToken({ sub: user.id })

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    }
  },

  async refresh(token: string) {
    let payload: RefreshTokenPayload
    try {
      payload = verifyToken<RefreshTokenPayload>(token)
    } catch {
      throw new AppError('AUTH_REQUIRED', 'Token de renovação inválido ou expirado', 401)
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user) {
      throw new AppError('AUTH_REQUIRED', 'Usuário não encontrado', 401)
    }

    const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role })
    return { accessToken }
  },
}
```

---

### Arquivo: `backend/src/modules/auth/auth.controller.ts` (NOVO)

Responsabilidades:
- Delegar para `authService`; nunca acessar Prisma diretamente
- Configurar/limpar cookie no controller (não no service)
- Retornar respostas no formato padrão `{ data }`

```typescript
// Configuração do cookie (constantes no topo do arquivo)
const REFRESH_COOKIE_NAME = 'refresh_token'
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000 // 7 dias em ms

// Controller login — definir cookie + retornar access token
res.cookie(REFRESH_COOKIE_NAME, result.refreshToken, {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  maxAge: COOKIE_MAX_AGE,
  path: '/',
})
res.status(200).json({ data: { accessToken: result.accessToken, user: result.user } })

// Controller logout — limpar cookie
res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' })
res.status(204).send()

// Controller refresh — ler cookie e renovar
const token = req.cookies[REFRESH_COOKIE_NAME] as string | undefined
if (!token) {
  throw new AppError('AUTH_REQUIRED', 'Token de renovação ausente', 401)
}
const result = await authService.refresh(token)
res.status(200).json({ data: result })
```

> **IMPORTANTE:** O controller importa `AppError` diretamente de `../../lib/errors`. Controllers retornam respostas `{ data }` para sucesso, exceto no logout que retorna 204 sem body. A lógica de negócio fica APENAS no service.

---

### Arquivo: `backend/src/modules/auth/auth.routes.ts` (NOVO)

Rate limiting SOMENTE no endpoint de login (protege contra brute force). Refresh e logout não precisam de rate limit pois já requerem o cookie válido.

```typescript
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { validate } from '../../middleware/validate.middleware'
import { LoginSchema } from './auth.schema'
import * as authController from './auth.controller'

const router = Router()

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Muitas tentativas de acesso. Tente novamente em alguns minutos.',
    },
  },
})

router.post('/login', loginRateLimiter, validate(LoginSchema), authController.login)
router.post('/refresh', authController.refresh)
router.post('/logout', authController.logout)

export default router
```

---

### Arquivo: `backend/src/middleware/auth.middleware.ts` (NOVO)

Valida o Bearer token no header `Authorization`. Popula `req.user` com `{ id, email, role }`. Usado em rotas protegidas das stories 1.3+.

```typescript
import { Request, Response, NextFunction } from 'express'
import { AppError } from '../lib/errors'
import { verifyToken, AccessTokenPayload } from '../lib/jwt'

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization

  if (!authHeader?.startsWith('Bearer ')) {
    return next(new AppError('AUTH_REQUIRED', 'Token de autenticação necessário', 401))
  }

  const token = authHeader.slice(7)

  try {
    const payload = verifyToken<AccessTokenPayload>(token)
    req.user = { id: payload.sub, email: payload.email, role: payload.role }
    next()
  } catch {
    next(new AppError('AUTH_REQUIRED', 'Token inválido ou expirado', 401))
  }
}
```

> **Padrão:** Use `next(error)` ao invés de `throw` em middlewares — mais explícito e compatível com Express 4 e 5.

---

### Arquivo: `backend/src/middleware/authorize.middleware.ts` (NOVO)

Verifica se o usuário autenticado tem um dos papéis permitidos. DEVE ser usado DEPOIS de `authenticate`.

```typescript
import { Request, Response, NextFunction } from 'express'
import { UserRole } from '@prisma/client'
import { AppError } from '../lib/errors'

export function authorize(roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('AUTH_REQUIRED', 'Autenticação necessária', 401))
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError('FORBIDDEN', 'Acesso não permitido para este papel', 403))
    }
    next()
  }
}
```

**Exemplo de uso (Stories 1.3+):**
```typescript
router.get('/users', authenticate, authorize(['ADMIN']), usersController.list)
```

---

### Atualização: `backend/src/app.ts` (EXISTENTE — MODIFICAR)

Adicionar em sequência após os middlewares existentes, antes do `errorHandler`:

```typescript
// Adicionar ao topo dos imports:
import cookieParser from 'cookie-parser'
import authRouter from './modules/auth/auth.routes'

// Adicionar na sequência de middlewares (após express.json(), antes do health check):
app.use(cookieParser())

// Substituir o bloco de comentário "Domain routers will be mounted here" por:
app.use('/api/v1/auth', authRouter)
```

**Estado atual do `app.ts`:**
- Middleware: helmet → cors → express.json → health check → `// placeholder comment` → errorHandler
- Não tem: cookieParser, authRouter

**Estado esperado após Story 1.2:**
- Middleware: helmet → cors → express.json → **cookieParser** → health check → **authRouter** → errorHandler

> **NÃO REMOVA** o bloco de comentário sobre outros routers — deixe comentário de orientação para Stories 1.3+.

---

### Atualização: `frontend/src/types/index.ts` (EXISTENTE — ADICIONAR ao final)

```typescript
// ── Auth ──────────────────────────────────────────────────────

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: UserRole
}

export interface LoginResponse {
  data: {
    accessToken: string
    user: AuthUser
  }
}

export interface RefreshResponse {
  data: {
    accessToken: string
  }
}
```

---

### Arquivo: `frontend/src/features/auth/authStore.ts` (NOVO)

```typescript
import { create } from 'zustand'
import type { AuthUser } from '../../types'

interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  isAuthenticated: boolean
  setAuth: (user: AuthUser, accessToken: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  setAuth: (user, accessToken) => set({ user, accessToken, isAuthenticated: true }),
  logout: () => set({ user: null, accessToken: null, isAuthenticated: false }),
}))
```

> **Segurança:** O `accessToken` é armazenado APENAS em memória (Zustand), nunca em `localStorage` ou `sessionStorage` (evita XSS). O refresh token fica no cookie httpOnly — inacessível ao JavaScript. Ao recarregar a página, o access token se perde; Story 1.3 implementará a renovação silenciosa via interceptor Axios.

---

### Arquivo: `frontend/src/services/auth.service.ts` (NOVO)

```typescript
import { api } from './api'
import type { LoginRequest, LoginResponse, RefreshResponse, AuthUser } from '../types'

export const authService = {
  async login(credentials: LoginRequest): Promise<{ accessToken: string; user: AuthUser }> {
    const { data } = await api.post<LoginResponse>('/auth/login', credentials)
    return data.data
  },

  async refresh(): Promise<{ accessToken: string }> {
    const { data } = await api.post<RefreshResponse>('/auth/refresh')
    return data.data
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout')
  },
}
```

> O `api` instance já tem `withCredentials: true` (definido em Story 1.1), o que garante que o cookie httpOnly seja enviado nas chamadas `refresh` e `logout`.

---

### Arquivo: `frontend/src/features/auth/useAuth.ts` (NOVO)

```typescript
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from './authStore'
import { authService } from '../../services/auth.service'
import type { LoginRequest } from '../../types'

export function useAuth() {
  const { user, isAuthenticated, accessToken, setAuth, logout: logoutStore } = useAuthStore()

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: ({ user, accessToken }) => {
      setAuth(user, accessToken)
    },
  })

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      // Always clear local state, even if API call fails
      logoutStore()
    },
  })

  return {
    user,
    isAuthenticated,
    accessToken,
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    isLoggingOut: logoutMutation.isPending,
  }
}
```

---

### Atualização: `frontend/src/features/auth/LoginPage.tsx` (EXISTENTE — MODIFICAR)

A única mudança necessária é no `onSubmit` e no estado de loading/erro. A estrutura JSX e estilização devem ser PRESERVADAS exatamente como estão.

**O que mudar:**
1. Importar `useAuth` e usar `login`, `isLoggingIn`, `loginError`
2. Implementar `onSubmit` com chamada real à API
3. Exibir mensagem de erro acessível quando `loginError` existe
4. Usar `isLoggingIn` para desabilitar o botão durante o envio (já funcional via `isSubmitting`, mas usar `isLoggingIn` para cobrir o tempo de resposta da API também)

**O que NÃO mudar:**
- JSX e classes CSS existentes
- Schema Zod e React Hook Form setup
- Estrutura do formulário (email, password, submit)
- Acessibilidade (aria-describedby, role="alert")

**Trecho de implementação do `onSubmit`:**
```typescript
const { login, isLoggingIn, loginError } = useAuth()

const onSubmit = async (data: LoginFormData) => {
  try {
    await login(data)
    // Redirect será implementado na Story 1.3 via ProtectedRoute/authStore
  } catch {
    // Erro já capturado em loginError via TanStack Query
  }
}
```

**Exibir erro de API acima do botão submit:**
```tsx
{loginError && (
  <p role="alert" className="text-sm text-destructive text-center">
    {loginError instanceof Error ? loginError.message : 'Credenciais inválidas. Tente novamente.'}
  </p>
)}
```

> **ATENÇÃO:** O `LoginPage.test.tsx` quebra após esta mudança porque `useAuth` usa `useMutation` que requer `QueryClientProvider`. Veja seção de testes abaixo.

---

### Arquivo: `backend/src/modules/auth/auth.service.test.ts` (NOVO)

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import bcrypt from 'bcryptjs'

// Mock prisma antes de importar o service
vi.mock('../../lib/prisma', () => ({
  prisma: {
    user: { findUnique: vi.fn() },
  },
}))

// Mock config para não exigir env vars reais
vi.mock('../../config', () => ({
  config: {
    JWT_SECRET: 'test_secret_that_is_long_enough_for_tests_32chars',
    NODE_ENV: 'test',
  },
}))

import { authService } from './auth.service'
import { prisma } from '../../lib/prisma'

const mockUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  email: 'user@levva.io',
  name: 'Test User',
  role: 'NEW_COLLABORATOR' as const,
  passwordHash: '',  // preenchido no beforeEach
  createdAt: new Date(),
  updatedAt: new Date(),
}

beforeEach(async () => {
  vi.clearAllMocks()
  mockUser.passwordHash = await bcrypt.hash('senha_correta', 12)
})

describe('authService.login', () => {
  it('retorna accessToken e dados do usuário para credenciais válidas', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)

    const result = await authService.login('user@levva.io', 'senha_correta')

    expect(result.accessToken).toBeDefined()
    expect(result.refreshToken).toBeDefined()
    expect(result.user.email).toBe('user@levva.io')
    expect(result.user).not.toHaveProperty('passwordHash') // nunca expõe o hash
  })

  it('lança AUTH_REQUIRED para senha errada', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)

    await expect(authService.login('user@levva.io', 'senha_errada'))
      .rejects.toMatchObject({ code: 'AUTH_REQUIRED', statusCode: 401 })
  })

  it('lança AUTH_REQUIRED para e-mail inexistente (sem enumeração de usuários)', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null)

    await expect(authService.login('naoexiste@levva.io', 'qualquer'))
      .rejects.toMatchObject({ code: 'AUTH_REQUIRED', statusCode: 401 })
  })
})

describe('authService.refresh', () => {
  it('retorna novo accessToken para refresh token válido', async () => {
    // Gerar um refresh token válido via login
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const { refreshToken } = await authService.login('user@levva.io', 'senha_correta')

    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const result = await authService.refresh(refreshToken)

    expect(result.accessToken).toBeDefined()
  })

  it('lança AUTH_REQUIRED para token inválido', async () => {
    await expect(authService.refresh('token.invalido.aqui'))
      .rejects.toMatchObject({ code: 'AUTH_REQUIRED', statusCode: 401 })
  })

  it('lança AUTH_REQUIRED se usuário não existir mais no banco', async () => {
    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(mockUser)
    const { refreshToken } = await authService.login('user@levva.io', 'senha_correta')

    vi.mocked(prisma.user.findUnique).mockResolvedValueOnce(null) // usuário deletado
    await expect(authService.refresh(refreshToken))
      .rejects.toMatchObject({ code: 'AUTH_REQUIRED' })
  })
})
```

---

### Atualização: `frontend/src/features/auth/LoginPage.test.tsx` (EXISTENTE — MODIFICAR)

Os testes existentes devem ser PRESERVADOS (testam UI estática). Adicionar:
1. Um wrapper `QueryClientProvider` no render (necessário pois `useAuth` usa `useMutation`)
2. Mockar o módulo `useAuth` para isolar a UI dos efeitos da mutation

```typescript
// Adicionar ao topo do arquivo, antes dos describes existentes:
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Mock useAuth para isolar testes de UI do TanStack Query
vi.mock('./useAuth', () => ({
  useAuth: vi.fn(() => ({
    login: vi.fn(),
    isLoggingIn: false,
    loginError: null,
    user: null,
    isAuthenticated: false,
    accessToken: null,
    logout: vi.fn(),
    isLoggingOut: false,
  })),
}))

// Wrapper helper para os renders
function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>)
}
```

**Novos testes a adicionar:**
```typescript
it('exibe mensagem de erro quando loginError está definido', async () => {
  vi.mocked(useAuth).mockReturnValue({
    login: vi.fn().mockRejectedValue(new Error('Credenciais inválidas')),
    isLoggingIn: false,
    loginError: new Error('Credenciais inválidas'),
    // ...resto do mock
  } as any)

  renderWithProviders(<LoginPage />)
  // O erro já deve estar visível (via loginError)
  expect(await screen.findByRole('alert')).toHaveTextContent(/credenciais inválidas/i)
})

it('botão fica desabilitado durante isLoggingIn', () => {
  vi.mocked(useAuth).mockReturnValue({
    // ...
    isLoggingIn: true,
    // ...
  } as any)

  renderWithProviders(<LoginPage />)
  expect(screen.getByRole('button', { name: /entrar/i })).toBeDisabled()
})
```

> **ATENÇÃO:** Os testes existentes que usam `render(<LoginPage />)` devem ser atualizados para `renderWithProviders(<LoginPage />)`.

---

### Estrutura de Arquivos — Resumo

```
backend/
└── src/
    ├── app.ts                               UPDATE — cookieParser + authRouter
    ├── lib/
    │   └── jwt.ts                           NEW
    ├── middleware/
    │   ├── auth.middleware.ts               NEW
    │   └── authorize.middleware.ts          NEW
    └── modules/
        └── auth/
            ├── auth.routes.ts               NEW
            ├── auth.controller.ts           NEW
            ├── auth.service.ts              NEW
            ├── auth.schema.ts               NEW
            └── auth.service.test.ts         NEW

frontend/
└── src/
    ├── types/
    │   └── index.ts                         UPDATE — adicionar tipos de auth
    ├── features/
    │   └── auth/
    │       ├── LoginPage.tsx                UPDATE — conectar ao useAuth
    │       ├── LoginPage.test.tsx           UPDATE — adicionar QueryClientProvider mock
    │       ├── authStore.ts                 NEW
    │       └── useAuth.ts                   NEW
    └── services/
        └── auth.service.ts                  NEW
```

---

### Padrões de Naming a Seguir

| Contexto | Convenção | Correto | Errado |
|---|---|---|---|
| Arquivos backend | `{recurso}.{tipo}.ts` | `auth.service.ts` | `AuthService.ts` |
| Módulo backend | `modules/{recurso}/` | `modules/auth/` | `modules/Auth/` |
| Store Zustand | `use{Domínio}Store` | `useAuthStore` | `authStore` (default export) |
| Hook | `use{Domínio}` | `useAuth` | `AuthHook` |
| Service frontend | `{recurso}.service.ts` | `auth.service.ts` | `authService.ts` |
| Resposta API sucesso | `{ data: {...} }` | `{ data: { accessToken, user } }` | `{ accessToken, user }` |
| Resposta API erro | `{ error: { code, message } }` | `{ error: { code: 'AUTH_REQUIRED', message: '...' } }` | `{ message: '...' }` |

---

### Código de Segurança — Checklist Obrigatório

- [ ] Senha nunca exposta na resposta da API (remover `passwordHash` do objeto retornado)
- [ ] Mesmo erro para email inexistente e senha errada (sem user enumeration)
- [ ] Bcrypt com 12 rounds (não usar valor menor mesmo em testes — use 1 round nos testes para velocidade, mas documente)
- [ ] Cookie com `httpOnly: true`, `sameSite: 'strict'`
- [ ] Cookie com `secure: true` apenas em produção (para funcionar em dev sem HTTPS)
- [ ] Rate limiting no endpoint de login
- [ ] Access token apenas em memória (Zustand), nunca em localStorage/sessionStorage
- [ ] Refresh token apenas em cookie httpOnly

---

### Referências Técnicas

- [Módulos Backend — Estrutura](../../planning-artifacts/architecture.md#module-structure-backend)
- [Autenticação JWT](../../planning-artifacts/architecture.md#authentication--security)
- [Formato de Resposta da API](../../planning-artifacts/architecture.md#api-response-format)
- [Padrões de Naming](../../planning-artifacts/architecture.md#naming-patterns)
- [Padrões de Teste](../../planning-artifacts/architecture.md#test-patterns)
- [Estrutura de Diretórios Completa](../../planning-artifacts/architecture.md#complete-project-directory-structure)
- [Story 1.1 — Base implementada](./1-1-configuracao-do-projeto-e-infraestrutura.md) — Padrões estabelecidos: app.ts, AppError, validate middleware, vitest config

---

### Aprendizados da Story 1.1

- `app.ts` usa importações nomeadas (`import { errorHandler }`) — seguir mesmo padrão
- `validate.middleware.ts` já existe e deve ser usado sem modificações
- `AppError` está em `../../lib/errors` (relativo ao módulo auth)
- Os testes backend mockam `./config` com `vi.mock` — seguir o mesmo padrão em `auth.service.test.ts`
- O `app.test.ts` existente não deve ser modificado
- O `frontend/vitest.config.ts` já tem alias `@` para `./src` — use `@/types` se preferir imports absolutos

---

## Dev Agent Record

### Agent Model Used

Claude Sonnet 4.6 (GitHub Copilot)

### Debug Log References

N/A — implementação concluída sem bloqueios.

### Completion Notes List

- ✅ Task 1: `backend/src/lib/jwt.ts` criado com `signAccessToken`, `signRefreshToken`, `verifyToken` tipados
- ✅ Task 2: `cookie-parser` instalado; `cookieParser()` registrado em `app.ts` após `express.json()`, antes dos routers
- ✅ Task 3: Módulo auth completo — `auth.schema.ts`, `auth.service.ts`, `auth.controller.ts`, `auth.routes.ts`; anti-timing-attack via dummy hash; sem enumeração de usuários
- ✅ Task 4: `auth.middleware.ts` (authenticate) e `authorize.middleware.ts` (authorize factory) criados
- ✅ Task 5: `authRouter` montado em `/api/v1/auth` em `app.ts`; comentários de orientação para stories 1.3+ preservados
- ✅ Task 6: `authStore.ts` (Zustand, in-memory only), `auth.service.ts` (frontend), `useAuth.ts` (hook com useMutation) criados
- ✅ Task 7: `LoginPage.tsx` conectado ao `useAuth().login`; erro de API exibido acessivelmente; `isLoggingIn` controla disabled do botão; `types/index.ts` atualizado com `LoginRequest`, `AuthUser`, `LoginResponse`, `RefreshResponse`
- ✅ Task 8: 8 testes de service backend (login válido, senha errada, email inexistente, mensagem idêntica, refresh válido, token inválido, usuário deletado, string vazia); 8 testes frontend (UI existentes preservados + 3 novos: submit chama login, botão desabilitado em loading, erro exibido)
- ✅ 11/11 testes backend passando; 8/8 testes frontend passando; `tsc --noEmit` backend: zero erros
- Tech debt documentado: JWT usa mesmo segredo para access e refresh tokens — separar em produção futura

### File List

**Novos (NEW):**
- `backend/src/lib/jwt.ts`
- `backend/src/middleware/auth.middleware.ts`
- `backend/src/middleware/authorize.middleware.ts`
- `backend/src/modules/auth/auth.routes.ts`
- `backend/src/modules/auth/auth.controller.ts`
- `backend/src/modules/auth/auth.service.ts`
- `backend/src/modules/auth/auth.schema.ts`
- `backend/src/modules/auth/auth.service.test.ts`
- `frontend/src/features/auth/authStore.ts`
- `frontend/src/features/auth/useAuth.ts`
- `frontend/src/services/auth.service.ts`

**Modificados (UPDATE):**
- `backend/src/app.ts` — adicionado `cookieParser()` + `authRouter` em `/api/v1/auth`
- `backend/package.json` — adicionada dependência `cookie-parser` + `@types/cookie-parser`
- `frontend/src/types/index.ts` — adicionados `LoginRequest`, `AuthUser`, `LoginResponse`, `RefreshResponse`
- `frontend/src/features/auth/LoginPage.tsx` — conectado ao `useAuth`, exibe erro, botão controla loading
- `frontend/src/features/auth/LoginPage.test.tsx` — adicionado `QueryClientProvider` wrapper, mock de `useAuth`, 3 novos testes

---

### Review Findings

> Code review realizado em 2026-05-19. Camadas: Blind Hunter, Edge Case Hunter, Acceptance Auditor.

**Patches (10 itens — correções sem ambiguidade):**

- [x] [Review][Patch] `clearCookie` em `logout` omite `secure`/`sameSite` — cookie não é removido em produção [`backend/src/modules/auth/auth.controller.ts`]
- [x] [Review][Patch] `DUMMY_HASH` está truncado (44 chars em vez de 60) — `bcrypt.compare` pode lançar exceção em vez de retornar `false`, quebrando a proteção anti-enumeração [`backend/src/modules/auth/auth.service.ts`]
- [x] [Review][Patch] Refresh token aceito como access token (e vice-versa) — sem `audience` claim para distinguir tipos; mesmo segredo compartilhado para ambos sem discriminação de tipo [`backend/src/lib/jwt.ts`, `backend/src/middleware/auth.middleware.ts`]
- [x] [Review][Patch] Sem limite de tamanho na senha (`max`) — `password: z.string().min(1)` aceita payloads arbitrariamente grandes, expondo bcrypt a DoS [`backend/src/modules/auth/auth.schema.ts`]
- [x] [Review][Patch] Rate limiting ausente em `POST /refresh` — AC7 exige proteção em "endpoints de autenticação" (plural) [`backend/src/modules/auth/auth.routes.ts`]
- [x] [Review][Patch] Cookie `secure` lê `process.env.NODE_ENV` diretamente em vez de `config.NODE_ENV` — inconsistência com o padrão de config do projeto [`backend/src/modules/auth/auth.controller.ts`]
- [x] [Review][Patch] `prisma` CLI está em `dependencies` em vez de `devDependencies` — aumenta imagem de produção desnecessariamente [`backend/package.json`]
- [x] [Review][Patch] `loginError.message` renderizado verbatim — erros 5xx podem vazar mensagens internas diretamente no UI [`frontend/src/features/auth/LoginPage.tsx`]
- [x] [Review][Patch] `authorize([])` nega todos os usuários autenticados silenciosamente sem aviso ou guard [`backend/src/middleware/authorize.middleware.ts`]
- [x] [Review][Patch] `catch {}` vazio em `authenticate` middleware — erros não-JWT são silenciados sem log [`backend/src/middleware/auth.middleware.ts`]

**Deferrals (6 itens — reais, mas fora do escopo desta story):**

- [x] [Review][Defer] Refresh tokens não revogados no servidor — logout apenas remove cookie, token permanece válido por 7 dias [`backend/src/modules/auth/auth.controller.ts`] — deferred, requer token blocklist (Redis); fora do escopo MVP
- [x] [Review][Defer] Sem interceptor Axios para refresh automático — accessToken perdido ao expirar [`frontend/src/services/api.ts`] — deferred, documentado explicitamente como responsabilidade da Story 1.3
- [x] [Review][Defer] Estado Zustand perdido no reload de página [`frontend/src/features/auth/authStore.ts`] — deferred, documentado como Story 1.3
- [x] [Review][Defer] `logoutMutation.mutateAsync` relança erros — call sites futuros precisam de try/catch [`frontend/src/features/auth/useAuth.ts`] — deferred, Story 1.3 gerencia navegação pós-logout
- [x] [Review][Defer] Rate limiter in-memory ineficaz em deploy multi-instância [`backend/src/modules/auth/auth.routes.ts`] — deferred, requer Redis store; fora do escopo MVP
- [x] [Review][Defer] Shared `JWT_SECRET` entre access e refresh token — spec 1.2 documenta explicitamente como tech debt MVP [`backend/src/lib/jwt.ts`] — deferred, segredos separados na Story de hardening de segurança
