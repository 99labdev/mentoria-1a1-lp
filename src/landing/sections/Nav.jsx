import { scrollToAnchor } from '../../scroll/scrollToAnchor'

// Navegação nativa por âncora falha pra capítulo sticky: getBoundingClientRect()
// de um elemento grudado (top:0) reporta que ele já está visível e o browser
// não rola nada quando o alvo fica acima do scroll atual. Interceptamos o
// clique e rolamos via scrollToAnchor (posição real + offset do nav).
function handleAnchorClick(e, id) {
  e.preventDefault()
  scrollToAnchor(id)
}

export default function Nav() {
  return (
    <nav>
      <div className="wrap">
        <a href="#"><img className="logo" src="/img/99lab-logo-light.png" alt="99LabDev" /></a>
        <div className="links">
          <a href="#janela" onClick={(e) => handleAnchorClick(e, 'janela')}>Por que agora</a>
          <a href="#metodo" onClick={(e) => handleAnchorClick(e, 'metodo')}>Metodologia</a>
          <a href="#formato" onClick={(e) => handleAnchorClick(e, 'formato')}>Formato</a>
          <a href="#mentor" onClick={(e) => handleAnchorClick(e, 'mentor')}>Mentor</a>
        </div>
        <a className="aplicar" href="/aplicar/">Aplicar</a>
      </div>
    </nav>
  )
}
