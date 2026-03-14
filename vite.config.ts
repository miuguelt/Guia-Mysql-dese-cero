import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { copyFileSync } from 'fs'
import { join } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'sql-wasm.wasm'],
      manifest: {
        name: 'SQL Learning Platform',
        short_name: 'SQL Learn',
        description: 'Interactive platform to learn SQL from scratch to advanced',
        theme_color: '#0f172a', // Tailwind slate-900 or var(--color-dark-bg) equivalent
        background_color: '#0f172a',
        display: 'standalone',
        icons: [
          {
            src: 'https://cdn-icons-png.flaticon.com/512/271/271206.png', // Temporary generic icon
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          }
        ]
      }
    }),
    {
      name: 'copy-sql-wasm',
      buildStart() {
        copyFileSync(
          join(__dirname, 'node_modules/sql.js/dist/sql-wasm.wasm'),
          join(__dirname, 'public/sql-wasm.wasm')
        )
      }
    }
  ],
  optimizeDeps: {
    exclude: ['@monaco-editor/react']
  },
  test: {
    environment: 'jsdom',
    globals: true
  }
})
