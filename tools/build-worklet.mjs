/**
 * Builds the AudioWorklet module into public/ as a real, self-contained file.
 *
 * The DSP is not duplicated: this bundles src/audio/worklet-entry.ts, which
 * imports the same Wsola the rest of the app uses. Bundling it separately is
 * the point. A worklet runs in its own global scope with no module system, so
 * whatever it needs has to be inside the file it loads, and the only way to
 * guarantee that is to let the bundler emit the file.
 *
 * Format is iife with no exports, because a worklet module has no importer.
 * The target is deliberately the same one Vite uses for the app, so if class
 * fields get downlevelled here they get downlevelled with their helper beside
 * them, in this file, rather than left behind in a bundle the worklet cannot
 * reach.
 */
import { build } from 'esbuild'
import { fileURLToPath, URL } from 'node:url'
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'

const root = fileURLToPath(new URL('..', import.meta.url))
const entry = `${root}src/audio/worklet-entry.ts`
const outDir = `${root}public`
const outFile = `${outDir}/vibe-worklet.js`

mkdirSync(outDir, { recursive: true })

const result = await build({
  entryPoints: [entry],
  bundle: true,
  format: 'iife',
  target: 'es2019',
  minify: true,
  write: false,
  logLevel: 'error',
})

const code = result.outputFiles[0].text
const banner = '/* Generated from src/audio/worklet-entry.ts by tools/build-worklet.mjs. Do not edit. */\n'

// The mount the outputs folder lives on refuses unlink, so overwrite in place
// rather than deleting first.
writeFileSync(outFile, banner + code)

// A worklet that references anything it does not define is silent, not loud,
// so it is worth failing the build here rather than finding out in a browser.
const written = readFileSync(outFile, 'utf8')
if (!written.includes('registerProcessor')) {
  console.error('build-worklet: the bundle does not register a processor')
  process.exit(1)
}

console.log(`worklet written: public/vibe-worklet.js  ${(written.length / 1024).toFixed(1)} kB`)
