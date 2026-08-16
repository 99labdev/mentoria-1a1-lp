// Sem WebGL a página nunca fica preta: gradiente estático na paleta da cena.
export default function SceneFallback() {
  return (
    <div
      className="scene"
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(60% 50% at 50% 40%, rgba(176,120,255,.28) 0%, rgba(11,12,10,0) 70%), ' +
          'radial-gradient(80% 60% at 20% 90%, rgba(60,211,164,.10) 0%, rgba(11,12,10,0) 60%), #0B0C0A',
      }}
    />
  )
}
