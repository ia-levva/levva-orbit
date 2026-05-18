# Levva Orbit

Plataforma para acelerar onboarding em squads estratégicos.

## Pré-requisitos

- [Docker](https://www.docker.com/) e Docker Compose v2
- [Node.js 22 LTS](https://nodejs.org/) (para desenvolvimento local sem Docker)

## Setup Rápido

### 1. Configurar variáveis de ambiente

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

> Edite os valores em `.env` e `backend/.env` antes de subir em produção.

### 2. Subir o ambiente de desenvolvimento

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

Serviços disponíveis:
- **Frontend (Vite dev server):** http://localhost:5173
- **Backend (API):** http://localhost:3001
- **PostgreSQL:** localhost:5432

### 3. Verificar saúde da API

```bash
curl http://localhost:3001/api/v1/health
# → {"status":"ok"}
```

## Comandos Úteis

### Docker

```bash
# Subir em modo produção
docker compose up

# Subir em modo desenvolvimento (com hot-reload)
docker compose -f docker-compose.yml -f docker-compose.dev.yml up

# Rebuild forçado
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Parar todos os serviços
docker compose down

# Parar e remover volumes (cuidado: apaga o banco)
docker compose down -v
```

### Backend (sem Docker)

```bash
cd backend
npm install
cp .env.example .env

# Iniciar banco PostgreSQL separadamente (ou via Docker)
# Executar migrations
npx prisma migrate deploy

# Modo desenvolvimento
npm run dev

# Build de produção
npm run build
npm start
```

### Frontend (sem Docker)

```bash
cd frontend
npm install
cp .env.example .env

# Modo desenvolvimento
npm run dev

# Build de produção
npm run build
npm run preview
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
