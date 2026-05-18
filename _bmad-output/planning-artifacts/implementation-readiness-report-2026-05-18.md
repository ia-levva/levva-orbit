---
stepsCompleted: ["step-01-document-discovery", "step-02-prd-analysis", "step-03-epic-coverage-validation", "step-04-ux-alignment", "step-05-epic-quality-review", "step-06-final-assessment"]
documents:
  prd: "_bmad-output/planning-artifacts/prd.md"
  architecture: "_bmad-output/planning-artifacts/architecture.md"
  epics: "_bmad-output/planning-artifacts/epics.md"
  ux: null
---

# Implementation Readiness Assessment Report

**Date:** 2026-05-18
**Project:** levva-orbit

---

## PRD Analysis

### Functional Requirements

**Gestão de Usuário e Contexto (FR1–FR5)**
- FR1: Novo colaborador pode acessar sua jornada de onboarding associada ao seu papel e squad.
- FR2: Líder pode visualizar jornadas de onboarding das pessoas sob sua responsabilidade.
- FR3: DHO pode visualizar, revisar e ajustar configurações de orientação institucional aplicadas ao onboarding.
- FR4: Sistema pode associar cada usuário a contexto de projeto, cliente, papel e etapa de onboarding.
- FR5: Usuário autorizado pode atualizar dados de contexto de onboarding quando houver mudança de alocação.

**Orquestração de Jornada (FR6–FR11)**
- FR6: Novo colaborador pode visualizar lista ordenada de próximos passos de onboarding.
- FR7: Sistema pode classificar passos por criticidade operacional.
- FR8: Sistema pode indicar dependências entre passos de onboarding.
- FR9: Novo colaborador pode marcar passos como concluídos quando critérios definidos forem atendidos.
- FR10: Sistema pode recalcular estado da jornada quando pendências forem criadas, resolvidas ou reclassificadas.
- FR11: Usuário autorizado pode registrar exceções de jornada com justificativa.

**Pendências e Desbloqueio Operacional (FR12–FR16)**
- FR12: Sistema pode registrar pendências de onboarding com tipo, impacto e responsável.
- FR13: Novo colaborador pode acompanhar status e histórico de cada pendência associada à sua jornada.
- FR14: Líder pode identificar pendências críticas abertas por pessoa e por squad.
- FR15: Usuário autorizado pode reclassificar criticidade de pendência conforme mudança de contexto.
- FR16: Sistema pode sinalizar risco operacional quando pendências críticas ultrapassarem limites definidos.

**Recomendações Explicáveis (FR17–FR22)**
- FR17: Sistema pode apresentar recomendações de próxima ação para cada etapa da jornada.
- FR18: Sistema deve classificar cada recomendação como regra, orientação ou sugestão.
- FR19: Sistema deve exibir fonte de contexto para cada recomendação.
- FR20: Sistema deve exibir justificativa explícita para cada recomendação.
- FR21: Usuário autorizado pode revisar e ajustar recomendações em pontos sensíveis.
- FR22: Sistema pode registrar resultado da revisão humana das recomendações revisadas.

**Prontidão e Visibilidade de Status (FR23–FR27)**
- FR23: Sistema pode calcular status de prontidão operacional por pessoa com base em critérios definidos.
- FR24: Novo colaborador pode visualizar critérios de prontidão mínima e seu progresso atual.
- FR25: Líder pode visualizar status consolidado por pessoa (em onboarding, em risco, bloqueado, pronto para primeira atividade).
- FR26: Sistema pode indicar motivo principal do status atual de prontidão.
- FR27: Usuário autorizado pode ajustar critérios de prontidão com versionamento de regra.

**Governança, Auditoria e Suporte (FR28–FR32)**
- FR28: Sistema pode registrar eventos críticos de onboarding para trilha de auditoria operacional.
- FR29: DHO pode consultar histórico de decisões, exceções e alterações de critério de jornada.
- FR30: Usuário de suporte pode investigar casos com bloqueio recorrente usando histórico de pendências e recomendações.
- FR31: Sistema pode manter registro de ownership das regras e orientações ativas.
- FR32: Usuário autorizado pode publicar nova versão de regra/orientação mantendo rastreabilidade da versão anterior.

**Integração Operacional (FR33–FR36)**
- FR33: Sistema pode importar dados de novos colaboradores a partir de fontes internas definidas.
- FR34: Sistema pode sincronizar atualizações de status de pendências com sistemas externos autorizados.
- FR35: Sistema pode validar dados obrigatórios recebidos por integração antes de aplicação no fluxo.
- FR36: Sistema pode registrar falhas de integração com contexto suficiente para correção operacional.

**Total de FRs: 36**

---

### Non-Functional Requirements

**Performance (NFR1–NFR3)**
- NFR1: Tela inicial autenticada utilizável em até 2,5s em rede corporativa.
- NFR2: Ações críticas de jornada retornam confirmação em até 1s em operação nominal.
- NFR3: Consultas de status por squad retornam em até 2s para volumes do MVP.

**Security (NFR4–NFR7)**
- NFR4: Dados de onboarding protegidos em trânsito e em repouso.
- NFR5: Acesso respeita segregação por perfil e princípio de menor privilégio.
- NFR6: Eventos críticos possuem trilha auditável com autoria e data/hora.
- NFR7: Recomendações e justificativas mantêm integridade de origem.

**Scalability (NFR8–NFR9)**
- NFR8: Solução suporta crescimento de 10x no número de usuários com degradação controlada.
- NFR9: Arquitetura permite expansão progressiva de jornadas, regras e integrações sem reescrita da base funcional.

**Accessibility (NFR10–NFR12)**
- NFR10: Fluxos críticos atendem WCAG 2.1 AA.
- NFR11: Navegação completa por teclado nas telas principais.
- NFR12: Mensagens de erro compreensíveis e associadas ao contexto da ação.

**Integration (NFR13–NFR15)**
- NFR13: Integrações oferecem validação de schema e rejeição explícita de payload inválido.
- NFR14: Falhas de sincronização detectadas, registradas e recuperáveis sem perda de consistência.
- NFR15: Atualizações de integrações mantêm idempotência para evitar duplicidade de eventos.

**Total de NFRs: 15**

---

### Additional Requirements

**Constraints e Restrições:**
- Recomendações tratadas como apoio à decisão, nunca como decisão automática final em pontos sensíveis.
- Aplicar revisão humana seletiva apenas em regras de alta criticidade predefinidas (evitar gargalo).
- Desktop-first; mobile full experience postergado para pós-MVP.
- Suporte a Chrome e Edge (versões correntes) em ambiente corporativo; Firefox moderno como secundário.
- SEO não é requisito do MVP.
- Evitar superengenharia visual; priorizar clareza de estado, ação e explicabilidade.

**Requisitos de Integração Identificados nas Jornadas:**
- Importação de lista de novos colaboradores de fontes internas.
- Atualização de status de pendências via integração com retorno de erro e idempotência.

---

### PRD Completeness Assessment

O PRD está bem estruturado e completo. Os requisitos funcionais (36) e não-funcionais (15) são claros, numerados e rastreáveis. As jornadas de usuário cobrem as 5 personas identificadas (novo colaborador, liderança, DHO, integração operacional). Há boa cobertura de requisitos de domínio, riscos e restrições técnicas. O documento está apto para ser base de validação de épicos e arquitetura.

---

## Epic Coverage Validation

### Coverage Matrix

| FR | Requisito (PRD) | Cobertura nos Épicos | Status |
|----|-----------------|----------------------|--------|
| FR1 | Colaborador acessa jornada por papel/squad | Epic 2 / Story 2.1 | ✅ Coberto |
| FR2 | Líder visualiza jornadas de onboarding | Epic 5 / Story 5.2 | ✅ Coberto |
| FR3 | DHO visualiza, revisa e ajusta configurações de orientação institucional | Epic 6 (header) — **sem story explícita** | ❌ LACUNA |
| FR4 | Sistema associa usuário a contexto de projeto/papel/etapa | Epic 1 / Story 1.5 | ✅ Coberto |
| FR5 | Usuário autorizado atualiza contexto por mudança de alocação | Epic 1 / Story 1.5 | ✅ Coberto |
| FR6 | Colaborador visualiza lista ordenada de próximos passos | Epic 2 / Story 2.1 | ✅ Coberto |
| FR7 | Sistema classifica passos por criticidade operacional | Epic 2 / Story 2.1 | ✅ Coberto |
| FR8 | Sistema indica dependências entre passos | Epic 2 / Story 2.2 | ✅ Coberto |
| FR9 | Colaborador marca passos como concluídos | Epic 2 / Story 2.3 | ✅ Coberto |
| FR10 | Sistema recalcula estado da jornada por mudança de pendências | Epic 2 / Stories 2.3, 2.5 | ✅ Coberto |
| FR11 | Usuário autorizado registra exceções com justificativa | Epic 2 / Story 2.4 | ✅ Coberto |
| FR12 | Sistema registra pendências com tipo, impacto e responsável | Epic 3 / Story 3.1 | ✅ Coberto |
| FR13 | Colaborador acompanha status e histórico de pendências | Epic 3 / Story 3.2 | ✅ Coberto |
| FR14 | Líder identifica pendências críticas por pessoa e squad | Epic 5 / Story 5.3 | ✅ Coberto |
| FR15 | Usuário autorizado reclassifica criticidade de pendência | Epic 3 / Story 3.3 | ✅ Coberto |
| FR16 | Sistema sinaliza risco operacional quando limites críticos são ultrapassados | Epic 3 / Story 3.4 | ✅ Coberto |
| FR17 | Sistema apresenta recomendações de próxima ação por etapa | Epic 4 / Story 4.1 | ✅ Coberto |
| FR18 | Sistema classifica recomendação como regra/orientação/sugestão | Epic 4 / Story 4.1 | ✅ Coberto |
| FR19 | Sistema exibe fonte de contexto da recomendação | Epic 4 / Story 4.1 | ✅ Coberto |
| FR20 | Sistema exibe justificativa explícita da recomendação | Epic 4 / Story 4.1 | ✅ Coberto |
| FR21 | Usuário autorizado revisa e ajusta recomendações sensíveis | Epic 4 / Story 4.3 | ✅ Coberto |
| FR22 | Sistema registra resultado da revisão humana | Epic 4 / Story 4.3 | ✅ Coberto |
| FR23 | Sistema calcula status de prontidão por pessoa | Epic 5 / Story 5.1 | ✅ Coberto |
| FR24 | Colaborador visualiza critérios de prontidão mínima e progresso | Epic 5 / Story 5.1 | ✅ Coberto |
| FR25 | Líder visualiza status consolidado por pessoa | Epic 5 / Story 5.2 | ✅ Coberto |
| FR26 | Sistema indica motivo principal do status atual | Epic 5 / Stories 5.1, 5.2 | ✅ Coberto |
| FR27 | Usuário autorizado ajusta critérios de prontidão com versionamento | Epic 5 / Story 5.4 | ✅ Coberto |
| FR28 | Sistema registra eventos críticos para trilha de auditoria | Epic 6 / Story 6.1 | ✅ Coberto |
| FR29 | DHO consulta histórico de decisões, exceções e alterações de critério | Epic 6 / Stories 6.1, 6.2 | ✅ Coberto |
| FR30 | Suporte investiga casos com bloqueio recorrente | Epic 6 / Story 6.2 | ✅ Coberto |
| FR31 | Sistema mantém registro de ownership de regras e orientações | Epic 6 / Story 6.3 | ✅ Coberto |
| FR32 | Usuário autorizado publica nova versão de regra com rastreabilidade | Epic 6 / Story 6.4 | ✅ Coberto |
| FR33 | Sistema importa dados de colaboradores de fontes internas | Epic 7 / Story 7.1 | ✅ Coberto |
| FR34 | Sistema sincroniza status de pendências com sistemas externos | Epic 7 / Story 7.2 | ✅ Coberto |
| FR35 | Sistema valida dados obrigatórios recebidos por integração | Epic 7 / Stories 7.1, 7.3 | ✅ Coberto |
| FR36 | Sistema registra falhas de integração com contexto de correção | Epic 7 / Story 7.4 | ✅ Coberto |

### Missing Requirements

#### ❌ LACUNA CRÍTICA: FR3 sem story explícita

**FR3:** "DHO pode visualizar, revisar e ajustar configurações de orientação institucional aplicadas ao onboarding."

- **Problema:** FR3 é declarado no cabeçalho do Epic 6 como coberto, mas **nenhuma das 4 stories do Epic 6 referencia FR3 explicitamente** em seus Acceptance Criteria. As stories 6.1–6.4 cobrem auditoria, investigação, ownership de regras e publicação de versões — mas não há story que permita ao DHO **visualizar e revisar os templates de step / configurações estruturais da jornada de onboarding** como descritas em FR3.
- **Impacto:** Se a capacidade de o DHO ajustar configurações de orientação se limitar às recomendações (Story 4.2) e critérios de prontidão (Story 5.4), o FR3 está parcialmente coberto mas sem cobertura explícita do aspecto "configuração institucional de orientação". Risco de entrega incompleta sem que o time perceba.
- **Recomendação:** Adicionar ao Epic 6 (ou ao Epic 4) uma story explícita para gestão de templates de orientação institucional pelo DHO, com acceptance criteria que referenciem FR3.

#### ⚠️ LACUNAS SECUNDÁRIAS: NFRs sem story explícita

| NFR | Descrição | Observação |
|-----|-----------|------------|
| NFR4 | Dados protegidos em trânsito e em repouso | Parcialmente coberto pela Story 1.2 (TLS, bcrypt, httpOnly cookie). Sem story com critério de aceite explícito para "dados em repouso" (ex.: criptografia de campos sensíveis no banco). |
| NFR8 | Suporte a crescimento de 10x de usuários | Concern arquitetural; nenhuma story de carga/performance no MVP. Aceitável se validado na arquitetura, mas sem teste automatizado. |
| NFR9 | Expansão progressiva sem reescrita da base | Concern de arquitetura; verificado no documento de arquitetura, não testável em story unitária. Aceitável como constraint de design. |

### Coverage Statistics

- **Total de FRs no PRD:** 36
- **FRs cobertos explicitamente nas stories:** 35
- **FRs com lacuna de rastreabilidade:** 1 (FR3)
- **Cobertura de FRs:** 97,2%
- **Total de NFRs no PRD:** 15
- **NFRs com cobertura explícita em stories:** 12
- **NFRs como concerns arquiteturais (sem story):** 3 (NFR4 parcial, NFR8, NFR9)

---

## UX Alignment Assessment

### UX Document Status

**Não encontrado.** Nenhum documento de UX Design (`*ux*.md`) foi localizado em `_bmad-output/planning-artifacts/`.

### Compensação Existente

A ausência de documento formal de UX é parcialmente compensada por:

1. **PRD — Seção "Web App Specific Requirements":** Define prioridade desktop-first, suporte responsivo mínimo, browser matrix (Chrome/Edge correntes), metas de performance visual e nível WCAG 2.1 AA.
2. **Epics — Seção "UX Design Requirements" (UX-DR1 a UX-DR10):** 10 requisitos de experiência derivados do PRD e da arquitetura, incluindo layout, componentes reutilizáveis, padrões de tela por persona e feedback de ação.
3. **Arquitetura:** Define a stack de UI (React 18 + shadcn/ui + Tailwind CSS 4.x) e componentes compartilhados (`StatusBadge`, `CriticalityBadge`, `RecommendationCard`, `ErrorBoundary`, `LoadingSpinner`).

### Alinhamento UX ↔ PRD

| Requisito PRD | Cobertura UX-DR | Status |
|---------------|-----------------|--------|
| Desktop-first, responsividade tablet/notebook | UX-DR1 | ✅ Alinhado |
| Chrome/Edge correntes; Firefox secundário | UX-DR2 | ✅ Alinhado |
| WCAG 2.1 AA nos fluxos críticos | UX-DR3 | ✅ Alinhado |
| Componentes reutilizáveis de status/criticidade/recomendação | UX-DR4 | ✅ Alinhado |
| Tela de jornada com passos por criticidade/responsável | UX-DR5 | ✅ Alinhado |
| Modal de exceção com justificativa obrigatória | UX-DR6 | ✅ Alinhado |
| Dashboard de liderança com grid de status por pessoa | UX-DR7 | ✅ Alinhado |
| Páginas de governança para DHO (auditoria, regras, revisão humana) | UX-DR8 | ✅ Alinhado |
| Toast notifications para feedback de ações | UX-DR9 | ✅ Alinhado |
| Ação recomendada + responsável + justificativa sempre visíveis | UX-DR10 | ✅ Alinhado |

### Alinhamento UX ↔ Arquitetura

A arquitetura define corretamente a stack de UI e os componentes compartilhados. As metas de performance (NFR1–NFR3) são refletidas em stories de acceptance criteria. Os padrões de acessibilidade (NFR10–NFR12) aparecem em stories das jornadas principais.

### Warnings

> ⚠️ **AVISO: Ausência de documento formal de UX Design**
> O produto é uma aplicação web com múltiplas telas e personas distintas. Sem wireframes ou especificações de UI formais, desenvolvedores tomarão decisões ad hoc de layout, hierarquia visual e fluxo de interação. As áreas de maior risco por ausência de UX formalizado são:
>
> - **Dashboard de Liderança (Epic 5):** Layout do grid de status, priorização visual de colaboradores em risco e hierarquia de informação do `PersonStatusCard` não foram especificados além do nível de componente.
> - **Páginas de Governança DHO (Epic 6):** Fluxo de navegação entre trilha de auditoria, fila de revisão humana e gestão de regras não está mapeado como journey de UI.
> - **Jornada do Colaborador (Epic 2):** Ordem visual de informações no `StepCard` (criticidade, responsável, dependências, recomendação) e o comportamento de estados de passos bloqueados precisam de especificação visual para garantir clareza operacional — que é a proposta central do produto.
>
> **Recomendação:** Criar um documento UX mínimo com wireframes das 3 telas centrais (JourneyPage, TeamOverviewPage, AuditPage) antes de iniciar a implementação do Epic 2 e Epic 5.
---

## Epic Quality Review

### Épicos Avaliados: 7 | Stories Avaliadas: 25

---

### 🔴 VIOLAÇÕES CRÍTICAS

#### C1 — Story 1.1 é uma story técnica sem valor direto para o usuário final

**Story 1.1: Configuração do Projeto e Infraestrutura**

- A story descreve Docker Compose, Prisma migration, Vite dev server e arquivo `.env.example` — artefatos de configuração de ambiente para desenvolvedores, não funcionalidades entregues a usuários finais (colaboradores, líderes, DHO).
- Os acceptance criteria são 100% verificados por desenvolvedores/DevOps, não por personas de negócio.
- **Violação:** "Technical milestone story" — não descreve "Como [persona de negócio], quero [funcionalidade], para [benefício]."
- **Impacto:** A story viola o princípio de orientação a valor de usuário. Apesar de ser necessária, deveria ser classificada como uma task técnica ou spike, não uma user story.
- **Recomendação:** Renomear para "Task Técnica: Configuração do Projeto e Infraestrutura" ou reformulá-la como: "Como desenvolvedor do time, quero um ambiente de desenvolvimento reproduzível, para que qualquer membro possa iniciar o desenvolvimento em minutos." Isso ao menos enquadra o valor.

---

### 🟠 PROBLEMAS MAIORES

#### M1 — FR3 não tem story explícita em nenhum épico

**FR3:** "DHO pode visualizar, revisar e ajustar configurações de orientação institucional aplicadas ao onboarding."

- Epic 6 lista FR3 no cabeçalho `FRs cobertos`, mas nenhuma das Stories 6.1–6.4 referencia FR3 em seus Acceptance Criteria.
- As stories 4.2 (gestão de recomendações) e 5.4 (critérios de prontidão) cobrem partes relacionadas, mas "configurações de orientação institucional" inclui a visão e gestão de **step templates** — que é a estrutura que rege o que aparece na jornada.
- **Impacto:** Se FR3 não tiver story, o time pode não implementar a capacidade do DHO de revisar quais passos de onboarding estão ativos, em qual ordem e com quais regras — comprometendo a proposta de "orientação curada e governada".
- **Recomendação:** Adicionar uma story no Epic 6 (ou Epic 4): "Como DHO, quero visualizar e ajustar os templates de passos de onboarding ativos, para garantir que a jornada apresentada aos colaboradores reflita as orientações institucionais mais recentes."

#### M2 — Nenhuma story para criação e gestão de Step Templates

Stories 2.1, 4.1 e 4.2 referenciam `step_templates` como entidade existente (`stepTemplateId`), mas nenhuma story do documento define como esses templates são **criados, listados ou atualizados**.

- Story 2.1: "os journey_steps são instanciados a partir dos step_templates configurados" — pressupõe que templates existem.
- Story 4.1: `GET /api/v1/recommendations?stepTemplateId={id}` — pressupõe que stepTemplateId é conhecido.
- Story 4.2: `POST /api/v1/recommendations` com `stepTemplateId` — pressupõe que templates existem para vincular.
- **Impacto:** Se step templates forem dados semeados (seed), precisa ser declarado explicitamente em Story 1.1 ou em uma story de configuração inicial. Se precisarem de gestão dinâmica (DHO adiciona novos passos), falta um conjunto inteiro de stories.
- **Recomendação:** Definir explicitamente a estratégia: (a) step templates são dados fixos de seed → documentar no Story 1.1 como AC adicional; ou (b) step templates são gerenciáveis → adicionar story de CRUD de step templates no Epic 1 ou Epic 6.

#### M3 — Critérios de prontidão inicial não têm story de seeding/inicialização

Story 5.1 calcula status de prontidão com base em `criteria: [{ description, met: boolean }]`, e Story 5.4 permite atualizar critérios com versionamento. Mas não há nenhuma story que defina a criação dos **critérios iniciais** antes do primeiro cálculo de prontidão.

- Se a Story 5.1 for implementada sem critérios cadastrados, `GET /api/v1/journeys/:journeyId/readiness` retornaria lista vazia ou erro indefinido.
- **Impacto:** Em ambiente de produção, o primeiro colaborador onboardado não teria critérios de prontidão definidos, tornando o widget de prontidão (central para a proposta de valor) sem conteúdo.
- **Recomendação:** Adicionar ao Story 1.1 (ou Story 5.4) um AC de seeding dos critérios padrão de prontidão; ou criar uma story de "Configuração Inicial de Critérios de Prontidão" no Epic 5.

---

### 🟡 PREOCUPAÇÕES MENORES

#### m1 — Epic 1 mistura infraestrutura técnica com funcionalidade de usuário

O título "Fundação e Autenticação" combina setup de projeto (sem valor para usuário final) com autenticação (valor direto). Isso não é uma violação crítica, mas pode dificultar a priorização: se o time quiser entregar autenticação sem o Docker Compose completo, o epic impede.

**Recomendação:** Separar em Epic 1a "Infraestrutura e Setup" (técnico) e Epic 1b "Autenticação e Controle de Acesso" (funcional) — ou manter unido e aceitar o compromisso.

#### m2 — FR10 está declarado como "parcialmente" coberto na Story 2.3 e "completado" na Story 3.1

Story 2.3 AC: "cobrindo FR10 parcialmente." Story 3.1 AC: "completando FR10."

- Isso cria uma dependência cross-epic: FR10 só está completamente implementado após Epic 3. O time deve ser explicitamente informado disso para não fazer testes de aceite de FR10 ao final do Epic 2.
- **Recomendação:** Adicionar nota no Epic 2 indicando que o recálculo por mudança de pendências (aspecto de FR10) é completado na Story 3.1.

#### m3 — Story 1.4 combina gestão de usuários e squads em uma única story

Story 1.4 implementa `POST /api/v1/users`, `GET /api/v1/users`, `PUT /api/v1/users/:userId`, `POST /api/v1/squads` — são 4 endpoints para 2 entidades diferentes. Para revisão de código e testes de aceite independentes, seria mais limpo separar.

**Recomendação:** Separar em Story 1.4a (gestão de usuários) e Story 1.4b (gestão de squads). Baixa prioridade dado MVP, mas facilita revisão.

#### m4 — Story 2.1 não cobre cenários de erro na criação da jornada pelo ADMIN

O AC "Given que não existe jornada para o colaborador, When o ADMIN cria via POST /api/v1/journeys..." não cobre:
- Jornada já existente para o mesmo userId/squadId → conflito esperado?
- `squadId` inválido ou `userId` sem membership no squad.

**Recomendação:** Adicionar ACs de erro ao Happy Path de criação de jornada (Story 2.1) para garantir comportamento consistente com o padrão de resposta de erro da API.

#### m5 — Epic 7 não documenta dependência explícita de Epic 2

Story 7.1 diz "sua jornada inicial é inicializada" ao importar colaborador, o que invoca o `journeys.service` do Epic 2. Isso cria dependência de implementação entre Epic 7 e Epic 2, mas não está documentada como pré-requisito do Epic 7.

**Recomendação:** Adicionar no cabeçalho do Epic 7: "Depende de: Epic 1 (auth/users), Epic 2 (journeys.service para inicialização)."

---

### Checklist de Conformidade por Épico

| Épico | Valor para Usuário | Independência | Stories Bem Dimensionadas | Sem Dep. Futuras | Critérios de Aceite Claros | Rastreabilidade para FRs |
|-------|-------------------|---------------|--------------------------|------------------|---------------------------|--------------------------|
| Epic 1 | ⚠️ Parcial (Story 1.1 técnica) | ✅ | ⚠️ (Story 1.4 ampla) | ✅ | ✅ | ✅ |
| Epic 2 | ✅ | ✅ | ✅ | ✅ | ⚠️ (Story 2.1 falta erros) | ⚠️ (FR10 parcial) |
| Epic 3 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Epic 4 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Epic 5 | ✅ | ✅ | ✅ | ✅ | ✅ | ⚠️ (critérios sem seeding) |
| Epic 6 | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ (FR3 sem story) |
| Epic 7 | ✅ | ⚠️ (dep. Epic 2 não doc.) | ✅ | ✅ | ✅ | ✅ |

---

## Summary and Recommendations

### Overall Readiness Status

## ⚠️ NEEDS WORK — Não recomendado iniciar implementação completa sem resolver as lacunas M1, M2 e M3.

A implementação pode **iniciar com segurança nos Épicos 1, 2 e 3** (bem-definidos e sem lacunas de rastreabilidade), mas os Épicos 4, 5 e 6 têm questões que, se não resolvidas, resultarão em entrega incompleta ou inconsistente com o PRD.

---

### Issues Críticos que Requerem Ação Imediata

| Prioridade | ID | Issue | Impacto |
|------------|----|-------|---------|
| 🟠 Alta | M1 | **FR3 sem story explícita** — DHO não tem story para visualizar/ajustar configurações de orientação institucional | Feature faltante em produção; proposta de governança da DHO incompleta |
| 🟠 Alta | M2 | **Step Templates sem story de gestão** — Stories 2.1, 4.1, 4.2 pressupõem que `step_templates` existem, mas nenhuma story os cria ou gerencia | Risco de bloqueio durante implementação; comportamento indefinido se templates não estiverem disponíveis |
| 🟠 Alta | M3 | **Critérios de prontidão sem seeding** — Story 5.1 calcula prontidão com critérios que nunca foram criados por nenhuma story | Widget de prontidão (central para a proposta de valor) inoperante no primeiro uso real |

---

### Recommended Next Steps

1. **[Antes de iniciar Epic 4/5/6]** Definir explicitamente a estratégia para `step_templates`: se são dados semeados, adicionar ao Story 1.1 (ou criar migration de seed) os templates padrão para o MVP. Se serão gerenciáveis, criar stories de CRUD de step templates no Epic 1 ou Epic 6.

2. **[Antes de iniciar Epic 5]** Adicionar um AC de seeding de critérios de prontidão padrão ao Story 1.1 ou criar um Story 1.6 dedicado a "Configuração Inicial de Dados de Referência" cobrindo step templates + critérios de prontidão.

3. **[Antes de iniciar Epic 6]** Criar Story 6.5 (ou adicionar ao Epic 4): "Como DHO, quero visualizar e gerenciar os templates de passos de onboarding ativos, para garantir que a jornada apresentada aos colaboradores reflita as orientações institucionais." — Referenciar FR3 explicitamente nos ACs.

4. **[Opcional, antes de Epic 2/5]** Criar documento de UX mínimo com wireframes das 3 telas centrais: JourneyPage (colaborador), TeamOverviewPage (liderança), AuditPage (DHO). O risco sem UX é decisões ad hoc de layout comprometendo a clareza operacional — que é a proposta central do produto.

5. **[Baixa prioridade]** Endereçar as preocupações menores (m2–m5) durante refinamento de sprint: documentar dependência Epic 7 → Epic 2, separar Story 1.4 se viável, adicionar ACs de erro na Story 2.1.

---

### Resumo de Findings por Categoria

| Categoria | Total | 🔴 Crítico | 🟠 Maior | 🟡 Menor |
|-----------|-------|-----------|---------|---------|
| Cobertura de FRs | 36 FRs | 0 | 1 (FR3) | 0 |
| Cobertura de NFRs | 15 NFRs | 0 | 0 | 3 (NFR4 parcial, NFR8, NFR9) |
| Qualidade de Épicos | 7 épicos | 1 (C1 Story 1.1) | 2 (M2, M3) | 5 (m1–m5) |
| UX Alignment | — | 0 | 0 | 1 (UX ausente) |
| **TOTAL** | | **1** | **3** | **6** |

---

### Final Note

Este assessment identificou **10 issues** em 4 categorias. Os 3 problemas maiores (M1 FR3 sem story, M2 step templates sem gestão, M3 critérios de prontidão sem seed) devem ser resolvidos antes de iniciar a implementação dos Épicos 4, 5 e 6. Os Épicos 1, 2 e 3 podem avançar com segurança. O PRD e a Arquitetura estão bem documentados e servem como base sólida — o trabalho de resolução é focado em completar lacunas nos épicos, não em reescrever documentos de planejamento.

**Avaliador:** GitHub Copilot (validação automatizada)
**Data:** 2026-05-18
**Relatório:** `_bmad-output/planning-artifacts/implementation-readiness-report-2026-05-18.md`