import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuração do Vite: plugin do React e porta 5173 (a mesma liberada no CORS do backend)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
})
