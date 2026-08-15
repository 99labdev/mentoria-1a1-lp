// Estado de scroll compartilhado. Mutável de propósito: é lido a 60fps
// dentro do useFrame do R3F e por ScrollTriggers — passar isso por state
// do React causaria re-render a cada pixel de scroll.
export const scrollState = {
  progress: 0, // 0..1 do documento inteiro
  velocity: 0, // px/frame, com sinal
}
