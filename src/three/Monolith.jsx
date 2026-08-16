import { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CHAPTERS, keyframeAt } from './chapters'
import { createScreenTexture } from './ScreenTexture'
import { scrollState } from '../scroll/scrollStore'
import { prefersReducedMotion } from '../scroll/motion'

export default function Monolith() {
  const grupo = useRef()
  const capAtual = useRef(-1)
  const estatico = prefersReducedMotion()
  const { texture, draw } = useMemo(() => createScreenTexture(), [])

  // Com reduced-motion a cena é um frame parado no capítulo 1.
  useEffect(() => {
    if (estatico) draw(CHAPTERS[0].screen.title, CHAPTERS[0].screen.lines)
  }, [estatico, draw])

  useFrame((state, delta) => {
    if (estatico || !grupo.current) return

    const kf = keyframeAt(scrollState.progress)
    const g = grupo.current
    const k = Math.min(1, delta * 3) // lerp: o objeto não teleporta quando o scroll salta

    g.position.x += (kf.position[0] - g.position.x) * k
    g.position.y += (kf.position[1] - g.position.y) * k
    g.position.z += (kf.position[2] - g.position.z) * k
    g.rotation.x += (kf.rotation[0] - g.rotation.x) * k
    g.rotation.y += (kf.rotation[1] - g.rotation.y) * k
    g.rotation.z += (kf.rotation[2] - g.rotation.z) * k
    g.scale.setScalar(g.scale.x + (kf.scale - g.scale.x) * k)

    // respiração: o objeto nunca fica completamente parado
    g.position.y += Math.sin(state.clock.elapsedTime * 0.6) * 0.04

    // redesenha a tela só quando o capítulo troca, nunca a 60fps
    if (kf.chapterIndex !== capAtual.current) {
      capAtual.current = kf.chapterIndex
      const cap = CHAPTERS[kf.chapterIndex]
      draw(cap.screen.title, cap.screen.lines)
    }
  })

  const inicial = CHAPTERS[0].monolith

  return (
    <group ref={grupo} position={inicial.position} rotation={inicial.rotation} scale={inicial.scale}>
      <RoundedBox args={[2.4, 3.2, 0.14]} radius={0.06} smoothness={4}>
        <meshPhysicalMaterial
          color="#2A2C24"
          transmission={0.4}
          thickness={0.9}
          roughness={0.08}
          ior={1.5}
          clearcoat={1}
          clearcoatRoughness={0.08}
          metalness={0.1}
          reflectivity={0.6}
          envMapIntensity={2.2}
        />
      </RoundedBox>
      <mesh position={[0, 0, 0.076]}>
        <planeGeometry args={[2.08, 2.76]} />
        <meshBasicMaterial map={texture} toneMapped={false} transparent />
      </mesh>
    </group>
  )
}
