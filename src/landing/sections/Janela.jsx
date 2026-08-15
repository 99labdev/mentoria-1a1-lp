import { useReveal, useParallax } from '../../scroll/useReveal'

export default function Janela() {
  const ref = useReveal()
  const haloRef = useParallax(18)
  return (
    <section id="janela" ref={ref}>
      <div className="wrap split">
        <div data-reveal>
          <span className="kicker coral">A JANELA</span>
          <h2 style={{ margin: '14px 0 22px' }}>
            Todo negócio vai rodar assim. Quem monta <span className="hot">primeiro</span>, cobra na frente.
          </h2>
          <p className="sub">
            <b>Claude Code</b> deixou de ser coisa de programador. Hoje ele monta funil, posta conteúdo, responde lead, organiza a empresa inteira — <b>sem time de dev</b>. Antes, você precisava de engenharia pra ter isso. Hoje, um operador bem treinado faz sozinho. <b>A janela tá aberta pra quem entrar primeiro.</b>
          </p>
        </div>
        <div className="stat-halo" data-reveal ref={haloRef}>
          <span className="lbl">Minha operação</span>
          <span className="big">24/7</span>
          <span className="sub2">POSTA · CAPTA · VENDE · SOZINHA</span>
        </div>
      </div>
    </section>
  )
}
