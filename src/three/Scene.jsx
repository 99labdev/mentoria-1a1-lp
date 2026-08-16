import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import Monolith from './Monolith'
import SceneFallback from './SceneFallback'
import { prefersReducedMotion, hasWebGL } from '../scroll/motion'

export default function Scene() {
  // Mesma cena em todo device (decisão do dono do projeto). A única adaptação
  // permitida é a resolução de render — não altera geometria nem material.
  const [dpr, setDpr] = useState(1.5)

  if (!hasWebGL()) return <SceneFallback />

  const estatico = prefersReducedMotion()

  return (
    <div className="scene" aria-hidden="true">
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 6], fov: 42 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        frameloop={estatico ? 'demand' : 'always'}
        tabIndex={-1}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)} />
        <color attach="background" args={['#0B0C0A']} />
        {/* Bug conhecido: MeshPhysicalMaterial com transmission renderiza quase
            preto sem luz forte o bastante. Intensidades acima do "natural" de
            propósito — o roxo é a fonte de luz da cena. */}
        <ambientLight intensity={0.9} />
        <pointLight position={[4, 3, 5]} intensity={220} color="#B078FF" distance={24} />
        <pointLight position={[-5, -2, 3]} intensity={110} color="#3CD3A4" distance={20} />
        <pointLight position={[0, 4, -2]} intensity={90} color="#D9D353" distance={18} />
        <Environment preset="city" environmentIntensity={1.4} />
        <Monolith />
        <EffectComposer>
          <Bloom intensity={0.9} luminanceThreshold={0.35} luminanceSmoothing={0.5} mipmapBlur />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
