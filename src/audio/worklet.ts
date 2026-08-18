/**
 * Where the worklet module lives.
 *
 * It is a real file built from src/audio/worklet-entry.ts into public/ by
 * tools/build-worklet.mjs, which runs on prebuild. It is served from the site
 * root rather than assembled at runtime, so the bundler compiles it like any
 * other code and there is no way for a helper it depends on to be left behind.
 *
 * BASE_URL rather than a bare '/' so the path survives being hosted under a
 * subdirectory.
 */
export { PROCESSOR_NAME } from './processor-name'

export const WORKLET_FILE = 'vibe-worklet.js'

/** URL of the worklet module for AudioWorklet.addModule. */
export function workletUrl(): string {
  const base = (import.meta.env?.BASE_URL as string | undefined) ?? '/'
  return `${base}${WORKLET_FILE}`.replace(/\/{2,}/g, '/')
}
