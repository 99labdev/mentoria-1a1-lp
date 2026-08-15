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
