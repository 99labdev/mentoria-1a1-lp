import { STEPS } from '../src/aplicar/steps'

test('são 12 passos: intro + 10 perguntas + final', () => {
  expect(STEPS).toHaveLength(12)
  expect(STEPS[0].type).toBe('intro')
  expect(STEPS.at(-1).type).toBe('final')
})

test('as 10 perguntas ficam no meio, na ordem 1..10', () => {
  const perguntas = STEPS.slice(1, -1)
  expect(perguntas).toHaveLength(10)
  perguntas.forEach((s, i) => expect(s.id).toBe(String(i + 1)))
})

test('telas de opção têm de 3 a 5 alternativas', () => {
  STEPS.filter((s) => s.type === 'options').forEach((s) => {
    expect(s.options.length).toBeGreaterThanOrEqual(3)
    expect(s.options.length).toBeLessThanOrEqual(5)
    s.options.forEach((o) => {
      expect(typeof o.value).toBe('string')
      expect(o.value.length).toBeGreaterThan(0)
      expect(typeof o.label).toBe('string')
      expect(o.label.length).toBeGreaterThan(0)
    })
  })
})

test('todo passo de pergunta tem campo, título e mensagem de erro quando aplicável', () => {
  const perguntas = STEPS.slice(1, -1)
  perguntas.forEach((s) => {
    expect(s.field).toBeTruthy()
    expect(s.title).toBeTruthy()
    expect(s.label).toBeTruthy()
    // opções validam por presença de resposta, não têm error message própria;
    // texto/tel/email/textarea têm mensagem de erro dedicada.
    if (s.type !== 'options') {
      expect(s.error).toBeTruthy()
    }
  })
})

test('nenhum campo se repete entre as perguntas', () => {
  const perguntas = STEPS.slice(1, -1)
  const fields = perguntas.map((s) => s.field)
  expect(new Set(fields).size).toBe(fields.length)
})
