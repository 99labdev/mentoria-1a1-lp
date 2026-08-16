import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './motion'

gsap.registerPlugin(ScrollTrigger)

// Empilhamento: o CSS (.chapter{position:sticky}) já gruda cada capítulo
// e deixa o próximo cobri-lo (z-index crescente). Aqui só o refinamento:
// o capítulo que está sendo coberto encolhe e escurece.
// .chapter--flow (capítulos densos demais pra caber numa viewport, ver
// chapters.css) não gruda — já sai de cena rolando normalmente, então não
// precisa do encolher/escurecer nele mesmo (mas ainda cobre o anterior).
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
            { scale: 1, filter: 'brightness(1)' },
            {
              scale: 0.92,
              filter: 'brightness(0.5)',
              ease: 'none',
              scrollTrigger: { trigger: proximo, start: 'top bottom', end: 'top top', scrub: true },
            }
          )
        })
      })
      return () => ctx.revert()
    })

    return () => mm.revert()
  }, [])
}
