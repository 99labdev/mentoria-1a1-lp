// Textos da página. Oferta confirmada em 22/12/2026: 4 encontros de 2 h, gravados,
// WhatsApp durante e por 30 dias depois. O preço não aparece na página, de propósito.
export const APPLY = 'https://app.automateflow.chat/c/aplicacao-mentoria/'

export const NAV = [['Por que agora', 'janela'], ['O que a gente monta', 'metodo'], ['Formato', 'formato'], ['Mentor', 'mentor'], ['Perguntas', 'perguntas']]

export const CHAPTERS = [
  { id: 'hero', f: 30, hold: 0.15 },
  {
    id: 'agora', f: 70, to: 110, hold: 1.9, anchor: 'janela', step: 'Por que agora',
    title: 'Quem monta primeiro cobra na frente',
    text: 'Claude Code deixou de ser coisa de programador. Hoje ele monta funil, posta conteúdo, responde lead e organiza a empresa inteira, sem time de dev.',
  },
  {
    id: 'cerebro', f: 140, to: 172, hold: 1.8, anchor: 'metodo', step: 'A base',
    title: 'Teu segundo cérebro montado',
    text: 'Teu contexto, teus dados e tuas skills organizados pra o Claude trabalhar por você. É o que separa quem usa IA de quem tem uma operação.',
  },
  {
    id: 'conteudo', f: 202, to: 236, hold: 1.8, anchor: 'conteudo', step: 'Operação e conteúdo',
    title: 'Teu Instagram posta sozinho',
    text: 'A gente ajusta teu posicionamento e monta tua máquina de conteúdo: do roteiro ao post agendado.',
  },
  {
    id: 'funil', f: 266, to: 304, hold: 2.2, anchor: 'funil', step: 'Operação e conteúdo',
    title: 'O comentário vira lead',
    text: 'Teu funil captando no automático, com o contato chegando organizado na tua mão.',
  },
  {
    id: 'agentes', f: 334, to: 378, hold: 2.6, anchor: 'agentes', step: 'Agentes e automação',
    title: 'Agentes que trabalham sem você',
    feats: [
      ['Sob medida', 'Agentes feitos pro teu negócio, não um modelo pronto.'],
      ['Ligados no que você já usa', 'WhatsApp, planilhas, agenda e as tuas plataformas.'],
      ['Em produção', 'Rodando no teu dia a dia. Não é demo.'],
    ],
  },
  {
    id: 'encontros', f: 408, to: 440, hold: 2.6, anchor: 'formato', step: 'Formato',
    title: '4 encontros. Todos só teus.',
    feats: [
      ['2 horas ao vivo, comigo', 'Normalmente um por semana, no ritmo da tua agenda. Sem turma e sem ouvinte.'],
      ['Tudo gravado', 'Pra rever quando quiser.'],
      ['WhatsApp direto', 'Você trava, eu destravo, também entre os encontros.'],
      ['Mais 30 dias comigo', 'O suporte continua depois do último encontro.'],
    ],
    cta: true,
  },
]

export const CHECKS = [
  ['Você já brincou de IA', 'e a tua operação continua igual.'],
  ['Tudo depende de você', 'Tem negócio, audiência ou serviço rodando, mas é você que aperta o botão.'],
  ['Já torrou grana em curso gravado', 'e não saiu do lugar.'],
  ['Cansou de tarefa repetida', 'Quer sistema, não mais esforço.'],
  ['Você executa', 'Não precisa de babá pra abrir o laptop toda semana.'],
  ['Quer alguém do teu lado', 'olhando pro teu negócio, não uma turma de 500 assistindo aula.'],
]

export const TAKE = [
  ['Teu segundo cérebro', 'montado no teu contexto'],
  ['Todas as skills', 'que eu uso todo dia'],
  ['Automações implantadas', 'no teu negócio, em produção'],
  ['Meus agentes e ferramentas', 'adaptados pra tua operação'],
  ['4 encontros de 2 horas', '1-a-1, ao vivo e gravados'],
  ['WhatsApp direto comigo', 'durante e por mais 30 dias'],
]

export const FAQ = [
  ['Preciso saber programar?', 'Não. Nenhum dos meus mentorados sabia programar quando começou: tem advogado, empresário, criador. O Claude Code escreve o código; você aprende a operar e a mandar nele. Se você sabe usar WhatsApp, consegue.'],
  ['Como funciona a aplicação?', 'Você preenche um formulário rápido e já marca a reunião de apresentação comigo. Ela é individual e gratuita: a gente conversa sobre o teu negócio e vê se faz sentido.'],
  ['Por que 1-a-1 e não turma?', 'Porque operação é individual. Cada negócio tem um posicionamento, um funil e ferramentas diferentes. Numa turma de 500 você assiste; aqui eu entro no teu produto, no teu conteúdo e na tua automação.'],
  ['Quanto tempo por semana?', 'Um encontro ao vivo de 2 horas, mais a execução no teu ritmo. Quem executa de 3 a 4 horas por semana sai com a operação de pé. O que não dá é sumir.'],
  ['E se eu ainda não tiver negócio?', 'Aí a mentoria não é pra você agora, e tá tudo bem. Ela funciona melhor pra quem já tem negócio, serviço ou audiência rodando. Se você tá começando do zero, comece me acompanhando no @99hud.'],
  ['Quantas vagas?', 'Pouquíssimas por vez, porque é 1-a-1 de verdade. Quando a agenda lota, eu fecho as aplicações.'],
]

export const STATS = [
  ['15+ anos', 'desenvolvendo software'],
  ['100%', 'da minha operação com Claude Code'],
  ['99LabDev', 'agentes enterprise e o AutomateFlow'],
  ['@99hud', 'construindo IA na prática, ao vivo'],
]
