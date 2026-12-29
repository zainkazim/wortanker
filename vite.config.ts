import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt', // the learner decides when to update; see UpdatePrompt.tsx
      includeAssets: ['logo.svg'],
      manifest: {
        name: 'Wortanker', short_name: 'Wortanker', description: 'German words that stay.',
        theme_color: '#0B6B63', background_color: '#F7F5EF', display: 'standalone', start_url: '/today', lang: 'en',
        icons: [{ src: '/logo.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,json}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/__/, /^\/content\//],
      },
    }),
  ],
})
