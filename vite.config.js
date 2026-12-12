import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    watch: {
      // Ignore backend and WhatsApp files from being watched
      ignored: [
        '**/backend/**',
        '**/.kiosk_auth/**',
        '**/.wwebjs_auth/**'
      ]
    }
  }
})