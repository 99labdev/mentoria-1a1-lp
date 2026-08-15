import '@testing-library/jest-dom/vitest'

// jsdom não implementa matchMedia. useLenis.js registra o ScrollTrigger no
// escopo de módulo (gsap.registerPlugin), e esse registro chama matchMedia
// assim que Landing.jsx é importado — mesmo em testes que não chamam useLenis().
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })
}

// jsdom também não implementa ResizeObserver, que o Lenis usa para medir o
// documento. Stub no-op: os testes renderizam o Landing, não medem scroll.
if (typeof window !== 'undefined' && !window.ResizeObserver) {
  window.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
