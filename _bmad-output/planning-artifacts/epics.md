---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
inputDocuments:
  - _bmad-output/planning-artifacts/prd.md
  - _bmad-output/planning-artifacts/architecture.md
---

# Levva Orbit - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for Levva Orbit, decomposing the requirements from the PRD and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: Novo colaborador pode acessar sua jornada de onboarding associada ao seu papel e squad.
FR2: Líder pode visualizar jornadas de onboarding das pessoas sob sua responsabilidade.
FR3: DHO pode visualizar, revisar e ajustar configurações de orientação institucional aplicadas ao onboarding.
FR4: Sistema pode associar cada usuário a contexto de projeto, cliente, papel e etapa de onboarding.
FR5: Usuário autorizado pode atualizar dados de contexto de onboarding quando houver mudança de alocação.
FR6: Novo colaborador pode visualizar lista ordenada de próximos passos de onboarding.
FR7: Sistema pode classificar passos por criticidade operacional.
FR8: Sistema pode indicar dependências entre passos de onboarding.
FR9: Novo colaborador pode marcar passos como concluídos quando critérios definidos forem atendidos.
FR10: Sistema pode recalcular estado da jornada quando pendências forem criadas, resolvidas ou reclassificadas.
FR11: Usuário autorizado pode registrar exceções de jornada com justificativa.
FR12: Sistema pode registrar pendências de onboarding com tipo, impacto e responsável.
FR13: Novo colaborador pode acompanhar status e histórico de cada pendência associada à sua jornada.
FR14: Líder pode identificar pendências críticas abertas por pessoa e por squad.
FR15: Usuário autorizado pode reclassificar criticidade de pendência conforme mudança de contexto.
FR16: Sistema pode sinalizar risco operacional quando pendências críticas ultrapassarem limites definidos.
FR17: Sistema pode apresentar recomendações de próxima ação para cada etapa da jornada.
FR18: Sistema deve classificar cada recomendação como regra, orientação ou sugestão.
FR19: Sistema deve exibir fonte de contexto para cada recomendação.
FR20: Sistema deve exibir justificativa explícita para cada recomendação.
FR21: Usuário autorizado pode revisar e ajustar recomendações em pontos sensíveis.
FR22: Sistema pode registrar resultado da revisão humana das recomendações revisadas.
FR23: Sistema pode calcular status de prontidão operacional por pessoa com base em critérios definidos.
FR24: Novo colaborador pode visualizar critérios de prontidão mínima e seu progresso atual.
FR25: Líder pode visualizar status consolidado por pessoa (em onboarding, em risco, bloqueado, pronto para primeira atividade).
FR26: Sistema pode indicar motivo principal do status atual de prontidão.
FR27: Usuário autorizado pode ajustar critérios de prontidão com versionamento de regra.
FR28: Sistema pode registrar eventos críticos de onboarding para trilha de auditoria operacional.
FR29: DHO pode consultar histórico de decisões, exceções e alterações de critério de jornada.
FR30: Usuário de suporte pode investigar casos com bloqueio recorrente usando histórico de pendências e recomendações.
FR31: Sistema pode manter registro de ownership das regras e orientações ativas.
FR32: Usuário autorizado pode publicar nova versão de regra/orientação mantendo rastreabilidade da versão anterior.
FR33: Sistema pode importar dados de novos colaboradores a partir de fontes internas definidas.
FR34: Sistema pode sincronizar atualizações de status de pendências com sistemas externos autorizados.
FR35: Sistema pode validar dados obrigatórios recebidos por integração antes de aplicação no fluxo.
FR36: Sistema pode registrar falhas de integração com contexto suficiente para correção operacional.

### NonFunctional Requirements

NFR1: Tela inicial autenticada deve estar utilizável em até 2,5 segundos em condições padrão de rede corporativa.
NFR2: Ações críticas de jornada (atualizar status, registrar pendência, concluir passo) devem retornar confirmação em até 1 segundo em operação nominal.
NFR3: Consultas de status por squad no escopo do MVP devem retornar resultados em até 2 segundos para volumes esperados de uso inicial.
NFR4: Dados de onboarding devem ser protegidos em trânsito e em repouso.
NFR5: Acesso a informações deve respeitar segregação por perfil e princípio de menor privilégio.
NFR6: Eventos críticos de alteração de regras, status e exceções devem possuir trilha auditável com autoria e data/hora.
NFR7: Recomendações e justificativas devem manter integridade de origem para evitar manipulação indevida de contexto.
NFR8: A solução deve suportar crescimento de 10x no número de usuários onboardados mantendo degradação controlada de desempenho.
NFR9: Arquitetura deve permitir expansão progressiva de jornadas, regras e integrações sem reescrita da base funcional.
NFR10: Fluxos críticos de onboarding devem atender critérios práticos de WCAG 2.1 AA.
NFR11: Navegação completa por teclado deve estar disponível nas telas principais de jornada, status e pendências.
NFR12: Mensagens de erro e alerta devem ser compreensíveis e associadas ao contexto da ação do usuário.
NFR13: Integrações de dados de onboarding devem oferecer validação de schema e rejeição explícita de payload inválido.
NFR14: Falhas de sincronização devem ser detectadas, registradas e recuperáveis sem perda de consistência de estado.
NFR15: Atualizações provenientes de integrações devem manter idempotência para evitar duplicidade de eventos e pendências.

### Additional Requirements

- **Infraestrutura:** Projeto provisionado com Docker Compose gerenciando três serviços: `db` (PostgreSQL 16), `backend` (Node.js/Express), `frontend` (nginx + SPA). Inclui configurações separadas de produção (`docker-compose.yml`) e desenvolvimento (`docker-compose.dev.yml`).
- **Stack definida pelo usuário:** React 18.x + Vite 6.x + TypeScript 5.x + shadcn/ui + Tailwind CSS 4.x (frontend); Node.js 22 LTS + Express.js 5.x + TypeScript 5.x + Prisma 6.x (backend); PostgreSQL 16 (banco de dados).
- **Autenticação JWT interna:** Login por email/senha com access token (15 min) e refresh token em httpOnly cookie (7 dias); renovação silenciosa via interceptor Axios; sem provedores OAuth externos no MVP.
- **RBAC com 4 papéis:** `NEW_COLLABORATOR`, `DELIVERY_LEADER`, `DHO`, `ADMIN` — implementado como middleware `authorize(roles)` no Express; queries Prisma sempre filtradas por `userId` ou `squadId`.
- **Prisma Schema como fonte única de verdade:** Migrations gerenciadas via `prisma migrate`; todas as entidades do domínio modeladas no schema (`users`, `squads`, `onboarding_journeys`, `journey_steps`, `pending_items`, `recommendations`, `human_reviews`, `readiness_events`, `audit_events`).
- **Padrão de módulo backend:** Cada domínio segue estrutura fixa `routes + controller + service + schema`; controllers nunca acessam Prisma diretamente; services nunca acessam req/res.
- **Padrão de resposta da API:** Formato uniforme `{ data }` para recurso único, `{ data, meta }` para coleções, `{ error: { code, message, details } }` para erros; códigos de erro padronizados (`AUTH_REQUIRED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `CONFLICT`, `INTERNAL_ERROR`).
- **Padrão de auditoria append-only:** Todos os eventos críticos de negócio registrados em `audit_events` via helper `createAuditEvent`; registros nunca atualizados ou deletados.
- **Rotas de integração com API key:** `POST /api/v1/integration/collaborators` e `POST /api/v1/integration/pending-items` para sistemas externos autorizados, com validação de schema e idempotência.
- **Tratamento de erros centralizado:** Classe `AppError` para erros de negócio; middleware `errorHandler` centralizado; erros Zod mapeados para `VALIDATION_ERROR`; erros Prisma mapeados para `CONFLICT`/`NOT_FOUND`.
- **Testes co-localizados com Vitest:** Testes unitários de service (backend) com Prisma mockado; testes de componente (frontend) com Testing Library + MSW.
- **Segurança de transporte:** TLS terminado no nginx; CORS para `FRONTEND_URL`; Helmet.js para headers HTTP; rate limiting em rotas de autenticação via `express-rate-limit`.
- **Frontend SPA:** React Router v6 com layout aninhado; rotas protegidas via `<ProtectedRoute>`; lazy loading de páginas; TanStack Query para server state; Zustand para estado de autenticação.
- **Componentes compartilhados:** `StatusBadge`, `CriticalityBadge`, `RecommendationCard`, `ErrorBoundary`, `LoadingSpinner` definidos como componentes reutilizáveis em `components/shared/`.

### UX Design Requirements

Nenhum documento de UX Design encontrado. Requisitos de experiência do usuário derivados do PRD e da Arquitetura:

- UX-DR1: Interface desktop-first com responsividade mínima para tablet e notebook; mobile full experience postergado para pós-MVP.
- UX-DR2: Suporte prioritário a Chrome e Edge (versões correntes); suporte secundário ao Firefox moderno.
- UX-DR3: Conformidade prática com WCAG 2.1 AA nos fluxos críticos de onboarding (contraste, rótulos, feedback de erro, navegação por teclado).
- UX-DR4: Componentes reutilizáveis para exibição de status de jornada (`StatusBadge`), criticidade (`CriticalityBadge`) e recomendação com tipo+fonte+justificativa (`RecommendationCard`).
- UX-DR5: Tela de visão da jornada do colaborador com lista de passos ordenados por criticidade, responsável, dependência e status.
- UX-DR6: Modal para registro de exceção com campo obrigatório de justificativa.
- UX-DR7: Tela de visão de liderança com grid de status por pessoa (em onboarding, em risco, bloqueado, pronto).
- UX-DR8: Páginas de governança para DHO: trilha de auditoria, gestão de regras/orientações e fila de revisão humana.
- UX-DR9: Toast notifications para feedback de ações do usuário (erros e confirmações).
- UX-DR10: Clareza de estado em cada passo: ação recomendada visível, responsável identificado e justificativa explícita sempre presentes.

### FR Coverage Map

FR1: Epic 2 — novo colaborador acessa jornada associada ao seu papel e squad
FR2: Epic 5 — líder visualiza jornadas das pessoas sob sua responsabilidade
FR3: Epic 6 — DHO ajusta configurações de orientação institucional
FR4: Epic 1 — associação usuário-projeto-cliente-papel-etapa de onboarding
FR5: Epic 1 — atualização de contexto por mudança de alocação
FR6: Epic 2 — lista ordenada de próximos passos de onboarding
FR7: Epic 2 — classificação de passos por criticidade operacional
FR8: Epic 2 — indicação de dependências entre passos
FR9: Epic 2 — conclusão de passos quando critérios forem atendidos
FR10: Epic 2 — recálculo de estado da jornada por mudança de pendências
FR11: Epic 2 — registro de exceções de jornada com justificativa
FR12: Epic 3 — registro de pendências com tipo, impacto e responsável
FR13: Epic 3 — acompanhamento de status e histórico de pendências pelo colaborador
FR14: Epic 5 — líder identifica pendências críticas abertas por pessoa e squad
FR15: Epic 3 — reclassificação de criticidade de pendência
FR16: Epic 3 — sinalização de risco quando limites críticos são ultrapassados
FR17: Epic 4 — recomendações de próxima ação para cada etapa
FR18: Epic 4 — classificação de recomendação como regra/orientação/sugestão
FR19: Epic 4 — exibição de fonte de contexto da recomendação
FR20: Epic 4 — exibição de justificativa explícita da recomendação
FR21: Epic 4 — revisão e ajuste de recomendações em pontos sensíveis
FR22: Epic 4 — registro do resultado da revisão humana
FR23: Epic 5 — cálculo de status de prontidão operacional por pessoa
FR24: Epic 5 — colaborador visualiza critérios de prontidão mínima e progresso
FR25: Epic 5 — status consolidado por pessoa para liderança
FR26: Epic 5 — indicação do motivo principal do status atual
FR27: Epic 5 — ajuste de critérios de prontidão com versionamento de regra
FR28: Epic 6 — registro de eventos críticos para trilha de auditoria operacional
FR29: Epic 6 — DHO consulta histórico de decisões, exceções e alterações de critério
FR30: Epic 6 — investigação de bloqueios recorrentes por usuário de suporte
FR31: Epic 6 — registro de ownership de regras e orientações ativas
FR32: Epic 6 — publicação de nova versão de regra/orientação com rastreabilidade
FR33: Epic 7 — importação de dados de novos colaboradores de fontes internas
FR34: Epic 7 — sincronização de status de pendências com sistemas externos
FR35: Epic 7 — validação de dados obrigatórios recebidos por integração
FR36: Epic 7 — registro de falhas de integração com contexto de correção

## Epic List

### Epic 1: Fundação e Autenticação
Usuários acessam a aplicação de forma segura com controle de acesso por papel. O ambiente completo está provisionado: Docker Compose com banco de dados, backend e frontend; autenticação JWT com refresh token em httpOnly cookie; RBAC com 4 papéis; módulos de usuários e squads funcionais; app shell com rotas protegidas por papel.
**FRs cobertos:** FR4, FR5
**Módulos backend:** `auth`, `users`, `squads`
**Features frontend:** `auth` (LoginPage, authStore, useAuth), app shell (AppLayout, Sidebar, Header), ProtectedRoute

### Epic 2: Jornada de Onboarding
Novo colaborador acessa sua jornada personalizada, visualiza próximos passos ordenados por criticidade, acompanha dependências entre passos, conclui passos com critérios atendidos, registra exceções com justificativa e a jornada é recalculada automaticamente ao mudar o estado das pendências.
**FRs cobertos:** FR1, FR6, FR7, FR8, FR9, FR10, FR11
**Módulos backend:** `journeys`, `journey-steps`
**Features frontend:** `onboarding` (JourneyPage, StepList, StepCard, ExceptionModal, useJourney)

### Epic 3: Pendências e Desbloqueio Operacional
Colaboradores e usuários autorizados registram e acompanham pendências críticas com tipo, impacto e responsável. O sistema sinaliza risco operacional antecipado quando limites são ultrapassados e suporta reclassificação de criticidade conforme mudança de contexto.
**FRs cobertos:** FR12, FR13, FR15, FR16
**Módulos backend:** `pending-items`
**Features frontend:** `pending-items` (PendingItemsPage, PendingItemCard, ReclassifyModal, usePendingItems)

### Epic 4: Recomendações Explicáveis
Cada passo da jornada exibe recomendações de próxima ação com tipo obrigatório (regra/orientação/sugestão), fonte de contexto e justificativa explícita. Usuários autorizados revisam recomendações sensíveis e o resultado da revisão humana é registrado com rastreabilidade.
**FRs cobertos:** FR17, FR18, FR19, FR20, FR21, FR22
**Módulos backend:** `recommendations`, `governance` (human-reviews)
**Componentes frontend:** `RecommendationCard` (shared), `HumanReviewPage` (governance)

### Epic 5: Prontidão e Visibilidade para Liderança
O sistema calcula o status de prontidão operacional por pessoa com critérios explícitos e versionáveis. Colaboradores acompanham seu progresso de prontidão mínima. Líderes visualizam dashboard acionável com status consolidado por pessoa (em onboarding, em risco, bloqueado, pronto), motivo principal e pendências críticas identificáveis.
**FRs cobertos:** FR2, FR14, FR23, FR24, FR25, FR26, FR27
**Módulos backend:** `readiness`
**Features frontend:** `readiness` (ReadinessWidget, useReadiness), `leadership` (TeamOverviewPage, PersonStatusCard, useTeamStatus)

### Epic 6: Governança, Auditoria e DHO
DHO tem acesso completo à trilha de auditoria, histórico de decisões e exceções, fila de revisão humana em pontos sensíveis, gestão de regras e orientações com ownership explícito e publicação de nova versão com rastreabilidade da versão anterior.
**FRs cobertos:** FR3, FR28, FR29, FR30, FR31, FR32
**Módulos backend:** `governance` (audit-events, rules, human-reviews)
**Features frontend:** `governance` (AuditPage, RuleManagementPage, HumanReviewPage, useGovernance)

### Epic 7: Integração Operacional
A plataforma expõe endpoints autenticados por API key para importar novos colaboradores e sincronizar atualizações de status de pendências de sistemas externos. Todos os payloads passam por validação de schema Zod com rejeição explícita, idempotência garantida e registro de falhas com contexto suficiente para correção.
**FRs cobertos:** FR33, FR34, FR35, FR36
**Módulos backend:** `integration` (rotas dedicadas com validação e idempotência)

---

## Epic 1: Fundação e Autenticação

Usuários acessam a aplicação de forma segura com controle de acesso por papel. O ambiente completo está provisionado: Docker Compose com banco de dados, backend e frontend; autenticação JWT com refresh token em httpOnly cookie; RBAC com 4 papéis; módulos de usuários e squads funcionais; app shell com rotas protegidas por papel.

### Story 1.1: Configuração do Projeto e Infraestrutura

Como desenvolvedor,
quero o projeto configurado com Docker Compose, backend TypeScript, frontend React e banco de dados provisionado,
para que o time possa iniciar o desenvolvimento com um ambiente funcional e reproduzível.

**Acceptance Criteria:**

**Given** que o repositório foi clonado,
**When** `docker compose -f docker-compose.yml -f docker-compose.dev.yml up` é executado,
**Then** os três serviços (`db`, `backend`, `frontend`) inicializam sem erros e se comunicam corretamente.

**Given** que o backend inicia,
**When** o Prisma executa a migration inicial,
**Then** o banco de dados contém as tabelas `users`, `squads` e `squad_memberships` conforme o schema.

**Given** que o frontend inicia via Vite dev server (porta 5173),
**When** o browser acessa a URL,
**Then** a página de login é renderizada sem erros.

**Given** que os arquivos `.env.example` existem em `/`, `backend/` e `frontend/`,
**When** o desenvolvedor copia cada um para `.env`,
**Then** a aplicação sobe com os valores padrão de desenvolvimento.

**Given** que o backend está em execução,
**When** `GET /api/v1/health` é chamado,
**Then** retorna `{ "status": "ok" }` com HTTP 200.

### Story 1.2: Autenticação de Usuário (Login, Refresh e Logout)

Como usuário do sistema,
quero fazer login com meu e-mail e senha e ter minha sessão mantida com segurança,
para que apenas eu possa acessar meus dados e a sessão seja renovada automaticamente.

**Acceptance Criteria:**

**Given** e-mail e senha válidos,
**When** `POST /api/v1/auth/login` é chamado,
**Then** um access token JWT (15 min) é retornado no body e um refresh token JWT (7 dias) é definido como cookie `httpOnly`, `SameSite=Strict`, `Secure` em produção.

**Given** um access token expirado e refresh token válido no cookie,
**When** `POST /api/v1/auth/refresh` é chamado,
**Then** um novo access token é retornado com HTTP 200.

**Given** um refresh token ausente ou inválido,
**When** `POST /api/v1/auth/refresh` é chamado,
**Then** HTTP 401 com código `AUTH_REQUIRED` é retornado.

**Given** uma sessão autenticada,
**When** `POST /api/v1/auth/logout` é chamado,
**Then** o cookie é removido e a resposta retorna HTTP 204.

**Given** uma senha durante criação de usuário,
**When** armazenada no banco,
**Then** é persistida como hash bcrypt com 12 rounds e nunca em texto plano.

**Given** senha incorreta,
**When** `POST /api/v1/auth/login` é chamado,
**Then** HTTP 401 é retornado sem revelar se o e-mail existe (sem enumeração de usuários).

### Story 1.3: Shell Autenticado com Controle de Acesso por Papel

Como usuário autenticado,
quero ser direcionado à área correta da aplicação após o login com navegação adaptada ao meu papel,
para que eu acesse apenas as funcionalidades relevantes à minha responsabilidade.

**Acceptance Criteria:**

**Given** um usuário não autenticado,
**When** tenta acessar qualquer rota protegida,
**Then** é redirecionado para `/login`.

**Given** login bem-sucedido,
**When** o frontend recebe o access token,
**Then** armazena no Zustand (`authStore`) e redireciona para o dashboard inicial correspondente ao papel.

**Given** resposta HTTP 401 de uma chamada API,
**When** o interceptor Axios detecta o erro,
**Then** tenta renovar o token via `POST /api/v1/auth/refresh`; se renovado, reexecuta a requisição original; se falhar, faz logout automático.

**Given** papel `NEW_COLLABORATOR`,
**When** o app shell renderiza,
**Then** o Sidebar exibe apenas itens de navegação de onboarding; dado papel `DELIVERY_LEADER`, exibe itens de liderança; dado `DHO` ou `ADMIN`, exibe itens de governança e administração.

**Given** acesso direto a uma rota restrita por papel,
**When** o usuário não possui o papel necessário,
**Then** é redirecionado ao dashboard inicial com mensagem de acesso não autorizado.

### Story 1.4: Gestão Administrativa de Usuários e Squads

Como ADMIN,
quero criar e gerenciar usuários e squads no sistema,
para que a estrutura organizacional esteja configurada antes do onboarding ser iniciado.

**Acceptance Criteria:**

**Given** credenciais ADMIN e payload com `email`, `name` e `role` válidos,
**When** `POST /api/v1/users` é chamado,
**Then** novo usuário é criado e retornado com HTTP 201.

**Given** credenciais ADMIN,
**When** `GET /api/v1/users` é chamado,
**Then** lista paginada é retornada com `{ data: [...], meta: { total, page, pageSize } }`.

**Given** credenciais ADMIN e payload válido,
**When** `PUT /api/v1/users/:userId` é chamado,
**Then** usuário é atualizado e retornado com HTTP 200.

**Given** papel não-ADMIN,
**When** `POST /api/v1/users` ou `POST /api/v1/squads` é chamado,
**Then** HTTP 403 com código `FORBIDDEN` é retornado.

**Given** credenciais ADMIN com nome, projeto e cliente,
**When** `POST /api/v1/squads` é chamado,
**Then** novo squad é criado com HTTP 201.

**Given** e-mail duplicado,
**When** `POST /api/v1/users` é chamado,
**Then** HTTP 409 com código `CONFLICT` é retornado.

### Story 1.5: Associação de Contexto de Squad (FR4, FR5)

Como ADMIN,
quero associar usuários a squads com papel, projeto e contexto de cliente, e atualizar esse contexto quando a alocação mudar,
para que cada usuário tenha contexto de onboarding bem definido no sistema.

**Acceptance Criteria:**

**Given** `userId` e `squadId` válidos,
**When** `POST /api/v1/squads/:squadId/memberships` é chamado com `{ userId, roleInSquad }`,
**Then** um registro `squad_membership` é criado com HTTP 201, cobrindo FR4.

**Given** membership existente,
**When** `PUT /api/v1/squads/:squadId/memberships/:membershipId` é chamado com papel ou contexto atualizado,
**Then** o registro é atualizado com HTTP 200 e um evento de auditoria é registrado em `audit_events` com `entityType: 'SquadMembership'`, `action: 'UPDATED'`, `actorId` e timestamp, cobrindo FR5 e NFR6.

**Given** `userId` ou `squadId` inexistente,
**When** o endpoint é chamado,
**Then** HTTP 404 com código `NOT_FOUND` é retornado.

**Given** usuário já pertencente ao squad,
**When** `POST` é chamado novamente,
**Then** HTTP 409 com código `CONFLICT` é retornado.

**Given** papel não-ADMIN,
**When** qualquer endpoint de membership é chamado,
**Then** HTTP 403 é retornado, garantindo NFR5.

---

## Epic 2: Jornada de Onboarding

Novo colaborador acessa sua jornada personalizada, visualiza próximos passos ordenados por criticidade, acompanha dependências entre passos, conclui passos com critérios atendidos, registra exceções com justificativa e a jornada é recalculada automaticamente ao mudar o estado das pendências.

### Story 2.1: Inicialização e Visualização da Jornada de Onboarding

Como novo colaborador,
quero acessar minha jornada de onboarding com passos ordenados por criticidade,
para que eu saiba o que fazer primeiro ao entrar no squad.

**Acceptance Criteria:**

**Given** um usuário autenticado com papel `NEW_COLLABORATOR` e membership em um squad,
**When** acessa `GET /api/v1/journeys`,
**Then** sua jornada ativa é retornada com a lista de `journey_steps` ordenada por criticidade (`CRITICAL` → `HIGH` → `MEDIUM` → `LOW`), cobrindo FR1 e FR6.

**Given** uma jornada retornada,
**When** o frontend renderiza `JourneyPage`,
**Then** cada passo exibe nome, criticidade (via `CriticalityBadge`), status (`PENDING`, `IN_PROGRESS`, `COMPLETED`, `EXCEPTION`), papel responsável padrão e descrição, cobrindo FR7.

**Given** que não existe jornada para o colaborador,
**When** o ADMIN cria uma jornada via `POST /api/v1/journeys` associando userId, squadId e templates,
**Then** os `journey_steps` são instanciados a partir dos `step_templates` configurados e a jornada retorna com status `ONBOARDING`.

**Given** o carregamento da `JourneyPage`,
**When** medido em rede corporativa padrão,
**Then** a tela está utilizável em até 2,5 segundos, atendendo NFR1.

**Given** o colaborador navega pela lista de passos,
**When** usa exclusivamente o teclado,
**Then** todos os passos são acessíveis via Tab e ações via Enter/Space, atendendo NFR11.

### Story 2.2: Dependências entre Passos de Onboarding

Como novo colaborador,
quero visualizar quais passos dependem de outros e o que está bloqueando meu progresso,
para que eu priorize corretamente minhas ações sem tentar executar o que está bloqueado.

**Acceptance Criteria:**

**Given** um passo com dependências pendentes,
**When** o frontend renderiza o `StepCard`,
**Then** o passo é exibido com indicação visual de "bloqueado" e lista os passos dependentes com seus status, cobrindo FR8.

**Given** um passo bloqueado,
**When** o colaborador tenta concluí-lo via `PUT /api/v1/journey-steps/:stepId/complete`,
**Then** o backend retorna HTTP 400 com código `VALIDATION_ERROR` e mensagem indicando os passos bloqueantes não resolvidos.

**Given** um passo cujas dependências são todas concluídas,
**When** o último passo dependente é marcado como `COMPLETED`,
**Then** o passo anteriormente bloqueado muda de status visual para disponível sem necessidade de recarregar a página.

### Story 2.3: Conclusão de Passo de Onboarding

Como novo colaborador,
quero marcar um passo como concluído quando seus critérios forem atendidos,
para que meu progresso na jornada seja refletido em tempo real.

**Acceptance Criteria:**

**Given** um passo com status `PENDING` ou `IN_PROGRESS` e sem dependências pendentes,
**When** `PUT /api/v1/journey-steps/:stepId/complete` é chamado pelo próprio colaborador,
**Then** o status muda para `COMPLETED`, `completedAt` é registrado, um evento de auditoria é criado com `action: 'STEP_COMPLETED'` e a resposta retorna em até 1 segundo, atendendo NFR2 e NFR6.

**Given** um passo concluído,
**When** o estado da jornada é recalculado,
**Then** se todos os passos `CRITICAL` estiverem `COMPLETED` ou `EXCEPTION`, o status da jornada avança para `READY`; caso contrário, permanece no status vigente, cobrindo FR10 parcialmente.

**Given** que o passo pertence a outro colaborador,
**When** `PUT /api/v1/journey-steps/:stepId/complete` é chamado,
**Then** HTTP 403 é retornado, garantindo NFR5.

**Given** a conclusão de um passo,
**When** o frontend recebe a resposta,
**Then** o `StepCard` é atualizado imediatamente com o novo status via invalidação de cache TanStack Query.

### Story 2.4: Registro de Exceção com Justificativa

Como usuário autorizado (colaborador ou DHO),
quero registrar uma exceção em um passo com justificativa obrigatória,
para que desvios do fluxo padrão sejam rastreados com contexto e sem perda de rastreabilidade.

**Acceptance Criteria:**

**Given** um passo com status `PENDING` ou `IN_PROGRESS`,
**When** `PUT /api/v1/journey-steps/:stepId/exception` é chamado com `{ exceptionNote }` válido,
**Then** o status muda para `EXCEPTION`, a justificativa é armazenada, um evento de auditoria é criado com `action: 'STEP_EXCEPTION'`, cobrindo FR11 e NFR6.

**Given** payload sem `exceptionNote` ou com valor vazio,
**When** o endpoint é chamado,
**Then** HTTP 400 com código `VALIDATION_ERROR` e mensagem `"Justificativa é obrigatória"` é retornado.

**Given** o frontend renderiza o `StepCard` de um passo disponível,
**When** o usuário clica em "Registrar Exceção",
**Then** o `ExceptionModal` abre com campo de texto obrigatório; o botão de confirmação só é habilitado com texto preenchido; ao confirmar, a mutation é disparada e o modal fecha após sucesso.

**Given** mensagem de erro retornada pelo backend,
**When** exibida no frontend,
**Then** é compreensível, associada ao contexto da ação e visível ao usuário, atendendo NFR12.

### Story 2.5: Recálculo de Estado da Jornada e Histórico de Status

Como sistema,
quero recalcular e registrar o estado da jornada após cada mudança de passo,
para que o status operacional do colaborador reflita sempre a realidade atual com rastreabilidade completa.

**Acceptance Criteria:**

**Given** qualquer mudança de status de um `journey_step` (conclusão ou exceção),
**When** o `journeys.service` processa a atualização,
**Then** o status da jornada (`ONBOARDING`, `AT_RISK`, `BLOCKED`, `READY`) é recalculado: todos os passos `CRITICAL` concluídos/com exceção = `READY`; passo `CRITICAL` com dependência não resolvida = `AT_RISK`; passo `CRITICAL` explicitamente bloqueado = `BLOCKED`, cobrindo FR10.

**Given** uma transição de status da jornada,
**When** o novo status difere do anterior,
**Then** um registro é inserido em `readiness_events` com `journeyId`, novo `status`, `reason` descritivo e `assessedAt`.

**Given** um colaborador visualiza sua `JourneyPage` com status `AT_RISK` ou `BLOCKED`,
**When** a página renderiza,
**Then** um banner de destaque exibe o status atual com o motivo principal do último `readiness_event`.

---

## Epic 3: Pendências e Desbloqueio Operacional

Colaboradores e usuários autorizados registram e acompanham pendências críticas com tipo, impacto e responsável. O sistema sinaliza risco operacional antecipado quando limites são ultrapassados e suporta reclassificação de criticidade conforme mudança de contexto.

### Story 3.1: Registro de Pendência de Onboarding

Como colaborador ou líder de delivery,
quero registrar uma pendência de onboarding com tipo, impacto e responsável,
para que bloqueios operacionais sejam formalizados e rastreáveis desde o momento da detecção.

**Acceptance Criteria:**

**Given** usuário autenticado com papel `NEW_COLLABORATOR`, `DELIVERY_LEADER` ou `ADMIN`,
**When** `POST /api/v1/pending-items` é chamado com `{ journeyId, title, type, criticality, responsibleId }` válidos,
**Then** a pendência é criada com status `OPEN`, retornada com HTTP 201 e um evento de auditoria é registrado com `action: 'PENDING_ITEM_CREATED'`, cobrindo FR12 e NFR6.

**Given** payload com campos obrigatórios ausentes (`title`, `type` ou `criticality`),
**When** o endpoint é chamado,
**Then** HTTP 400 com código `VALIDATION_ERROR` e detalhes dos campos inválidos é retornado.

**Given** `journeyId` que não pertence ao usuário autenticado com papel `NEW_COLLABORATOR`,
**When** o endpoint é chamado,
**Then** HTTP 403 é retornado, garantindo NFR5.

**Given** a criação de uma pendência com criticidade `CRITICAL` ou `HIGH`,
**When** o `pending-items.service` persiste o registro,
**Then** o `journeys.service` é acionado para recalcular o status da jornada associada, completando FR10.

### Story 3.2: Acompanhamento de Pendências pelo Colaborador

Como novo colaborador,
quero visualizar todas as pendências associadas à minha jornada com status e histórico,
para que eu entenda o que está bloqueado, por quem e há quanto tempo.

**Acceptance Criteria:**

**Given** usuário autenticado com papel `NEW_COLLABORATOR`,
**When** `GET /api/v1/pending-items?journeyId={id}` é chamado,
**Then** apenas as pendências da própria jornada são retornadas, ordenadas por criticidade decrescente, cobrindo FR13.

**Given** a lista de pendências renderizada em `PendingItemsPage`,
**When** o colaborador visualiza cada `PendingItemCard`,
**Then** cada card exibe: título, tipo, criticidade (via `CriticalityBadge`), status atual, nome do responsável e data de criação.

**Given** uma pendência com status `RESOLVED`,
**When** exibida na lista,
**Then** é apresentada com indicação visual distinta e `resolvedAt` é exibido.

**Given** a `PendingItemsPage` com foco no teclado,
**When** o usuário navega pela lista,
**Then** cada card e ação são acessíveis via Tab/Enter, atendendo NFR11.

### Story 3.3: Reclassificação de Criticidade de Pendência

Como usuário autorizado (líder ou DHO),
quero reclassificar a criticidade de uma pendência quando o contexto mudar,
para que a priorização de bloqueios reflita sempre a realidade operacional atual.

**Acceptance Criteria:**

**Given** usuário com papel `DELIVERY_LEADER`, `DHO` ou `ADMIN` e pendência existente,
**When** `PUT /api/v1/pending-items/:itemId/reclassify` é chamado com `{ criticality }` válido,
**Then** a criticidade é atualizada, um evento de auditoria é registrado com `action: 'PENDING_ITEM_RECLASSIFIED'` e `payload` com criticidade anterior e nova, respondendo em até 1 segundo, cobrindo FR15, NFR2 e NFR6.

**Given** papel `NEW_COLLABORATOR`,
**When** `PUT /api/v1/pending-items/:itemId/reclassify` é chamado,
**Then** HTTP 403 é retornado.

**Given** reclassificação de `CRITICAL` para `LOW`,
**When** o `pending-items.service` persiste a mudança,
**Then** o `journeys.service` é acionado para recalcular o status — se não houver mais pendências críticas abertas, o status transita de `AT_RISK` para `ONBOARDING`.

**Given** `itemId` inexistente,
**When** o endpoint é chamado,
**Then** HTTP 404 com código `NOT_FOUND` é retornado.

### Story 3.4: Sinalização de Risco Operacional por Pendências Críticas

Como sistema,
quero sinalizar automaticamente risco operacional quando pendências críticas ultrapassarem limites definidos,
para que colaboradores e líderes sejam alertados antes que o bloqueio comprometa o prazo de prontidão.

**Acceptance Criteria:**

**Given** uma jornada com status `ONBOARDING`,
**When** uma pendência com criticidade `CRITICAL` é criada ou permanece `OPEN` por mais de 1 dia útil,
**Then** o status da jornada é recalculado para `AT_RISK`, um registro é inserido em `readiness_events` com `reason` descrevendo a pendência causadora, cobrindo FR16.

**Given** uma jornada com status `AT_RISK` por pendência crítica,
**When** todas as pendências `CRITICAL` são resolvidas (`RESOLVED` ou `WAIVED`),
**Then** o status da jornada retorna para `ONBOARDING` e um novo `readiness_event` é inserido com o motivo de recuperação.

**Given** uma jornada `AT_RISK` renderizada em `JourneyPage`,
**When** o colaborador visualiza a página,
**Then** o banner de risco exibe o título da pendência crítica causadora e o papel responsável pelo desbloqueio.

**Given** a resolução de uma pendência via `PUT /api/v1/pending-items/:itemId` com `{ status: 'RESOLVED' }`,
**When** o responsável atualiza a pendência,
**Then** a resposta retorna em até 1 segundo com o registro atualizado e o recálculo da jornada é disparado, atendendo NFR2.

---

## Epic 4: Recomendações Explicáveis

Cada passo da jornada exibe recomendações de próxima ação com tipo obrigatório (regra/orientação/sugestão), fonte de contexto e justificativa explícita. Usuários autorizados revisam recomendações sensíveis e o resultado da revisão humana é registrado com rastreabilidade.

### Story 4.1: Exibição de Recomendações com Tipo, Fonte e Justificativa

Como novo colaborador,
quero ver recomendações de próxima ação para cada passo da jornada com seu tipo, fonte e justificativa explícita,
para que eu entenda não apenas o que fazer, mas por quê e com qual autoridade.

**Acceptance Criteria:**

**Given** um passo de jornada com recomendações associadas via `stepTemplateId`,
**When** `GET /api/v1/recommendations?stepTemplateId={id}` é chamado,
**Then** a lista é retornada com `type` (`RULE`, `GUIDANCE`, `SUGGESTION`), `source`, `justification` e `content` obrigatoriamente preenchidos, cobrindo FR17, FR18, FR19 e FR20.

**Given** recomendações retornadas pelo backend,
**When** o frontend renderiza o `StepCard`,
**Then** cada recomendação é exibida via `RecommendationCard` mostrando: tipo com badge colorido (`RULE` = vermelho, `GUIDANCE` = amarelo, `SUGGESTION` = azul), fonte em texto secundário e justificativa em parágrafo expandível.

**Given** uma recomendação sem `source` ou `justification`,
**When** `POST /api/v1/recommendations` é chamado para cadastrá-la,
**Then** HTTP 400 com código `VALIDATION_ERROR` é retornado, garantindo NFR7.

**Given** o `RecommendationCard` renderizado,
**When** o usuário navega por teclado,
**Then** o card e a ação de expandir justificativa são acessíveis via Tab/Enter, atendendo NFR10.

### Story 4.2: Gestão de Recomendações pelo DHO/Admin

Como DHO ou ADMIN,
quero criar e atualizar recomendações vinculadas a templates de passos,
para que o conteúdo orientativo da plataforma reflita as diretrizes institucionais mais recentes.

**Acceptance Criteria:**

**Given** usuário com papel `DHO` ou `ADMIN` e payload com `stepTemplateId`, `type`, `source`, `justification`, `content` e `ownerId`,
**When** `POST /api/v1/recommendations` é chamado,
**Then** a recomendação é criada com `version: 1`, `publishedAt` registrado e retornada com HTTP 201.

**Given** recomendação existente e payload de atualização,
**When** `PUT /api/v1/recommendations/:id` é chamado,
**Then** uma nova versão é criada com `version` incrementado, a versão anterior recebe `supersededAt` e um evento de auditoria é registrado com `action: 'RECOMMENDATION_UPDATED'`, atendendo NFR6 e NFR7.

**Given** papel `NEW_COLLABORATOR` ou `DELIVERY_LEADER`,
**When** `POST` ou `PUT` em `/api/v1/recommendations` é chamado,
**Then** HTTP 403 é retornado.

**Given** a página `RuleManagementPage` no frontend,
**When** o DHO visualiza as recomendações ativas,
**Then** cada recomendação exibe `version`, `ownerId`, `publishedAt` e se foi supersedida.

### Story 4.3: Fila de Revisão Humana em Pontos Sensíveis

Como DHO ou ADMIN,
quero revisar e registrar decisão sobre recomendações marcadas como sensíveis antes que sejam aplicadas a passos críticos,
para que o julgamento humano seja preservado onde o risco de orientação incorreta é maior.

**Acceptance Criteria:**

**Given** uma recomendação do tipo `RULE` vinculada a um `step_template` com criticidade `CRITICAL`,
**When** o passo é exibido ao colaborador,
**Then** o `RecommendationCard` indica se a recomendação possui revisão humana aprovada; se não possuir, exibe aviso "Pendente de revisão" sem bloquear o fluxo, cobrindo FR21.

**Given** usuário `DHO` ou `ADMIN` na `HumanReviewPage`,
**When** acessa `GET /api/v1/human-reviews?status=PENDING`,
**Then** lista de revisões pendentes é retornada com `recommendationId`, `reason` e contexto da jornada.

**Given** o revisor preenche `decision` e `justification` e submete,
**When** `POST /api/v1/human-reviews` é chamado,
**Then** o registro é criado com `reviewerId`, `decision`, `justification` e `createdAt`; um evento de auditoria é criado com `action: 'HUMAN_REVIEW_COMPLETED'`, cobrindo FR22 e NFR6.

**Given** `justification` ausente no payload de revisão,
**When** o endpoint é chamado,
**Then** HTTP 400 com `VALIDATION_ERROR` e mensagem `"Justificativa é obrigatória"` é retornado.

### Story 4.4: Rastreabilidade de Versão e Integridade das Recomendações

Como sistema,
quero garantir que recomendações exibidas aos colaboradores sejam sempre rastreáveis à sua versão publicada e origem,
para que nenhuma manipulação indevida de conteúdo passe sem registro.

**Acceptance Criteria:**

**Given** uma recomendação com múltiplas versões,
**When** `GET /api/v1/recommendations?stepTemplateId={id}` é chamado,
**Then** apenas recomendações com `supersededAt` nulo (versão ativa mais recente) são retornadas.

**Given** uma recomendação retornada ao frontend,
**When** o `RecommendationCard` renderiza,
**Then** `source`, `justification` e `version` são exibidos e não editáveis pelo colaborador — somente leitura, garantindo NFR7.

**Given** o histórico de versões de uma recomendação,
**When** o DHO acessa o detalhe na `RuleManagementPage`,
**Then** todas as versões anteriores são listadas com `version`, `publishedAt`, `supersededAt` e `ownerId`.

---

## Epic 5: Prontidão e Visibilidade para Liderança

O sistema calcula o status de prontidão operacional por pessoa com critérios explícitos e versionáveis. Colaboradores acompanham seu progresso de prontidão mínima. Líderes visualizam dashboard acionável com status consolidado por pessoa (em onboarding, em risco, bloqueado, pronto), motivo principal e pendências críticas identificáveis.

### Story 5.1: Widget de Prontidão para o Colaborador

Como novo colaborador,
quero visualizar meu status de prontidão operacional com os critérios exatos e meu progresso atual,
para que eu entenda o que ainda preciso completar para estar pronto para contribuir.

**Acceptance Criteria:**

**Given** usuário autenticado com papel `NEW_COLLABORATOR` com jornada ativa,
**When** `GET /api/v1/journeys/:journeyId/readiness` é chamado,
**Then** retorna `{ status, reason, criteria: [{ description, met: boolean }] }` com a lista de critérios de prontidão mínima e quais foram atendidos, cobrindo FR23 e FR24.

**Given** o endpoint retorna os dados de prontidão,
**When** o frontend renderiza o `ReadinessWidget` na `JourneyPage`,
**Then** o widget exibe: status atual com `StatusBadge`, motivo principal (`reason`) e lista de critérios com indicador de atendido/pendente, cobrindo FR26.

**Given** status `READY`,
**When** o `ReadinessWidget` renderiza,
**Then** exibe mensagem positiva de prontidão com todos os critérios marcados como atendidos.

**Given** o `ReadinessWidget` em foco,
**When** o colaborador navega por teclado,
**Then** a lista de critérios é acessível e legível por leitores de tela, atendendo NFR11.

### Story 5.2: Dashboard de Liderança — Status por Pessoa

Como líder de delivery,
quero visualizar o status consolidado de prontidão de todos os colaboradores sob minha responsabilidade em um único painel,
para que eu identifique rapidamente quem está em risco e possa intervir no momento certo.

**Acceptance Criteria:**

**Given** usuário com papel `DELIVERY_LEADER` ou `ADMIN`,
**When** `GET /api/v1/squads/:squadId/readiness` é chamado,
**Then** retorna lista com cada colaborador do squad e seu `{ userId, name, journeyStatus, reason, criticalPendingCount }`, retornando em até 2 segundos, cobrindo FR2, FR25 e NFR3.

**Given** os dados de status do squad retornados,
**When** o frontend renderiza `TeamOverviewPage`,
**Then** cada colaborador é exibido como `PersonStatusCard` com `StatusBadge`, nome, motivo principal e contagem de pendências críticas abertas, cobrindo FR25 e FR26.

**Given** papel `NEW_COLLABORATOR`,
**When** `GET /api/v1/squads/:squadId/readiness` é chamado,
**Then** HTTP 403 é retornado, garantindo NFR5.

**Given** a `TeamOverviewPage` com múltiplos colaboradores,
**When** filtrada por status `AT_RISK` ou `BLOCKED`,
**Then** apenas os colaboradores no status selecionado são exibidos, permitindo foco na intervenção prioritária.

### Story 5.3: Identificação de Pendências Críticas pela Liderança

Como líder de delivery,
quero identificar pendências críticas abertas por colaborador e por squad,
para que eu saiba exatamente onde atuar para desbloquear o progresso mais rapidamente.

**Acceptance Criteria:**

**Given** usuário com papel `DELIVERY_LEADER` ou `ADMIN`,
**When** `GET /api/v1/pending-items?squadId={id}&criticality=CRITICAL&status=OPEN` é chamado,
**Then** retorna todas as pendências críticas abertas do squad com `userId`, `title`, `responsibleId`, `createdAt` e dias em aberto calculados, cobrindo FR14.

**Given** o líder visualiza o `PersonStatusCard` de um colaborador `AT_RISK`,
**When** clica para ver detalhes,
**Then** uma visão expandida exibe as pendências críticas abertas com responsável, tipo e tempo em aberto.

**Given** consulta de pendências por squad,
**When** medida em condições normais de operação,
**Then** retorna em até 2 segundos para volumes do MVP, atendendo NFR3.

### Story 5.4: Gestão de Critérios de Prontidão com Versionamento

Como DHO ou ADMIN,
quero ajustar os critérios de prontidão operacional mínima com versionamento,
para que mudanças nas regras sejam rastreáveis e não retroativas às jornadas em andamento.

**Acceptance Criteria:**

**Given** usuário com papel `DHO` ou `ADMIN`,
**When** `PUT /api/v1/readiness-criteria` é chamado com nova lista de critérios e `{ rationale }`,
**Then** a nova versão dos critérios é salva com timestamp, `actorId` e `rationale`; um evento de auditoria é registrado com `action: 'READINESS_CRITERIA_UPDATED'`, cobrindo FR27 e NFR6.

**Given** critérios de prontidão atualizados,
**When** novas jornadas são criadas após a atualização,
**Then** usam os critérios da versão mais recente; jornadas já iniciadas mantêm os critérios da versão vigente no momento de início.

**Given** papel `NEW_COLLABORATOR` ou `DELIVERY_LEADER`,
**When** `PUT /api/v1/readiness-criteria` é chamado,
**Then** HTTP 403 é retornado.

**Given** o histórico de critérios,
**When** `GET /api/v1/readiness-criteria/history` é chamado por DHO ou ADMIN,
**Then** retorna lista de versões anteriores com `version`, `publishedAt`, `actorId` e `rationale`.

---

## Epic 6: Governança, Auditoria e DHO

DHO tem acesso completo à trilha de auditoria, histórico de decisões e exceções, fila de revisão humana em pontos sensíveis, gestão de regras e orientações com ownership explícito e publicação de nova versão com rastreabilidade da versão anterior.

### Story 6.1: Trilha de Auditoria Operacional

Como sistema,
quero registrar automaticamente eventos críticos de onboarding com autoria e timestamp,
para que qualquer alteração de estado, regra ou exceção seja rastreável sem depender de registro manual.

**Acceptance Criteria:**

**Given** qualquer ação crítica ocorre (criação de pendência, mudança de criticidade, conclusão de passo, revisão humana, publicação de regra, registro de exceção),
**When** o serviço responsável pela ação é executado,
**Then** `createAuditEvent` é chamado com `{ entityType, entityId, action, actorId, metadata }` e o evento é persistido na tabela `audit_events`, cobrindo FR28 e NFR6.

**Given** falha ao persistir um evento de auditoria,
**When** a exceção é capturada,
**Then** o erro é logado via pino mas não interrompe a operação principal, garantindo resiliência do fluxo.

**Given** usuário com papel `DHO` ou `ADMIN`,
**When** `GET /api/v1/audit-events?entityType={type}&entityId={id}` é chamado,
**Then** retorna lista paginada de eventos com `action`, `actorId`, `createdAt` e `metadata`, cobrindo FR29.

**Given** papel `NEW_COLLABORATOR` ou `DELIVERY_LEADER`,
**When** `GET /api/v1/audit-events` é chamado,
**Then** HTTP 403 é retornado, garantindo NFR5.

### Story 6.2: Investigação de Casos pelo DHO

Como DHO ou usuário de suporte,
quero investigar casos com bloqueio recorrente consultando histórico integrado de pendências, recomendações e eventos,
para que eu identifique padrões e corrija a raiz dos problemas sem depender de relatos informais.

**Acceptance Criteria:**

**Given** usuário com papel `DHO` ou `ADMIN`,
**When** `GET /api/v1/audit-events?actorId={userId}` ou `?entityType=journey&entityId={id}` é chamado,
**Then** retorna a trilha completa de eventos do colaborador ou jornada com `action`, `actorId`, `metadata` e `createdAt`, cobrindo FR29 e FR30.

**Given** o DHO acessa a `AuditPage` no frontend,
**When** aplica filtros por `entityType`, `actorId` ou intervalo de datas,
**Then** a lista é atualizada com os resultados filtrados; cada linha exibe ação, autor, data e contexto expandível.

**Given** um evento com `metadata` rico (ex.: mudança de criticidade, decisão de revisão humana),
**When** o DHO clica para expandir,
**Then** o contexto completo do evento é exibido — estado anterior, estado novo e justificativa quando disponível.

**Given** a `AuditPage`,
**When** o usuário navega por teclado,
**Then** filtros, linhas da tabela e expansão de detalhe são acessíveis via Tab/Enter, atendendo NFR11.

### Story 6.3: Registro de Ownership de Regras e Orientações

Como DHO ou ADMIN,
quero manter um registro explícito de quem é responsável por cada regra e orientação ativa,
para que toda recomendação exibida na plataforma tenha um dono identificável e responsabilidade clara.

**Acceptance Criteria:**

**Given** usuário com papel `DHO` ou `ADMIN`,
**When** `POST /api/v1/rules` é chamado com `{ title, content, type, ownerId, rationale }`,
**Then** a regra é criada com `version: 1`, `publishedAt` e retornada com HTTP 201, cobrindo FR31.

**Given** regra existente,
**When** `GET /api/v1/rules/:id` é chamado,
**Then** retorna a regra com `ownerId`, `publishedAt`, `version` e se possui `supersededAt`, garantindo rastreabilidade de ownership.

**Given** `ownerId` ausente no payload de criação,
**When** `POST /api/v1/rules` é chamado,
**Then** HTTP 400 com `VALIDATION_ERROR` e mensagem `"Responsável é obrigatório"` é retornado.

**Given** a `RuleManagementPage`,
**When** o DHO visualiza a lista de regras ativas,
**Then** cada regra exibe `title`, `type`, `ownerId`, `version` e `publishedAt`, cobrindo FR31.

### Story 6.4: Publicação de Nova Versão de Regra com Rastreabilidade

Como DHO ou ADMIN,
quero publicar uma nova versão de regra ou orientação preservando o histórico da versão anterior,
para que qualquer recomendação exibida seja sempre rastreável à versão publicada que a originou.

**Acceptance Criteria:**

**Given** usuário com papel `DHO` ou `ADMIN` e payload com campos atualizados e `{ rationale }`,
**When** `PUT /api/v1/rules/:id` é chamado,
**Then** a versão atual recebe `supersededAt` com timestamp, uma nova versão é criada com `version` incrementado e `publishedAt` atualizado, e um evento de auditoria é registrado com `action: 'RULE_PUBLISHED'`, cobrindo FR32 e NFR6.

**Given** nova versão publicada,
**When** `GET /api/v1/recommendations?stepTemplateId={id}` é chamado,
**Then** apenas recomendações vinculadas à versão ativa (sem `supersededAt`) são retornadas, garantindo NFR7.

**Given** papel `NEW_COLLABORATOR` ou `DELIVERY_LEADER`,
**When** `PUT /api/v1/rules/:id` é chamado,
**Then** HTTP 403 é retornado.

**Given** o histórico de versões de uma regra,
**When** `GET /api/v1/rules/:id/history` é chamado por DHO ou ADMIN,
**Then** todas as versões são listadas com `version`, `publishedAt`, `supersededAt`, `ownerId` e `rationale`.

---

## Epic 7: Integração Operacional

O sistema expõe endpoints dedicados com autenticação por API Key para importar colaboradores e sincronizar pendências com sistemas externos. Todos os payloads são validados por schema antes de qualquer persistência. Falhas são registradas com contexto suficiente para diagnóstico e reprocessamento sem corromper o estado da jornada.

### Story 7.1: Importação de Novos Colaboradores via API

Como sistema externo autorizado,
quero importar dados de novos colaboradores para a Levva Orbit via endpoint dedicado,
para que o cadastro e a jornada inicial sejam criados automaticamente sem intervenção manual.

**Acceptance Criteria:**

**Given** requisição com header `X-Api-Key` válido e payload `{ externalId, name, email, role, squadId, projectContext }`,
**When** `POST /api/v1/integration/collaborators` é chamado,
**Then** o colaborador é criado ou atualizado (upsert por `externalId`) e sua jornada inicial é inicializada; HTTP 201 na criação e HTTP 200 na atualização, cobrindo FR33 e NFR15.

**Given** payload com campos obrigatórios ausentes (`externalId`, `email`, `role` ou `squadId`),
**When** o endpoint é chamado,
**Then** HTTP 422 com `VALIDATION_ERROR` e lista de campos inválidos é retornado, cobrindo FR35 e NFR13.

**Given** `email` com formato inválido no payload,
**When** o endpoint é chamado,
**Then** HTTP 422 com `VALIDATION_ERROR` identificando o campo `email` é retornado.

**Given** importação bem-sucedida,
**When** o processamento conclui,
**Then** um evento de auditoria é registrado com `action: 'COLLABORATOR_IMPORTED'`, `actorId: 'integration'` e `metadata: { externalId, squadId }`, cobrindo NFR6.

### Story 7.2: Sincronização de Status de Pendências via API

Como sistema externo autorizado,
quero atualizar o status de pendências de onboarding via API,
para que resoluções registradas em sistemas externos reflitam imediatamente na jornada do colaborador.

**Acceptance Criteria:**

**Given** requisição com header `X-Api-Key` válido e payload `{ externalPendingItemId, status, resolvedBy, resolvedAt }`,
**When** `PUT /api/v1/integration/pending-items/:externalId` é chamado,
**Then** a pendência correspondente é atualizada, o recálculo da jornada é disparado e HTTP 200 é retornado, cobrindo FR34.

**Given** mesma requisição enviada mais de uma vez com os mesmos dados,
**When** o endpoint é processado,
**Then** o resultado é idêntico ao da primeira chamada sem duplicação de eventos ou mudança de estado, garantindo NFR15.

**Given** `externalPendingItemId` não encontrado,
**When** o endpoint é chamado,
**Then** HTTP 404 com `NOT_FOUND` é retornado.

**Given** `status` com valor inválido (fora de `OPEN`, `RESOLVED`, `BLOCKED`),
**When** o endpoint é chamado,
**Then** HTTP 422 com `VALIDATION_ERROR` identificando o campo `status` é retornado, cobrindo NFR13.

### Story 7.3: Validação de Schema e Rejeição Explícita de Payload

Como sistema,
quero validar rigorosamente todos os payloads recebidos por integração antes de qualquer persistência,
para que dados malformados sejam rejeitados com mensagem de erro acionável e o estado da jornada permaneça consistente.

**Acceptance Criteria:**

**Given** qualquer endpoint de integração recebe payload,
**When** a validação Zod é executada no controller antes de chamar o service,
**Then** campos ausentes, tipos incorretos e valores fora do enum geram HTTP 422 com `{ error: { code: 'VALIDATION_ERROR', details: [{ field, message }] } }`, cobrindo FR35 e NFR13.

**Given** validação falha,
**When** o erro é retornado,
**Then** nenhuma escrita no banco de dados ocorre — transação não é iniciada.

**Given** header `X-Api-Key` ausente ou inválido,
**When** qualquer endpoint de integração é chamado,
**Then** HTTP 401 com `UNAUTHORIZED` é retornado antes da validação de payload.

### Story 7.4: Registro e Recuperação de Falhas de Integração

Como sistema,
quero registrar falhas de integração com contexto suficiente para diagnóstico e reprocessamento,
para que operadores identifiquem e corrijam erros sem perda de rastreabilidade.

**Acceptance Criteria:**

**Given** uma chamada de integração falha (erro de validação, conflito de estado ou exceção interna),
**When** o erro é tratado,
**Then** um registro é criado na tabela `integration_failures` com `{ endpoint, payload, errorCode, errorDetail, occurredAt }`, cobrindo FR36 e NFR14.

**Given** usuário com papel `ADMIN`,
**When** `GET /api/v1/integration/failures` é chamado,
**Then** lista paginada de falhas é retornada com `endpoint`, `errorCode`, `errorDetail` e `occurredAt`.

**Given** falha de integração que não corrompe estado da jornada (ex.: payload inválido),
**When** registrada,
**Then** o estado da jornada e do colaborador permanecem inalterados, garantindo NFR14.

**Given** falha interna inesperada (ex.: timeout de banco),
**When** capturada,
**Then** HTTP 500 com `INTERNAL_ERROR` é retornado e a falha é registrada com `errorCode: 'INTERNAL_ERROR'` e stack trace resumido no `errorDetail`.
