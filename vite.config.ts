import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Project Pages URL: https://alexiscaspell.github.io/HES-7/
export default defineConfig({
  base: '/HES-7/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
})
