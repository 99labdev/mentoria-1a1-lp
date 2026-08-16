import { render, screen } from '@testing-library/react'
import Landing from '../src/landing/Landing'

test('hero traz a headline de conversão', () => {
  render(<Landing />)
  const h1 = screen.getByRole('heading', { level: 1 })
  expect(h1).toHaveTextContent('Tua operação inteira rodando com Claude Code. Em 4 semanas. 1-a-1.')
})

test('a página tem os 10 capítulos', () => {
  const { container } = render(<Landing />)
  expect(container.querySelectorAll('.chapter')).toHaveLength(10)
})

test('a seção de qualificação tem os 6 critérios', () => {
  const { container } = render(<Landing />)
  expect(container.querySelectorAll('.check')).toHaveLength(6)
})

test('a metodologia tem exatamente 3 cards', () => {
  const { container } = render(<Landing />)
  expect(container.querySelectorAll('.mcard')).toHaveLength(3)
})

test('o FAQ tem 6 perguntas', () => {
  const { container } = render(<Landing />)
  expect(container.querySelectorAll('.faq details')).toHaveLength(6)
})
