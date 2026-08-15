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
