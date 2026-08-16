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

export function buildWhatsAppMessage(answers) {
  const primeiroNome = (answers.name || '').trim().split(/\s+/)[0] || ''
  const resumo = Object.keys(PERGUNTAS)
    .map((f) => `• ${PERGUNTAS[f]}: ${respostaDe(answers, f)}`)
    .join('\n')
  const abertura = primeiroNome
    ? `Fala Hudson! É o ${primeiroNome}, acabei de preencher o formulário da mentoria. Quero marcar uma call contigo.`
    : 'Fala Hudson! Acabei de preencher o formulário da mentoria. Quero marcar uma call contigo.'
  return `${abertura}\n\n*Minha aplicação:*\n${resumo}`
}

export function buildWhatsAppLink(numero, answers) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(buildWhatsAppMessage(answers))}`
}
