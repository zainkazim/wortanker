import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

/** GitHub Pages serves the app below its repository name. */
export default defineConfig(({ mode }) => {
  const base = mode === 'pages' ? '/wortanker/' : '/'
  return {
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt', // the learner decides when to update; see UpdatePrompt.tsx
      includeAssets: ['logo.svg'],
      manifest: {
        name: 'Wortanker', short_name: 'Wortanker', description: 'German words that stay.',
        theme_color: '#0B6B63', background_color: '#F7F5EF', display: 'standalone', start_url: `${base}journey`, scope: base, lang: 'en',
        icons: [{ src: `${base}logo.svg`, sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,json}'],
        navigateFallback: `${base}index.html`,
        navigateFallbackDenylist: [/^\/__/, /\/content\//],
      },
    }),
  ],
  }
})
