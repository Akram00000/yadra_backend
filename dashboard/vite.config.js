import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Served by the Flask backend at /dashboard (see backend/yadra/__init__.py).
  base: '/dashboard/',
  server: {
    port: 5174,
    proxy: { '/api': process.env.VITE_API_PROXY ?? 'http://127.0.0.1:5000' },
  },
})
