import { cpSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const dist = join(root, 'dist')

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html missing — run vite build first')
  process.exit(1)
}

// Replace root index.html with the production build (GitHub Pages serves main /).
cpSync(join(dist, 'index.html'), join(root, 'index.html'))

const assetsDest = join(root, 'assets')
if (existsSync(assetsDest)) rmSync(assetsDest, { recursive: true, force: true })
cpSync(join(dist, 'assets'), assetsDest, { recursive: true })

const texturesSrc = join(dist, 'textures')
if (existsSync(texturesSrc)) {
  const texturesDest = join(root, 'textures')
  if (existsSync(texturesDest)) rmSync(texturesDest, { recursive: true, force: true })
  cpSync(texturesSrc, texturesDest, { recursive: true })
}

console.log('Synced dist → repo root for GitHub Pages (main /)')
