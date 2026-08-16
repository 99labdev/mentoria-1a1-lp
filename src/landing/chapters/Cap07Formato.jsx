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

export default function Cap07Formato() {
  return (
    <section className="chapter" id="formato" data-chapter="7">
      <div className="chapter-inner">
        <div className="veil">
          <span className="chapter-num">07 / 10</span>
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
      </div>
    </section>
  )
}
