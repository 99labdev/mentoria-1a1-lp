import {
  validateName,
  validateInstagram,
  normalizeInstagram,
  validateEmail,
  validateMotivo,
} from '../src/aplicar/validation'

describe('validateName', () => {
  test('rejeita 1 char', () => expect(validateName('a')).toBe(false))
  test('rejeita vazio/espaços', () => {
    expect(validateName('')).toBe(false)
    expect(validateName('   ')).toBe(false)
  })
  test('aceita 2 chars (limite)', () => expect(validateName('ab')).toBe(true))
  test('aceita nome normal', () => expect(validateName('Hudson Brendon')).toBe(true))
  test('ignora espaços nas bordas ao contar', () => expect(validateName('  a  ')).toBe(false))
})

describe('validateInstagram / normalizeInstagram', () => {
  test('rejeita 1 char', () => expect(validateInstagram('a')).toBe(false))
  test('aceita 2 chars (limite)', () => expect(validateInstagram('ab')).toBe(true))
  test('aceita com @ na frente', () => expect(validateInstagram('@ab')).toBe(true))
  test('rejeita @ sozinho', () => expect(validateInstagram('@')).toBe(false))
  test('normaliza sempre com @ na frente', () => {
    expect(normalizeInstagram('hudson')).toBe('@hudson')
    expect(normalizeInstagram('@hudson')).toBe('@hudson')
  })
  test('normaliza com espaços nas bordas', () => expect(normalizeInstagram('  hudson  ')).toBe('@hudson'))
})

describe('validateEmail', () => {
  test('aceita email válido', () => expect(validateEmail('a@b.com')).toBe(true))
  test('rejeita sem @', () => expect(validateEmail('ab.com')).toBe(false))
  test('rejeita sem TLD', () => expect(validateEmail('a@b')).toBe(false))
  test('rejeita vazio', () => expect(validateEmail('')).toBe(false))
  test('rejeita com espaço', () => expect(validateEmail('a b@c.com')).toBe(false))
})

describe('validateMotivo', () => {
  test('rejeita 9 chars', () => expect(validateMotivo('123456789')).toBe(false))
  test('aceita 10 chars (limite)', () => expect(validateMotivo('1234567890')).toBe(true))
  test('rejeita vazio', () => expect(validateMotivo('')).toBe(false))
  test('conta após trim', () => expect(validateMotivo('   1234567890   ')).toBe(true))
})
