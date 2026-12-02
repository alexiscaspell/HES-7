import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Project Pages URL: https://alexiscaspell.github.io/HES-7/
// Pages is currently "Deploy from a branch" (main /), so the production
// build is also copied to the repo root (index.html + assets/).
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/HES-7/' : '/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
}))
