import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const dist = join(root, 'dist')

// Vite may emit index.html or index.vite.html depending on rollup input name.
const builtIndex = ['index.html', 'index.vite.html']
  .map((name) => join(dist, name))
  .find((p) => existsSync(p))

if (!builtIndex) {
  console.error('dist index missing — run vite build first')
  process.exit(1)
}

let html = readFileSync(builtIndex, 'utf8')
// Ensure script/link paths stay under /HES-7/ (base already set in vite build).
if (builtIndex.endsWith('index.vite.html')) {
  const dest = join(dist, 'index.html')
  writeFileSync(dest, html)
  try {
    rmSync(builtIndex)
  } catch {
    /* ignore */
  }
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
