import { render } from '@testing-library/react'
import Landing from '../src/landing/Landing'

// Trechos verbatim da landing original (git 465fcc8). Se a redistribuição em
// capítulos perder qualquer um deles, este teste quebra.
const TRECHOS_ORIGINAIS = [
  'Tua operação inteira rodando com Claude Code. Em 4 semanas. 1-a-1.',
  'Meu Instagram posta sozinho. Meus leads entram sozinhos.',
  'você não vai aprender: vai copiar',
  '4 encontros 1-a-1',
  'Com acesso à gravação',
  'Cada aplicação é lida por mim. Fecho quando lotar.',
  'Todo negócio vai rodar assim. Quem monta primeiro, cobra na frente.',
  'deixou de ser coisa de programador',
  'A janela tá aberta pra quem entrar primeiro.',
  'POSTA · CAPTA · VENDE · SOZINHA',
  'Não é teoria. É o meu sistema rodando agora.',
  'meu agendador tá publicando o próximo reel',
  'Instagram posta sozinho',
  'Funil capta 24/7',
  'Plataforma própria no ar',
  'Não é pra todo mundo. Nem quero.',
  'já brincou de Claude Code',
  'torrou grana em curso gravado',
  'Não precisa de babá pra abrir o laptop toda semana.',
  'Três coisas. Só três.',
  'Você entra na minha operação',
  'Teu segundo cérebro montado',
  'Meu olho no teu negócio',
  'Eu leio cada aplicação. Não tem robô.',
  '2 minutos. 10 perguntas.',
  'Por que eu, e não outro.',
  'Hudson Brendon',
  'antes de virar moda falar de IA',
  'Não vou te vender teoria. Vou te sentar do meu lado.',
  'Desenvolvendo software no setor de tecnologia',
  '4 encontros. Todos só teus.',
  'FRENTE 1 · OPERAÇÃO & CONTEÚDO',
  'FRENTE 2 · AGENTES & AUTOMAÇÃO',
  'Agentes sob medida pro teu negócio',
  'Tudo em produção, não em demo',
  'O que eu uso todo dia. No teu colo.',
  'Segundo cérebro montado',
  'WhatsApp direto',
  '+30 dias',
  'O que todo mundo pergunta.',
  'Preciso saber programar?',
  'Por que 1-a-1 e não turma?',
  'E se eu ainda não tiver negócio?',
  'Quantas vagas?',
  'Mentoria individual · Hudson Brendon · 99LabDev',
]

function normalizar(s) {
  return s.replace(/\s+/g, ' ')
}

test('todo trecho da landing original sobrevive em algum capítulo', () => {
  const { container } = render(<Landing />)
  const texto = normalizar(container.textContent)
  const faltando = TRECHOS_ORIGINAIS.filter((t) => !texto.includes(normalizar(t)))
  expect(faltando).toEqual([])
})

test('os 7 CTAs para /aplicar/ continuam na página', () => {
  const { container } = render(<Landing />)
  const ctas = [...container.querySelectorAll('a')].filter((a) => a.getAttribute('href') === '/aplicar/')
  expect(ctas).toHaveLength(7)
})

test('as âncoras antigas continuam existindo', () => {
  const { container } = render(<Landing />)
  ;['janela', 'metodo', 'formato', 'mentor'].forEach((id) => {
    expect(container.querySelector(`#${id}`)).not.toBeNull()
  })
})
