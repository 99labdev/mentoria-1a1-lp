const CARDS = [
  { num: '01', h: 'Você entra na minha operação', p: <>Não é aula. É a mesa onde meu sistema roda de verdade. Você vê o agendador, o funil, o segundo cérebro — <b>e replica no teu nicho na semana seguinte</b>. Sai com sistema rodando, não com PDF.</> },
  { num: '02', h: 'Teu segundo cérebro montado', p: <>A base de tudo: teu contexto, teus dados e tuas skills organizados pra o Claude trabalhar <b>por você</b>. É o que separa quem "usa IA" de quem tem uma operação.</> },
  { num: '03', h: 'Meu olho no teu negócio', p: <>Toda semana, individual, cara a cara. Vamos entrar no <b>teu produto, teu conteúdo, teu funil</b>. Não é turma. São encontros só teus. Você trava, eu destravo.</> },
]

export default function Cap05Metodo() {
  return (
    <section className="chapter" id="metodo" data-chapter="5">
      <div className="chapter-inner">
        <div className="veil">
          <span className="chapter-num">05 / 10</span>
          <span className="kicker coral">METODOLOGIA</span>
          <h2 className="chapter-title" style={{ fontSize: 'clamp(36px,6vw,86px)' }}>
            Três coisas. <span className="hot">Só três.</span>
          </h2>
          <p className="chapter-lead">Não é curso, não é aula, não é framework. É como <b>eu rodo minha operação</b>, transplantado pro teu negócio.</p>
        </div>
        <div className="cards3">
          {CARDS.map((c) => (
            <div className="mcard" key={c.num}>
              <span className="num">{c.num}</span>
              <h3>{c.h}</h3>
              <p>{c.p}</p>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 48 }}>
          <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
        </div>
      </div>
    </section>
  )
}
