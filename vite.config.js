import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const r = (p) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['intl-tel-input', 'intl-tel-input/utils'],
  },
  build: {
    rollupOptions: {
      input: {
        main: r('./index.html'),
        aplicar: r('./aplicar/index.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
  },
})
