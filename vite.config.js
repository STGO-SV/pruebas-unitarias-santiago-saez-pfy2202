import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ command, isPreview }) => ({
  base:
    command === 'serve' && !isPreview
      ? '/'
      : '/pruebas-unitarias-santiago-saez-pfy2202/',
  appType: 'mpa',
  plugins: [react()],
  optimizeDeps: { exclude: ['msw/browser'] },
}))
