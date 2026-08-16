import { CHAPTERS, keyframeAt } from '../src/three/chapters'

test('são 7 capítulos, em ordem', () => {
  expect(CHAPTERS).toHaveLength(7)
  CHAPTERS.forEach((c, i) => expect(c.id).toBe(i + 1))
})

test('os ranges cobrem 0 a 1 sem buraco nem sobreposição', () => {
  expect(CHAPTERS[0].range[0]).toBe(0)
  expect(CHAPTERS.at(-1).range[1]).toBe(1)
  for (let i = 1; i < CHAPTERS.length; i++) {
    expect(CHAPTERS[i].range[0]).toBeCloseTo(CHAPTERS[i - 1].range[1], 5)
  }
})

test('todo capítulo tem keyframe completo', () => {
  CHAPTERS.forEach((c) => {
    expect(c.monolith.position).toHaveLength(3)
    expect(c.monolith.rotation).toHaveLength(3)
    expect(typeof c.monolith.scale).toBe('number')
    expect(Array.isArray(c.screen.lines)).toBe(true)
    expect(c.screen.lines.length).toBeGreaterThan(0)
  })
})

test('as âncoras antigas continuam mapeadas', () => {
  const anchors = CHAPTERS.map((c) => c.anchor).filter(Boolean)
  expect(anchors).toContain('janela')
  expect(anchors).toContain('metodo')
  expect(anchors).toContain('formato')
  expect(anchors).toContain('mentor')
})

test('keyframeAt devolve as pontas exatas nos extremos', () => {
  expect(keyframeAt(0).position).toEqual(CHAPTERS[0].monolith.position)
  expect(keyframeAt(0).chapterIndex).toBe(0)
  expect(keyframeAt(1).position).toEqual(CHAPTERS.at(-1).monolith.position)
})

test('keyframeAt interpola entre capítulos vizinhos', () => {
  const meio = keyframeAt(CHAPTERS[0].range[1] / 2)
  const a = CHAPTERS[0].monolith.position
  const b = CHAPTERS[1].monolith.position
  // no meio do range do capítulo 1, x fica entre as duas pontas
  const menor = Math.min(a[0], b[0])
  const maior = Math.max(a[0], b[0])
  expect(meio.position[0]).toBeGreaterThanOrEqual(menor)
  expect(meio.position[0]).toBeLessThanOrEqual(maior)
  expect(meio.chapterIndex).toBe(0)
})

test('keyframeAt aceita progresso fora do intervalo sem quebrar', () => {
  expect(() => keyframeAt(-0.5)).not.toThrow()
  expect(() => keyframeAt(1.5)).not.toThrow()
  expect(keyframeAt(-0.5).position).toEqual(CHAPTERS[0].monolith.position)
  expect(keyframeAt(1.5).position).toEqual(CHAPTERS.at(-1).monolith.position)
})
