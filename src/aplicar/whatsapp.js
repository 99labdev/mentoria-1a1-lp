// Mensagem final do WhatsApp — copiada verbatim da lógica de submit() do
// aplicar/index.html original. É o entregável mais importante do quiz.

export const PERGUNTAS = {
  name: 'Nome',
  instagram: 'Instagram',
  whatsapp: 'WhatsApp',
  email: 'E-mail',
  momento: 'Momento hoje',
  faturamento: 'Faturamento/mês',
  experiencia_ia: 'Experiência com IA',
  motivo: 'Por que quer a mentoria',
  investimento: 'Investimento disponível',
  urgencia: 'Quando quer começar',
}

function respostaDe(answers, field) {
  if (answers[field + '_label']) return answers[field + '_label']
  if (field === 'whatsapp' && answers.whatsapp) return '+' + answers.whatsapp
  return answers[field] || '—'
}

// ?plano= da landing (1a1 | grupo). Sem plano, a linha não entra.
const PLANOS = { '1a1': '1-a-1 (R$ 5.000)', grupo: 'Turma (R$ 1.997)' }

export function buildWhatsAppMessage(answers) {
  const primeiroNome = (answers.name || '').trim().split(/\s+/)[0] || ''
  const linhas = Object.keys(PERGUNTAS).map((f) => `• ${PERGUNTAS[f]}: ${respostaDe(answers, f)}`)
  if (PLANOS[answers.plano]) linhas.unshift(`• Formato: ${PLANOS[answers.plano]}`)
  const resumo = linhas.join('\n')
  const abertura = primeiroNome
    ? `Fala Hudson! É o ${primeiroNome}, acabei de preencher o formulário da mentoria. Quero marcar uma call contigo.`
    : 'Fala Hudson! Acabei de preencher o formulário da mentoria. Quero marcar uma call contigo.'
  return `${abertura}\n\n*Minha aplicação:*\n${resumo}`
}

export function buildWhatsAppLink(numero, answers) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(buildWhatsAppMessage(answers))}`
}
