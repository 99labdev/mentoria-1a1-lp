import * as THREE from 'three'

const W = 512
const H = 680

// A "tela" do monólito é um canvas 2D virado textura — é assim que texto de
// terminal entra na superfície sem carregar fonte 3D nem geometria de texto.
export function createScreenTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  function draw(title, lines) {
    ctx.fillStyle = '#0B0C0A'
    ctx.fillRect(0, 0, W, H)

    ctx.strokeStyle = 'rgba(176,120,255,.35)'
    ctx.lineWidth = 2
    ctx.strokeRect(14, 14, W - 28, H - 28)

    ctx.fillStyle = 'rgba(176,120,255,.14)'
    ctx.fillRect(15, 15, W - 30, 46)
    ctx.fillStyle = '#B078FF'
    ctx.font = '500 20px "IBM Plex Mono", monospace'
    ctx.fillText(title, 34, 46)

    ctx.font = '400 21px "IBM Plex Mono", monospace'
    lines.forEach((linha, i) => {
      ctx.fillStyle = i === lines.length - 1 ? '#D9D353' : '#3CD3A4'
      ctx.fillText(linha, 34, 116 + i * 38)
    })

    texture.needsUpdate = true
  }

  draw('claude code', ['> _'])
  return { texture, draw }
}
