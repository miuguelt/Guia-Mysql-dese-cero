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
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg', 'sql-wasm.wasm'],
      manifest: {
        name: 'SQL Master Learning Platform',
        short_name: 'SQL Master',
        description: 'Plataforma educativa interactiva para aprender SQL desde nivel principiante absoluto hasta nivel maestro.',
        theme_color: '#1a1a1a',
        background_color: '#1a1a1a',
        display: 'standalone',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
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
