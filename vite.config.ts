import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// Project Pages URL: https://alexiscaspell.github.io/HES-7/
// Pages deploys from branch main /, so `npm run build` copies dist → root.
// Dev always serves index.vite.html so a production index.html on disk
// (needed for Pages) does not blank the local Vite server.
function serveViteIndex(): Plugin {
  return {
    name: 'serve-vite-index',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url?.split('?')[0]
        if (url === '/' || url === '/index.html') {
          req.url = '/index.vite.html'
        }
        next()
      })
    },
  }
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/HES-7/' : '/',
  plugins: [react(), serveViteIndex()],
  build: {
    rollupOptions: {
      input: resolve(__dirname, 'index.vite.html'),
      output: {
        entryFileNames: 'assets/index-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
}))
