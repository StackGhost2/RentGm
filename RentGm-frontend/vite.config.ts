import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
      '/providerDatabase': 'http://localhost:3002',
      '/customerDatabase': 'http://localhost:3002',
      '/adminDatabase': 'http://localhost:3002',
    },
  },
})
