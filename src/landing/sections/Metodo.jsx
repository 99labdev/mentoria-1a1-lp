const CARDS = [
  { num: '01', h: 'Você entra na minha operação', p: <>Não é aula. É a mesa onde meu sistema roda de verdade. Você vê o agendador, o funil, o segundo cérebro — <b>e replica no teu nicho na semana seguinte</b>. Sai com sistema rodando, não com PDF.</> },
  { num: '02', h: 'Teu segundo cérebro montado', p: <>A base de tudo: teu contexto, teus dados e tuas skills organizados pra o Claude trabalhar <b>por você</b>. É o que separa quem "usa IA" de quem tem uma operação.</> },
  { num: '03', h: 'Meu olho no teu negócio', p: <>Toda semana, individual, cara a cara. Vamos entrar no <b>teu produto, teu conteúdo, teu funil</b>. Não é turma. São encontros só teus. Você trava, eu destravo.</> },
]

import { useReveal } from '../../scroll/useReveal'
import { usePointerDepth } from '../../scroll/usePointerDepth'

function MetodoCard({ card }) {
  const tiltRef = usePointerDepth(4)
  return (
    <div className="mcard" data-reveal ref={tiltRef}>
      <span className="num">{card.num}</span>
      <h3>{card.h}</h3>
      <p>{card.p}</p>
    </div>
  )
}

export default function Metodo() {
  const ref = useReveal()
  return (
    <section id="metodo" ref={ref}>
      <div className="wrap">
        <div className="sechead" data-reveal>
          <span className="kicker coral">METODOLOGIA</span>
          <h2 style={{ marginTop: 14 }}>Três coisas. <span className="hot">Só três.</span></h2>
          <p className="sub" style={{ marginTop: 16 }}>Não é curso, não é aula, não é framework. É como <b>eu rodo minha operação</b>, transplantado pro teu negócio.</p>
        </div>
        <div className="cards3">
          {CARDS.map((c) => (
            <MetodoCard card={c} key={c.num} />
          ))}
        </div>
      </div>
    </section>
  )
}
