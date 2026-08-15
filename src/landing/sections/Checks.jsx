const ITENS = [
  { ic: '</>', body: <>Você <b>já brincou de Claude Code</b> (ou de IA) e a tua operação continua igual.</> },
  { ic: '▣', body: <>Tem negócio, audiência ou serviço rodando — mas <b>tudo depende de você</b> apertar o botão.</> },
  { ic: '✎', body: <>Já <b>torrou grana em curso gravado</b> e não saiu do lugar.</> },
  { ic: '⇗', body: <>Cansou de <b>trocar tempo por tarefa repetida</b>. Quer sistema, não mais esforço.</> },
  { ic: '▶', body: <>Você <b>executa</b>. Não precisa de babá pra abrir o laptop toda semana.</> },
  { ic: '◈', body: <>Quer <b>alguém do teu lado</b> olhando pro TEU negócio — não turma de 500 assistindo aula.</> },
]

import { useReveal } from '../../scroll/useReveal'

export default function Checks() {
  const ref = useReveal()
  return (
    <section ref={ref}>
      <div className="wrap">
        <div className="sechead" data-reveal>
          <span className="kicker coral">É PRA MIM?</span>
          <h2 style={{ marginTop: 14 }}>Não é pra todo mundo. <span className="hot">Nem quero.</span></h2>
          <p className="sub" style={{ marginTop: 16 }}>Se você se ver em <b>3 ou mais</b> abaixo, aplica. Se não, não perde teu tempo.</p>
        </div>
        <div className="checks">
          {ITENS.map((item, i) => (
            <div className="check" data-reveal key={i}>
              <span className="ic">{item.ic}</span>
              <span>{item.body}</span>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center' }}>
          <a className="btn" href="/aplicar/">Aplicar pra call <span className="arr">→</span></a>
        </div>
      </div>
    </section>
  )
}
