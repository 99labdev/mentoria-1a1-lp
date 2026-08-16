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

export default function Cap08Stack() {
  return (
    <section className="chapter" data-chapter="8">
      <div className="chapter-inner">
        <div className="veil" style={{ textAlign: 'center' }}>
          <span className="chapter-num" style={{ display: 'block' }}>08 / 10</span>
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
