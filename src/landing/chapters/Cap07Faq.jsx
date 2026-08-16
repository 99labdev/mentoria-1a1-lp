const PERGUNTAS = [
  ['Preciso saber programar?', 'Não. Nenhum dos meus mentorados sabia programar quando começou — tem advogado, empresário, criador. O Claude Code escreve o código; você aprende a operar e a mandar nele. Se você sabe usar WhatsApp, consegue.'],
  ['Como funciona a aplicação?', '10 perguntas, 2 minutos. Eu leio pessoalmente cada uma. Se fizer sentido, te chamo pra uma call de alinhamento — sem compromisso. Se não fizer, te respondo direto dizendo o porquê.'],
  ['Por que 1-a-1 e não turma?', 'Porque operação é individual. Cada negócio tem um posicionamento, um funil e uma stack diferentes. Numa turma de 500 você assiste; aqui eu entro no TEU produto, no TEU conteúdo e na TUA automação. O plano é teu — e a cobrança também.'],
  ['Quanto tempo por semana?', '1 encontro ao vivo (~1h) + execução no teu ritmo. Quem executa 3-4h/semana sai com a operação de pé. O que não dá é sumir: a mentoria é individual, o plano é teu e a cobrança também.'],
  ['E se eu ainda não tiver negócio?', 'Aí a mentoria não é pra você agora — e tá tudo bem. Ela funciona melhor pra quem já tem negócio, serviço ou audiência rodando e quer colocar a operação no automático. Se você tá começando do zero absoluto, comece me acompanhando no @99hud.'],
  ['Quantas vagas?', 'Pouquíssimas por vez — é 1-a-1 de verdade, comigo dividindo a agenda entre poucos mentorados. Quando a agenda fecha, fecho as aplicações sem aviso.'],
]

export default function Cap07Faq() {
  return (
    <section className="chapter chapter--flow" data-chapter="7">
      <div className="chapter-inner">
        <div className="veil">
          <span className="chapter-num">07 / 07</span>
          <span className="kicker coral">FAQ</span>
          <h2 className="chapter-title" style={{ fontSize: 'clamp(36px,6vw,86px)' }}>O que todo mundo pergunta.</h2>
        </div>
        <div className="faq">
          {PERGUNTAS.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <div className="a">{a}</div>
            </details>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
        </div>
        <div className="veil" style={{ marginTop: 80, textAlign: 'center' }}>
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
