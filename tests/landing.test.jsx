import { render, screen } from '@testing-library/react'
import Landing from '../src/landing/Landing'
import { APPLY, NAV } from '../src/landing/content'

beforeEach(() => { globalThis.fetch = () => Promise.resolve({ ok: false }) })

test('a landing tem a promessa, as seções do menu e a aplicação certa', () => {
  const { container } = render(<Landing />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tua operação inteira rodando com Claude Code')
  for (const [, id] of NAV) expect(container.querySelector(`#${id}`)).toBeInTheDocument()
  expect(container.querySelectorAll('#pra-quem li')).toHaveLength(6)
  expect(container.querySelectorAll('.faq details')).toHaveLength(6)
  const ctas = [...container.querySelectorAll('a.btn')]
  expect(ctas).toHaveLength(4)
  for (const a of ctas) expect(a).toHaveAttribute('href', APPLY)
  expect(container).not.toHaveTextContent('R$')
})
