const CHECKS = [
  { ic: '</>', body: <>Você <b>já brincou de Claude Code</b> (ou de IA) e a tua operação continua igual.</> },
  { ic: '▣', body: <>Tem negócio, audiência ou serviço rodando — mas <b>tudo depende de você</b> apertar o botão.</> },
  { ic: '✎', body: <>Já <b>torrou grana em curso gravado</b> e não saiu do lugar.</> },
  { ic: '⇗', body: <>Cansou de <b>trocar tempo por tarefa repetida</b>. Quer sistema, não mais esforço.</> },
  { ic: '▶', body: <>Você <b>executa</b>. Não precisa de babá pra abrir o laptop toda semana.</> },
  { ic: '◈', body: <>Quer <b>alguém do teu lado</b> olhando pro TEU negócio — não turma de 500 assistindo aula.</> },
]

export default function Cap04Checks() {
  return (
    <section className="chapter" data-chapter="4">
      <div className="chapter-inner">
        <div className="veil">
          <span className="chapter-num">04 / 10</span>
          <span className="kicker coral">É PRA MIM?</span>
          <h2 className="chapter-title">Não é pra todo mundo. <span className="hot">Nem quero.</span></h2>
          <p className="chapter-lead">Se você se ver em <b>3 ou mais</b> abaixo, aplica. Se não, não perde teu tempo.</p>
        </div>
        <div className="checks">
          {CHECKS.map((item) => (
            <div className="check" key={item.ic}>
              <span className="ic">{item.ic}</span>
              <span>{item.body}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
