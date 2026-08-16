// Estado de scroll compartilhado. Mutável de propósito: é lido a 60fps
// dentro do useFrame do R3F e por ScrollTriggers — passar isso por state
// do React causaria re-render a cada pixel de scroll.
export const scrollState = {
  progress: 0, // 0..1 do documento inteiro
  velocity: 0, // px/frame, com sinal
}

// Instância do Lenis, exposta pra quem precisa pilotar o scroll (nav por
// âncora, por exemplo) sem recriar o Lenis. Fica null com
// prefers-reduced-motion (useLenis.js nem instancia) — quem consome precisa
// tratar esse caso caindo pro scroll nativo.
export const lenisRef = {
  current: null,
}
