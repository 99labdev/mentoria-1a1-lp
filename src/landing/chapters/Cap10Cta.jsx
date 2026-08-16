export default function Cap10Cta() {
  return (
    <section className="chapter" data-chapter="10">
      <div className="chapter-inner">
        <div className="veil" style={{ textAlign: 'center' }}>
          <span className="chapter-num" style={{ display: 'block' }}>10 / 10</span>
          <span className="kicker">PRÓXIMO PASSO</span>
          <h2 className="chapter-title" style={{ fontSize: 'clamp(40px,7vw,104px)' }}>
            Eu leio <span style={{ color: 'var(--muted)' }}>cada aplicação</span>. Não tem robô.
          </h2>
          <p className="chapter-lead" style={{ margin: '0 auto 32px' }}>2 minutos. 10 perguntas. Se fizer sentido, te chamo pra call. Se não, te falo direto.</p>
          <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
        </div>
      </div>
    </section>
  )
}
