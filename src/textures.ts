import * as THREE from 'three'

const canvasCache = new Map<string, THREE.CanvasTexture>()

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  return { c, ctx }
}

function cache(key: string, tex: THREE.CanvasTexture) {
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  canvasCache.set(key, tex)
  return tex
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

/** Front: screen + blank bottom bezel (controls are separate meshes/decals) */
export function frontBezelTexture() {
  const key = 'front-v3'
  if (canvasCache.has(key)) return canvasCache.get(key)!
  const { c, ctx } = makeCanvas(1024, 640)
  ctx.fillStyle = '#f2f2f0'
  ctx.fillRect(0, 0, 1024, 640)
  // screen well
  ctx.fillStyle = '#0a0b0d'
  roundRect(ctx, 48, 36, 928, 430, 10)
  ctx.fill()
  const g = ctx.createLinearGradient(48, 36, 976, 280)
  g.addColorStop(0, 'rgba(255,255,255,0.045)')
  g.addColorStop(0.45, 'rgba(255,255,255,0)')
  g.addColorStop(1, 'rgba(120,160,200,0.03)')
  ctx.fillStyle = g
  roundRect(ctx, 48, 36, 928, 430, 10)
  ctx.fill()
  // front camera in top bezel center
  ctx.fillStyle = '#1a1a1a'
  ctx.beginPath()
  ctx.arc(512, 22, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#3a4550'
  ctx.beginPath()
  ctx.arc(512, 22, 2.5, 0, Math.PI * 2)
  ctx.fill()
  // blank control strip — status/buttons are 3D/decals (avoid double paint)
  ctx.fillStyle = '#efefed'
  ctx.fillRect(40, 480, 944, 140)
  return cache(key, new THREE.CanvasTexture(c))
}

export function topTexture() {
  const key = 'top-v2'
  if (canvasCache.has(key)) return canvasCache.get(key)!
  const { c, ctx } = makeCanvas(1024, 256)
  ctx.fillStyle = '#f0f0ee'
  ctx.fillRect(0, 0, 1024, 256)
  ctx.fillStyle = '#d5d5d1'
  roundRect(ctx, 360, 70, 304, 116, 10)
  ctx.fill()
  ctx.fillStyle = '#bdbdb8'
  for (let i = 0; i < 12; i++) {
    ctx.fillRect(380 + i * 22, 85, 8, 86)
  }
  return cache(key, new THREE.CanvasTexture(c))
}
