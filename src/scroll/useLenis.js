import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollState, lenisRef } from './scrollStore'
import { prefersReducedMotion } from './motion'

gsap.registerPlugin(ScrollTrigger)

export function useLenis() {
  useEffect(() => {
    // Com reduced-motion o scroll nativo é o certo: nada de interceptar a roda.
    if (prefersReducedMotion()) return

    const lenis = new Lenis({ duration: 1.1, lerp: 0.1 })
    lenisRef.current = lenis

    const onScroll = ({ progress, velocity }) => {
      scrollState.progress = progress
      scrollState.velocity = velocity
      ScrollTrigger.update()
    }
    lenis.on('scroll', onScroll)

    const raf = (time) => lenis.raf(time * 1000) // gsap dá segundos, lenis quer ms
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    // Fontes e imagens mudam a altura do documento depois do mount.
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)

    return () => {
      window.removeEventListener('load', refresh)
      gsap.ticker.remove(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])
}
