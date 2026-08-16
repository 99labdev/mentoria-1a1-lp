// Keyframes da cena, um por capítulo. Dados puros de propósito: são lidos a
// 60fps dentro do useFrame e precisam ser interpoláveis por índice, sem React.
export const CHAPTERS = [
  { id: 1, slug: 'hero', anchor: null, range: [0, 0.1], monolith: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 } },
  { id: 2, slug: 'janela', anchor: 'janela', range: [0.1, 0.2], monolith: { position: [0.5, 0, -0.2], rotation: [0, -0.2, 0], scale: 1.02 } },
  { id: 3, slug: 'prova', anchor: null, range: [0.2, 0.3], monolith: { position: [1, 0, -0.4], rotation: [0, -0.4, 0], scale: 1.05 } },
  { id: 4, slug: 'checks', anchor: null, range: [0.3, 0.4], monolith: { position: [1.5, -0.1, -0.6], rotation: [0, -0.6, 0.02], scale: 1.08 } },
  { id: 5, slug: 'metodo', anchor: 'metodo', range: [0.4, 0.5], monolith: { position: [2, -0.2, -0.8], rotation: [0, -0.8, 0.03], scale: 1.1 } },
  { id: 6, slug: 'mentor', anchor: 'mentor', range: [0.5, 0.6], monolith: { position: [1.5, -0.1, -1], rotation: [0, -0.5, -0.02], scale: 0.95 } },
  { id: 7, slug: 'formato', anchor: 'formato', range: [0.6, 0.7], monolith: { position: [1, 0, -1.2], rotation: [0, -0.2, -0.04], scale: 0.9 } },
  { id: 8, slug: 'stack', anchor: null, range: [0.7, 0.8], monolith: { position: [0.5, 0.1, -1.4], rotation: [0, 0.1, 0], scale: 0.92 } },
  { id: 9, slug: 'faq', anchor: null, range: [0.8, 0.9], monolith: { position: [0, 0.1, -1.6], rotation: [0, 0.3, 0.02], scale: 0.95 } },
  { id: 10, slug: 'cta', anchor: null, range: [0.9, 1], monolith: { position: [0, 0, -1.8], rotation: [0, 0, 0], scale: 1 } },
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
