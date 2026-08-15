const ITENS = [
  <><b>4 encontros 1-a-1 ao vivo</b> · em 4 semanas, zero turma</>,
  <><b>Mentoria 1-a-1 direto comigo</b> · do primeiro ao último encontro</>,
  <><b>Segundo cérebro montado</b> · a base da operação, no teu contexto</>,
  <><b>Todas as skills</b> que eu uso todo dia (Claude Code, agentes, automações)</>,
  <><b>Automações implantadas</b> no teu negócio, rodando em produção</>,
  <><b>Gravação</b> de tudo pra rever quando quiser</>,
  <><b>WhatsApp direto</b> comigo entre os encontros</>,
  <><b>+30 dias</b> de acompanhamento depois do último encontro</>,
]

import { useReveal } from '../../scroll/useReveal'

export default function Stack() {
  const ref = useReveal()
  return (
    <section ref={ref}>
      <div className="wrap">
        <div className="sechead" style={{ textAlign: 'center' }} data-reveal>
          <span className="kicker">O QUE VOCÊ LEVA</span>
          <h2 style={{ marginTop: 14 }}>O que eu uso <span style={{ color: 'var(--muted)' }}>todo dia</span>. No teu colo.</h2>
          <p className="sub" style={{ margin: '16px auto 0' }}>Tudo que roda na minha operação — skills, automações, segundo cérebro — você recebe direto, adaptado pro teu negócio.</p>
        </div>
        <div className="stack">
          <span className="pill">Stack completa</span>
          <ul>
            {ITENS.map((item, i) => (
              <li data-reveal key={i}><span className="ck">✓</span><span>{item}</span></li>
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
