import { buildWhatsAppMessage, buildWhatsAppLink } from '../src/aplicar/whatsapp'

const FULL_ANSWERS = {
  name: 'Hudson Brendon',
  instagram: '@hudsonb',
  whatsapp: '5511999998888',
  email: 'hudson@example.com',
  momento: 'clt',
  momento_label: 'CLT, quero construir algo meu',
  faturamento: '10k_30k',
  faturamento_label: 'R$10 mil a R$30 mil',
  experiencia_ia: 'uso_avancado',
  experiencia_ia_label: 'Uso Claude Code e tenho automações rodando',
  motivo: 'Quero crescer rápido com IA.',
  investimento: '8k_15k',
  investimento_label: 'R$8 mil a R$15 mil',
  urgencia: 'imediato',
  urgencia_label: 'Imediatamente, tô pronto',
}

test('mensagem completa com todas as respostas preenchidas', () => {
  const expected =
    'Fala Hudson! É o Hudson, acabei de preencher o formulário da mentoria. Quero marcar uma call contigo.' +
    '\n\n*Minha aplicação:*\n' +
    '• Nome: Hudson Brendon\n' +
    '• Instagram: @hudsonb\n' +
    '• WhatsApp: +5511999998888\n' +
    '• E-mail: hudson@example.com\n' +
    '• Momento hoje: CLT, quero construir algo meu\n' +
    '• Faturamento/mês: R$10 mil a R$30 mil\n' +
    '• Experiência com IA: Uso Claude Code e tenho automações rodando\n' +
    '• Por que quer a mentoria: Quero crescer rápido com IA.\n' +
    '• Investimento disponível: R$8 mil a R$15 mil\n' +
    '• Quando quer começar: Imediatamente, tô pronto'

  expect(buildWhatsAppMessage(FULL_ANSWERS)).toBe(expected)
})

test('variante sem nome (abertura genérica)', () => {
  const answers = { ...FULL_ANSWERS, name: '' }
  const msg = buildWhatsAppMessage(answers)
  expect(msg.startsWith('Fala Hudson! Acabei de preencher o formulário da mentoria. Quero marcar uma call contigo.')).toBe(true)
  expect(msg).not.toContain('É o')
})

test('usa apenas o primeiro nome na abertura', () => {
  const msg = buildWhatsAppMessage(FULL_ANSWERS)
  expect(msg).toContain('É o Hudson,')
  expect(msg).not.toContain('É o Hudson Brendon,')
})

test('usa os rótulos legíveis das opções, não os valores internos', () => {
  const msg = buildWhatsAppMessage(FULL_ANSWERS)
  expect(msg).toContain('• Momento hoje: CLT, quero construir algo meu')
  expect(msg).not.toContain('Momento hoje: clt')
  expect(msg).toContain('• Investimento disponível: R$8 mil a R$15 mil')
  expect(msg).not.toContain('Investimento disponível: 8k_15k')
})

test('WhatsApp aparece com + na frente do número', () => {
  const msg = buildWhatsAppMessage(FULL_ANSWERS)
  expect(msg).toContain('• WhatsApp: +5511999998888')
})

test('campos ausentes caem no traço', () => {
  const msg = buildWhatsAppMessage({})
  expect(msg).toContain('• Nome: —')
  expect(msg).toContain('• WhatsApp: —')
})

test('buildWhatsAppLink monta o link wa.me com o texto encodado', () => {
  const link = buildWhatsAppLink('5584996247004', FULL_ANSWERS)
  expect(link.startsWith('https://wa.me/5584996247004?text=')).toBe(true)
  const encoded = link.split('?text=')[1]
  expect(decodeURIComponent(encoded)).toBe(buildWhatsAppMessage(FULL_ANSWERS))
})

test('plano da URL vira linha "Formato" legível; sem plano não aparece', () => {
  expect(buildWhatsAppMessage({ ...FULL_ANSWERS, plano: '1a1' })).toContain('• Formato: 1-a-1 (R$ 5.000)')
  expect(buildWhatsAppMessage({ ...FULL_ANSWERS, plano: 'grupo' })).toContain('• Formato: Turma (R$ 1.997)')
  expect(buildWhatsAppMessage(FULL_ANSWERS)).not.toContain('Formato')
})
