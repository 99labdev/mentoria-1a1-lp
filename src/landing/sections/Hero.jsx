import { useParallax } from '../../scroll/useReveal'
import { usePointerDepth } from '../../scroll/usePointerDepth'

export default function Hero() {
  const fotoRef = useParallax(40)
  const tiltRef = usePointerDepth(5)
  return (
    <header className="hero">
      <div className="wrap grid">
        <div className="hero-img" ref={tiltRef}>
          <img ref={fotoRef} src="/img/hudson-hero.jpg" alt="Hudson Brendon" />
        </div>
        <div>
          <span className="kicker">MENTORIA INDIVIDUAL · 99LABDEV · VAGAS LIMITADAS</span>
          <h1 style={{ marginTop: 16 }}>
            Tua <span className="hot">operação</span> inteira rodando com Claude Code. Em 4 semanas. <span className="hot">1-a-1</span>.
          </h1>
          <p className="sub">
            Meu Instagram posta sozinho. Meus leads entram sozinhos. Minha empresa roda em cima de um <b>segundo cérebro</b>. Agora eu sento do teu lado pra montar <b>o teu</b> — você não vai aprender: vai <b>copiar</b>.
          </p>
          <div className="badges">
            <span className="badge">4 encontros 1-a-1</span>
            <span className="badge">Com acesso à gravação</span>
            <span className="badge">Direto comigo no teu jogo</span>
          </div>
          <a className="btn" href="/aplicar/">APLICAR PRA CALL <span className="arr">→</span></a>
          <div className="micro"><span className="dot">●</span> Cada aplicação é lida por mim. Fecho quando lotar.</div>
        </div>
      </div>
    </header>
  )
}
