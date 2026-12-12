/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

// Served from https://<user>.github.io/weightlifting-app/ on GitHub Pages.
// Override with BASE_PATH=/ for another host.
const base = process.env.BASE_PATH ?? '/weightlifting-app/';

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt', // never reload by itself mid-session
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Lift: weekly weightlifting',
        short_name: 'Lift',
        description: 'Weekly Olympic weightlifting workouts, logging and progress. Works offline.',
        lang: 'en',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#111315',
        theme_color: '#111315',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the whole app (JS, CSS, fonts, icons) so it opens in airplane mode.
        globPatterns: ['**/*.{js,css,html,png,svg,woff2,json,webmanifest}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
});
