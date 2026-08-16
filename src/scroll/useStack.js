import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './motion'

gsap.registerPlugin(ScrollTrigger)

// Empilhamento: o CSS (.chapter{position:sticky}) já gruda cada capítulo
// e deixa o próximo cobri-lo (z-index crescente). Aqui só o refinamento:
// o capítulo que está sendo coberto recua — desfoca, escurece bem pouco e
// encolhe sutilmente — pra ler como "camada atrás", não como "sujo".
// scrub numérico (em vez de scrub:true) dá um pouco de inércia ao
// acompanhamento: o valor persegue o scroll com um leve atraso suave, em
// vez de travar 1:1 no pixel — é o que tira a sensação mecânica.
// .chapter--flow (escape hatch pra um capítulo que não caiba numa
// viewport, ver chapters.css) não gruda — já sai de cena rolando
// normalmente, então não precisa do recuo nele mesmo (mas ainda cobre o
// anterior).
export function useStack() {
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return

    const mm = gsap.matchMedia()
    mm.add('(min-width: 761px)', () => {
      const ctx = gsap.context(() => {
        const chapters = gsap.utils.toArray('.chapter')
        chapters.forEach((chapter, i) => {
          const proximo = chapters[i + 1]
          if (!proximo || chapter.classList.contains('chapter--flow')) return
          gsap.fromTo(
            chapter,
            { scale: 1, filter: 'blur(0px) brightness(1)' },
            {
              scale: 0.96,
              filter: 'blur(6px) brightness(0.72)',
              ease: 'power1.out',
              scrollTrigger: { trigger: proximo, start: 'top bottom', end: 'top top', scrub: 0.6 },
            }
          )
        })
      })
      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [])
}
