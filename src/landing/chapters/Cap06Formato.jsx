const FRENTES = [
  {
    pill: 'FRENTE 1 · OPERAÇÃO & CONTEÚDO',
    h: 'Posicionamento, conteúdo e funil.',
    p: 'Meu olho no teu posicionamento e na tua máquina de aquisição. Você trava, eu destravo.',
    li: ['Segundo cérebro montado do zero', 'Máquina de conteúdo (posta sozinha)', 'Funil captando no automático', 'Diagnóstico e plano com prazo, toda semana'],
  },
  {
    pill: 'FRENTE 2 · AGENTES & AUTOMAÇÃO',
    h: 'Agentes, sistemas e automação pesada.',
    p: 'A engenharia da tua operação: agentes rodando em produção, sem depender de você.',
    li: ['Agentes sob medida pro teu negócio', 'Automações que tiram processo do teu colo', 'Integrações: WhatsApp, planilhas, plataformas', 'Tudo em produção, não em demo'],
  },
]

const STACK = [
  <><b>4 encontros 1-a-1 ao vivo</b> · em 4 semanas, zero turma</>,
  <><b>Mentoria 1-a-1 direto comigo</b> · do primeiro ao último encontro</>,
  <><b>Segundo cérebro montado</b> · a base da operação, no teu contexto</>,
  <><b>Todas as skills</b> que eu uso todo dia (Claude Code, agentes, automações)</>,
  <><b>Automações implantadas</b> no teu negócio, rodando em produção</>,
  <><b>Gravação</b> de tudo pra rever quando quiser</>,
  <><b>WhatsApp direto</b> comigo entre os encontros</>,
  <><b>+30 dias</b> de acompanhamento depois do último encontro</>,
]

export default function Cap06Formato() {
  return (
    <section className="chapter chapter--flow" id="formato" data-chapter="6">
      <div className="chapter-inner">
        <div className="veil">
          <span className="chapter-num">06 / 07</span>
          <span className="kicker coral">FORMATO</span>
          <h2 className="chapter-title">4 encontros. Todos <span className="hot">só teus.</span></h2>
          <p className="chapter-lead">Individual do início ao fim — <b>sem turma, sem ouvinte</b>. Direto comigo, do primeiro ao último encontro. Duas frentes, uma operação: a tua.</p>
        </div>
        <div className="cards2">
          {FRENTES.map((f) => (
            <div className="fcard" key={f.pill}>
              <span className="pill">{f.pill}</span>
              <h3>{f.h}</h3>
              <p>{f.p}</p>
              <ul>{f.li.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
        </div>
        <div className="veil" style={{ marginTop: 72, textAlign: 'center' }}>
          <span className="kicker">O QUE VOCÊ LEVA</span>
          <h2 className="chapter-title" style={{ fontSize: 'clamp(34px,5vw,72px)' }}>
            O que eu uso <span style={{ color: 'var(--muted)' }}>todo dia</span>. No teu colo.
          </h2>
          <p className="chapter-lead" style={{ margin: '0 auto 16px' }}>Tudo que roda na minha operação — skills, automações, segundo cérebro — você recebe direto, adaptado pro teu negócio.</p>
        </div>
        <div className="stack">
          <span className="pill">Stack completa</span>
          <ul>
            {STACK.map((item, i) => (
              <li key={i}><span className="ck">✓</span><span>{item}</span></li>
            ))}
          </ul>
          <div className="center">
            <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
            <div className="micro">2 minutos, 10 perguntas. Se fizer sentido, te chamo.</div>
          </div>
        </div>
      </div>
    </section>
  )
}
