import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { resolve } from 'node:path'

const here = fileURLToPath(new URL('.', import.meta.url))

/**
 * Two independent surfaces built from one repo:
 *
 *   index.html  →  src/main.tsx      →  the marketing site
 *   app.html    →  src/app-main.tsx  →  the product
 *
 * They share the design tokens, the icon set and the audio engine, and nothing
 * else. The site imports no product screen and carries none of the product's
 * state; the product does not know the site exists.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    rollupOptions: {
      input: {
        site: resolve(here, 'index.html'),
        app: resolve(here, 'app.html'),
      },
    },
  },
})
