const STATS = [
  { v: '15+ anos', l: 'Desenvolvendo software no setor de tecnologia' },
  { v: '100%', l: 'Da minha operação rodando com Claude Code' },
  { v: '99LabDev', l: 'Agentes Enterprise + AutomateFlow (SaaS)' },
  { v: '@99hud', l: 'Construindo IA na prática, ao vivo' },
]

export default function Cap06Mentor() {
  return (
    <section className="chapter" id="mentor" data-chapter="6">
      <div className="chapter-inner chapter-split">
        <div className="chapter-figure">
          <img src="/img/hudson-perfil.jpg" alt="Hudson Brendon" />
        </div>
        <div className="veil">
          <span className="chapter-num">06 / 10</span>
          <span className="kicker coral">O MENTOR</span>
          <h2 className="chapter-title" style={{ fontSize: 'clamp(34px,5vw,64px)' }}>
            Por que eu, <span className="hot">e não outro.</span>
          </h2>
          <span className="kicker">MENTOR · FUNDADOR DA 99LABDEV</span>
          <h3 style={{ fontFamily: "'Raleway',sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 6 }}>Hudson Brendon</h3>
          <p className="chapter-lead" style={{ marginBottom: 6 }}><b>+15 anos escrevendo software de verdade — antes de virar moda falar de IA.</b> Fundei a <b>99LabDev</b> pra democratizar agentes de IA pra empresas brasileiras: do self-service ao enterprise sob medida.</p>
          <p className="chapter-lead" style={{ marginBottom: 6 }}>Hoje minha operação roda <b>100% com Claude Code</b>: o Instagram posta sozinho, o funil capta sozinho, a plataforma vende. No <b>@99hud</b>, construo tudo ao vivo — usando exatamente o que ensino.</p>
          <p className="chapter-lead">Não vou te vender teoria. Vou te sentar do meu lado.</p>
          <div className="stats">
            {STATS.map((s) => (
              <div className="s" key={s.v}>
                <div className="v">{s.v}</div>
                <div className="l">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
