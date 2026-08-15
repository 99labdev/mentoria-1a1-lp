import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ScreenQuad } from '@react-three/drei'
import * as THREE from 'three'
import { vertexShader, fragmentShader } from './backdrop.glsl'
import { scrollState } from '../scroll/scrollStore'
import { prefersReducedMotion, hasWebGL } from '../scroll/motion'
import BackdropFallback from './BackdropFallback'

function Plane() {
  const material = useRef()
  // THREE.Color converte os hex sRGB para linear; o renderer converte de volta
  // na saída, então as cores batem exatamente com as do CSS.
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uRes: { value: new THREE.Vector2(1, 1) },
      uBg: { value: new THREE.Color('#202118') },
      uAccent: { value: new THREE.Color('#B078FF') },
      uAccent2: { value: new THREE.Color('#3CD3A4') },
    }),
    []
  )

  useFrame((state, delta) => {
    const u = material.current.uniforms
    u.uTime.value += delta
    // lerp no scroll e no mouse: sem isso o fundo "pula" junto com o cursor
    u.uScroll.value += (scrollState.progress - u.uScroll.value) * 0.08
    u.uMouse.value.x += (state.pointer.x - u.uMouse.value.x) * 0.04
    u.uMouse.value.y += (state.pointer.y - u.uMouse.value.y) * 0.04
    u.uRes.value.set(state.size.width, state.size.height)
  })

  return (
    <ScreenQuad>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </ScreenQuad>
  )
}

export default function Backdrop() {
  const reduced = prefersReducedMotion()
  const webgl = hasWebGL()

  if (reduced || !webgl) return <BackdropFallback />

  return (
    <div className="backdrop" aria-hidden="true">
      <Canvas
        flat
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
      >
        <Plane />
      </Canvas>
    </div>
  )
}
