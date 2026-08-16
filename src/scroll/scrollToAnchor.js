import { lenisRef } from './scrollStore'

// Folga entre o rodapé do nav fixo e o topo do capítulo — sem isso o
// número do capítulo ("06 / 10") fica raspando a borda do nav.
const NAV_GAP = 16

function documentTop(el) {
  let top = 0
  let node = el
  while (node) {
    top += node.offsetTop
    node = node.offsetParent
  }
  return top
}

// getBoundingClientRect() mente pra elemento sticky (top:0 o tempo todo).
// offsetTop também mente, mas só depois que o capítulo já "grudou" pelo
// menos uma vez: um .chapter sticky que já foi coberto por outro (ou está
// grudado agora) faz o Chrome reportar offsetTop acoplado ao scroll atual,
// não à posição estática no fluxo — comprovado testando com o app rodando
// (ver relatório). A única leitura confiável é com a stickiness suspensa:
// zeramos position+transform de todo `.chapter` num único tick síncrono
// (sem await no meio, então sem repaint entre a mudança e a restauração) e
// medimos nesse instante congelado.
function staticDocumentTop(el) {
  const chapters = Array.from(document.querySelectorAll('.chapter'))
  const saved = chapters.map((c) => [c.style.position, c.style.transform])
  chapters.forEach((c) => {
    c.style.position = 'static'
    c.style.transform = 'none'
  })

  const top = documentTop(el)

  chapters.forEach((c, i) => {
    c.style.position = saved[i][0]
    c.style.transform = saved[i][1]
  })

  return top
}

// Rola até o capítulo `id`, descontando a altura real do nav fixo (medida
// em runtime, não cravada), e atualiza o hash da URL. Usa o Lenis quando
// ele existe; com prefers-reduced-motion (useLenis.js não instancia nada)
// cai pro scroll nativo instantâneo.
export function scrollToAnchor(id) {
  const target = document.getElementById(id)
  if (!target) return

  const nav = document.querySelector('nav')
  const offset = (nav?.offsetHeight ?? 0) + NAV_GAP
  const dest = Math.max(0, staticDocumentTop(target) - offset)

  if (lenisRef.current) {
    lenisRef.current.scrollTo(dest)
  } else {
    window.scrollTo({ top: dest, behavior: 'auto' })
  }

  history.pushState(null, '', `#${id}`)
}
