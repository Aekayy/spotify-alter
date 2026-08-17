/**
 * Offline verification of the pitch shifter.
 *
 * Renders a known sine through PitchShifter at several intervals and finds the
 * dominant output frequency by Goertzel probing. If the shifter works, a 440 Hz
 * input at +12 semitones must come out dominated by ~880 Hz.
 */
import { OfflineAudioContext } from 'node-web-audio-api'
import { PitchShifter } from '../dist-test/audio/PitchShifter.js'

const SR = 44100
const SECONDS = 2.5
const F0 = 440

/** Goertzel — energy at one frequency, cheaper and sharper than a full FFT here. */
function energyAt(buf, freq, sr) {
  const k = (2 * Math.PI * freq) / sr
  const coeff = 2 * Math.cos(k)
  let s0 = 0, s1 = 0, s2 = 0
  // skip the first 0.6 s: the modulation sources have a scheduled start
  const start = Math.floor(0.6 * sr)
  for (let i = start; i < buf.length; i++) {
    s0 = buf[i] + coeff * s1 - s2
    s2 = s1; s1 = s0
  }
  return Math.sqrt(s1 * s1 + s2 * s2 - coeff * s1 * s2)
}

async function render(semitones) {
  const ctx = new OfflineAudioContext(1, SR * SECONDS, SR)

  const osc = ctx.createOscillator()
  osc.type = 'sine'
  osc.frequency.value = F0

  const shifter = new PitchShifter(ctx)
  shifter.start()
  shifter.setPitch(semitones)

  osc.connect(shifter.input)
  shifter.output.connect(ctx.destination)
  osc.start(0)
  osc.stop(SECONDS)

  const rendered = await ctx.startRendering()
  return rendered.getChannelData(0)
}

const CASES = [
  { semitones: 0,   expect: F0 },
  { semitones: 12,  expect: F0 * 2 },
  { semitones: 7,   expect: F0 * Math.pow(2, 7 / 12) },
  { semitones: -12, expect: F0 / 2 },
  { semitones: -5,  expect: F0 * Math.pow(2, -5 / 12) },
]

const results = []
for (const c of CASES) {
  const buf = await render(c.semitones)

  // probe a range of candidate frequencies and take the strongest
  let best = { f: 0, e: -1 }
  for (let f = 150; f <= 1200; f += 1) {
    const e = energyAt(buf, f, SR)
    if (e > best.e) best = { f, e }
  }

  const cents = 1200 * Math.log2(best.f / c.expect)
  const rms = Math.sqrt(buf.reduce((a, v) => a + v * v, 0) / buf.length)

  results.push({
    semitones: c.semitones,
    expectedHz: Math.round(c.expect),
    measuredHz: best.f,
    errorCents: Math.round(cents),
    rms: Number(rms.toFixed(4)),
    pass: Math.abs(cents) < 45 && rms > 0.01,
  })
}

console.table(results)
const failed = results.filter((r) => !r.pass)
if (failed.length) {
  console.error('FAILED:', JSON.stringify(failed))
  process.exit(1)
}
console.log('\nAll pitch targets hit within 45 cents.')
