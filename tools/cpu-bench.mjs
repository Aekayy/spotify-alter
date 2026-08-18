/**
 * How much of real time the stretcher actually consumes.
 *
 * The number that matters is the ratio: on the ScriptProcessor fallback the
 * whole graph runs on the main thread, so anything approaching 1.0 will stall
 * the page whenever the listener moves a slider.
 */
import { Wsola } from '../dist-test/audio/wsola.js'

const SR = 44100
const SECONDS = 8
const left = new Float32Array(SR * SECONDS)
const right = new Float32Array(SR * SECONDS)
for (let i = 0; i < left.length; i++) {
  const t = i / SR
  const v = 0.3 * Math.sin(2 * Math.PI * 220 * t)
          + 0.2 * Math.sin(2 * Math.PI * 277 * t)
          + 0.2 * Math.sin(2 * Math.PI * 330 * t)
          + 0.1 * Math.sin(2 * Math.PI * 880 * t)
  left[i] = v; right[i] = v
}

function bench(label, tempo, pitch) {
  const w = new Wsola(4096, 512)
  w.setSource([left, right])
  w.setTempo(tempo); w.setPitchSemitones(pitch)
  const out = [new Float32Array(128), new Float32Array(128)]
  const blocks = Math.floor((SR * SECONDS) / 128)
  const t0 = process.hrtime.bigint()
  for (let b = 0; b < blocks; b++) w.process(out, 128)
  const ms = Number(process.hrtime.bigint() - t0) / 1e6
  const ratio = ms / (SECONDS * 1000)
  console.log(`${label.padEnd(26)} ${ms.toFixed(0).padStart(6)} ms   ${(ratio * 100).toFixed(1).padStart(5)}% of real time`)
  return ratio
}

console.log(`${SECONDS}s of stereo audio, ${SR} Hz\n`)
const worst = Math.max(
  bench('neutral', 1, 0),
  bench('speed 0.75', 0.75, 0),
  bench('pitch -3 st', 1, -3),
  bench('speed 1.25 + pitch +2', 1.25, 2),
  bench('speed 0.5 + pitch -5', 0.5, -5),
)
console.log(`\nworst case ${(worst * 100).toFixed(1)}% of real time`)
if (worst > 0.35) { console.error('FAIL: too close to real time, the fallback path will stutter'); process.exit(1) }
console.log('PASS')
