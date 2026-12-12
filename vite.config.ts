import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/kajpa/',
  server: {
    port: 5173,
    proxy: {
      '/kajpa/health': { target: 'http://127.0.0.1:8085', rewrite: (p) => p.replace(/^\/kajpa/, '') },
      '/kajpa/vocab': { target: 'http://127.0.0.1:8085', rewrite: (p) => p.replace(/^\/kajpa/, '') },
      '/kajpa/grammar': { target: 'http://127.0.0.1:8085', rewrite: (p) => p.replace(/^\/kajpa/, '') },
      '/kajpa/stories': { target: 'http://127.0.0.1:8085', rewrite: (p) => p.replace(/^\/kajpa/, '') },
      '/kajpa/admin': { target: 'http://127.0.0.1:8085', rewrite: (p) => p.replace(/^\/kajpa/, '') },
      '/kajpa/uploads': { target: 'http://127.0.0.1:8085', rewrite: (p) => p.replace(/^\/kajpa/, '') },
    },
  },
})
