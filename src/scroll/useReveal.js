import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { prefersReducedMotion } from './motion'

// Reveal: os filhos com [data-reveal] sobem e aparecem quando a seção entra.
export function useReveal({ y = 28, stagger = 0.08 } = {}) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return
    const ctx = gsap.context(() => {
      const alvos = gsap.utils.toArray('[data-reveal]', ref.current)
      if (!alvos.length) return
      gsap.from(alvos, {
        y,
        opacity: 0,
        duration: 0.7,
        ease: 'power2.out',
        stagger,
        scrollTrigger: { trigger: ref.current, start: 'top 78%', once: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [y, stagger])

  return ref
}

// Parallax: o elemento anda mais devagar que o scroll enquanto cruza a tela.
export function useParallax(strength = 60) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: -strength },
        {
          y: strength,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true },
        }
      )
    }, ref)
    return () => ctx.revert()
  }, [strength])

  return ref
}
