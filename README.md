# Levva Orbit

Plataforma para acelerar onboarding em squads estratégicos. Backend Node.js/Express + Frontend React/Vite, banco PostgreSQL, autenticação JWT com RBAC em 4 papéis.

## Pré-requisitos

- [Podman](https://podman.io/) 5.x com uma máquina WSL em execução (`podman machine start`)
- [podman-compose](https://github.com/containers/podman-compose) 1.5+ instalado via pip: `pip install podman-compose`
- [Node.js 22 LTS](https://nodejs.org/) (apenas para execução local sem Podman)
- `curl` ou cliente REST (Postman/Insomnia) para validação de API

> **Por que Podman?** O projeto foi configurado para rodar com Podman (rootless) em vez do Docker. O Podman não requer daemon com privilégios de root e funciona nativamente no WSL2.

## Setup

> **Dica:** Você também pode pedir para a IA executar o setup completo por você. Use o comando `/bmad-quick-dev` com um pedido para subir tudo via `podman-compose`. Garanta que os pré-requisitos estão instalados antes de delegar.

### 1. Clonar e configurar variáveis de ambiente

```bash
git clone <repo-url>
cd levva-orbit

cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Os valores padrão dos arquivos `.env.example` funcionam para desenvolvimento e QA local sem edições adicionais.

### 2. Garantir que a máquina Podman está rodando

```bash
podman machine start
```

### 3. Subir os serviços

```bash
python -m podman_compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

Aguarde os três serviços iniciarem (observar logs de `backend` e `frontend`). As migrations do banco são aplicadas automaticamente na primeira subida.

| Serviço | URL |
|---|---|
| Frontend (Vite dev) | http://localhost:5173 |
| Backend (API) | http://localhost:3001 |
| PostgreSQL | localhost:5432 |
| Frontend (produção nginx) | http://localhost:8080 |

### 4. Confirmar health check

```bash
curl http://localhost:3001/api/v1/health
# → {"status":"ok"}
```

### 5. Criar o usuário admin padrão

Execute uma única vez após a primeira subida para criar o usuário de acesso inicial:

**Windows (PowerShell):**
```powershell
$script = @'
const { PrismaClient } = require('@prisma/client');
const b = require('bcryptjs');
const p = new PrismaClient();
b.hash('Admin@1234', 12)
  .then(h => p.user.create({ data: { email: 'admin@levva.io', name: 'Admin QA', passwordHash: h, role: 'ADMIN' } }))
  .then(u => { console.log('Criado:', u.email); p.$disconnect(); })
  .catch(e => { console.error(e.message); p.$disconnect(); process.exit(1); });
'@
$script | Out-File -FilePath "$env:TEMP\seed-admin.js" -Encoding utf8
podman cp "$env:TEMP\seed-admin.js" levva-orbit_backend_1:/app/seed-admin.js
podman exec -w /app levva-orbit_backend_1 node seed-admin.js
```

**Linux/macOS (bash):**
```bash
cat << 'EOF' > /tmp/seed-admin.js
const { PrismaClient } = require('@prisma/client');
const b = require('bcryptjs');
const p = new PrismaClient();
b.hash('Admin@1234', 12)
  .then(h => p.user.create({ data: { email: 'admin@levva.io', name: 'Admin QA', passwordHash: h, role: 'ADMIN' } }))
  .then(u => { console.log('Criado:', u.email); p.$disconnect(); })
  .catch(e => { console.error(e.message); p.$disconnect(); process.exit(1); });
EOF
podman cp /tmp/seed-admin.js levva-orbit_backend_1:/app/seed-admin.js
podman exec -w /app levva-orbit_backend_1 node seed-admin.js
```

Resultado esperado: `Criado: admin@levva.io`

> **Credenciais padrão**
> - **E-mail:** `admin@levva.io`
> - **Senha:** `Admin@1234`
> - **Papel:** `ADMIN` → acesso a `/admin` após login em http://localhost:5173

---

## Validação do Épico 1 — Fundação e Autenticação

### Pré-condição: criar usuário admin inicial

Execute o **passo 5 do Setup** acima antes de iniciar a validação.

---

### Story 1.1 — Infraestrutura

| # | Verificação | Comando / Ação |
|---|---|---|
| AC1 | Três serviços sobem sem erro | Confirmar logs sem `Error` após `podman_compose up` |
| AC2 | Tabelas do banco criadas | `podman exec -it levva-orbit_db_1 psql -U levva -d levva_orbit -c "\dt"` → listar `users`, `squads`, `squad_memberships` |
| AC3 | Frontend renderiza login | Abrir http://localhost:5173 → página de login visível sem erro no console |
| AC4 | `.env.example` suficientes para dev | Copiar examples sem editar → app sobe normalmente |
| AC5 | Health check retorna 200 | `curl -i http://localhost:3001/api/v1/health` → `HTTP/1.1 200` e `{"status":"ok"}` |

---

### Story 1.2 — Autenticação (Login / Refresh / Logout)

```bash
# AC1 — Login com credenciais válidas
curl -c cookies.txt -s -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@levva.io","password":"Admin@1234"}' | jq .
# → { "data": { "accessToken": "...", "user": { "id": "...", "role": "ADMIN" } } }
# → cookie refresh_token definido (httpOnly)

# AC2 — Renovar token
curl -b cookies.txt -s -X POST http://localhost:3001/api/v1/auth/refresh | jq .
# → { "data": { "accessToken": "..." } }

# AC3 — Refresh sem cookie → 401
curl -s -X POST http://localhost:3001/api/v1/auth/refresh | jq .
# → { "error": { "code": "AUTH_REQUIRED", ... } }

# AC4 — Logout limpa cookie
curl -b cookies.txt -c cookies.txt -s -o /dev/null -w "%{http_code}" \
  -X POST http://localhost:3001/api/v1/auth/logout
# → 204

# AC6 — Credenciais inválidas não revelam se e-mail existe
curl -s -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"naoexiste@levva.io","password":"qualquer"}' | jq .
# → { "error": { "code": "AUTH_REQUIRED", "message": "Credenciais inválidas" } }

# AC7 — Rate limiting (executar 11 vezes rápido)
for i in $(seq 1 11); do curl -s -o /dev/null -w "%{http_code}\n" -X POST \
  http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"x@x.com","password":"y"}'; done
# → primeiros retornam 401; o 11º retorna 429
```

**Frontend (AC8):** Abrir http://localhost:5173 → preencher credenciais válidas → submeter → redireciona para `/admin`. Preencher credenciais inválidas → mensagem de erro exibida no formulário.

---

### Story 1.3 — Shell Autenticado e RBAC

> Obtenha o access token pelo login antes de executar os comandos abaixo:
> ```bash
> TOKEN=$(curl -c cookies.txt -s -X POST http://localhost:3001/api/v1/auth/login \
>   -H "Content-Type: application/json" \
>   -d '{"email":"admin@levva.io","password":"Admin@1234"}' | jq -r '.data.accessToken')
> ```

```bash
# AC1 — Rota protegida sem token → 401
curl -s http://localhost:3001/api/v1/users | jq .error.code
# → "AUTH_REQUIRED"
```

**Frontend:**

| # | Verificação | Ação |
|---|---|---|
| AC1 | Rota protegida sem sessão redireciona | Abrir http://localhost:5173/admin sem login → redireciona para `/login` |
| AC2 | Redirect pós-login por papel | Logar como ADMIN → vai para `/admin`; criar usuário `NEW_COLLABORATOR` e logar → vai para `/onboarding` |
| AC3 | Renovação silenciosa | Observar no DevTools (Network) que após expirar o access token (15 min), o interceptor chama `/auth/refresh` automaticamente |
| AC4 | Sidebar por papel | ADMIN vê itens de Admin + Governança; `NEW_COLLABORATOR` vê apenas Onboarding |
| AC5 | Acesso direto a rota não autorizada | Logar como `NEW_COLLABORATOR`, acessar http://localhost:5173/admin → redireciona com toast de acesso não autorizado |

---

### Story 1.4 — Gestão de Usuários e Squads (ADMIN)

```bash
# AC1 — Criar usuário
curl -s -X POST http://localhost:3001/api/v1/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"colab@levva.io","name":"Colaborador Teste","password":"Colab@1234","role":"NEW_COLLABORATOR"}' | jq .
# → HTTP 201, objeto user sem passwordHash

# AC2 — Listar usuários com paginação
curl -s "http://localhost:3001/api/v1/users?page=1&pageSize=20" \
  -H "Authorization: Bearer $TOKEN" | jq .
# → { "data": [...], "meta": { "total": N, "page": 1, "pageSize": 20 } }

# AC3 — Atualizar usuário (substituir <userId> pelo id retornado acima)
curl -s -X PUT http://localhost:3001/api/v1/users/<userId> \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Colaborador Renomeado"}' | jq .
# → HTTP 200, nome atualizado

# AC4 — RBAC: papel não-ADMIN recebe 403
COLAB_TOKEN=$(curl -c colab-cookies.txt -s -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"colab@levva.io","password":"Colab@1234"}' | jq -r '.data.accessToken')
curl -s -X POST http://localhost:3001/api/v1/users \
  -H "Authorization: Bearer $COLAB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"x@x.io","name":"X","password":"X@12345678","role":"DHO"}' | jq .error.code
# → "FORBIDDEN"

# AC5 — Criar squad
curl -s -X POST http://localhost:3001/api/v1/squads \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Squad Alpha","project":"Orbit","client":"Levva"}' | jq .
# → HTTP 201, squad criado

# AC6 — E-mail duplicado → 409
curl -s -X POST http://localhost:3001/api/v1/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"email":"colab@levva.io","name":"Dup","password":"Colab@1234","role":"NEW_COLLABORATOR"}' | jq .error.code
# → "CONFLICT"
```

**Frontend (AC7):** Logar como ADMIN → acessar `/admin` → aba **Usuários**: criar, listar, editar usuário. Aba **Squads**: criar squad.

---

### Story 1.5 — Associação de Contexto de Squad

```bash
# Usar o squadId e userId retornados nas stories anteriores
SQUAD_ID=<squadId>
USER_ID=<userId>

# AC1 — Criar membership
curl -s -X POST http://localhost:3001/api/v1/squads/$SQUAD_ID/memberships \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":\"$USER_ID\",\"roleInSquad\":\"Dev\"}" | jq .
# → HTTP 201, membership criada

MEMBERSHIP_ID=$(curl -s http://localhost:3001/api/v1/squads/$SQUAD_ID/memberships \
  -H "Authorization: Bearer $TOKEN" | jq -r '.data[0].id')

# AC2 — Atualizar membership e verificar auditoria
curl -s -X PUT http://localhost:3001/api/v1/squads/$SQUAD_ID/memberships/$MEMBERSHIP_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"roleInSquad":"Tech Lead"}' | jq .
# → HTTP 200, roleInSquad atualizado

# Verificar evento de auditoria no banco
podman exec -it levva-orbit_db_1 psql -U levva -d levva_orbit \
  -c "SELECT entity_type, action, actor_id FROM audit_events ORDER BY created_at DESC LIMIT 1;"
# → SquadMembership | UPDATED | <adminId>

# AC4 — Usuário já no squad → 409
curl -s -X POST http://localhost:3001/api/v1/squads/$SQUAD_ID/memberships \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":\"$USER_ID\",\"roleInSquad\":\"Dev\"}" | jq .error.code
# → "CONFLICT"

# AC5 — Não-ADMIN recebe 403
curl -s -X POST http://localhost:3001/api/v1/squads/$SQUAD_ID/memberships \
  -H "Authorization: Bearer $COLAB_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"userId\":\"$USER_ID\"}" | jq .error.code
# → "FORBIDDEN"

# AC6 — Listar memberships
curl -s http://localhost:3001/api/v1/squads/$SQUAD_ID/memberships \
  -H "Authorization: Bearer $TOKEN" | jq .
# → { "data": [{ ..., "user": { "id", "name", "email", "role" } }] }
```

**Frontend (AC7):** Em `/admin` → aba **Squads** → botão "Gerenciar Membros" do squad criado → dialog exibe membros atuais e permite adicionar/editar.

---

### Testes Automatizados

```bash
# Backend — unit tests
cd backend
npm test

# Frontend — unit tests
cd frontend
npm test
```

---

## Comandos Podman

```bash
# Subir em desenvolvimento (hot-reload)
python -m podman_compose -f docker-compose.yml -f docker-compose.dev.yml up

# Rebuild forçado (após mudanças em Dockerfile ou dependências)
python -m podman_compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Subir em modo produção (frontend acessível em http://localhost:8080)
python -m podman_compose up

# Parar serviços
python -m podman_compose -f docker-compose.yml -f docker-compose.dev.yml down

# Parar e remover volumes (apaga o banco de dados)
python -m podman_compose -f docker-compose.yml -f docker-compose.dev.yml down -v
```

> **Nota sobre portas privilegiadas:** Podman rootless não expõe portas abaixo de 1024. Por isso o nginx de produção está mapeado para a porta `8080` (em vez de `80`). Em desenvolvimento o Vite dev server usa a porta `5173`, sem restrições.

## Comandos sem Docker

### Backend

```bash
cd backend
npm install
cp .env.example .env
npx prisma migrate deploy
npm run dev       # desenvolvimento
npm run build ; npm start  # produção
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev       # desenvolvimento
npm run build ; npm run preview  # produção
```

## Estrutura do Projeto

```
levva-orbit/
├── docker-compose.yml          # Produção
├── docker-compose.dev.yml      # Overrides de desenvolvimento
├── backend/                    # API Node.js/Express/TypeScript
│   ├── prisma/                 # Schema e migrations do banco
│   └── src/                    # Código-fonte
└── frontend/                   # SPA React/Vite/TypeScript
    └── src/                    # Código-fonte
```

## Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite 6 + TypeScript 5 + shadcn/ui + Tailwind 4 |
| Backend | Node.js 22 + Express 5 + TypeScript 5 + Prisma 6 |
| Banco de Dados | PostgreSQL 16 |
| Infra | Docker Compose v2 + nginx |
