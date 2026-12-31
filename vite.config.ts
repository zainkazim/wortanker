import { createHash } from 'node:crypto'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

/** Only our own files may run or be contacted, so injected code has nowhere to load from or send data to. Not for the Firebase build, which needs Google. */
const secure = (): Plugin => ({
  name: 'secure', apply: 'build',
  transformIndexHtml: { order: 'post', handler: (html) => {
    if (process.env.VITE_BACKEND === 'firebase') return html
    const styles = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => `'sha256-${createHash('sha256').update(m[1]!).digest('base64')}'`)
    const content = `default-src 'self'; script-src 'self'; style-src 'self' ${styles.join(' ')}; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'`
    return { html, tags: [{ tag: 'meta', injectTo: 'head-prepend', attrs: { 'http-equiv': 'Content-Security-Policy', content } }] }
  } },
})

/** GitHub Pages serves the app below its repository name. */
export default defineConfig(({ mode }) => {
  const base = mode === 'pages' ? '/wortanker/' : '/'
  return {
  base,
  plugins: [
    react(),
    secure(),
    VitePWA({
      registerType: 'prompt', // the learner decides when to update; see UpdatePrompt.tsx
      includeAssets: ['logo.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Wortanker', short_name: 'Wortanker', description: 'German words that stay.',
        theme_color: '#0060DF', background_color: '#F3F5FA', display: 'standalone', id: base, start_url: base, scope: base, lang: 'en',
        icons: [
          { src: `${base}icon-192.png`, sizes: '192x192', type: 'image/png' },
          { src: `${base}icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          { src: `${base}logo.svg`, sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 10_000_000, // the word list is one file of about 5 MB, 0.5 MB on the wire
        globPatterns: ['**/*.{js,css,html,svg,png,json}'],
        dontCacheBustURLsMatching: /assets\/|words-[0-9a-f]{10}\.json$/, // the name already says which version it is
        navigateFallback: `${base}index.html`,
        navigateFallbackDenylist: [/^\/__/, /\/content\//, /\.mobileconfig$/],
      },
    }),
  ],
  }
})
