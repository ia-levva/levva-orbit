# Guia de tokens e cores para aplicações levva

**Projeto:** AI Summit presentations — BMAD na levva  
**Artefato:** Guia de referência para Design System simplificado  
**Versão:** 1.0  
**Autor:** Manus AI  
**Uso previsto:** referência para workshops BMAD, UX Specs e protótipos de aplicações internas criadas pela levva.

---

## 1. Propósito do guia

Este guia define uma base inicial de **tokens de cor** para aplicações digitais criadas pela levva. Ele foi derivado das referências visuais disponíveis no projeto do AI Summit, especialmente os banners, wallpaper e certificado do evento, que usam uma linguagem visual de **alto contraste**, fundo escuro, amarelo proprietário, superfícies em grafite e acentos luminosos associados a inteligência artificial.[1] [2] [3]

> **Definição operacional:** neste documento, um token é um nome reutilizável que representa uma decisão de design. Em vez de aplicar diretamente uma cor hexadecimal em uma interface, o time deve usar tokens como `color.background.default`, `color.text.primary` ou `color.action.primary.background` para preservar consistência, facilitar manutenção e permitir evolução futura do design system.

A intenção não é criar uma identidade visual definitiva da marca, mas oferecer uma referência prática, consistente e implementável para os exercícios do BMAD, especialmente para o workshop de Design, no qual a equipe precisa transformar requisitos, estados, fluxos e microcopy em uma **UX Spec implementável**.[4]

---

## 2. Princípios de uso

A identidade visual observada nos materiais do projeto sugere uma experiência digital **premium, tecnológica, clara e orientada à ação**. Em aplicações, isso deve se traduzir em interfaces escuras por padrão, com contraste forte entre conteúdo e fundo, uso econômico do amarelo e hierarquia visual explícita.

| Princípio | Diretriz prática |
| --- | --- |
| **Contraste antes de estética** | Priorize legibilidade de textos, estados e ações. O amarelo deve destacar decisões, não competir com todo o conteúdo. |
| **Amarelo como sinal de foco** | Use o amarelo levva para ações primárias, indicadores de progresso, destaques e elementos proprietários. |
| **Fundo escuro como base** | Use preto e grafite como superfícies principais em aplicações relacionadas ao AI Summit, BMAD e experiências internas de IA. |
| **Acentos luminosos com moderação** | Use tons de lime e brilho apenas para IA, recomendações, insights, status assistidos ou visualizações especiais. |
| **Semântica acima do hexadecimal** | Designers e desenvolvedores devem falar em tokens funcionais, não em cores soltas. |
| **Acessibilidade como requisito** | Combinações de texto e fundo devem buscar contraste adequado. Como referência, WCAG recomenda contraste mínimo de 4.5:1 para texto normal e 3:1 para texto grande em nível AA.[5] |

---

## 3. Paleta base recomendada

A paleta abaixo consolida as cores mais relevantes extraídas dos materiais visuais do projeto e organiza seu uso em aplicações. Os valores devem ser tratados como **tokens iniciais de trabalho**, sujeitos a validação em protótipos, testes de contraste e evolução do design system da levva.

| Papel visual | Token base | Hex | Uso recomendado |
| --- | --- | ---: | --- |
| Preto principal | `color.base.black` | `#0D0D0D` | Fundo principal de aplicações dark, áreas imersivas, headers e shells. |
| Preto profundo | `color.base.black.deep` | `#08080A` | Background de maior profundidade, overlays e áreas de foco. |
| Grafite | `color.base.graphite` | `#232323` | Cards, containers, painéis e blocos de conteúdo. |
| Grafite elevado | `color.base.graphite.elevated` | `#2F2F2F` | Superfícies em hover, cards elevados e regiões interativas. |
| Branco | `color.base.white` | `#FFFFFF` | Texto principal sobre fundos escuros e ícones essenciais. |
| Branco suave | `color.base.white.soft` | `#F5F5F2` | Texto principal menos intenso, títulos secundários e conteúdo de leitura. |
| Cinza texto | `color.base.gray.300` | `#C7C7C7` | Texto secundário em fundos escuros. |
| Cinza discreto | `color.base.gray.500` | `#8A8A8A` | Metadados, placeholders e informações auxiliares. |
| Amarelo levva | `color.brand.yellow` | `#FEC905` | Marca, CTA primário, destaque proprietário e elementos de progresso. |
| Amarelo âmbar | `color.brand.amber` | `#F8CE50` | Destaques secundários, badges, divisores e estados informativos. |
| Dourado escuro | `color.brand.gold.dark` | `#C9A53D` | Bordas, detalhes, gráficos e elementos decorativos menos intensos. |
| Lime IA | `color.ai.lime` | `#EEE374` | Indicadores assistidos por IA, insights, recomendações e brilho tecnológico. |
| Verde escuro tecnológico | `color.ai.green.dark` | `#4F5121` | Fundos sutis de IA, chips e áreas de suporte visual. |
| Vermelho erro | `color.feedback.danger` | `#FF5C5C` | Erros, bloqueios críticos e validações negativas. |
| Laranja alerta | `color.feedback.warning` | `#FFB020` | Pendências, atenção, risco e alertas não críticos. |
| Verde sucesso | `color.feedback.success` | `#7BD88F` | Conclusão, aprovação e estados positivos. |
| Azul informação | `color.feedback.info` | `#78A6FF` | Mensagens neutras, orientações e conteúdo informativo. |

---

## 4. Tokens globais

Os tokens globais são a camada mais próxima da paleta. Eles devem ser usados como fundação para criar tokens semânticos, mas não precisam aparecer diretamente nas telas finais. Em uma aplicação, prefira usar `color.text.primary` em vez de `color.base.white`, pois o token semântico comunica intenção.

```css
:root {
  --levva-color-base-black: #0D0D0D;
  --levva-color-base-black-deep: #08080A;
  --levva-color-base-graphite: #232323;
  --levva-color-base-graphite-elevated: #2F2F2F;
  --levva-color-base-white: #FFFFFF;
  --levva-color-base-white-soft: #F5F5F2;
  --levva-color-base-gray-300: #C7C7C7;
  --levva-color-base-gray-500: #8A8A8A;

  --levva-color-brand-yellow: #FEC905;
  --levva-color-brand-amber: #F8CE50;
  --levva-color-brand-gold-dark: #C9A53D;

  --levva-color-ai-lime: #EEE374;
  --levva-color-ai-green-dark: #4F5121;

  --levva-color-feedback-danger: #FF5C5C;
  --levva-color-feedback-warning: #FFB020;
  --levva-color-feedback-success: #7BD88F;
  --levva-color-feedback-info: #78A6FF;
}
```

---

## 5. Tokens semânticos para interfaces

Tokens semânticos traduzem a paleta para decisões de produto. Eles devem ser usados em UX Specs, protótipos, componentes e código, porque descrevem **o papel da cor na experiência**.

| Categoria | Token semântico | Valor recomendado | Aplicação |
| --- | --- | ---: | --- |
| Background | `color.background.default` | `#0D0D0D` | Fundo padrão da aplicação. |
| Background | `color.background.deep` | `#08080A` | Áreas de foco, modais e regiões de maior profundidade. |
| Background | `color.background.brand` | `#FEC905` | Faixas institucionais, momentos de marca e CTAs de alta ênfase. |
| Superfície | `color.surface.default` | `#232323` | Cards, sidebars, menus e containers. |
| Superfície | `color.surface.elevated` | `#2F2F2F` | Cards em hover, menus flutuantes e popovers. |
| Superfície | `color.surface.ai` | `#22260F` | Blocos de recomendação assistida por IA. |
| Borda | `color.border.subtle` | `#3A3A3A` | Separadores e bordas discretas. |
| Borda | `color.border.brand` | `#C9A53D` | Bordas de destaque e foco proprietário. |
| Texto | `color.text.primary` | `#FFFFFF` | Títulos, labels e conteúdo principal sobre fundo escuro. |
| Texto | `color.text.secondary` | `#C7C7C7` | Descrições, textos de apoio e metadados relevantes. |
| Texto | `color.text.muted` | `#8A8A8A` | Placeholders, informações auxiliares e elementos desabilitados. |
| Texto | `color.text.inverse` | `#0D0D0D` | Texto sobre amarelo, branco ou superfícies claras. |
| Ação | `color.action.primary.background` | `#FEC905` | Botão primário e ação principal de uma tela. |
| Ação | `color.action.primary.text` | `#0D0D0D` | Texto em botão primário amarelo. |
| Ação | `color.action.secondary.background` | `#232323` | Botão secundário em superfícies escuras. |
| Ação | `color.action.secondary.text` | `#FFFFFF` | Texto de botão secundário. |
| Ação | `color.action.focus` | `#F8CE50` | Anel de foco, destaque de teclado e estado ativo. |
| IA | `color.ai.signal` | `#EEE374` | Sinalização de insight, recomendação, automação ou sugestão da IA. |
| IA | `color.ai.background` | `#22260F` | Fundo sutil para cards e banners de IA. |
| IA | `color.ai.border` | `#77792D` | Borda de componentes assistidos por IA. |

---

## 6. Tokens de feedback e estado

Como o workshop de Design enfatiza fluxos alternativos, permissões, indisponibilidade, baixa confiança e estados de erro, a aplicação deve ter tokens explícitos para feedback. Esses tokens ajudam Desenvolvimento e QA a derivar comportamento esperado sem depender de interpretação visual subjetiva.[4]

| Estado | Token | Background | Texto | Borda | Uso esperado |
| --- | --- | ---: | ---: | ---: | --- |
| Sucesso | `color.status.success.*` | `#132116` | `#7BD88F` | `#2B8A3E` | Acesso concedido, etapa concluída, validação aprovada. |
| Atenção | `color.status.warning.*` | `#241A05` | `#FFB020` | `#A66A00` | Pendência, recomendação com ressalva, ação necessária. |
| Erro | `color.status.danger.*` | `#2A1010` | `#FF5C5C` | `#B83232` | Falha de sistema, erro de validação, bloqueio crítico. |
| Informação | `color.status.info.*` | `#10192A` | `#78A6FF` | `#335CFF` | Orientação, ajuda contextual, atualização neutra. |
| IA assistida | `color.status.ai.*` | `#22260F` | `#EEE374` | `#77792D` | Sugestão da IA, insight, recomendação ou confiança calculada. |
| Desabilitado | `color.status.disabled.*` | `#1A1A1A` | `#8A8A8A` | `#333333` | Ações indisponíveis, permissões ausentes e campos bloqueados. |

---

## 7. Aplicação por componentes

A tabela abaixo traduz os tokens para componentes comuns em aplicações internas da levva. Ela deve ser usada como referência rápida em protótipos e UX Specs.

| Componente | Token principal | Comportamento visual recomendado |
| --- | --- | --- |
| **Shell da aplicação** | `color.background.default` | Deve usar fundo preto ou grafite profundo, preservando foco no conteúdo. |
| **Card padrão** | `color.surface.default` | Deve agrupar conteúdo com borda sutil e contraste claro com o fundo. |
| **Card de IA** | `color.ai.background` | Deve usar borda ou ícone em `color.ai.signal`, evitando parecer alerta. |
| **Botão primário** | `color.action.primary.background` | Deve ser amarelo, com texto escuro, reservado para a principal ação da tela. |
| **Botão secundário** | `color.action.secondary.background` | Deve manter fundo grafite e texto branco, com borda sutil. |
| **Link** | `color.brand.amber` | Deve ser distinguível por cor e, preferencialmente, sublinhado em contexto textual. |
| **Badge de status** | `color.status.*` | Deve combinar background escuro, texto colorido e borda semântica. |
| **Campo de formulário** | `color.surface.default` | Deve ter borda sutil, foco âmbar e mensagem de validação semântica. |
| **Tooltip** | `color.background.deep` | Deve usar texto branco suave e borda discreta para não competir com o conteúdo. |
| **Skeleton/loading** | `color.surface.elevated` | Deve usar animação sutil em grafite, sem amarelo para não sugerir ação. |

---

## 8. Combinações recomendadas

As combinações abaixo devem ser priorizadas nos primeiros protótipos. Elas respeitam a linguagem visual do AI Summit e reduzem risco de decisões inconsistentes entre designers, desenvolvedores e QA.

| Contexto | Fundo | Texto | Destaque | Observação |
| --- | ---: | ---: | ---: | --- |
| Tela principal dark | `#0D0D0D` | `#FFFFFF` | `#FEC905` | Combinação central para aplicações levva com estética AI Summit. |
| Card padrão | `#232323` | `#F5F5F2` | `#F8CE50` | Boa para blocos de conteúdo, métricas e listas. |
| CTA primário | `#FEC905` | `#0D0D0D` | `#0D0D0D` | O amarelo deve ser usado como superfície, com texto escuro. |
| Recomendação de IA | `#22260F` | `#F5F5F2` | `#EEE374` | Útil para insights e sugestões, sem confundir com alerta. |
| Estado de erro | `#2A1010` | `#FF5C5C` | `#FF5C5C` | Deve aparecer com mensagem clara e ação de recuperação. |
| Estado desabilitado | `#1A1A1A` | `#8A8A8A` | `#333333` | Deve comunicar indisponibilidade sem parecer erro. |

---

## 9. Antipadrões a evitar

O uso consistente de tokens é tão importante quanto a escolha das cores. Em uma UX Spec, qualquer exceção visual deve ser justificada como decisão de produto, estado ou necessidade de acessibilidade.

| Antipadrão | Risco | Como corrigir |
| --- | --- | --- |
| Usar amarelo em muitos elementos simultaneamente | A tela perde hierarquia e o usuário não sabe qual ação é prioritária. | Reservar `color.brand.yellow` para CTA principal, marca e destaques críticos. |
| Aplicar texto amarelo pequeno sobre fundo claro | A legibilidade pode ficar comprometida. | Usar texto escuro em superfícies amarelas e validar contraste. |
| Criar novos tons sem token | A aplicação perde consistência e dificulta manutenção. | Registrar o novo uso como token ou reutilizar um token existente. |
| Confundir IA com alerta | Recomendações assistidas podem parecer risco ou erro. | Usar tokens `color.ai.*`, diferentes de `color.status.warning.*`. |
| Depender apenas de cor para comunicar estado | Usuários podem perder informação em contextos de baixa visão ou daltonismo. | Combinar cor com texto, ícone, microcopy e posição consistente. |

---

## 10. Exemplo de especificação em UX Spec

Ao documentar uma tela no workshop de Design, a equipe deve registrar cores por tokens semânticos, não por valores soltos. O exemplo abaixo pode ser copiado para a seção visual ou comportamental de uma UX Spec.

```md
### Tratamento visual da tela de primeiro acesso

A tela usa `color.background.default` como fundo principal e `color.surface.default` para os cards de etapas. A ação primária “Iniciar trilha” usa `color.action.primary.background` com `color.action.primary.text`. Recomendações assistidas por IA aparecem em cards com `color.ai.background`, borda `color.ai.border` e marcador `color.ai.signal`. Estados de erro, bloqueio, permissão insuficiente e baixa confiança devem usar tokens de `color.status.*`, sempre acompanhados de microcopy acionável.
```

---

## 11. Pacote inicial em JSON

O bloco abaixo pode ser usado como ponto de partida para documentação técnica, handoff ou configuração de temas em aplicações. Ele não substitui a discussão de componentes, mas reduz ambiguidade entre Design e Desenvolvimento.

```json
{
  "color": {
    "background": {
      "default": "#0D0D0D",
      "deep": "#08080A",
      "brand": "#FEC905"
    },
    "surface": {
      "default": "#232323",
      "elevated": "#2F2F2F",
      "ai": "#22260F"
    },
    "border": {
      "subtle": "#3A3A3A",
      "brand": "#C9A53D"
    },
    "text": {
      "primary": "#FFFFFF",
      "secondary": "#C7C7C7",
      "muted": "#8A8A8A",
      "inverse": "#0D0D0D"
    },
    "brand": {
      "yellow": "#FEC905",
      "amber": "#F8CE50",
      "goldDark": "#C9A53D"
    },
    "action": {
      "primary": {
        "background": "#FEC905",
        "text": "#0D0D0D"
      },
      "secondary": {
        "background": "#232323",
        "text": "#FFFFFF"
      },
      "focus": "#F8CE50"
    },
    "ai": {
      "signal": "#EEE374",
      "background": "#22260F",
      "border": "#77792D"
    },
    "status": {
      "success": {
        "background": "#132116",
        "text": "#7BD88F",
        "border": "#2B8A3E"
      },
      "warning": {
        "background": "#241A05",
        "text": "#FFB020",
        "border": "#A66A00"
      },
      "danger": {
        "background": "#2A1010",
        "text": "#FF5C5C",
        "border": "#B83232"
      },
      "info": {
        "background": "#10192A",
        "text": "#78A6FF",
        "border": "#335CFF"
      },
      "disabled": {
        "background": "#1A1A1A",
        "text": "#8A8A8A",
        "border": "#333333"
      }
    }
  }
}
```

---

## 12. Critérios de aceite para o workshop

Este guia deve ser considerado suficiente para o exercício se permitir que designers documentem estados e fluxos sem criar cores novas a cada tela. O resultado esperado é uma UX Spec na qual a cor esteja vinculada a **intenção, comportamento e estado**, facilitando a implementação por Desenvolvimento e a validação por QA.

| Critério | Evidência esperada |
| --- | --- |
| Consistência visual | Telas usam fundo escuro, superfícies grafite e amarelo apenas para destaque relevante. |
| Handoff claro | A UX Spec cita tokens semânticos em vez de apenas cores hexadecimais. |
| Estados completos | Sucesso, erro, atenção, informação, IA assistida e desabilitado possuem tratamento visual definido. |
| Acessibilidade considerada | Textos, botões e mensagens críticas têm contraste validado antes de implementação. |
| Governança simples | Qualquer novo uso de cor é registrado como decisão e não como improviso visual. |

---

## Referências

[1]: ./levva_aisummit_wallpaper.png "levva_aisummit_wallpaper.png — referência visual do AI Summit"
[2]: ./levva_email_banner_v2.png "levva_email_banner_v2.png — banner de e-mail do AI Summit"
[3]: ./levva_whatsapp_banner_v2.png "levva_whatsapp_banner_v2.png — banner de WhatsApp do AI Summit"
[4]: ./02_workshop_bmad_design.md "Workshop BMAD para Design — Da intenção de produto à UX Spec implementável"
[5]: https://www.w3.org/TR/WCAG20-TECHS/G18.html "W3C Technique G18 — Ensuring that a contrast ratio of at least 4.5:1 exists between text and background"
