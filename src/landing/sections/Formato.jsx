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

import { useReveal } from '../../scroll/useReveal'

export default function Formato() {
  const ref = useReveal()
  return (
    <section id="formato" ref={ref}>
      <div className="wrap">
        <div className="sechead" data-reveal>
          <span className="kicker coral">FORMATO</span>
          <h2 style={{ marginTop: 14 }}>4 encontros. Todos <span className="hot">só teus.</span></h2>
          <p className="sub" style={{ marginTop: 16 }}>Individual do início ao fim — <b>sem turma, sem ouvinte</b>. Direto comigo, do primeiro ao último encontro. Duas frentes, uma operação: a tua.</p>
        </div>
        <div className="cards2">
          {FRENTES.map((f) => (
            <div className="fcard" data-reveal key={f.pill}>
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
