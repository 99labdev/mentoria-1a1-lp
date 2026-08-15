// Sem WebGL (ou com reduced-motion) o fundo vira um gradiente estático
// na mesma paleta — a página nunca fica preta.
export default function BackdropFallback() {
  return (
    <div
      className="backdrop"
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(120% 80% at 70% 10%, rgba(176,120,255,.22) 0%, rgba(32,33,24,0) 55%), ' +
          'radial-gradient(90% 60% at 15% 90%, rgba(60,211,164,.10) 0%, rgba(32,33,24,0) 60%), #202118',
      }}
    />
  )
}
