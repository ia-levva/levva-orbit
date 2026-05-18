# Quadro de Métricas Fictícias — Levva Orbit

**Workshop:** BMAD para Product Owner — Da oportunidade ao PRD e backlog inicial  
**Artefato:** Quadro de métricas fictícias para priorização e definição de sucesso  
**Produto fictício:** Levva Orbit  
**Versão:** 1.0  
**Uso recomendado:** apoiar a discussão de foco do MVP, critérios de sucesso e limites de escopo  

---

## 1. Finalidade do quadro

Este quadro apresenta métricas fictícias para apoiar o workshop de Product Owner da Levva Orbit. Os dados foram construídos para simular uma situação de negócio plausível, na qual o onboarding de novos integrantes em squads estratégicos é lento, fragmentado e dependente de acompanhamento manual.

O objetivo do artefato não é provar uma realidade operacional, mas oferecer insumos quantitativos para que os participantes pratiquem priorização, definição de problema, recorte de MVP e formulação de critérios mensuráveis no PRD.

> Para fins do workshop, os números abaixo devem ser tratados como **dados simulados do cenário**, não como indicadores reais da levva.

## 2. Resumo executivo das métricas

O cenário fictício indica que novos colaboradores levam, em média, **10 dias úteis** para atingir prontidão operacional mínima. O principal problema não parece estar em uma única etapa isolada, mas na combinação entre falta de orientação sequencial, pendências de acesso, baixa visibilidade para líderes e excesso de solicitações manuais.

| Indicador | Situação atual fictícia | Meta sugerida para MVP | Interpretação para o Product Owner |
| --- | ---: | ---: | --- |
| Tempo médio de ativação operacional | 10 dias úteis | 6 dias úteis | Métrica principal de valor do produto. |
| Pessoas com pendências críticas após 5 dias | 48% | 25% | Indica se o MVP antecipa e reduz bloqueios relevantes. |
| Solicitações manuais de orientação na primeira semana | 14 por pessoa | 8 por pessoa | Mede redução de dúvidas recorrentes e esforço de suporte. |
| Satisfação inicial com onboarding | 3,2 de 5 | 4,1 de 5 | Mede percepção de clareza e confiança da pessoa onboardada. |
| Líderes com visibilidade adequada de prontidão | 22% | 70% | Mede se a liderança consegue intervir antes de atrasos. |

## 3. Métricas por etapa da jornada

As métricas por etapa ajudam o grupo a identificar onde o MVP pode gerar valor primeiro. Elas também ajudam a evitar que o PRD descreva uma solução ampla demais, sem foco em um problema prioritário.

| Etapa da jornada | Situação atual fictícia | Principal fricção | Possível oportunidade para o MVP |
| --- | ---: | --- | --- |
| Recebimento de contexto inicial | 2 dias úteis em média | Materiais chegam por canais diferentes e sem ordem de prioridade. | Criar trilha inicial com passos essenciais e justificativa. |
| Solicitação e liberação de acessos | 4 dias úteis em média | Pendências só aparecem quando a pessoa tenta executar uma tarefa. | Registrar acessos críticos e status de bloqueio. |
| Entendimento de rituais e responsabilidades | 3 dias úteis em média | A pessoa não sabe quais cerimônias, documentos e entregas são prioritários. | Recomendar próximos passos conforme papel e squad. |
| Primeira atividade com autonomia supervisionada | 10 dias úteis em média | Falta critério claro para dizer que a pessoa está pronta. | Definir checklist mínimo de prontidão operacional. |

## 4. Distribuição fictícia de causas de atraso

A tabela abaixo simula a distribuição de causas mais frequentes associadas a atrasos na ativação operacional. O Product Owner deve usar esses dados para discutir o que entra no MVP e o que deve permanecer fora de escopo.

| Causa de atraso | Participação estimada nos casos | Exemplo de evidência | Implicação de produto |
| --- | ---: | --- | --- |
| Acessos pendentes ou incorretos | 35% | Pessoa não consegue acessar ferramenta crítica no momento da primeira atividade. | Priorizar visibilidade de acessos essenciais e responsáveis. |
| Falta de clareza sobre próximos passos | 28% | Pessoa recebe muitos links, mas não sabe por onde começar. | Criar jornada ordenada de onboarding. |
| Contexto de projeto disperso | 18% | Documentos relevantes estão distribuídos em canais e pastas diferentes. | Curadoria mínima de materiais prioritários. |
| Baixa visibilidade para liderança | 12% | Líder descobre bloqueio apenas quando há atraso em atividade real. | Status de prontidão e alertas simples. |
| Outras causas | 7% | Agenda, indisponibilidade pontual ou dúvidas específicas. | Manter fora do MVP ou tratar como exceções registráveis. |

## 5. Métricas por persona

As entrevistas fictícias sugerem que diferentes públicos percebem o problema de formas complementares. O MVP deve escolher um usuário primário, mas não pode ignorar impactos relevantes nas demais partes interessadas.

| Persona | Dor mensurável | Indicador sugerido | Situação atual fictícia | Meta sugerida |
| --- | --- | --- | ---: | ---: |
| Novo colaborador | Falta de orientação clara na primeira semana. | Solicitações manuais de orientação por pessoa. | 14 | 8 |
| Líder de delivery | Falta de visibilidade sobre prontidão e bloqueios. | Percentual de líderes com visão adequada de prontidão. | 22% | 70% |
| DHO e AI Champion | Esforço repetitivo para responder dúvidas e orientar jornadas. | Horas semanais gastas com dúvidas recorrentes de onboarding. | 9 horas | 5 horas |
| Tecnologia e Segurança | Acessos críticos solicitados de forma tardia ou incompleta. | Percentual de acessos críticos solicitados até o segundo dia. | 41% | 75% |

## 6. Critérios quantitativos de sucesso do MVP

Os critérios abaixo podem ser usados como base para o PRD. Eles tornam o sucesso do MVP mais testável e ajudam Design, Arquitetura, Desenvolvimento e QA a entender o que precisa ser observado.

| Critério de sucesso | Fórmula ou forma de medição | Resultado esperado |
| --- | --- | --- |
| Redução do tempo de ativação | Média de dias úteis até prontidão operacional mínima. | Redução de 10 para 6 dias úteis. |
| Redução de pendências críticas | Percentual de pessoas com bloqueios críticos após 5 dias úteis. | Redução de 48% para 25%. |
| Aumento de clareza percebida | Nota de satisfação sobre clareza da jornada na primeira semana. | Aumento de 3,2 para 4,1 em escala de 1 a 5. |
| Melhoria de visibilidade gerencial | Percentual de líderes que afirmam enxergar prontidão e bloqueios. | Aumento de 22% para 70%. |
| Explicabilidade das recomendações | Percentual de recomendações com justificativa e fonte de contexto. | 100% das recomendações do MVP. |

## 7. Hipóteses de produto associadas às métricas

As métricas não determinam automaticamente o escopo. Elas servem para formular hipóteses que devem ser traduzidas em requisitos, critérios de aceite e decisões explícitas de priorização.

| Hipótese | Métrica relacionada | Como validar no MVP |
| --- | --- | --- |
| Se o novo colaborador visualizar uma jornada ordenada, fará menos perguntas repetitivas na primeira semana. | Solicitações manuais de orientação. | Comparar volume de dúvidas antes e depois do uso da jornada. |
| Se acessos críticos forem evidenciados desde o início, menos pessoas chegarão ao quinto dia bloqueadas. | Pendências críticas após 5 dias. | Medir status de acessos essenciais por pessoa. |
| Se líderes tiverem um status simples de prontidão, conseguirão intervir antes do atraso virar urgência. | Visibilidade adequada de prontidão. | Coletar avaliação dos líderes e registrar intervenções realizadas. |
| Se recomendações de IA forem explicáveis, haverá mais confiança para usá-las no onboarding. | Recomendações com justificativa e fonte. | Verificar se cada recomendação exibe origem do contexto e motivo. |

## 8. Tensão de priorização para o workshop

Os dados simulados foram desenhados para gerar uma tensão produtiva no grupo. A maior causa de atraso está relacionada a acessos, mas a dor mais visível para o novo colaborador é a falta de clareza sobre próximos passos. Ao mesmo tempo, a liderança percebe o problema como falta de visibilidade e DHO percebe como esforço operacional repetitivo.

| Caminho de MVP | Métrica mais diretamente impactada | Benefício | Risco |
| --- | --- | --- | --- |
| Jornada orientada para novo colaborador | Solicitações manuais e satisfação inicial. | Entrega valor visível rapidamente para o usuário final. | Pode não atacar diretamente acessos críticos. |
| Registro de pendências e acessos críticos | Pendências após 5 dias e tempo de ativação. | Ataca a maior causa estimada de atraso. | Pode parecer operacional demais se não vier acompanhado de boa experiência. |
| Painel mínimo para liderança | Visibilidade gerencial e intervenção antecipada. | Ajuda líderes a destravar problemas antes que virem atraso. | Pode virar dashboard sem resolver a dor da pessoa onboardada. |
| Governança de recomendações de IA | Explicabilidade e confiança. | Reduz risco de recomendações opacas. | Pode ser percebido como requisito não funcional se não conectado à experiência. |

## 9. Recomendação de uso durante o workshop

O facilitador deve apresentar este quadro após as entrevistas fictícias ou imediatamente antes da criação do PRD. O grupo deve ser convidado a selecionar uma métrica principal, duas métricas auxiliares e uma hipótese de MVP. Essa escolha deve orientar o preenchimento das seções de problema, objetivo, escopo, fora de escopo e critérios de aceite.

A discussão deve reforçar que métricas não substituem julgamento de produto. Elas tornam o julgamento mais explícito, ajudam a rastrear decisões e reduzem a chance de um PRD amplo demais, genérico ou impossível de testar.
