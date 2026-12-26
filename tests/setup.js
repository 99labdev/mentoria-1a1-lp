import '@testing-library/jest-dom/vitest'

// jsdom não tem matchMedia nem canvas 2D, que o filme usa
window.matchMedia ??= (media) => ({ matches: false, media, addEventListener() {}, removeEventListener() {} })
if (typeof HTMLCanvasElement !== 'undefined') HTMLCanvasElement.prototype.getContext = () => null
