# Redesign visual: monólito 3D e scroll em capítulos — Design

**Data:** 2026-08-15
**Estado:** aprovado em conversa
**Substitui:** a direção visual do plano `2026-08-15-refatoracao-3d-r3f.md` (a fundação técnica daquele plano permanece)

## Por que este documento existe

A primeira refatoração congelou o design ("copy intocável, paleta intocável, visual idêntico ao original") e só acrescentou um shader de fundo discreto. O resultado foi reprovado pelo dono do projeto: *"achei tudo muito pobre visualmente"*. A causa foi a constraint, não a execução — fidelidade quando o pedido era espetáculo.

Este design troca a direção visual inteira. A fundação técnica (Vite MPA, React, R3F, Lenis, GSAP, módulos puros do quiz, suíte de testes) sobrevive.

## Decisões tomadas com o dono do projeto

| Pergunta | Decisão |
|---|---|
| Direção visual | Objeto 3D central que se monta ao longo do scroll |
| Que objeto | **Monólito / terminal flutuante** de vidro escuro, com código correndo na superfície |
| O que sobrevive da página | **Copy intacta, estrutura livre** — mesmo texto, ritmo cinematográfico novo |
| Mobile | **Mesma cena em todo lugar** — sem versão degradada |

## Objetivo

Uma landing que faz o visitante parar o scroll: um monólito de vidro existe do topo ao rodapé, dirigido pela posição do scroll, e cada capítulo o transforma. A copy de conversão continua palavra por palavra onde está.

## Não-objetivos

- Reescrever, encurtar ou "melhorar" a copy.
- Trocar a marca: a MIV 99LabDev continua sendo a identidade.
- Suportar navegador sem WebGL com a experiência completa (há fallback, ver Acessibilidade).
- SEO orgânico (a landing recebe tráfego pago; ver Riscos).

## Direção de arte

A MIV continua, empurrada para o extremo:

| Token | Valor | Papel novo |
|---|---|---|
| `--void` | `#0B0C0A` | Fundo real da cena — quase preto, dá contraste para o vidro |
| `--bg` | `#202118` | Superfícies e cartões (era o fundo da página) |
| `--bg2` | `#292A25` | Elevação |
| `--coral` | `#B078FF` | **Fonte de luz da cena** — deixa de ser cor de detalhe |
| `--verde` | `#3CD3A4` | Texto do terminal na superfície do monólito |
| `--amarelo` | `#D9D353` | Acento raro (números de capítulo) |
| `--ink` / `--ink2` / `--muted` | `#F2EFE8` / `#C0BDB1` / `#8C897E` | Tipografia, sem mudança |

Tipografia: Raleway 800 para as headlines (agora em escala muito maior, `clamp(48px, 9vw, 140px)`), IBM Plex Mono para kickers, numerais de capítulo e todo texto de terminal.

A luz roxa é o elemento que amarra tudo: emana do monólito, tinge as bordas do texto e vaza para o fundo.

## Arquitetura da cena

**Um `<Canvas>` fixo, uma timeline.** O monólito é uma instância só, montada uma vez, que existe em `position: fixed` atrás do conteúdo, do topo ao rodapé. O scroll não troca de cena — ele percorre uma timeline única.

```
src/three/
  Scene.jsx              <Canvas> fixo + luzes + composer
  Monolith.jsx           a geometria + material de vidro
  ScreenTexture.js       CanvasTexture com as linhas de terminal
  chapters.js            os keyframes por capítulo (dados, não JSX)
  useChapterTimeline.js  liga o progresso de scroll aos keyframes
```

**Anatomia do monólito:** uma placa (`RoundedBox`, proporção ~3:4) com `MeshPhysicalMaterial` (`transmission`, `roughness` baixa, `ior` ~1.5, `thickness`), e na face frontal uma `CanvasTexture` gerada em 2D com as linhas de terminal — é assim que o texto entra na superfície sem carregar fonte 3D nem geometria de texto.

**Pós-processamento:** bloom seletivo sobre a luz roxa e as linhas verdes. Isso adiciona a dependência `@react-three/postprocessing` — é a única dependência nova do redesign.

**Por que uma cena só e não uma por capítulo:** continuidade. O objeto precisa parecer o mesmo objeto viajando pela página; canvas por capítulo faz o objeto renascer a cada seção e paga várias cenas de GPU. Alternativa descartada.

## Mapa de capítulos

Cada capítulo ocupa ~100vh. A copy é a de hoje, redistribuída — nenhuma palavra nova, nenhuma removida.

| # | Capítulo | Copy de origem (componente atual) | O que a cena faz |
|---|---|---|---|
| 01 | Hero | `Hero` | Monólito se monta do vazio; código do Claude Code correndo na superfície |
| 02 | A janela | `Janela` + `Ticker` | Gira de perfil e vira painel de operação; o `24/7` aparece na superfície |
| 03 | Prova ao vivo | `Prova` | Fica lado a lado com a foto, exibindo logs de deploy/post |
| 04 | É pra mim? + Metodologia | `Checks` + `Metodo` | Se abre em três placas de vidro, uma por pilar |
| 05 | Mentor | `Mentor` | Recua e desfoca; foto e bio assumem o primeiro plano |
| 06 | Formato + Stack | `Formato` + `Stack` | Placas se empilham em camadas, uma por entrega |
| 07 | FAQ + CTA final | `Faq` + `CtaLine` | Colapsa num monólito só, com o CTA aceso |

O `Nav` vira uma barra mínima com o indicador de capítulo (`01 / 07`). Seus quatro links continuam existindo com o mesmo texto ("A janela", "Metodologia", "Formato", "Mentor") e passam a apontar para os capítulos que absorveram cada seção — `#cap-02`, `#cap-04`, `#cap-06`, `#cap-05` respectivamente. Os `id` antigos (`#janela`, `#metodo`, `#formato`, `#mentor`) permanecem como âncoras nos mesmos capítulos, para não quebrar link externo já compartilhado. O `Footer` fecha depois do capítulo 07, sem cena.

## Sistema de movimento

- **Lenis** continua dirigindo o scroll (já implementado, com desligamento sob `prefers-reduced-motion`).
- **Uma timeline GSAP com `scrub`** mapeia progresso de scroll → keyframes de `chapters.js`. A cena lê o progresso do `scrollState` mutável que já existe, dentro do `useFrame` — nunca por state do React.
- **Entrada de texto por máscara**, linha a linha, disparada por `ScrollTrigger` no início de cada capítulo.
- **Transição entre capítulos:** o capítulo que sai desliza e desfoca; o que entra sobe por máscara. Sem fade genérico.

## Performance

O dono do projeto escolheu explicitamente **a mesma cena em todo lugar**, ciente do risco em aparelho intermediário. Portanto: nenhuma cena alternativa, nenhum material simplificado, nenhum corte de pós-processamento por device.

A única salvaguarda, aprovada como exceção por não alterar a cena: **resolução adaptativa sob carga** (`PerformanceMonitor` do drei ajustando `dpr` entre 1 e 2). Mesma geometria, mesmo material, mesmos efeitos — só a resolução de render escala se o aparelho engasgar.

Orçamentos a medir no gate final:
- JS da landing ≤ 600 KB gzip (three + postprocessing pesam; o limite anterior de 400 KB não sobrevive ao redesign e fica revisado aqui).
- 60fps em desktop; ≥ 30fps sustentado em celular de referência.
- LCP ≤ 3s em 4G simulado.

Se o orçamento estourar, a decisão volta para o dono do projeto — não se corta a cena por conta própria.

## Acessibilidade

Inegociável, e o único lugar onde a cena pode ser desligada:

- `prefers-reduced-motion: reduce` → o monólito renderiza **estático** (um frame, sem timeline, sem rotação), o texto aparece sem máscara e o scroll volta ao nativo. **Nada pode ficar invisível**: nenhum estado inicial `opacity:0` pode sobreviver quando a animação não roda.
- Sem WebGL → fallback estático em CSS, na paleta da cena. A página nunca fica preta.
- O canvas é `aria-hidden`, `pointer-events:none`, e fora da ordem de tab.
- Contraste: as headlines gigantes ficam sobre o monólito; todo bloco de texto recebe um véu escuro garantido atrás de si, para não depender do que a cena estiver mostrando naquele instante.

## `/aplicar`

O quiz recebe a mesma cena como cenário: o monólito ao fundo, e **cada resposta acrescenta uma linha na superfície dele**. Reaproveita `Scene.jsx` inteiro; o custo é uma chamada que empurra texto para a `ScreenTexture`.

O fluxo de lead não muda em nada: RPC `mentoria_upsert`, progressive save só após o WhatsApp, scoring idêntico, WhatsApp destino `5584996247004`. Os módulos puros (`scoring`, `validation`, `payload`, `whatsapp`) e seus testes são reaproveitados como estão.

## O que sobrevive e o que morre

**Sobrevive:** `package.json` / `vite.config.js` (MPA), `main-landing.jsx` / `main-aplicar.jsx`, `src/styles/base.css` (tokens, mais as adições da nova paleta), toda a copy em `src/landing/sections/*`, `src/scroll/scrollStore.js`, `src/scroll/motion.js`, `src/scroll/useLenis.js`, e a suíte de 8 testes.

**Morre:** `src/three/Backdrop.jsx`, `BackdropFallback.jsx`, `backdrop.glsl.js` (o shader de fundo), `src/scroll/useReveal.js` (reveals genéricos), `src/scroll/usePointerDepth.js` (tilt), e o layout empilhado das seções em `src/styles/landing.css`.

## Testes

- Os testes de copy existentes (`tests/landing.test.jsx`) continuam válidos e **passam a ser a rede de proteção da redistribuição**: se um capítulo perder um bloco de texto na reorganização, eles quebram. A contagem de 7 CTAs para `/aplicar/` continua valendo.
- Um teste novo garante que todo texto das 13 seções originais aparece em algum capítulo — a prova de que "copy intacta" foi cumprida na reestruturação.
- `chapters.js` ganha teste: todo capítulo tem keyframe válido e a ordem cobre o progresso de 0 a 1 sem buraco.
- Cena 3D não é testada por unidade; a verificação é medição no browser, por número (amostragem de pixels, `getComputedStyle`), nunca por impressão — dois subagentes já relataram efeitos visuais inexistentes nesta refatoração.

## Riscos

| Risco | Mitigação |
|---|---|
| Cena pesada travar celular intermediário | Decisão explícita do dono; salvaguarda de dpr adaptativo; medição no gate final devolve a decisão a ele |
| Texto ilegível sobre a cena | Véu escuro garantido atrás de todo bloco de texto, não confiança no que a cena mostrar |
| Copy se perder na redistribuição | Teste que exige todo texto original presente em algum capítulo |
| Bundle estourar | Orçamento revisado para 600 KB gzip; medição no gate; decisão sobe se estourar |
| Landing client-side sem SEO | Meta/OG estáticos no HTML; tráfego é pago; pré-render fora de escopo |
