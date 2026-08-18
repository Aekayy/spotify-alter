/**
 * Audio quality, measured. Three things that make a stretcher sound bad:
 *   1. output level drifting above unity, which clips
 *   2. harmonic distortion from grain joins that do not line up
 *   3. a discontinuity at the instant a parameter changes
 */
import { Wsola } from '../dist-test/audio/wsola.js'

const SR = 44100
const F0 = 440

function sine(freq, seconds, amp = 0.7) {
  const n = Math.floor(seconds * SR)
  const a = new Float32Array(n)
  for (let i = 0; i < n; i++) a[i] = Math.sin((2 * Math.PI * freq * i) / SR) * amp
  return a
}

function render(src, { tempo, semitones, changeAt = null, then = null }) {
  const w = new Wsola()
  w.setSource([src])
  w.setTempo(tempo); w.setPitchSemitones(semitones)
  const block = 128
  const out = [new Float32Array(block)]
  const chunks = []
  let n = 0
  for (;;) {
    if (changeAt !== null && n * block >= changeAt * SR && then) {
      w.setTempo(then.tempo); w.setPitchSemitones(then.semitones); then = null
    }
    const more = w.process(out, block)
    chunks.push(out[0].slice())
    n++
    if (!more || n > (SR * 30) / block) break
  }
  const flat = new Float32Array(chunks.length * block)
  chunks.forEach((c, i) => flat.set(c, i * block))
  return flat
}

/** Total harmonic distortion plus noise against the expected fundamental. */
function thdn(buf, expectedHz) {
  const start = Math.floor(buf.length * 0.3)
  const len = Math.min(1 << 15, buf.length - start)
  const x = buf.subarray(start, start + len)
  const g = (f) => {
    const k = (2 * Math.PI * f) / SR, c = 2 * Math.cos(k)
    let s1 = 0, s2 = 0
    for (let i = 0; i < x.length; i++) { const s0 = x[i] + c * s1 - s2; s2 = s1; s1 = s0 }
    return Math.sqrt(s1 * s1 + s2 * s2 - c * s1 * s2) / x.length
  }
  const fund = g(expectedHz)
  let harm = 0
  for (let h = 2; h <= 6; h++) if (expectedHz * h < SR / 2) harm += g(expectedHz * h) ** 2
  const total = Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length)
  const noise = Math.max(0, total * total - fund * fund * 0.5)
  return { thd: Math.sqrt(harm) / (fund || 1e-9), snr: 10 * Math.log10((fund * fund * 0.5) / (noise || 1e-12)) }
}

const peak = (b) => b.reduce((m, v) => Math.max(m, Math.abs(v)), 0)

/** Largest sample-to-sample jump, which is what a click sounds like. */
function maxStep(b, from = 0, to = b.length) {
  let m = 0
  for (let i = Math.max(1, from); i < to; i++) m = Math.max(m, Math.abs(b[i] - b[i - 1]))
  return m
}

const src = sine(F0, 6)
const rows = []
for (const c of [
  { label: 'neutral',        tempo: 1.0,  semitones: 0 },
  { label: 'tempo 0.7',      tempo: 0.7,  semitones: 0 },
  { label: 'tempo 1.4',      tempo: 1.4,  semitones: 0 },
  { label: 'pitch -5',       tempo: 1.0,  semitones: -5 },
  { label: 'pitch +5',       tempo: 1.0,  semitones: 5 },
  { label: 'both extremes',  tempo: 0.5,  semitones: -12 },
]) {
  const out = render(src, c)
  const hz = F0 * Math.pow(2, c.semitones / 12)
  const { thd } = thdn(out, hz)
  rows.push({
    case: c.label,
    peak: peak(out).toFixed(3),
    'over 1.0': peak(out) > 1.0 ? 'CLIPS' : 'ok',
    'THD %': (thd * 100).toFixed(1),
    'max step': maxStep(out).toFixed(3),
  })
}
console.table(rows)

// a live parameter change, which is the thing that sounds bad
const changed = render(src, { tempo: 1, semitones: 0, changeAt: 2, then: { tempo: 0.7, semitones: -4 } })
const at = Math.floor(2 * SR)
const jump = maxStep(changed, at - 400, at + 4000)
const steady = maxStep(changed, at + 20000, at + 24000)
console.log(`\nlive change at 2s: largest jump ${jump.toFixed(4)}, steady state ${steady.toFixed(4)}`)
console.log(`ratio ${(jump / (steady || 1e-9)).toFixed(1)}x  ${jump / (steady || 1e-9) > 3 ? 'AUDIBLE GLITCH' : 'smooth'}`)

// ── the honest test: polyphonic material ─────────────────────
/** A minor chord plus a transient tick, which is where stretchers fall apart. */
function chord(seconds) {
  const n = Math.floor(seconds * SR)
  const a = new Float32Array(n)
  const partials = [220, 261.63, 329.63, 440, 523.25]
  for (let i = 0; i < n; i++) {
    let v = 0
    for (const f of partials) v += Math.sin((2 * Math.PI * f * i) / SR)
    a[i] = (v / partials.length) * 0.7
    if (i % Math.floor(SR * 0.5) < 60) a[i] += 0.25 * Math.exp(-(i % Math.floor(SR * 0.5)) / 12)
  }
  return a
}

/**
 * Fraction of energy that is not sitting on an expected partial. On clean
 * material this is small; grain artifacts spray energy between the partials.
 */
function offPartialEnergy(buf, ratio) {
  const start = Math.floor(buf.length * 0.35)
  const len = Math.min(1 << 15, buf.length - start)
  const x = buf.subarray(start, start + len)
  const g = (f) => {
    const k = (2 * Math.PI * f) / SR, c = 2 * Math.cos(k)
    let s1 = 0, s2 = 0
    for (let i = 0; i < x.length; i++) { const s0 = x[i] + c * s1 - s2; s2 = s1; s1 = s0 }
    return (s1 * s1 + s2 * s2 - c * s1 * s2) / (x.length * x.length)
  }
  const expected = [220, 261.63, 329.63, 440, 523.25].map((f) => f * ratio)
  let onPartial = 0
  for (const f of expected) onPartial += g(f)
  let total = 0
  for (let f = 120; f < 1500; f += 7) total += g(f)
  return 1 - Math.min(1, onPartial / (total || 1e-12))
}

const music = chord(6)
const musicRows = []
for (const c of [
  { label: 'chord neutral',   tempo: 1.0, semitones: 0 },
  { label: 'chord tempo 0.7', tempo: 0.7, semitones: 0 },
  { label: 'chord tempo 1.3', tempo: 1.3, semitones: 0 },
  { label: 'chord pitch -4',  tempo: 1.0, semitones: -4 },
  { label: 'chord pitch +4',  tempo: 1.0, semitones: 4 },
  { label: 'chord -2 / 0.78', tempo: 0.78, semitones: -2 },
]) {
  const out = render(music, c)
  const ratio = Math.pow(2, c.semitones / 12)
  const off = offPartialEnergy(out, ratio)
  musicRows.push({
    case: c.label,
    peak: peak(out).toFixed(3),
    clips: peak(out) > 1.0 ? 'CLIPS' : 'ok',
    'off-partial energy %': (off * 100).toFixed(1),
    verdict: off < 0.25 ? 'clean' : off < 0.45 ? 'audible' : 'BAD',
  })
}
console.log('\npolyphonic material:')
console.table(musicRows)


// Thresholds are the measured baseline plus headroom. If a change pushes the
// stretcher back toward the old behaviour this fails rather than shipping.
const bad = musicRows.filter((r) => parseFloat(r['off-partial energy %']) > 25 || r.clips === 'CLIPS')
if (bad.length) {
  console.error(`\n${bad.length} case(s) above the quality threshold`)
  process.exit(1)
}
console.log('\nall polyphonic cases within threshold, nothing clips.')
