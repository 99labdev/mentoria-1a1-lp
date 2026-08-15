const STATS = [
  { v: '15+ anos', l: 'Desenvolvendo software no setor de tecnologia' },
  { v: '100%', l: 'Da minha operação rodando com Claude Code' },
  { v: '99LabDev', l: 'Agentes Enterprise + AutomateFlow (SaaS)' },
  { v: '@99hud', l: 'Construindo IA na prática, ao vivo' },
]

import { useReveal, useParallax } from '../../scroll/useReveal'

export default function Mentor() {
  const ref = useReveal()
  const fotoRef = useParallax(40)
  return (
    <section id="mentor" ref={ref}>
      <div className="wrap">
        <div className="sechead" data-reveal>
          <span className="kicker coral">O MENTOR</span>
          <h2 style={{ marginTop: 14 }}>Por que eu, <span className="hot">e não outro.</span></h2>
        </div>
        <div className="mentor">
          <div className="foto" data-reveal>
            <img ref={fotoRef} src="/img/hudson-perfil.jpg" alt="Hudson Brendon" />
          </div>
          <div className="bio" data-reveal>
            <span className="kicker">MENTOR · FUNDADOR DA 99LABDEV</span>
            <h3>Hudson Brendon</h3>
            <p><b>+15 anos escrevendo software de verdade — antes de virar moda falar de IA.</b> Fundei a <b>99LabDev</b> pra democratizar agentes de IA pra empresas brasileiras: do self-service ao enterprise sob medida.</p>
            <p>Hoje minha operação roda <b>100% com Claude Code</b>: o Instagram posta sozinho, o funil capta sozinho, a plataforma vende. No <b>@99hud</b>, construo tudo ao vivo — usando exatamente o que ensino.</p>
            <p>Não vou te vender teoria. Vou te sentar do meu lado.</p>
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
      </div>
    </section>
  )
}
