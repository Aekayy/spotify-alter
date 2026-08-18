/**
 * The guarantee the product is built on: moving pitch must not move tempo, and
 * moving tempo must not move pitch.
 *
 * Asserting that in prose is worthless, so this renders known signals through
 * the real Wsola class and measures both axes on every case.
 */
import { Wsola } from '../dist-test/wsola.js'

const SR = 44100
const SECONDS = 4
const F0 = 440

function sine(freq, seconds) {
  const n = Math.floor(seconds * SR)
  const a = new Float32Array(n)
  for (let i = 0; i < n; i++) a[i] = Math.sin((2 * Math.PI * freq * i) / SR) * 0.8
  return a
}

/** Render until the source is exhausted; returns the whole output. */
function render(source, { tempo, semitones }) {
  const w = new Wsola(1024, 220)
  w.setSource([source])
  w.setTempo(tempo)
  w.setPitchSemitones(semitones)

  const block = 128
  const out = [new Float32Array(block)]
  const collected = []
  let guard = 0
  for (;;) {
    const more = w.process(out, block)
    collected.push(out[0].slice())
    if (!more) break
    if (++guard > (SR * 60) / block) throw new Error('runaway render')
  }
  const total = collected.length * block
  const flat = new Float32Array(total)
  collected.forEach((c, i) => flat.set(c, i * block))
  // trim the trailing silence the final partial block leaves behind
  let end = flat.length
  while (end > 0 && Math.abs(flat[end - 1]) < 1e-4) end--
  return flat.subarray(0, end)
}

/** Dominant frequency of a mid-signal window, by Goertzel probe. */
function dominant(buf) {
  const start = Math.floor(buf.length * 0.35)
  const len = Math.min(1 << 15, buf.length - start - 1)
  if (len < 4096) return NaN
  const x = buf.subarray(start, start + len)
  let best = 0, bestE = -1
  for (let f = 120; f <= 1400; f += 1) {
    const k = (2 * Math.PI * f) / SR
    const coeff = 2 * Math.cos(k)
    let s1 = 0, s2 = 0
    for (let i = 0; i < x.length; i++) {
      const s0 = x[i] + coeff * s1 - s2
      s2 = s1; s1 = s0
    }
    const e = Math.sqrt(s1 * s1 + s2 * s2 - coeff * s1 * s2)
    if (e > bestE) { bestE = e; best = f }
  }
  return best
}

const src = sine(F0, SECONDS)

const CASES = [
  { label: 'neutral',            tempo: 1.00, semitones: 0,   hz: F0,                     secs: 4.00 },
  { label: 'pitch +7 only',      tempo: 1.00, semitones: 7,   hz: F0 * 2 ** (7 / 12),     secs: 4.00 },
  { label: 'pitch -5 only',      tempo: 1.00, semitones: -5,  hz: F0 * 2 ** (-5 / 12),    secs: 4.00 },
  { label: 'pitch -12 only',     tempo: 1.00, semitones: -12, hz: F0 / 2,                 secs: 4.00 },
  { label: 'tempo 0.5 only',     tempo: 0.50, semitones: 0,   hz: F0,                     secs: 8.00 },
  { label: 'tempo 1.5 only',     tempo: 1.50, semitones: 0,   hz: F0,                     secs: 2.67 },
  { label: 'both: -5 and 0.78',  tempo: 0.78, semitones: -5,  hz: F0 * 2 ** (-5 / 12),    secs: 5.13 },
  { label: 'both: +3 and 1.25',  tempo: 1.25, semitones: 3,   hz: F0 * 2 ** (3 / 12),     secs: 3.20 },
]

const rows = []
let failed = 0
for (const c of CASES) {
  const out = render(src, c)
  const secs = out.length / SR
  const hz = dominant(out)
  const cents = 1200 * Math.log2(hz / c.hz)
  const durErr = ((secs - c.secs) / c.secs) * 100
  const ok = Math.abs(cents) < 55 && Math.abs(durErr) < 6
  if (!ok) failed++
  rows.push({
    case: c.label,
    'want Hz': Math.round(c.hz),
    'got Hz': Math.round(hz),
    cents: `${cents >= 0 ? '+' : ''}${cents.toFixed(0)}`,
    'want s': c.secs.toFixed(2),
    'got s': secs.toFixed(2),
    'dur %': `${durErr >= 0 ? '+' : ''}${durErr.toFixed(1)}`,
    ok: ok ? 'pass' : 'FAIL',
  })
}
console.table(rows)

// the two axes, stated plainly
const pitchOnly = rows.filter((r) => r.case.startsWith('pitch'))
const tempoOnly = rows.filter((r) => r.case.startsWith('tempo'))
const durMoved = pitchOnly.some((r) => Math.abs(parseFloat(r['dur %'])) >= 6)
const pitchMoved = tempoOnly.some((r) => Math.abs(parseFloat(r.cents)) >= 55)
console.log(`\nchanging pitch left tempo alone: ${durMoved ? 'NO' : 'yes'}`)
console.log(`changing tempo left pitch alone: ${pitchMoved ? 'NO' : 'yes'}`)

if (failed || durMoved || pitchMoved) {
  console.error(`\n${failed} case(s) failed`)
  process.exit(1)
}
console.log('\npitch and tempo are independent across all eight cases.')


/**
 * The worklet gets its DSP by stringifying the class, so the string has to be
 * valid standalone JavaScript. Bundlers emit the class anonymously, which makes
 * a bare paste a syntax error that only shows up in a browser. Guard it here.
 */
{
  const src = `const Wsola = ${Wsola.toString()};`
  let Bound
  try {
    Bound = new Function(`${src} return Wsola`)()
  } catch (e) {
    console.error(`\nworklet source does not compile: ${e.message}`)
    process.exit(1)
  }
  if (typeof Bound !== 'function') {
    console.error('\nworklet source did not produce a constructor')
    process.exit(1)
  }
  if (/\bimport\b|\brequire\(/.test(src)) {
    console.error('\nworklet source references something outside itself')
    process.exit(1)
  }
  const w = new Bound(1024, 220)
  const sig = new Float32Array(SR)
  for (let i = 0; i < sig.length; i++) sig[i] = Math.sin((2 * Math.PI * 440 * i) / SR)
  w.setSource([sig, sig.slice()])
  w.setTempo(0.8)
  w.setPitchSemitones(-3)
  const out = [new Float32Array(128), new Float32Array(128)]
  let blocks = 0
  while (w.process(out, 128) && blocks < 20000) blocks++
  const want = Math.round(SR / 0.8 / 128)
  if (Math.abs(blocks - want) > 4) {
    console.error(`\nworklet render length off: ${blocks} blocks, expected about ${want}`)
    process.exit(1)
  }
  console.log(`worklet source compiles standalone and renders ${blocks} blocks, expected about ${want}.`)
}
