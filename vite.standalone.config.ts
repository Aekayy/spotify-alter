import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

/**
 * Build for the single file that gets opened straight from disk.
 *
 * The output format is iife, not esm. A page loaded over file:// has an opaque
 * origin and Chrome will not execute module scripts there, inline ones
 * included, so an ES module build produces a completely blank page with no
 * error in the console. A classic script has no such restriction.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    target: 'es2019',
    rollupOptions: {
      input: fileURLToPath(new URL('./index.html', import.meta.url)),
      output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'standalone.js' },
    },
  },
})
