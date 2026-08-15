import { useReveal, useParallax } from '../../scroll/useReveal'

export default function Prova() {
  const ref = useReveal()
  const fotoRef = useParallax(40)
  return (
    <section ref={ref}>
      <div className="wrap split">
        <div data-reveal>
          <span className="kicker coral">PROVA AO VIVO</span>
          <h2 style={{ margin: '14px 0 22px' }}>
            Não é teoria. É o <span className="hot">meu sistema</span> rodando agora.
          </h2>
          <p className="sub">
            Não é print antigo, não é projeção. Enquanto você lê isso: meu agendador tá publicando o próximo reel, meu funil tá colocando leads no WhatsApp e minha comunidade tá vendendo — <b>tudo construído com Claude Code</b>, do zero, sem contratar um dev.
          </p>
          <div className="chips">
            <span className="badge">Instagram posta sozinho</span>
            <span className="badge">Funil capta 24/7</span>
            <span className="badge">Plataforma própria no ar</span>
          </div>
        </div>
        <div className="provaimg" data-reveal>
          <img ref={fotoRef} src="/img/hudson-work.jpg" alt="Hudson Brendon operando com Claude Code" />
        </div>
      </div>
    </section>
  )
}
