# Refatoração 3D/Parallax (React Three Fiber) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refatorar a landing (`index.html`) e o quiz (`aplicar/index.html`) para um app Vite + React + React Three Fiber com fundo shader WebGL reagindo a scroll/mouse, smooth scroll (Lenis) e parallax/reveals (GSAP ScrollTrigger) — mantendo copy, paleta MIV, URLs e o fluxo de leads idênticos.

**Architecture:** Vite em modo **MPA** (dois entries HTML: `index.html` e `aplicar/index.html`) — sem router, sem rewrite na Vercel, as URLs continuam `/` e `/aplicar/`, e o bundle da landing não carrega o código do quiz. Cada página monta um root React que renderiza `<Backdrop/>` (canvas R3F fixo, `position:fixed; z-index:-1`) + o conteúdo. O scroll é dirigido por Lenis, que publica progresso num store mutável de módulo (sem re-render do React) lido pelo `useFrame` do shader e pelo ScrollTrigger.

**Tech Stack:** Vite 7 · React 19 · @react-three/fiber 9 · @react-three/drei (`ScreenQuad`) · three · lenis · gsap + ScrollTrigger · vitest + @testing-library/react + jsdom · intl-tel-input 25 (via npm).

**Spec:** Este documento. Não há spec separado — as decisões vieram da conversa de 2026-08-15 e estão fixadas em "Decisões" e "Global Constraints" abaixo.

## Decisões (tomadas com o dono do projeto)

| Pergunta | Decisão |
|---|---|
| Stack | Vite + React + R3F (o "padrão Awwwards") |
| Escopo | Landing **e** `/aplicar/` |
| Motivo 3D | **Fundo shader abstrato** reagindo a scroll + mouse (não objeto GLB, não galeria WebGL) |

## Global Constraints

Valem para **todas** as tasks. Cada task herda esta lista.

- **Copy é intocável.** Todo texto visível é copy de conversão já validada. Portar = copiar caractere por caractere de `index.html` / `aplicar/index.html`. Nenhuma reescrita, nenhum "melhorei a frase".
- **Paleta MIV 99LabDev, valores exatos:** `--bg:#202118` · `--bg2:#292A25` · `--bg3:#32332B` · `--ink:#F2EFE8` · `--ink2:#C0BDB1` · `--muted:#8C897E` · `--coral:#B078FF` · `--coral-h:#C79BFF` · `--coral-p:#9A5DF0` · `--verde:#3CD3A4` · `--amarelo:#D9D353` · `--border:#3A3B31`.
- **Tipografia:** Raleway (400/500/600/700/800 + itálicos 700/800) e IBM Plex Mono (400/500), via o mesmo `<link>` do Google Fonts que já existe nos dois HTML. Não trocar por fonte local, não adicionar fonte nova.
- **URLs preservadas:** `/` e `/aplicar/`. Nenhum link interno muda. As imagens continuam em `/img/...` (por isso `img/` vira `public/img/`).
- **`/aplicar/` continua `<meta name="robots" content="noindex">`.**
- **Fluxo de lead intocável:** RPC `mentoria_upsert` recebendo `{ p: body }`, progressive save **só depois** que `answers.whatsapp` existe, `last_step` numérico, `completed`/`completed_at` no submit, WhatsApp destino `5584996247004` (E.164 sem `+`).
- **Scoring intocável:** pesos e regras de temperatura exatamente como em `aplicar/index.html:394-412`.
- **`prefers-reduced-motion: reduce` desliga** smooth scroll, parallax, reveals animados e a animação do shader (o fundo vira gradiente estático). Isso não é opcional.
- **Sem WebGL disponível → fallback CSS** (gradiente + o padrão de pontos que já existe no `body`). A página nunca fica preta.
- **Node 22 / npm 10** (versões da máquina). Sem pnpm/yarn.
- **Commits frequentes**, um por task no mínimo, em português, prefixo `feat:`/`refactor:`/`chore:`/`test:`.

## File Structure

```
package.json                  scripts dev/build/preview/test
vite.config.js                MPA: 2 entries + plugin react + config vitest
vercel.json                   framework vite, output dist
.env.example                  VITE_SUPABASE_URL / KEY / VITE_WPP_NUM
index.html                    entry landing (só <head> + #root + script módulo)
aplicar/index.html            entry quiz (idem, com noindex)
public/img/                   assets movidos de img/ (URLs /img/... preservadas)
src/
  main-landing.jsx            root React da landing
  main-aplicar.jsx            root React do quiz
  styles/
    base.css                  :root (tokens MIV), reset, tipografia, .btn, .kicker
    landing.css               CSS específico da landing (nav, hero, cards, faq...)
    aplicar.css               CSS específico do quiz (screens, options, nav...)
  scroll/
    scrollStore.js            store mutável { progress, velocity } — sem re-render
    motion.js                 prefersReducedMotion() / hasWebGL()
    useLenis.js               inicia Lenis + sincroniza GSAP ScrollTrigger
    useReveal.js              useReveal() e useParallax() (GSAP)
    usePointerDepth.js        tilt 3D seguindo o ponteiro
  three/
    backdrop.glsl.js          vertexShader / fragmentShader (strings)
    Backdrop.jsx              <Canvas> fixo + <ScreenQuad> + shader
    BackdropFallback.jsx      gradiente CSS quando sem WebGL/reduced-motion
  landing/
    Landing.jsx               composição das seções
    sections/                 Nav, Hero, Ticker, Janela, Prova, Checks,
                              Metodo, CtaLine, Mentor, Formato, Stack, Faq, Footer
  aplicar/
    Quiz.jsx                  máquina de passos + render das telas
    steps.js                  definição declarativa dos 12 passos (dados, não JSX)
    scoring.js                computeScore / classify              [puro, testado]
    validation.js             validate*                            [puro, testado]
    payload.js                buildPayload (campos DB + UTM)        [puro, testado]
    whatsapp.js               buildWhatsAppMessage / Link           [puro, testado]
    supabase.js               saveProgress (fetch da RPC)
tests/
  setup.js  landing.test.jsx  motion.test.js  scoring.test.js
  validation.test.js  payload.test.js  whatsapp.test.js  steps.test.js
docs/superpowers/plans/2026-08-15-refatoracao-3d-r3f.md   este plano
```

**Por que MPA e não SPA com router:** o quiz e a landing não compartilham navegação, e MPA mantém `/aplicar/` como arquivo real no `dist` — nenhuma config de rewrite na Vercel, nenhum `react-router` como dependência, e cada página baixa só o seu JS.

**Tradeoff aceito e registrado:** a landing passa a renderizar no cliente. `<title>`, `<meta description>` e OG ficam estáticos no `index.html` (crawler lê sempre), mas o corpo depende de JS. Para tráfego pago/Instagram isso é irrelevante; se um dia SEO orgânico virar prioridade, o caminho é pré-render (`vite-react-ssg`) — fora do escopo deste plano.

---

## Task 1: Scaffold Vite MPA + React (Nav, Hero, Footer)

**Files:**
- Create: `package.json`, `vite.config.js`, `vercel.json`, `src/main-landing.jsx`, `src/main-aplicar.jsx`, `src/styles/base.css`, `src/styles/landing.css`, `src/landing/Landing.jsx`, `src/landing/sections/Nav.jsx`, `src/landing/sections/Hero.jsx`, `src/landing/sections/Footer.jsx`, `tests/landing.test.jsx`, `tests/setup.js`
- Modify: `index.html` (vira entry Vite), `aplicar/index.html` (só acrescenta o `<script type="module">`), `.gitignore`
- Move: `img/` → `public/img/`

**Interfaces:**
- Consumes: nada (primeira task)
- Produces:
  - `src/landing/Landing.jsx` → `export default function Landing(): JSX.Element`
  - `src/landing/sections/Nav.jsx` → `export default function Nav()`
  - `src/landing/sections/Hero.jsx` → `export default function Hero()`
  - `src/landing/sections/Footer.jsx` → `export default function Footer()`
  - `npm run dev` (porta 5173), `npm run build` (→ `dist/index.html` + `dist/aplicar/index.html`), `npm test`

- [ ] **Step 1: Criar branch de trabalho**

```bash
cd /Users/hudsonbrendon/Github/mentoria-1a1-lp
git checkout -b refactor/3d-r3f
```

- [ ] **Step 2: Criar `package.json`**

```json
{
  "name": "mentoria-1a1-lp",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 3: Instalar dependências**

```bash
npm install react react-dom three @react-three/fiber @react-three/drei lenis gsap intl-tel-input
npm install -D vite @vitejs/plugin-react vitest jsdom @testing-library/react @testing-library/jest-dom
npm ls --depth=0
```

`@react-three/fiber` 9.x pareia com React 19 — se o npm resolver fiber 8.x, force `npm install @react-three/fiber@^9`.

- [ ] **Step 4: Criar `vite.config.js`**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const r = (p) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: r('./index.html'),
        aplicar: r('./aplicar/index.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
  },
})
```

- [ ] **Step 5: Criar `tests/setup.js`**

```js
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 6: Mover as imagens para `public/`**

```bash
mkdir -p public && git mv img public/img
git status --short
```

Os `src="/img/..."` continuam válidos: Vite serve `public/` na raiz.

- [ ] **Step 7: Ajustar `.gitignore`**

Adicione `dist/` e libere o `.env.example` (hoje o padrão `.env.*` engoliria ele):

```gitignore
.DS_Store
node_modules/
dist/
.vercel
*.log
.env
.env.*
!.env.example
```

- [ ] **Step 8: Criar `src/styles/base.css`**

Copie **verbatim** de `index.html:12-42` o bloco `:root`, o reset e os tokens que as duas páginas usam:

```css
:root{
  /* 99LabDev — MIV: Cinza #292A25 · Roxo #B078FF · Verde #3CD3A4 · Amarelo #D9D353 */
  --bg:#202118; --bg2:#292A25; --bg3:#32332B;
  --ink:#F2EFE8; --ink2:#C0BDB1; --muted:#8C897E;
  --coral:#B078FF; --coral-h:#C79BFF; --coral-p:#9A5DF0;
  --verde:#3CD3A4; --amarelo:#D9D353;
  --border:#3A3B31;
}
*{margin:0;padding:0;box-sizing:border-box}
body{background:var(--bg);color:var(--ink);font-family:'Raleway',sans-serif;line-height:1.6;-webkit-font-smoothing:antialiased;background-image:radial-gradient(rgba(176,120,255,.045) 1px,transparent 1px);background-size:24px 24px;background-attachment:fixed}
img{max-width:100%;display:block}
a{color:inherit;text-decoration:none}
.wrap{max-width:1080px;margin:0 auto;padding:0 24px}
.kicker{font-family:'IBM Plex Mono',monospace;font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted)}
.kicker.coral{color:var(--coral)}
h1,h2{font-family:'Raleway',sans-serif;font-weight:800;line-height:1.1;letter-spacing:-.01em}
h1{font-size:clamp(34px,5.2vw,58px)}
h2{font-size:clamp(28px,4vw,44px)}
.hot{font-family:'Raleway',sans-serif;font-weight:800;color:var(--coral);font-style:italic;display:inline-block}
p.sub{color:var(--ink2);font-size:17px;max-width:520px}
b{color:var(--ink);font-weight:700}
.btn{display:inline-flex;align-items:center;gap:10px;background:var(--coral);color:#1B1330;font-family:'Raleway',sans-serif;font-weight:700;font-size:16px;padding:16px 32px;border-radius:2px;border:none;cursor:pointer;transition:background .18s}
.btn:hover{background:var(--coral-h)}
.btn .arr{transition:transform .18s}
.btn:hover .arr{transform:translateX(4px)}
.micro{font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.04em;color:var(--muted);margin-top:12px}
.micro .dot{color:var(--coral)}
section{padding:96px 0;border-top:1px solid var(--border)}
.sechead{margin-bottom:48px}
.sechead .kicker{margin-bottom:14px;display:block}
```

Nota: `html{scroll-behavior:smooth}` (linha 21 do original) **não** é copiado — Lenis assume o scroll na Task 3 e as duas coisas brigam.

- [ ] **Step 9: Criar `src/styles/landing.css`**

Copie **verbatim** de `index.html:44-148` tudo de `/* NAV */` até o bloco `footer{...}` (nav, hero, ticker, split, stat-halo, checks, cards3, ctaline, mentor, cards2, stack, faq, footer). Nada é reescrito nesta task.

- [ ] **Step 10: Criar `src/landing/sections/Nav.jsx`**

```jsx
export default function Nav() {
  return (
    <nav>
      <div className="wrap">
        <a href="#"><img className="logo" src="/img/99lab-logo-light.png" alt="99LabDev" /></a>
        <div className="links">
          <a href="#janela">A janela</a>
          <a href="#metodo">Metodologia</a>
          <a href="#formato">Formato</a>
          <a href="#mentor">Mentor</a>
        </div>
        <a className="aplicar" href="/aplicar/">Aplicar</a>
      </div>
    </nav>
  )
}
```

- [ ] **Step 11: Criar `src/landing/sections/Hero.jsx`**

```jsx
export default function Hero() {
  return (
    <header className="hero">
      <div className="wrap grid">
        <div className="hero-img">
          <img src="/img/hudson-hero.jpg" alt="Hudson Brendon" />
        </div>
        <div>
          <span className="kicker">MENTORIA INDIVIDUAL · 99LABDEV · VAGAS LIMITADAS</span>
          <h1 style={{ marginTop: 16 }}>
            Tua <span className="hot">operação</span> inteira rodando com Claude Code. Em 4 semanas. <span className="hot">1-a-1</span>.
          </h1>
          <p className="sub">
            Meu Instagram posta sozinho. Meus leads entram sozinhos. Minha empresa roda em cima de um <b>segundo cérebro</b>. Agora eu sento do teu lado pra montar <b>o teu</b> — você não vai aprender: vai <b>copiar</b>.
          </p>
          <div className="badges">
            <span className="badge">4 encontros 1-a-1</span>
            <span className="badge">Com acesso à gravação</span>
            <span className="badge">Direto comigo no teu jogo</span>
          </div>
          <a className="btn" href="/aplicar/">APLICAR PRA CALL <span className="arr">→</span></a>
          <div className="micro"><span className="dot">●</span> Cada aplicação é lida por mim. Fecho quando lotar.</div>
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 12: Criar `src/landing/sections/Footer.jsx`**

```jsx
export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <img className="logo" src="/img/99lab-logo-light.png" alt="99LabDev" />
        <p>Mentoria individual · Hudson Brendon · 99LabDev</p>
        <p>4 encontros · 1-a-1 · Claude Code aplicado</p>
        <p style={{ marginTop: 18 }}>© 2026 99LabDev · Tecnologia e IA</p>
      </div>
    </footer>
  )
}
```

- [ ] **Step 13: Criar `src/landing/Landing.jsx`**

```jsx
import Nav from './sections/Nav'
import Hero from './sections/Hero'
import Footer from './sections/Footer'

export default function Landing() {
  return (
    <>
      <Nav />
      <Hero />
      <Footer />
    </>
  )
}
```

- [ ] **Step 14: Criar `src/main-landing.jsx`**

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/base.css'
import './styles/landing.css'
import Landing from './landing/Landing'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Landing />
  </StrictMode>
)
```

- [ ] **Step 15: Criar `src/main-aplicar.jsx` (placeholder desta task)**

```jsx
// A migração do quiz acontece na Task 8. Por enquanto o markup estático
// segue no aplicar/index.html e este entry só carrega o CSS base.
import './styles/base.css'
```

- [ ] **Step 16: Reescrever `index.html` como entry Vite**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Mentoria 1-a-1 · 99LabDev — Tua operação rodando com Claude Code</title>
<meta name="description" content="Mentoria individual com Hudson Brendon (99LabDev). 4 encontros 1-a-1 pra montar tua operação inteira com Claude Code. Aplicação analisada pessoalmente.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
</head>
<body>
<div id="root"></div>
<script type="module" src="/src/main-landing.jsx"></script>
</body>
</html>
```

- [ ] **Step 17: Adicionar o entry no `aplicar/index.html`**

Não mexa no markup nem no `<script>` inline do quiz nesta task. Só adicione, imediatamente antes de `</body>`:

```html
<script type="module" src="/src/main-aplicar.jsx"></script>
```

- [ ] **Step 18: Criar `vercel.json`**

```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist"
}
```

- [ ] **Step 19: Escrever o teste de paridade da landing**

`tests/landing.test.jsx`:

```jsx
import { render, screen } from '@testing-library/react'
import Landing from '../src/landing/Landing'

test('hero traz a headline de conversão', () => {
  render(<Landing />)
  const h1 = screen.getByRole('heading', { level: 1 })
  expect(h1).toHaveTextContent('Tua operação inteira rodando com Claude Code. Em 4 semanas. 1-a-1.')
})

test('nav e hero apontam pro /aplicar/', () => {
  render(<Landing />)
  const ctas = screen.getAllByRole('link').filter((a) => a.getAttribute('href') === '/aplicar/')
  expect(ctas.length).toBeGreaterThanOrEqual(2)
})
```

- [ ] **Step 20: Rodar o teste e ver o estado atual**

Run: `npm test`
Expected: se algum componente ainda não existir, FAIL com "Failed to resolve import". Com os Steps 10-13 feitos, PASS (2 testes).

- [ ] **Step 21: Rodar os testes até passar**

Run: `npm test`
Expected: PASS (2 testes)

- [ ] **Step 22: Build + verificação dos dois HTML de saída**

```bash
npm run build
ls dist/index.html dist/aplicar/index.html dist/img/hudson-hero.jpg
```

Expected: os três arquivos existem.

- [ ] **Step 23: Subir o dev server e olhar a página**

```bash
npm run dev
```

Abra `http://localhost:5173/` — nav, hero (foto + headline + badges + CTA) e footer idênticos ao de hoje. Abra `http://localhost:5173/aplicar/` — o quiz antigo continua funcionando. **Olhe de verdade**: fundo `#202118`, roxo `#B078FF` no `.hot`, Raleway carregada.

- [ ] **Step 24: Commit**

```bash
git add -A
git commit -m "chore: migra projeto para Vite MPA + React (nav, hero, footer)"
```

---

## Task 2: Portar as seções restantes da landing

**Files:**
- Create: `src/landing/sections/Ticker.jsx`, `Janela.jsx`, `Prova.jsx`, `Checks.jsx`, `Metodo.jsx`, `CtaLine.jsx`, `Mentor.jsx`, `Formato.jsx`, `Stack.jsx`, `Faq.jsx`
- Modify: `src/landing/Landing.jsx`, `tests/landing.test.jsx`

**Interfaces:**
- Consumes: `src/styles/landing.css` (Task 1) — todas as classes já existem
- Produces: cada arquivo exporta `export default function <Nome>()`; `Landing.jsx` renderiza na ordem: Nav, Hero, Ticker, Janela, Prova, Checks, Metodo, CtaLine, Mentor, Formato, Stack, Faq, Footer

- [ ] **Step 1: Escrever os testes de paridade de copy (vão falhar)**

Acrescente em `tests/landing.test.jsx`:

```jsx
test('a seção de qualificação tem os 6 critérios', () => {
  render(<Landing />)
  expect(document.querySelectorAll('.check')).toHaveLength(6)
})

test('a metodologia tem exatamente 3 cards', () => {
  render(<Landing />)
  expect(document.querySelectorAll('.mcard')).toHaveLength(3)
})

test('o FAQ tem 6 perguntas', () => {
  render(<Landing />)
  expect(document.querySelectorAll('.faq details')).toHaveLength(6)
})

test('todos os CTAs levam pro /aplicar/', () => {
  render(<Landing />)
  const ctas = screen.getAllByRole('link').filter((a) => a.getAttribute('href') === '/aplicar/')
  expect(ctas.length).toBe(7)
})
```

O número 7 vem de: nav + hero + checks + ctaline + formato + stack + faq.

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test`
Expected: FAIL — "expected 0 to be 6" nos seletores de `.check`/`.mcard`/`.faq details`.

- [ ] **Step 3: Criar `Ticker.jsx`, `Janela.jsx`, `Prova.jsx`**

```jsx
// src/landing/sections/Ticker.jsx
export default function Ticker() {
  return (
    <div className="ticker">
      <div className="inner">
        <span>Segundo cérebro</span>
        <span>Claude Code</span>
        <span>Operação no automático</span>
      </div>
    </div>
  )
}
```

```jsx
// src/landing/sections/Janela.jsx
export default function Janela() {
  return (
    <section id="janela">
      <div className="wrap split">
        <div>
          <span className="kicker coral">A JANELA</span>
          <h2 style={{ margin: '14px 0 22px' }}>
            Todo negócio vai rodar assim. Quem monta <span className="hot">primeiro</span>, cobra na frente.
          </h2>
          <p className="sub">
            <b>Claude Code</b> deixou de ser coisa de programador. Hoje ele monta funil, posta conteúdo, responde lead, organiza a empresa inteira — <b>sem time de dev</b>. Antes, você precisava de engenharia pra ter isso. Hoje, um operador bem treinado faz sozinho. <b>A janela tá aberta pra quem entrar primeiro.</b>
          </p>
        </div>
        <div className="stat-halo">
          <span className="lbl">Minha operação</span>
          <span className="big">24/7</span>
          <span className="sub2">POSTA · CAPTA · VENDE · SOZINHA</span>
        </div>
      </div>
    </section>
  )
}
```

```jsx
// src/landing/sections/Prova.jsx
export default function Prova() {
  return (
    <section>
      <div className="wrap split">
        <div>
          <span className="kicker coral">PROVA AO VIVO</span>
          <h2 style={{ margin: '14px 0 22px' }}>
            Não é teoria. É o <span className="hot">meu sistema</span> rodando agora.
          </h2>
          <p className="sub">
            Não é print antigo, não é projeção. Enquanto você lê isso: meu agendador tá publicando o próximo reel, meu funil tá colocando leads no WhatsApp e minha comunidade tá vendendo — <b>tudo construído com Claude Code</b>, do zero, sem contratar um dev.
          </p>
          <div className="chips">
            <span className="badge">Instagram posta sozinho</span>
            <span className="badge">Funil capta 24/7</span>
            <span className="badge">Plataforma própria no ar</span>
          </div>
        </div>
        <div className="provaimg">
          <img src="/img/hudson-work.jpg" alt="Hudson Brendon operando com Claude Code" />
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Criar `Checks.jsx` e `Metodo.jsx`**

```jsx
// src/landing/sections/Checks.jsx
const ITENS = [
  { ic: '</>', body: <>Você <b>já brincou de Claude Code</b> (ou de IA) e a tua operação continua igual.</> },
  { ic: '▣', body: <>Tem negócio, audiência ou serviço rodando — mas <b>tudo depende de você</b> apertar o botão.</> },
  { ic: '✎', body: <>Já <b>torrou grana em curso gravado</b> e não saiu do lugar.</> },
  { ic: '⇗', body: <>Cansou de <b>trocar tempo por tarefa repetida</b>. Quer sistema, não mais esforço.</> },
  { ic: '▶', body: <>Você <b>executa</b>. Não precisa de babá pra abrir o laptop toda semana.</> },
  { ic: '◈', body: <>Quer <b>alguém do teu lado</b> olhando pro TEU negócio — não turma de 500 assistindo aula.</> },
]

export default function Checks() {
  return (
    <section>
      <div className="wrap">
        <div className="sechead">
          <span className="kicker coral">É PRA MIM?</span>
          <h2 style={{ marginTop: 14 }}>Não é pra todo mundo. <span className="hot">Nem quero.</span></h2>
          <p className="sub" style={{ marginTop: 16 }}>Se você se ver em <b>3 ou mais</b> abaixo, aplica. Se não, não perde teu tempo.</p>
        </div>
        <div className="checks">
          {ITENS.map((item, i) => (
            <div className="check" key={i}>
              <span className="ic">{item.ic}</span>
              <span>{item.body}</span>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center' }}>
          <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
        </div>
      </div>
    </section>
  )
}
```

```jsx
// src/landing/sections/Metodo.jsx
const CARDS = [
  { num: '01', h: 'Você entra na minha operação', p: <>Não é aula. É a mesa onde meu sistema roda de verdade. Você vê o agendador, o funil, o segundo cérebro — <b>e replica no teu nicho na semana seguinte</b>. Sai com sistema rodando, não com PDF.</> },
  { num: '02', h: 'Teu segundo cérebro montado', p: <>A base de tudo: teu contexto, teus dados e tuas skills organizados pra o Claude trabalhar <b>por você</b>. É o que separa quem "usa IA" de quem tem uma operação.</> },
  { num: '03', h: 'Meu olho no teu negócio', p: <>Toda semana, individual, cara a cara. Vamos entrar no <b>teu produto, teu conteúdo, teu funil</b>. Não é turma. São encontros só teus. Você trava, eu destravo.</> },
]

export default function Metodo() {
  return (
    <section id="metodo">
      <div className="wrap">
        <div className="sechead">
          <span className="kicker coral">METODOLOGIA</span>
          <h2 style={{ marginTop: 14 }}>Três coisas. <span className="hot">Só três.</span></h2>
          <p className="sub" style={{ marginTop: 16 }}>Não é curso, não é aula, não é framework. É como <b>eu rodo minha operação</b>, transplantado pro teu negócio.</p>
        </div>
        <div className="cards3">
          {CARDS.map((c) => (
            <div className="mcard" key={c.num}>
              <span className="num">{c.num}</span>
              <h3>{c.h}</h3>
              <p>{c.p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Criar `CtaLine.jsx` e `Mentor.jsx`**

```jsx
// src/landing/sections/CtaLine.jsx
export default function CtaLine() {
  return (
    <section className="ctaline">
      <div className="wrap">
        <span className="kicker">PRÓXIMO PASSO</span>
        <h2 style={{ marginTop: 12 }}>
          Eu leio <span style={{ color: 'var(--muted)' }}>cada aplicação</span>. Não tem robô.
        </h2>
        <p>2 minutos. 10 perguntas. Se fizer sentido, te chamo pra call. Se não, te falo direto.</p>
        <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
      </div>
    </section>
  )
}
```

```jsx
// src/landing/sections/Mentor.jsx
const STATS = [
  { v: '15+ anos', l: 'Desenvolvendo software no setor de tecnologia' },
  { v: '100%', l: 'Da minha operação rodando com Claude Code' },
  { v: '99LabDev', l: 'Agentes Enterprise + AutomateFlow (SaaS)' },
  { v: '@99hud', l: 'Construindo IA na prática, ao vivo' },
]

export default function Mentor() {
  return (
    <section id="mentor">
      <div className="wrap">
        <div className="sechead">
          <span className="kicker coral">O MENTOR</span>
          <h2 style={{ marginTop: 14 }}>Por que eu, <span className="hot">e não outro.</span></h2>
        </div>
        <div className="mentor">
          <div className="foto">
            <img src="/img/hudson-perfil.jpg" alt="Hudson Brendon" />
          </div>
          <div className="bio">
            <span className="kicker">MENTOR · FUNDADOR DA 99LABDEV</span>
            <h3>Hudson Brendon</h3>
            <p><b>+15 anos escrevendo software de verdade — antes de virar moda falar de IA.</b> Fundei a <b>99LabDev</b> pra democratizar agentes de IA pra empresas brasileiras: do self-service ao enterprise sob medida.</p>
            <p>Hoje minha operação roda <b>100% com Claude Code</b>: o Instagram posta sozinho, o funil capta sozinho, a plataforma vende. No <b>@99hud</b>, construo tudo ao vivo — usando exatamente o que ensino.</p>
            <p>Não vou te vender teoria. Vou te sentar do meu lado.</p>
            <div className="stats">
              {STATS.map((s) => (
                <div className="s" key={s.v}>
                  <div className="v">{s.v}</div>
                  <div className="l">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 6: Criar `Formato.jsx` e `Stack.jsx`**

```jsx
// src/landing/sections/Formato.jsx
const FRENTES = [
  {
    pill: 'FRENTE 1 · OPERAÇÃO & CONTEÚDO',
    h: 'Posicionamento, conteúdo e funil.',
    p: 'Meu olho no teu posicionamento e na tua máquina de aquisição. Você trava, eu destravo.',
    li: ['Segundo cérebro montado do zero', 'Máquina de conteúdo (posta sozinha)', 'Funil captando no automático', 'Diagnóstico e plano com prazo, toda semana'],
  },
  {
    pill: 'FRENTE 2 · AGENTES & AUTOMAÇÃO',
    h: 'Agentes, sistemas e automação pesada.',
    p: 'A engenharia da tua operação: agentes rodando em produção, sem depender de você.',
    li: ['Agentes sob medida pro teu negócio', 'Automações que tiram processo do teu colo', 'Integrações: WhatsApp, planilhas, plataformas', 'Tudo em produção, não em demo'],
  },
]

export default function Formato() {
  return (
    <section id="formato">
      <div className="wrap">
        <div className="sechead">
          <span className="kicker coral">FORMATO</span>
          <h2 style={{ marginTop: 14 }}>4 encontros. Todos <span className="hot">só teus.</span></h2>
          <p className="sub" style={{ marginTop: 16 }}>Individual do início ao fim — <b>sem turma, sem ouvinte</b>. Direto comigo, do primeiro ao último encontro. Duas frentes, uma operação: a tua.</p>
        </div>
        <div className="cards2">
          {FRENTES.map((f) => (
            <div className="fcard" key={f.pill}>
              <span className="pill">{f.pill}</span>
              <h3>{f.h}</h3>
              <p>{f.p}</p>
              <ul>{f.li.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
        </div>
      </div>
    </section>
  )
}
```

```jsx
// src/landing/sections/Stack.jsx
const ITENS = [
  <><b>4 encontros 1-a-1 ao vivo</b> · em 4 semanas, zero turma</>,
  <><b>Mentoria 1-a-1 direto comigo</b> · do primeiro ao último encontro</>,
  <><b>Segundo cérebro montado</b> · a base da operação, no teu contexto</>,
  <><b>Todas as skills</b> que eu uso todo dia (Claude Code, agentes, automações)</>,
  <><b>Automações implantadas</b> no teu negócio, rodando em produção</>,
  <><b>Gravação</b> de tudo pra rever quando quiser</>,
  <><b>WhatsApp direto</b> comigo entre os encontros</>,
  <><b>+30 dias</b> de acompanhamento depois do último encontro</>,
]

export default function Stack() {
  return (
    <section>
      <div className="wrap">
        <div className="sechead" style={{ textAlign: 'center' }}>
          <span className="kicker">O QUE VOCÊ LEVA</span>
          <h2 style={{ marginTop: 14 }}>O que eu uso <span style={{ color: 'var(--muted)' }}>todo dia</span>. No teu colo.</h2>
          <p className="sub" style={{ margin: '16px auto 0' }}>Tudo que roda na minha operação — skills, automações, segundo cérebro — você recebe direto, adaptado pro teu negócio.</p>
        </div>
        <div className="stack">
          <span className="pill">Stack completa</span>
          <ul>
            {ITENS.map((item, i) => (
              <li key={i}><span className="ck">✓</span><span>{item}</span></li>
            ))}
          </ul>
          <div className="center">
            <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
            <div className="micro">2 minutos, 10 perguntas. Se fizer sentido, te chamo.</div>
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 7: Criar `Faq.jsx`**

```jsx
// src/landing/sections/Faq.jsx
const PERGUNTAS = [
  ['Preciso saber programar?', 'Não. Nenhum dos meus mentorados sabia programar quando começou — tem advogado, empresário, criador. O Claude Code escreve o código; você aprende a operar e a mandar nele. Se você sabe usar WhatsApp, consegue.'],
  ['Como funciona a aplicação?', '10 perguntas, 2 minutos. Eu leio pessoalmente cada uma. Se fizer sentido, te chamo pra uma call de alinhamento — sem compromisso. Se não fizer, te respondo direto dizendo o porquê.'],
  ['Por que 1-a-1 e não turma?', 'Porque operação é individual. Cada negócio tem um posicionamento, um funil e uma stack diferentes. Numa turma de 500 você assiste; aqui eu entro no TEU produto, no TEU conteúdo e na TUA automação. O plano é teu — e a cobrança também.'],
  ['Quanto tempo por semana?', '1 encontro ao vivo (~1h) + execução no teu ritmo. Quem executa 3-4h/semana sai com a operação de pé. O que não dá é sumir: a mentoria é individual, o plano é teu e a cobrança também.'],
  ['E se eu ainda não tiver negócio?', 'Aí a mentoria não é pra você agora — e tá tudo bem. Ela funciona melhor pra quem já tem negócio, serviço ou audiência rodando e quer colocar a operação no automático. Se você tá começando do zero absoluto, comece me acompanhando no @99hud.'],
  ['Quantas vagas?', 'Pouquíssimas por vez — é 1-a-1 de verdade, comigo dividindo a agenda entre poucos mentorados. Quando a agenda fecha, fecho as aplicações sem aviso.'],
]

export default function Faq() {
  return (
    <section>
      <div className="wrap">
        <div className="sechead">
          <span className="kicker coral">FAQ</span>
          <h2 style={{ marginTop: 14 }}>O que todo mundo pergunta.</h2>
        </div>
        <div className="faq">
          {PERGUNTAS.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <div className="a">{a}</div>
            </details>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 8: Compor tudo em `Landing.jsx`**

```jsx
import Nav from './sections/Nav'
import Hero from './sections/Hero'
import Ticker from './sections/Ticker'
import Janela from './sections/Janela'
import Prova from './sections/Prova'
import Checks from './sections/Checks'
import Metodo from './sections/Metodo'
import CtaLine from './sections/CtaLine'
import Mentor from './sections/Mentor'
import Formato from './sections/Formato'
import Stack from './sections/Stack'
import Faq from './sections/Faq'
import Footer from './sections/Footer'

export default function Landing() {
  return (
    <>
      <Nav />
      <Hero />
      <Ticker />
      <Janela />
      <Prova />
      <Checks />
      <Metodo />
      <CtaLine />
      <Mentor />
      <Formato />
      <Stack />
      <Faq />
      <Footer />
    </>
  )
}
```

- [ ] **Step 9: Rodar os testes até passar**

Run: `npm test`
Expected: PASS (6 testes)

- [ ] **Step 10: Comparar lado a lado com o original**

```bash
git show HEAD~1:index.html > /tmp/original-landing.html
npm run dev
```

Abra `http://localhost:5173/` e `file:///tmp/original-landing.html` lado a lado (o original perde as imagens — ignore isso, compare texto, espaçamento e cor). Nenhuma diferença de layout é aceitável nesta task.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "refactor: porta todas as seções da landing para componentes React"
```

---

## Task 3: Smooth scroll (Lenis) + ponte com GSAP ScrollTrigger

**Files:**
- Create: `src/scroll/scrollStore.js`, `src/scroll/motion.js`, `src/scroll/useLenis.js`
- Modify: `src/landing/Landing.jsx`
- Test: `tests/motion.test.js`

**Interfaces:**
- Consumes: `Landing.jsx` (Task 2)
- Produces:
  - `scrollStore.js` → `export const scrollState = { progress: 0, velocity: 0 }` (mutável, sem React)
  - `motion.js` → `export function prefersReducedMotion(): boolean`, `export function hasWebGL(): boolean`
  - `useLenis.js` → `export function useLenis(): void` (monta e desmonta Lenis + ticker do GSAP)

- [ ] **Step 1: Criar `src/scroll/scrollStore.js`**

```js
// Estado de scroll compartilhado. Mutável de propósito: é lido a 60fps
// dentro do useFrame do R3F e por ScrollTriggers — passar isso por state
// do React causaria re-render a cada pixel de scroll.
export const scrollState = {
  progress: 0, // 0..1 do documento inteiro
  velocity: 0, // px/frame, com sinal
}
```

- [ ] **Step 2: Escrever o teste de `motion.js` (vai falhar)**

`tests/motion.test.js`:

```js
import { prefersReducedMotion, hasWebGL } from '../src/scroll/motion'

test('prefersReducedMotion respeita o matchMedia', () => {
  window.matchMedia = (q) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })
  expect(prefersReducedMotion()).toBe(true)
})

test('hasWebGL retorna false quando o canvas não dá contexto', () => {
  const original = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = () => null
  expect(hasWebGL()).toBe(false)
  HTMLCanvasElement.prototype.getContext = original
})
```

- [ ] **Step 3: Rodar e ver falhar**

Run: `npm test -- motion`
Expected: FAIL — "Failed to resolve import '../src/scroll/motion'"

- [ ] **Step 4: Criar `src/scroll/motion.js`**

```js
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function hasWebGL() {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}
```

- [ ] **Step 5: Rodar até passar**

Run: `npm test -- motion`
Expected: PASS (2 testes)

- [ ] **Step 6: Criar `src/scroll/useLenis.js`**

```js
import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollState } from './scrollStore'
import { prefersReducedMotion } from './motion'

gsap.registerPlugin(ScrollTrigger)

export function useLenis() {
  useEffect(() => {
    // Com reduced-motion o scroll nativo é o certo: nada de interceptar a roda.
    if (prefersReducedMotion()) return

    const lenis = new Lenis({ duration: 1.1, lerp: 0.1 })

    const onScroll = ({ progress, velocity }) => {
      scrollState.progress = progress
      scrollState.velocity = velocity
      ScrollTrigger.update()
    }
    lenis.on('scroll', onScroll)

    const raf = (time) => lenis.raf(time * 1000) // gsap dá segundos, lenis quer ms
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Fontes e imagens mudam a altura do documento depois do mount.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)

    return () => {
      window.removeEventListener('load', refresh)
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [])
}
```

- [ ] **Step 7: Ligar o hook na landing**

Em `src/landing/Landing.jsx`:

```jsx
import { useLenis } from '../scroll/useLenis'

export default function Landing() {
  useLenis()
  return (
    <>
      {/* ...seções como já estão... */}
    </>
  )
}
```

- [ ] **Step 8: Verificar no browser**

```bash
npm run dev
```

Role a página — o movimento tem inércia (para suave, não trava seco). Clique em "A janela" no nav: a âncora `#janela` continua funcionando. Ative "Reduzir movimento" (macOS → Acessibilidade → Tela) e recarregue: o scroll volta ao nativo, sem inércia.

- [ ] **Step 9: Rodar a suíte inteira**

Run: `npm test`
Expected: PASS (8 testes)

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: smooth scroll com Lenis sincronizado ao GSAP ScrollTrigger"
```

---

## Task 4: Fundo shader WebGL (R3F) com fallback

**Files:**
- Create: `src/three/backdrop.glsl.js`, `src/three/Backdrop.jsx`, `src/three/BackdropFallback.jsx`
- Modify: `src/styles/base.css` (classe `.backdrop`), `src/landing/Landing.jsx`

**Interfaces:**
- Consumes: `scrollState`, `prefersReducedMotion`, `hasWebGL` (Task 3)
- Produces:
  - `backdrop.glsl.js` → `export const vertexShader: string`, `export const fragmentShader: string`
  - `Backdrop.jsx` → `export default function Backdrop()` — decide sozinho entre canvas WebGL e fallback
  - `BackdropFallback.jsx` → `export default function BackdropFallback()`

- [ ] **Step 1: Criar `src/three/backdrop.glsl.js`**

```js
// ScreenQuad (drei) já entrega posições em clip space — o vertex só repassa.
// ATENÇÃO: a geometria do ScreenQuad define APENAS o atributo `position` — não
// existe `uv`. Usar `vUv = uv` compila (o ShaderMaterial injeta o attribute),
// mas o three manda [0,0] para todo vértice e vUv fica constante: a tela inteira
// vira uma cor chapada. A UV tem que sair da própria position em clip space.
export const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`

export const fragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2  uMouse;
  uniform vec2  uRes;
  uniform vec3  uBg;
  uniform vec3  uAccent;
  uniform vec3  uAccent2;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i),                 hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    p += uMouse * 0.12;

    float t = uTime * 0.06 + uScroll * 0.9;
    float n = fbm(p * 2.4 + vec2(0.0, t));
    n = pow(smoothstep(0.25, 0.95, n), 1.6);

    vec3 col = mix(uBg, uAccent, n * 0.40);
    col = mix(col, uAccent2, smoothstep(0.6, 1.0, n) * 0.18);

    float vig = smoothstep(1.15, 0.25, length(p));
    col *= mix(0.55, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
    // OBRIGATÓRIO: ShaderMaterial cru escreve direto no framebuffer sRGB. As
    // uniforms vêm de THREE.Color (já convertidas para linear), então sem este
    // chunk o charcoal #202118 renderiza quase preto.
    #include <colorspace_fragment>
  }
`
```

- [ ] **Step 2: Criar `src/three/BackdropFallback.jsx`**

```jsx
// Sem WebGL (ou com reduced-motion) o fundo vira um gradiente estático
// na mesma paleta — a página nunca fica preta.
export default function BackdropFallback() {
  return (
    <div
      className="backdrop"
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(120% 80% at 70% 10%, rgba(176,120,255,.22) 0%, rgba(32,33,24,0) 55%), ' +
          'radial-gradient(90% 60% at 15% 90%, rgba(60,211,164,.10) 0%, rgba(32,33,24,0) 60%), #202118',
      }}
    />
  )
}
```

- [ ] **Step 3: Adicionar a classe `.backdrop` em `src/styles/base.css`**

```css
.backdrop{position:fixed;inset:0;z-index:-1;pointer-events:none}
```

- [ ] **Step 4: Criar `src/three/Backdrop.jsx`**

```jsx
import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ScreenQuad } from '@react-three/drei'
import * as THREE from 'three'
import { vertexShader, fragmentShader } from './backdrop.glsl'
import { scrollState } from '../scroll/scrollStore'
import { prefersReducedMotion, hasWebGL } from '../scroll/motion'
import BackdropFallback from './BackdropFallback'

function Plane() {
  const material = useRef()
  // THREE.Color converte os hex sRGB para linear; o renderer converte de volta
  // na saída, então as cores batem exatamente com as do CSS.
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uRes: { value: new THREE.Vector2(1, 1) },
      uBg: { value: new THREE.Color('#202118') },
      uAccent: { value: new THREE.Color('#B078FF') },
      uAccent2: { value: new THREE.Color('#3CD3A4') },
    }),
    []
  )

  useFrame((state, delta) => {
    const u = material.current.uniforms
    u.uTime.value += delta
    // lerp no scroll e no mouse: sem isso o fundo "pula" junto com o cursor
    u.uScroll.value += (scrollState.progress - u.uScroll.value) * 0.08
    u.uMouse.value.x += (state.pointer.x - u.uMouse.value.x) * 0.04
    u.uMouse.value.y += (state.pointer.y - u.uMouse.value.y) * 0.04
    u.uRes.value.set(state.size.width, state.size.height)
  })

  return (
    <ScreenQuad>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </ScreenQuad>
  )
}

export default function Backdrop() {
  const reduced = prefersReducedMotion()
  const webgl = hasWebGL()

  if (reduced || !webgl) return <BackdropFallback />

  return (
    <div className="backdrop" aria-hidden="true">
      <Canvas
        flat
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
      >
        <Plane />
      </Canvas>
    </div>
  )
}
```

- [ ] **Step 5: Montar o Backdrop na landing**

Em `src/landing/Landing.jsx`:

```jsx
import Backdrop from '../three/Backdrop'

export default function Landing() {
  useLenis()
  return (
    <>
      <Backdrop />
      <Nav />
      {/* ...resto igual... */}
    </>
  )
}
```

- [ ] **Step 6: Verificar no browser (olhe de verdade)**

```bash
npm run dev
```

Checklist visual em `http://localhost:5173/`:
- Nuvem roxa suave se movendo devagar, **atrás** de todo o conteúdo.
- Mover o mouse desloca a nuvem de leve (não gruda no cursor).
- Rolar a página desloca o padrão.
- O texto continua 100% legível — se não estiver, baixe `n * 0.55` para `n * 0.40` no fragment shader.
- DevTools → Rendering → "Emulate CSS prefers-reduced-motion: reduce" → recarregar: aparece o gradiente estático, sem canvas.

- [ ] **Step 7: Checar o custo de GPU**

DevTools → Performance → grave 5s rolando a página. O frame deve ficar em 60fps e o "GPU" abaixo de ~8ms por frame. Se estourar, reduza o loop do `fbm` de 5 para 3 oitavas.

- [ ] **Step 8: Rodar a suíte**

Run: `npm test`
Expected: PASS (8 testes — o Backdrop não é testado por unidade; a verificação é visual)

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: fundo shader WebGL reagindo a scroll e mouse, com fallback CSS"
```

---

## Task 5: Parallax e reveals das seções (GSAP ScrollTrigger)

**Files:**
- Create: `src/scroll/useReveal.js`
- Modify: `src/landing/sections/Hero.jsx`, `Janela.jsx`, `Prova.jsx`, `Checks.jsx`, `Metodo.jsx`, `Mentor.jsx`, `Formato.jsx`, `Stack.jsx`, `Faq.jsx`, `src/styles/landing.css`

**Interfaces:**
- Consumes: GSAP + ScrollTrigger registrados em `useLenis.js`; `prefersReducedMotion` (Task 3)
- Produces (ambos no mesmo arquivo `src/scroll/useReveal.js`):
  - `export function useReveal(options?: { y?: number, stagger?: number }): React.RefObject<HTMLElement>` — ref pro container; anima os filhos marcados com `data-reveal`
  - `export function useParallax(strength?: number): React.RefObject<HTMLElement>` — ref que aplica deslocamento Y proporcional ao scroll

- [ ] **Step 1: Criar `src/scroll/useReveal.js`**

```js
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { prefersReducedMotion } from './motion'

// Reveal: os filhos com [data-reveal] sobem e aparecem quando a seção entra.
export function useReveal({ y = 28, stagger = 0.08 } = {}) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return
    const ctx = gsap.context(() => {
      const alvos = gsap.utils.toArray('[data-reveal]', ref.current)
      if (!alvos.length) return
      gsap.from(alvos, {
        y,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        stagger,
        scrollTrigger: { trigger: ref.current, start: 'top 78%', once: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [y, stagger])

  return ref
}

// Parallax: o elemento anda mais devagar que o scroll enquanto cruza a tela.
export function useParallax(strength = 60) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: -strength },
        {
          y: strength,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      )
    }, ref)
    return () => ctx.revert()
  }, [strength])

  return ref
}
```

- [ ] **Step 2: Dar margem de movimento às fotos no CSS**

Em `src/styles/landing.css`, substitua as três regras de imagem e acrescente as guardas:

```css
.hero-img img{width:100%;height:118%;object-fit:cover;object-position:center center;margin-top:-9%}
.provaimg img{width:100%;height:118%;object-fit:cover;object-position:center center;margin-top:-9%}
.mentor .foto img{width:100%;height:118%;object-fit:cover;object-position:center center;margin-top:-9%}
.hero-img,.provaimg,.mentor .foto{will-change:transform}
body{overflow-x:hidden}
```

Os containers já têm `overflow:hidden` + `aspect-ratio:4/5`, então mover a `<img>` dentro deles dá profundidade sem abrir buraco.

- [ ] **Step 3: Aplicar parallax na foto do hero**

Em `Hero.jsx`:

```jsx
import { useParallax } from '../../scroll/useReveal'

export default function Hero() {
  const fotoRef = useParallax(40)
  return (
    <header className="hero">
      <div className="wrap grid">
        <div className="hero-img">
          <img ref={fotoRef} src="/img/hudson-hero.jpg" alt="Hudson Brendon" />
        </div>
        {/* ...resto igual... */}
      </div>
    </header>
  )
}
```

- [ ] **Step 4: Repetir o parallax em `Prova.jsx` e `Mentor.jsx`**

Mesmo padrão: `const fotoRef = useParallax(40)` e `ref={fotoRef}` na `<img>` dentro de `.provaimg` (Prova) e de `.mentor .foto` (Mentor).

- [ ] **Step 5: Aplicar reveal nas seções de conteúdo**

Padrão, aplicado em `Janela.jsx`, `Prova.jsx`, `Checks.jsx`, `Metodo.jsx`, `Mentor.jsx`, `Formato.jsx`, `Stack.jsx`, `Faq.jsx`:

```jsx
import { useReveal } from '../../scroll/useReveal'

export default function Metodo() {
  const ref = useReveal()
  return (
    <section id="metodo" ref={ref}>
      <div className="wrap">
        <div className="sechead" data-reveal>
          {/* ...kicker, h2, sub... */}
        </div>
        <div className="cards3">
          {CARDS.map((c) => (
            <div className="mcard" data-reveal key={c.num}>
              {/* ... */}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

Regra: `data-reveal` vai no `.sechead` e em cada card/check/item — nunca no wrapper inteiro (senão a seção pisca como bloco só).

- [ ] **Step 6: Dar movimento ao halo 24/7**

Em `Janela.jsx`, além do reveal:

```jsx
const haloRef = useParallax(18)
// ...
<div className="stat-halo" ref={haloRef}>
```

- [ ] **Step 7: Verificar no browser**

```bash
npm run dev
```

Role devagar do topo ao rodapé:
- Cada seção entra com stagger suave (não tudo de uma vez).
- As três fotos deslizam mais devagar que o texto.
- Nada "pula" ao entrar na viewport (se pular, o `ScrollTrigger.refresh()` da Task 3 não rodou — confira o `document.fonts?.ready`).
- Nenhuma barra de scroll horizontal.
- Com reduced-motion: tudo aparece estático, sem animação, e nada some.

- [ ] **Step 8: Rodar a suíte**

Run: `npm test`
Expected: PASS (8 testes — reveals não alteram o markup)

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: parallax nas fotos e reveals por seção com ScrollTrigger"
```

---

## Task 6: Profundidade 3D no hero (mouse parallax + tilt nos cards)

**Files:**
- Create: `src/scroll/usePointerDepth.js`
- Modify: `src/landing/sections/Hero.jsx`, `src/landing/sections/Metodo.jsx`, `src/styles/landing.css`

**Interfaces:**
- Consumes: `prefersReducedMotion` (Task 3); `useParallax` (Task 5)
- Produces: `usePointerDepth.js` → `export function usePointerDepth(depth?: number): React.RefObject<HTMLElement>` — aplica `rotationX`/`rotationY` conforme a posição do ponteiro dentro do elemento

- [ ] **Step 1: Criar `src/scroll/usePointerDepth.js`**

```js
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { prefersReducedMotion } from './motion'

// Tilt 3D seguindo o mouse. depth = graus máximos de rotação.
export function usePointerDepth(depth = 6) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    // Dispositivo sem mouse (touch) não tem hover — não vale o custo.
    if (!window.matchMedia('(hover: hover)').matches) return

    const quickX = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power2.out' })
    const quickY = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power2.out' })

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      quickX(px * depth * 2)
      quickY(-py * depth * 2)
    }
    const onLeave = () => { quickX(0); quickY(0) }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf(el)
    }
  }, [depth])

  return ref
}
```

- [ ] **Step 2: Adicionar a perspectiva no CSS**

Em `src/styles/landing.css`:

```css
.hero .grid{perspective:1200px}
.cards3{perspective:1000px}
.hero-img,.mcard{transform-style:preserve-3d;will-change:transform}
```

- [ ] **Step 3: Aplicar no hero**

`Hero.jsx` — o tilt vai no container `.hero-img` e o parallax da Task 5 continua na `<img>` de dentro (elementos diferentes, não brigam):

```jsx
import { useParallax } from '../../scroll/useReveal'
import { usePointerDepth } from '../../scroll/usePointerDepth'

export default function Hero() {
  const fotoRef = useParallax(40)
  const tiltRef = usePointerDepth(5)
  return (
    <header className="hero">
      <div className="wrap grid">
        <div className="hero-img" ref={tiltRef}>
          <img ref={fotoRef} src="/img/hudson-hero.jpg" alt="Hudson Brendon" />
        </div>
        {/* ...resto igual... */}
      </div>
    </header>
  )
}
```

- [ ] **Step 4: Aplicar tilt leve nos 3 cards de metodologia**

Hook não pode ser chamado dentro de `.map`, então extraia um subcomponente em `Metodo.jsx`:

```jsx
import { usePointerDepth } from '../../scroll/usePointerDepth'

function MetodoCard({ card }) {
  const tiltRef = usePointerDepth(4)
  return (
    <div className="mcard" data-reveal ref={tiltRef}>
      <span className="num">{card.num}</span>
      <h3>{card.h}</h3>
      <p>{card.p}</p>
    </div>
  )
}
```

E no `map`: `{CARDS.map((c) => <MetodoCard card={c} key={c.num} />)}`

- [ ] **Step 5: Verificar no browser**

```bash
npm run dev
```

- Passar o mouse sobre a foto do hero inclina o quadro de leve (5° no máximo — se enjoar, é muito).
- Os cards de metodologia inclinam menos que a foto.
- Sair com o mouse volta suave ao neutro.
- Em janela estreita/touch (DevTools → device toolbar): nenhum tilt, nenhum erro no console.

- [ ] **Step 6: Rodar a suíte**

Run: `npm test`
Expected: PASS (8 testes)

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: tilt 3D no hero e nos cards seguindo o ponteiro"
```

---

## Task 7: Extrair a lógica do quiz para módulos puros (com testes)

**Files:**
- Create: `src/aplicar/scoring.js`, `src/aplicar/validation.js`, `src/aplicar/payload.js`, `src/aplicar/whatsapp.js`
- Test: `tests/scoring.test.js`, `tests/validation.test.js`, `tests/payload.test.js`, `tests/whatsapp.test.js`
- Referência (não modificar ainda): `aplicar/index.html:326-439`

**Interfaces:**
- Consumes: nada (módulos puros)
- Produces:
  - `scoring.js` → `export function computeScore(a: object): number`, `export function classify(a: object, score: number): 'quente'|'morno'|'frio'|'descartado'`
  - `validation.js` → `export function validateName(v): boolean`, `validateInstagram(v): boolean`, `validateEmail(v): boolean`, `validateMotivo(v): boolean`, `normalizeInstagram(v): string`
  - `payload.js` → `export const DB_FIELDS: string[]`, `export function buildPayload({ id, answers, lastStep, updatedAt, extra }): object`
  - `whatsapp.js` → `export function buildWhatsAppMessage(answers): string`, `export function buildWhatsAppLink(numero, answers): string`

- [ ] **Step 1: Escrever `tests/scoring.test.js` (vai falhar)**

```js
import { computeScore, classify } from '../src/aplicar/scoring'

test('score soma os quatro eixos', () => {
  const a = { faturamento: '10k_30k', experiencia_ia: 'testei_claude', investimento: '8k_15k', urgencia: 'imediato' }
  expect(computeScore(a)).toBe(20 + 12 + 36 + 20) // 88
})

test('score ignora campos ausentes', () => {
  expect(computeScore({})).toBe(0)
})

test('menos de 2500 declarado é descartado, não importa o resto', () => {
  const a = { faturamento: '30k_mais', experiencia_ia: 'uso_avancado', investimento: 'menos_2500', urgencia: 'imediato' }
  expect(classify(a, computeScore(a))).toBe('descartado')
})

test('quente exige 8k+ declarado E score >= 65', () => {
  const a = { faturamento: '10k_30k', experiencia_ia: 'testei_claude', investimento: '8k_15k', urgencia: 'imediato' }
  expect(classify(a, computeScore(a))).toBe('quente')
})

test('score alto sem 8k declarado cai em morno', () => {
  const a = { faturamento: '30k_mais', experiencia_ia: 'uso_avancado', investimento: '5k_8k', urgencia: 'imediato' }
  expect(computeScore(a)).toBe(25 + 15 + 22 + 20) // 82
  expect(classify(a, computeScore(a))).toBe('morno')
})

test('score baixo é frio', () => {
  const a = { faturamento: 'zero', experiencia_ia: 'nenhuma', investimento: '2500_5k', urgencia: 'pesquisando' }
  expect(computeScore(a)).toBe(0 + 4 + 10 + 2) // 16
  expect(classify(a, computeScore(a))).toBe('frio')
})
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm test -- scoring`
Expected: FAIL — "Failed to resolve import '../src/aplicar/scoring'"

- [ ] **Step 3: Criar `src/aplicar/scoring.js`**

Pesos copiados de `aplicar/index.html:394-412` sem alteração:

```js
export function computeScore(a) {
  let s = 0
  s += ({ zero: 0, ate_3k: 4, '3k_10k': 10, '10k_30k': 20, '30k_mais': 25 })[a.faturamento] ?? 0
  s += ({ nenhuma: 4, chatgpt: 8, testei_claude: 12, uso_avancado: 15 })[a.experiencia_ia] ?? 0
  s += ({ menos_2500: 0, '2500_5k': 10, '5k_8k': 22, '8k_15k': 36, '15k_mais': 40 })[a.investimento] ?? 0
  s += ({ imediato: 20, proximas_semanas: 12, pesquisando: 2 })[a.urgencia] ?? 0
  return s // max 100
}

// Regras do ticket de R$10K:
// - menos de R$2.500 declarado = descartado, independente do resto
// - QUENTE exige investimento declarado 8k+ + score >= 65
// - MORNO = score >= 45
export function classify(a, score) {
  if (a.investimento === 'menos_2500') return 'descartado'
  const temQuantia = ['8k_15k', '15k_mais'].includes(a.investimento)
  if (temQuantia && score >= 65) return 'quente'
  return score >= 45 ? 'morno' : 'frio'
}
```

- [ ] **Step 4: Rodar até passar**

Run: `npm test -- scoring`
Expected: PASS (6 testes)

- [ ] **Step 5: Escrever `tests/validation.test.js` (vai falhar)**

```js
import { validateName, validateInstagram, validateEmail, validateMotivo, normalizeInstagram } from '../src/aplicar/validation'

test('nome precisa de 2+ caracteres', () => {
  expect(validateName('Hu')).toBe(true)
  expect(validateName(' H ')).toBe(false)
  expect(validateName('')).toBe(false)
})

test('instagram aceita com e sem arroba e normaliza com @', () => {
  expect(validateInstagram('@99hud')).toBe(true)
  expect(validateInstagram('99hud')).toBe(true)
  expect(validateInstagram('@')).toBe(false)
  expect(normalizeInstagram('@99hud')).toBe('@99hud')
  expect(normalizeInstagram('99hud')).toBe('@99hud')
})

test('email exige formato mínimo', () => {
  expect(validateEmail('a@b.co')).toBe(true)
  expect(validateEmail('a@b')).toBe(false)
  expect(validateEmail('sem-arroba.com')).toBe(false)
})

test('motivo exige 10+ caracteres', () => {
  expect(validateMotivo('quero escalar')).toBe(true)
  expect(validateMotivo('quero')).toBe(false)
})
```

- [ ] **Step 6: Rodar e ver falhar**

Run: `npm test -- validation`
Expected: FAIL — módulo não existe

- [ ] **Step 7: Criar `src/aplicar/validation.js`**

Mesmas regras de `aplicar/index.html:327-349`:

```js
export function validateName(v) {
  return String(v).trim().length >= 2
}

export function normalizeInstagram(v) {
  return '@' + String(v).trim().replace(/^@/, '')
}

export function validateInstagram(v) {
  return String(v).trim().replace(/^@/, '').length >= 2
}

export function validateEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim())
}

export function validateMotivo(v) {
  return String(v).trim().length >= 10
}
```

- [ ] **Step 8: Rodar até passar**

Run: `npm test -- validation`
Expected: PASS (4 testes)

- [ ] **Step 9: Escrever `tests/payload.test.js` (vai falhar)**

```js
import { buildPayload, DB_FIELDS } from '../src/aplicar/payload'

test('só manda campos conhecidos e não-vazios', () => {
  const body = buildPayload({
    id: 'uuid-1',
    answers: { name: 'Hudson', email: '', motivo: null, campo_inventado: 'x', utm_source: 'ig' },
    lastStep: 3,
    updatedAt: '2026-08-15T00:00:00.000Z',
  })
  expect(body).toEqual({
    id: 'uuid-1',
    last_step: 3,
    updated_at: '2026-08-15T00:00:00.000Z',
    name: 'Hudson',
    utm_source: 'ig',
  })
  expect(body).not.toHaveProperty('campo_inventado')
})

test('extra completa o corpo no submit', () => {
  const body = buildPayload({
    id: 'uuid-1',
    answers: {},
    lastStep: 11,
    updatedAt: '2026-08-15T00:00:00.000Z',
    extra: { score: 88, temperatura: 'quente', completed: true },
  })
  expect(body.score).toBe(88)
  expect(body.temperatura).toBe('quente')
  expect(body.completed).toBe(true)
})

test('DB_FIELDS cobre os campos do schema e não vaza os *_label', () => {
  expect(DB_FIELDS).toContain('whatsapp')
  expect(DB_FIELDS).toContain('referrer')
  expect(DB_FIELDS).not.toContain('momento_label')
})
```

- [ ] **Step 10: Rodar e ver falhar**

Run: `npm test -- payload`
Expected: FAIL — módulo não existe

- [ ] **Step 11: Criar `src/aplicar/payload.js`**

```js
// Espelha exatamente a lista de aplicar/index.html:277 — nada além disso
// vai pro banco (os *_label ficam só no cliente, pra montar o WhatsApp).
export const DB_FIELDS = [
  'name', 'email', 'whatsapp', 'instagram', 'momento', 'faturamento',
  'experiencia_ia', 'motivo', 'investimento', 'urgencia',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'user_agent', 'referrer',
]

export function buildPayload({ id, answers, lastStep, updatedAt, extra }) {
  const body = { id, last_step: lastStep, updated_at: updatedAt }
  DB_FIELDS.forEach((f) => {
    const v = answers[f]
    if (v !== undefined && v !== null && v !== '') body[f] = v
  })
  if (extra) Object.assign(body, extra)
  return body
}
```

- [ ] **Step 12: Rodar até passar**

Run: `npm test -- payload`
Expected: PASS (3 testes)

- [ ] **Step 13: Escrever `tests/whatsapp.test.js` (vai falhar)**

```js
import { buildWhatsAppMessage, buildWhatsAppLink } from '../src/aplicar/whatsapp'

const answers = {
  name: 'Hudson Brendon',
  instagram: '@99hud',
  whatsapp: '5584996247004',
  email: 'a@b.co',
  momento: 'empresario', momento_label: 'Empresário ou expert com audiência',
  faturamento: '10k_30k', faturamento_label: 'R$10 mil a R$30 mil',
  experiencia_ia: 'testei_claude', experiencia_ia_label: 'Já testei Claude Code / automações',
  motivo: 'quero automatizar tudo',
  investimento: '8k_15k', investimento_label: 'R$8 mil a R$15 mil',
  urgencia: 'imediato', urgencia_label: 'Imediatamente, tô pronto',
}

test('mensagem abre com o primeiro nome e traz as 10 respostas', () => {
  const msg = buildWhatsAppMessage(answers)
  expect(msg).toContain('É o Hudson,')
  expect(msg).toContain('*Minha aplicação:*')
  expect(msg).toContain('• Faturamento/mês: R$10 mil a R$30 mil')
  expect(msg).toContain('• WhatsApp: +5584996247004')
  expect(msg).toContain('• Por que quer a mentoria: quero automatizar tudo')
  expect(msg.match(/•/g)).toHaveLength(10)
})

test('sem nome usa a abertura genérica', () => {
  const msg = buildWhatsAppMessage({})
  expect(msg).toContain('Fala Hudson! Acabei de preencher')
  expect(msg).toContain('• Nome: —')
})

test('link aponta pro número e traz o texto encodado', () => {
  const link = buildWhatsAppLink('5584996247004', answers)
  expect(link.startsWith('https://wa.me/5584996247004?text=')).toBe(true)
  expect(decodeURIComponent(link.split('text=')[1])).toBe(buildWhatsAppMessage(answers))
})
```

- [ ] **Step 14: Rodar e ver falhar**

Run: `npm test -- whatsapp`
Expected: FAIL — módulo não existe

- [ ] **Step 15: Criar `src/aplicar/whatsapp.js`**

Texto copiado de `aplicar/index.html:415-434`:

```js
const PERGUNTAS = {
  name: 'Nome',
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
  email: 'E-mail',
  momento: 'Momento hoje',
  faturamento: 'Faturamento/mês',
  experiencia_ia: 'Experiência com IA',
  motivo: 'Por que quer a mentoria',
  investimento: 'Investimento disponível',
  urgencia: 'Quando quer começar',
}

function respostaDe(answers, f) {
  if (answers[f + '_label']) return answers[f + '_label']
  if (f === 'whatsapp' && answers.whatsapp) return '+' + answers.whatsapp
  return answers[f] || '—'
}

export function buildWhatsAppMessage(answers) {
  const primeiroNome = (answers.name || '').trim().split(/\s+/)[0] || ''
  const resumo = Object.keys(PERGUNTAS)
    .map((f) => `• ${PERGUNTAS[f]}: ${respostaDe(answers, f)}`)
    .join('\n')
  const abertura = primeiroNome
    ? `Fala Hudson! É o ${primeiroNome}, acabei de preencher o formulário da mentoria. Quero marcar uma call contigo.`
    : 'Fala Hudson! Acabei de preencher o formulário da mentoria. Quero marcar uma call contigo.'
  return `${abertura}\n\n*Minha aplicação:*\n${resumo}`
}

export function buildWhatsAppLink(numero, answers) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(buildWhatsAppMessage(answers))}`
}
```

- [ ] **Step 16: Rodar a suíte inteira**

Run: `npm test`
Expected: PASS (21 testes)

- [ ] **Step 17: Commit**

```bash
git add -A
git commit -m "test: extrai scoring, validação, payload e mensagem do quiz para módulos puros"
```

---

## Task 8: Portar o `/aplicar/` para React (env, intl-tel-input npm, backdrop, transições 3D)

**Files:**
- Create: `.env.example`, `.env` (local, não commitado), `src/styles/aplicar.css`, `src/aplicar/steps.js`, `src/aplicar/supabase.js`, `src/aplicar/Quiz.jsx`
- Modify: `aplicar/index.html` (vira entry limpo), `src/main-aplicar.jsx`, `README.md`
- Test: `tests/steps.test.js`

**Interfaces:**
- Consumes: `computeScore`/`classify`, `validate*`/`normalizeInstagram`, `buildPayload`, `buildWhatsAppLink` (Task 7); `Backdrop` (Task 4)
- Produces:
  - `steps.js` → `export const STEPS: Array<{ id, kind: 'intro'|'input'|'tel'|'textarea'|'options'|'final', field?, label?, title?, placeholder?, hint?, error?, options? }>`, `export const KEYS: string[]`
  - `supabase.js` → `export async function saveProgress(body: object): Promise<void>`
  - `Quiz.jsx` → `export default function Quiz()`

- [ ] **Step 1: Criar `.env.example` e `.env`**

`.env.example` (commitado):

```dotenv
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_KEY=SUA_PUBLISHABLE_KEY_AQUI
VITE_WPP_NUM=5584996247004
```

```bash
cp .env.example .env   # e preencha com os valores reais do projeto
git check-ignore -v .env; git check-ignore -v .env.example || echo ".env.example versionado: ok"
```

Expected: `.env` aparece como ignorado; `.env.example` **não**.

- [ ] **Step 2: Criar `src/styles/aplicar.css`**

Copie **verbatim** os dois blocos `<style>` de `aplicar/index.html:11-69` e `:71-80` (progress, screen, inner, brand, step-label, input, options, opt, actions, btn, enter-hint, error-msg, #nav, final-check, a.wpp e os overrides `.iti__*`). Remova só o que agora vive em `base.css`: o bloco `:root` e o reset `*{}` — o entry importa `base.css` antes.

Acrescente ao final as transições 3D entre passos (substituem o translateY simples do original):

```css
/* transição 3D entre passos — o card gira levemente ao entrar/sair */
.screens{perspective:1400px}
.screen{transform:translateY(24px) rotateX(6deg);transform-origin:center 120%}
.screen.active{transform:translateY(0) rotateX(0deg)}
.screen.leaving{transform:translateY(-24px) rotateX(-6deg)}
@media (prefers-reduced-motion: reduce){
  .screen,.screen.active,.screen.leaving{transform:none;transition:opacity .01s}
}
```

- [ ] **Step 3: Criar `src/aplicar/steps.js`**

Perguntas e opções copiadas **exatamente** de `aplicar/index.html:87-240`:

```jsx
export const STEPS = [
  { id: 'intro', kind: 'intro' },
  { id: '1', kind: 'input', field: 'name', label: '1 de 10', title: 'Qual seu nome?', placeholder: 'Seu nome completo', autoComplete: 'name', error: 'Escreve teu nome pra gente continuar.' },
  { id: '2', kind: 'input', field: 'instagram', label: '2 de 10', title: 'Seu @ do Instagram?', placeholder: '@seuperfil', hint: 'É por onde eu vou te conhecer primeiro.', error: 'Coloca teu @ (pode ser sem o @).' },
  { id: '3', kind: 'tel', field: 'whatsapp', label: '3 de 10', title: 'Seu WhatsApp?', placeholder: '(00) 90000-0000', hint: 'Se a aplicação for aprovada, o contato vem por aqui.', error: 'Confere o número — precisa do DDD.' },
  { id: '4', kind: 'input', field: 'email', inputType: 'email', label: '4 de 10', title: 'Seu melhor e-mail?', placeholder: 'voce@email.com', autoComplete: 'email', error: 'Esse e-mail não parece válido.' },
  { id: '5', kind: 'options', field: 'momento', label: '5 de 10', title: 'Qual seu momento hoje?', options: [
    ['clt', 'CLT, quero construir algo meu'],
    ['freela_agencia', 'Freelancer ou tenho agência'],
    ['ja_vendo_digital', 'Já vendo no digital (info, serviço, SaaS)'],
    ['empresario', 'Empresário ou expert com audiência'],
    ['comecando_zero', 'Começando do absoluto zero'],
  ] },
  { id: '6', kind: 'options', field: 'faturamento', label: '6 de 10', title: 'Quanto você fatura por mês hoje?', hint: 'Sem julgamento. Isso muda completamente o plano que a gente monta.', options: [
    ['zero', 'Ainda não faturo'],
    ['ate_3k', 'Até R$3 mil'],
    ['3k_10k', 'R$3 mil a R$10 mil'],
    ['10k_30k', 'R$10 mil a R$30 mil'],
    ['30k_mais', 'Acima de R$30 mil'],
  ] },
  { id: '7', kind: 'options', field: 'experiencia_ia', label: '7 de 10', title: 'Qual sua experiência com IA?', options: [
    ['nenhuma', 'Quase nenhuma, tô começando agora'],
    ['chatgpt', 'Uso ChatGPT no dia a dia'],
    ['testei_claude', 'Já testei Claude Code / automações'],
    ['uso_avancado', 'Uso Claude Code e tenho automações rodando'],
  ] },
  { id: '8', kind: 'textarea', field: 'motivo', label: '8 de 10', title: 'Por que você quer essa mentoria?', placeholder: 'Escreve com suas palavras...', hint: 'Me conta teu objetivo. O que precisa acontecer nos próximos meses pra você considerar que valeu?', error: 'Me dá pelo menos uma frase — é o que eu mais leio.' },
  { id: '9', kind: 'options', field: 'investimento', label: '9 de 10', title: 'Quanto você tem disponível pra investir em uma mentoria hoje?', hint: 'Sendo direto: isso define o quanto a gente consegue se envolver no teu jogo.', options: [
    ['menos_2500', 'Menos de R$2.500'],
    ['2500_5k', 'R$2.500 a R$5 mil'],
    ['5k_8k', 'R$5 mil a R$8 mil'],
    ['8k_15k', 'R$8 mil a R$15 mil'],
    ['15k_mais', 'Acima de R$15 mil'],
  ] },
  { id: '10', kind: 'options', field: 'urgencia', label: '10 de 10', title: 'Quando você quer começar?', options: [
    ['imediato', 'Imediatamente, tô pronto'],
    ['proximas_semanas', 'Nas próximas semanas'],
    ['pesquisando', 'Ainda tô só pesquisando'],
  ] },
  { id: 'final', kind: 'final' },
]

export const KEYS = ['A', 'B', 'C', 'D', 'E']
```

- [ ] **Step 4: Escrever `tests/steps.test.js` (vai falhar)**

```js
import { STEPS } from '../src/aplicar/steps'
import { DB_FIELDS } from '../src/aplicar/payload'

test('são 12 telas: intro + 10 perguntas + final', () => {
  expect(STEPS).toHaveLength(12)
  expect(STEPS[0].kind).toBe('intro')
  expect(STEPS.at(-1).kind).toBe('final')
})

test('todo campo de pergunta existe no schema do banco', () => {
  STEPS.filter((s) => s.field).forEach((s) => {
    expect(DB_FIELDS).toContain(s.field)
  })
})

test('as telas de opção têm de 3 a 5 alternativas', () => {
  STEPS.filter((s) => s.kind === 'options').forEach((s) => {
    expect(s.options.length).toBeGreaterThanOrEqual(3)
    expect(s.options.length).toBeLessThanOrEqual(5)
  })
})
```

- [ ] **Step 5: Rodar e ver falhar, depois passar**

Run: `npm test -- steps`
Expected: FAIL antes do Step 3 ("Failed to resolve import"); PASS (3 testes) depois.

- [ ] **Step 6: Criar `src/aplicar/supabase.js`**

```js
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY

// UPSERT via RPC security definer — a anon key não lê lead nenhum.
export async function saveProgress(body) {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.warn('Supabase não configurado (.env) — pulando save')
    return
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/mentoria_upsert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
      body: JSON.stringify({ p: body }),
    })
    if (!res.ok) console.warn('Save failed', res.status, await res.text())
  } catch (err) {
    console.warn('Save error:', err)
  }
}
```

- [ ] **Step 7: Criar `src/aplicar/Quiz.jsx`**

```jsx
import { useEffect, useRef, useState } from 'react'
import intlTelInput from 'intl-tel-input'
import 'intl-tel-input/build/css/intlTelInput.css'
import { STEPS, KEYS } from './steps'
import { computeScore, classify } from './scoring'
import { validateName, validateInstagram, validateEmail, validateMotivo, normalizeInstagram } from './validation'
import { buildPayload } from './payload'
import { buildWhatsAppLink } from './whatsapp'
import { saveProgress } from './supabase'

const WPP_NUM = import.meta.env.VITE_WPP_NUM
const LEAD_ID = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`

function captureContext() {
  const ctx = { user_agent: navigator.userAgent, referrer: document.referrer || null }
  const qs = new URLSearchParams(location.search)
  ;['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => {
    if (qs.get(k)) ctx[k] = qs.get(k)
  })
  return ctx
}

export default function Quiz() {
  const [current, setCurrent] = useState(0)
  const [leaving, setLeaving] = useState(null)
  const [erro, setErro] = useState(false)
  const [wppLink, setWppLink] = useState('#')
  const [, forceRender] = useState(0)
  const answers = useRef(captureContext())
  const inputRef = useRef(null)
  const itiRef = useRef(null)

  const step = STEPS[current]
  const qIndex = Math.max(0, Math.min(current, STEPS.length - 2))
  const progresso = (qIndex / (STEPS.length - 2)) * 100

  // intl-tel-input só no passo do WhatsApp
  useEffect(() => {
    if (step.kind !== 'tel' || !inputRef.current) return
    itiRef.current = intlTelInput(inputRef.current, {
      initialCountry: 'br',
      separateDialCode: true,
      strictMode: true,
      countryOrder: ['br', 'pt', 'us', 'ar'],
      loadUtils: () => import('intl-tel-input/build/js/utils.js'),
    })
    return () => { itiRef.current?.destroy(); itiRef.current = null }
  }, [step])

  // autofocus (desktop apenas, como no original)
  useEffect(() => {
    if (window.innerWidth <= 600) return
    const t = setTimeout(() => inputRef.current?.focus(), 480)
    return () => clearTimeout(t)
  }, [current])

  function goTo(i) {
    if (i < 0 || i >= STEPS.length) return
    setLeaving(current)
    setTimeout(() => setLeaving(null), 450)
    setErro(false)
    setCurrent(i)
    // Progressive save: só grava quando já tem whatsapp (nada de lead fantasma)
    const alvo = STEPS[i]
    if (alvo.kind !== 'intro' && alvo.kind !== 'final' && answers.current.whatsapp) {
      saveProgress(buildPayload({
        id: LEAD_ID,
        answers: answers.current,
        lastStep: Math.max(0, Math.min(i, STEPS.length - 2)),
        updatedAt: new Date().toISOString(),
      }))
    }
  }

  function validarAtual() {
    const v = inputRef.current?.value ?? ''
    if (step.field === 'name') {
      if (!validateName(v)) return false
      answers.current.name = v.trim()
      return true
    }
    if (step.field === 'instagram') {
      if (!validateInstagram(v)) return false
      answers.current.instagram = normalizeInstagram(v)
      return true
    }
    if (step.field === 'whatsapp') {
      const digits = v.replace(/\D/g, '')
      const iti = itiRef.current
      const valido = typeof iti?.isValidNumber === 'function' ? iti.isValidNumber() : null
      const ok = valido === true || (valido === null && digits.length >= 8)
      if (!ok) return false
      let full = ''
      try { full = iti?.getNumber() || '' } catch { /* utils ainda carregando */ }
      if (!full) full = (iti?.getSelectedCountryData?.().dialCode || '55') + digits
      answers.current.whatsapp = full.replace(/\D/g, '')
      return true
    }
    if (step.field === 'email') {
      if (!validateEmail(v)) return false
      answers.current.email = v.trim()
      return true
    }
    if (step.field === 'motivo') {
      if (!validateMotivo(v)) return false
      answers.current.motivo = v.trim()
      return true
    }
    return true
  }

  function next() {
    if (['input', 'tel', 'textarea'].includes(step.kind) && !validarAtual()) {
      setErro(true)
      return
    }
    if (step.kind === 'options' && !answers.current[step.field]) return
    if (step.id === '10') { submit(); return }
    goTo(current + 1)
  }

  function back() { if (current > 1) goTo(current - 1) }

  function escolher(value, label) {
    answers.current[step.field] = value
    answers.current[`${step.field}_label`] = label
    forceRender((n) => n + 1) // pinta o .selected antes de avançar
    setTimeout(next, 320)
  }

  async function submit() {
    const score = computeScore(answers.current)
    const temperatura = classify(answers.current, score)
    await saveProgress(buildPayload({
      id: LEAD_ID,
      answers: answers.current,
      lastStep: 11,
      updatedAt: new Date().toISOString(),
      extra: { score, temperatura, completed: true, completed_at: new Date().toISOString() },
    }))
    setWppLink(buildWhatsAppLink(WPP_NUM, answers.current))
    goTo(STEPS.findIndex((s) => s.kind === 'final'))
  }

  // teclado: Enter avança, A-E escolhem opção
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Enter') {
        if (step.kind === 'final') return
        if (step.kind === 'textarea' && e.shiftKey) return
        e.preventDefault()
        step.kind === 'intro' ? goTo(1) : next()
        return
      }
      if (step.kind === 'options') {
        const idx = KEYS.findIndex((k) => k.toLowerCase() === e.key.toLowerCase())
        const opt = step.options?.[idx]
        if (opt) escolher(opt[0], opt[1])
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  const mostraNav = step.kind !== 'intro' && step.kind !== 'final'

  return (
    <>
      <div id="progress-track"><div id="progress" style={{ width: `${progresso}%` }} /></div>

      <div className="screens">
        {STEPS.map((s, i) => (
          <div
            key={s.id}
            className={`screen${i === current ? ' active' : ''}${i === leaving ? ' leaving' : ''}`}
            data-step={s.id}
          >
            <div className="inner">
              {s.kind === 'intro' && (
                <>
                  <div className="brand">MENTORIA 1-A-1 · <span className="c">99LabDev</span></div>
                  <h1>Quero te conhecer <span className="hot">antes</span> de te aceitar.</h1>
                  <p className="sub">Essa mentoria é individual e as vagas são pouquíssimas. Eu leio pessoalmente cada aplicação e só chamo quem faz sentido. Leva 2 minutos.</p>
                  <div className="actions">
                    <button className="btn light" onClick={() => goTo(1)}>Começar aplicação</button>
                    <span className="enter-hint">pressione <b>Enter ↵</b></span>
                  </div>
                </>
              )}

              {s.kind === 'final' && (
                <>
                  <div className="final-check">✓</div>
                  <h1>Aplicação <span className="hot">recebida.</span></h1>
                  <p className="sub">Agora manda mensagem no meu WhatsApp pra eu confirmar sua aplicação e te chamar pra call.</p>
                  <a className="wpp" id="wpp-cta" href={wppLink} target="_blank" rel="noreferrer">Confirmar no WhatsApp →</a>
                  <div className="hint" style={{ marginTop: 20 }}>Só assim eu consigo te responder rápido — o WhatsApp bloqueia mensagens iniciadas do meu lado pra evitar spam.</div>
                </>
              )}

              {i === current && ['input', 'tel', 'textarea', 'options'].includes(s.kind) && (
                <>
                  <div className="step-label">{s.label}</div>
                  <h1>{s.title}</h1>
                  {s.hint && s.kind === 'options' && <div className="hint" style={{ margin: '-4px 0 16px' }}>{s.hint}</div>}

                  {s.kind === 'options' ? (
                    <div className="options" data-field={s.field}>
                      {s.options.map(([value, label], idx) => (
                        <div
                          className={`opt${answers.current[s.field] === value ? ' selected' : ''}`}
                          key={value}
                          onClick={() => escolher(value, label)}
                        >
                          <span className="key">{KEYS[idx]}</span>{label}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <>
                      <div className="input-wrap">
                        {s.kind === 'textarea' ? (
                          <textarea ref={inputRef} placeholder={s.placeholder} />
                        ) : (
                          <input
                            ref={inputRef}
                            type={s.kind === 'tel' ? 'tel' : s.inputType || 'text'}
                            placeholder={s.placeholder}
                            autoComplete={s.autoComplete}
                          />
                        )}
                      </div>
                      {s.hint && <div className="hint">{s.hint}</div>}
                      {erro && <div className="error-msg" style={{ display: 'block' }}>{s.error}</div>}
                      <div className="actions">
                        <button className="btn" onClick={next}>Continuar</button>
                        <span className="enter-hint">
                          <b>Enter ↵</b>{s.kind === 'textarea' ? ' · Shift+Enter quebra linha' : ''}
                        </span>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <div id="nav" className={mostraNav ? 'show' : ''}>
        <button id="nav-back" onClick={back} disabled={current <= 1}>↑</button>
        <button id="nav-fwd" onClick={next}>↓</button>
      </div>
    </>
  )
}
```

- [ ] **Step 8: Atualizar `src/main-aplicar.jsx`**

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/base.css'
import './styles/aplicar.css'
import Backdrop from './three/Backdrop'
import Quiz from './aplicar/Quiz'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Backdrop />
    <Quiz />
  </StrictMode>
)
```

- [ ] **Step 9: Reescrever `aplicar/index.html` como entry limpo**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Aplicação · Mentoria 1-a-1 core</title>
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,400;0,500;0,600;0,700;0,800;1,700;1,800&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
</head>
<body>
<div id="root"></div>
<script type="module" src="/src/main-aplicar.jsx"></script>
</body>
</html>
```

- [ ] **Step 10: Atualizar o `README.md`**

Substitua "Setup (antes de publicar)" (que hoje manda editar constantes no HTML) e "Rodar local" por:

````markdown
## Setup

```bash
npm install
cp .env.example .env   # preencha SUPABASE_URL, KEY e WPP_NUM
npm run dev            # http://localhost:5173
npm run build          # gera dist/
npm test               # suíte de scoring/validação/payload/copy
```

As chaves ficam em `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`, `VITE_WPP_NUM`) —
não há mais constante hardcoded no HTML. Rode `supabase.sql` no SQL Editor do
projeto Supabase pra criar a tabela `mentoria_aplicacoes` e a RPC `mentoria_upsert`.
````

Atualize também a seção "Estrutura" pra refletir `src/`, `public/img/` e `tests/`.

- [ ] **Step 11: Rodar a suíte**

Run: `npm test`
Expected: PASS (24 testes)

- [ ] **Step 12: Testar o quiz de ponta a ponta no browser**

```bash
npm run dev
```

Em `http://localhost:5173/aplicar/`, com o DevTools na aba Network:
1. Enter na intro → passo 1. Preencha nome e Instagram.
2. Passo 3: seletor de país com bandeira do Brasil e DDI +55 separado. Digite um número válido.
3. **Confirme que o primeiro `POST .../rpc/mentoria_upsert` só acontece ao sair do passo do WhatsApp** — nunca antes.
4. Passos 5-7 e 9-10: clicar na opção pinta `.selected` e avança em ~320ms; teclas A-E também funcionam.
5. Passo 8: Shift+Enter quebra linha, Enter avança; menos de 10 caracteres mostra o erro.
6. Tela final: o botão abre `wa.me/5584996247004` com nome + as 10 respostas na mensagem.
7. A barra de progresso enche até 100% e o fundo shader aparece atrás das telas.

- [ ] **Step 13: Conferir no Supabase**

Abra a tabela `mentoria_aplicacoes`: o lead de teste chegou com `score`, `temperatura`, `completed=true` e os UTMs (repita a rodada com `?utm_source=teste` na URL). Apague o registro de teste depois.

- [ ] **Step 14: Commit**

```bash
git add -A
git commit -m "feat: porta o quiz /aplicar para React com config por env e transições 3D"
```

---

## Task 9: Gate de performance, acessibilidade, SEO e deploy

**Files:**
- Modify: `index.html` (OG tags), `src/three/Backdrop.jsx` (guarda de mobile), `README.md`
- Create: `docs/superpowers/plans/2026-08-15-refatoracao-3d-r3f-notas.md`

**Interfaces:**
- Consumes: tudo das Tasks 1-8
- Produces: build publicado na Vercel com paridade funcional e orçamento de performance registrado

- [ ] **Step 1: Adicionar OG/Twitter tags no `index.html`**

No `<head>`, logo depois da `<meta name="description">`:

```html
<meta property="og:type" content="website">
<meta property="og:title" content="Mentoria 1-a-1 · 99LabDev — Tua operação rodando com Claude Code">
<meta property="og:description" content="4 encontros 1-a-1 pra montar tua operação inteira com Claude Code. Aplicação analisada pessoalmente.">
<meta property="og:image" content="/img/hudson-hero.jpg">
<meta name="twitter:card" content="summary_large_image">
```

- [ ] **Step 2: Baixar o custo do shader em telas pequenas**

Em `src/three/Backdrop.jsx`, dentro de `Backdrop()`:

```jsx
const compacto = typeof window !== 'undefined' && window.innerWidth < 720
// ...
<Canvas flat dpr={compacto ? 1 : [1, 1.5]} gl={{ antialias: false, powerPreference: 'high-performance' }}>
```

- [ ] **Step 3: Medir o bundle**

```bash
npm run build
du -sh dist
find dist/assets -name '*.js' -exec ls -lh {} \;
```

Orçamento: o JS da **landing** não passa de **400 KB gzip**. three.js sozinho fica em ~150 KB gzip — se estourar, o primeiro corte é carregar o `<Canvas>` com `React.lazy` depois do evento `load`.

- [ ] **Step 4: Lighthouse nas duas páginas**

```bash
npm run preview
```

Rode o Lighthouse (DevTools → Lighthouse → Mobile) em `http://localhost:4173/` e `http://localhost:4173/aplicar/`.

Gate: Performance ≥ 80 · Accessibility ≥ 95 · Best Practices ≥ 95. Abaixo disso, aplique o `React.lazy` do Step 3 e remeça.

- [ ] **Step 5: Checklist de acessibilidade manual**

- Tab percorre nav → CTAs → FAQ (os `details` abrem com Enter).
- Com reduced-motion: sem inércia, sem parallax, sem tilt, fundo estático — e nenhum conteúdo some.
- O canvas tem `aria-hidden="true"` e `pointer-events:none`; confirme que não entra na ordem de tab.
- Contraste de `--ink2 #C0BDB1` sobre `--bg #202118` (o Lighthouse acusa se falhar).

- [ ] **Step 6: Testar em mobile real**

```bash
npm run preview -- --host
```

Abra pelo celular no IP da máquina: scroll fluido, fundo aparece, quiz preenchível com teclado virtual (o autofocus fica desligado abaixo de 600px, como no original).

- [ ] **Step 7: Registrar as medições**

Crie `docs/superpowers/plans/2026-08-15-refatoracao-3d-r3f-notas.md` com: tamanho dos bundles, scores do Lighthouse (mobile e desktop, as duas páginas) e o que foi cortado/ajustado pra bater o gate.

- [ ] **Step 8: Deploy de preview na Vercel**

```bash
npx vercel
```

Abra a URL de preview e refaça o smoke do quiz (Task 8, Step 12) contra o Supabase real — **um lead de teste vai ser gravado**; apague depois pelo painel.

- [ ] **Step 9: Commit e merge**

```bash
git add -A
git commit -m "chore: gate de performance, a11y e SEO + notas de medição"
git checkout main
git merge --no-ff refactor/3d-r3f
```

- [ ] **Step 10: Deploy de produção**

```bash
npx vercel --prod
```

Confirme em produção: `/` carrega com o fundo shader, `/aplicar/` grava lead, e as três fotos em `/img/...` respondem 200.

---

## Riscos conhecidos

| Risco | Mitigação já no plano |
|---|---|
| Landing vira client-side render → crawler sem JS não lê a copy | `<title>`/description/OG estáticos no HTML; se SEO orgânico virar prioridade, pré-render com `vite-react-ssg` (fora de escopo) |
| Shader come GPU em celular fraco | `dpr` reduzido < 720px, fbm de 5 oitavas (cortável pra 3), fallback CSS sem WebGL |
| Lenis brigando com `scroll-behavior:smooth` | A regra `html{scroll-behavior:smooth}` foi deliberadamente não portada (Task 1, Step 8) |
| ScrollTrigger com posições erradas após carregar fontes | `document.fonts.ready` + `window.load` disparam `ScrollTrigger.refresh()` (Task 3) |
| Regressão no fluxo de lead (dinheiro na mesa) | Lógica extraída e coberta por 16 testes antes de qualquer UI nova (Task 7); smoke E2E manual com Network aberto (Task 8) |
| Chaves do Supabase saindo do HTML pro `.env` | `.env.example` versionado + README atualizado; `git check-ignore` verificado na Task 8, Step 1 |

## Sources (pesquisa que embasou as escolhas)

- [ScreenQuad — drei docs](http://drei.docs.pmnd.rs/shapes/screen-quad)
- [react-three-fiber releases (v9 ↔ React 19)](https://github.com/pmndrs/react-three-fiber/releases)
- [ScrollControls — drei docs](http://drei.docs.pmnd.rs/controls/scroll-controls)
- [Lenis — README e integração com GSAP](https://github.com/darkroomengineering/lenis/blob/main/README.md)
- [Next.js Smooth Scrolling with Lenis & GSAP (2026)](https://devdreaming.com/blogs/nextjs-smooth-scrolling-with-lenis-gsap)
- [Building a Scroll-Reactive 3D Gallery — Codrops (2026)](https://tympanus.net/codrops/2026/03/09/building-a-scroll-reactive-3d-gallery-with-three-js-velocity-and-mood-based-backgrounds/)
- [3D Parallax Letters com Three.js — Olivier Larose](https://blog.olivierlarose.com/tutorials/3d-parallax-letters)
- [React Three Fiber — Scroll Animations (Wawa Sensei)](https://wawasensei.dev/tuto/react-three-fiber-tutorial-scroll-animations)
- [CSS Scroll-Driven Animations: scroll-timeline & view()](https://design.dev/guides/scroll-timeline/)
- [Scroll-Driven Animations — Josh W. Comeau](https://www.joshwcomeau.com/animation/scroll-driven-animations/)
