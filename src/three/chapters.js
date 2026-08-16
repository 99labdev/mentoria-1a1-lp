// Keyframes da cena, um por capítulo. Dados puros de propósito: são lidos a
// 60fps dentro do useFrame e precisam ser interpoláveis por índice, sem React.
export const CHAPTERS = [
  {
    id: 1,
    slug: 'hero',
    anchor: null,
    range: [0, 0.16],
    monolith: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 },
    screen: {
      title: 'claude code',
      lines: ['> claude code', '> montando operação...', '> instagram: online', '> funil: captando'],
    },
  },
  {
    id: 2,
    slug: 'janela',
    anchor: 'janela',
    range: [0.16, 0.31],
    monolith: { position: [1.6, 0, -1], rotation: [0, -0.7, 0], scale: 1.05 },
    screen: {
      title: 'operação 24/7',
      lines: ['> uptime: 24/7', '> posta · capta · vende', '> sozinha'],
    },
  },
  {
    id: 3,
    slug: 'prova',
    anchor: null,
    range: [0.31, 0.46],
    monolith: { position: [-1.8, -0.2, -0.5], rotation: [0, 0.5, 0.05], scale: 0.95 },
    screen: {
      title: 'ao vivo',
      lines: ['> reel publicado ok', '> lead -> whatsapp ok', '> deploy ok'],
    },
  },
  {
    id: 4,
    slug: 'metodo',
    anchor: 'metodo',
    range: [0.46, 0.62],
    monolith: { position: [0, 0.1, -1.5], rotation: [0.1, 0.35, 0], scale: 1.15 },
    screen: {
      title: 'três coisas',
      lines: ['01 · operação', '02 · segundo cérebro', '03 · meu olho no teu'],
    },
  },
  {
    id: 5,
    slug: 'mentor',
    anchor: 'mentor',
    range: [0.62, 0.76],
    monolith: { position: [2.2, -0.3, -3], rotation: [0, -1.1, -0.05], scale: 0.8 },
    screen: {
      title: '99labdev',
      lines: ['> hudson brendon', '> 15+ anos', '> @99hud'],
    },
  },
  {
    id: 6,
    slug: 'formato',
    anchor: 'formato',
    range: [0.76, 0.9],
    monolith: { position: [-1.2, 0, -1.2], rotation: [0, 0.8, 0], scale: 1.1 },
    screen: {
      title: '4 encontros',
      lines: ['> frente 1: operação', '> frente 2: agentes', '> +30 dias'],
    },
  },
  {
    id: 7,
    slug: 'faq',
    anchor: null,
    range: [0.9, 1],
    monolith: { position: [0, 0, 0.5], rotation: [0, 0, 0], scale: 1.25 },
    screen: {
      title: 'aplicar',
      lines: ['> vagas: poucas', '> leio cada aplicação', '> _'],
    },
  },
]

function lerp(a, b, t) {
  return a + (b - a) * t
}

function lerpTriple(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]
}

// Estado do monólito para um progresso de scroll 0..1.
// Fora do intervalo, prende nas pontas — evita NaN se o Lenis passar do fim.
export function keyframeAt(progress) {
  if (!(progress > 0)) {
    const first = CHAPTERS[0].monolith
    return { ...first, chapterIndex: 0 }
  }
  if (progress >= 1) {
    const last = CHAPTERS.at(-1).monolith
    return { ...last, chapterIndex: CHAPTERS.length - 1 }
  }

  const i = CHAPTERS.findIndex((c) => progress >= c.range[0] && progress < c.range[1])
  const atual = CHAPTERS[i]
  const proximo = CHAPTERS[i + 1] ?? atual
  const span = atual.range[1] - atual.range[0]
  const t = span > 0 ? (progress - atual.range[0]) / span : 0

  return {
    position: lerpTriple(atual.monolith.position, proximo.monolith.position, t),
    rotation: lerpTriple(atual.monolith.rotation, proximo.monolith.rotation, t),
    scale: lerp(atual.monolith.scale, proximo.monolith.scale, t),
    chapterIndex: i,
  }
}
