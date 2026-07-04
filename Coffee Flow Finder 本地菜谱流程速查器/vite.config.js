import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true
  },
  build: {
    // Increase chunk size warning limit
    chunkSizeWarningLimit: 1000
  },
  // Workaround for Windows non-ASCII path issues
  resolve: {
    preserveSymlinks: false
  }
})
