import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// The same code is built twice: "vite build" makes the website in dist/, and
// "vite build --mode desktop" makes the Windows app's copy in dist-desktop/.
// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isDesktop = mode === 'desktop'
  return {
    build: { outDir: isDesktop ? 'dist-desktop' : 'dist' },
    plugins: [
      react(),
      // Makes the website installable, and writes a service worker that keeps a
      // copy of every built file on the device so it opens offline. It only runs
      // in the built website, never in "npm run dev". The desktop app already
      // has its files on disk, so there it is switched off.
      VitePWA({
        disable: isDesktop,
        registerType: 'prompt', // ask before updating, see UpdateNotice.tsx
        workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] },
        manifest: {
          id: '/',
          name: 'Life XP',
          short_name: 'Life XP',
          description: 'A productivity dashboard that feels like a game.',
          display: 'standalone',
          background_color: '#1a6048',
          theme_color: '#1a6048',
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
            // Android crops this one to its own shape, so it has no round corners.
            { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
    ],
  }
})
