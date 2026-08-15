import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { prefersReducedMotion } from './motion'

// Tilt 3D seguindo o mouse. depth = graus máximos de rotação.
export function usePointerDepth(depth = 6) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    // Dispositivo sem mouse (touch) não tem hover — não vale o custo.
    if (!window.matchMedia('(hover: hover)').matches) return

    const quickX = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power2.out' })
    const quickY = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power2.out' })

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      quickX(px * depth * 2)
      quickY(-py * depth * 2)
    }
    const onLeave = () => { quickX(0); quickY(0) }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf(el)
    }
  }, [depth])

  return ref
}
