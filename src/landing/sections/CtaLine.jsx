export default function CtaLine() {
  return (
    <section className="ctaline">
      <div className="wrap">
        <span className="kicker">PRÓXIMO PASSO</span>
        <h2 style={{ marginTop: 12 }}>
          Eu leio <span style={{ color: 'var(--muted)' }}>cada aplicação</span>. Não tem robô.
        </h2>
        <p>2 minutos. 10 perguntas. Se fizer sentido, te chamo pra call. Se não, te falo direto.</p>
        <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
      </div>
    </section>
  )
}
