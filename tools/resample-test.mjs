/**
 * Measures the two faults you can hear when the controls are pushed hard.
 *
 * Slowed and pitched down sounded muffled; sped up and pitched up sounded
 * broken. Both come from the resampling stage, not the time stretch, and both
 * are what you get from drawing a straight line between neighbouring samples:
 *
 *   Down: linear interpolation is a lowpass whose depth depends on where the
 *         fractional read position lands, so the top of the band is attenuated
 *         and wobbling. That is the blanket over the speaker.
 *
 *   Up:   a read step above 1 is decimation. Anything above Nyquist divided by
 *         the step folds back down as tones unrelated to the harmonic series,
 *         which is the gritty, broken sound.
 *
 * The first version of this test used a tone whose partials all sat below
 * 3 kHz and the old implementation passed it comfortably, which taught me
 * nothing. Both faults live near Nyquist, so the probes have to be up there.
 * Every threshold below sits between what the old code measured and what the
 * current code measures, so this fails if the interpolator is ever simplified
 * back or the anti-alias filter is removed.
 */
import { Wsola } from '../dist-test/audio/wsola.js'

const SR = 44100

/** Energy at one frequency, by Goertzel. */
function bin(x, f) {
  const w = (2 * Math.PI * f) / SR
  const cw = 2 * Math.cos(w)
  let s1 = 0, s2 = 0
  for (let i = 0; i < x.length; i++) {
    const s0 = x[i] + cw * s1 - s2
    s2 = s1
    s1 = s0
  }
  return Math.sqrt(s1 * s1 + s2 * s2 - cw * s1 * s2) / x.length
}

function tones(pairs, seconds) {
  const n = Math.round(SR * seconds)
  const a = new Float32Array(n)
  const b = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    let v = 0
    for (const [f, amp] of pairs) v += amp * Math.sin((2 * Math.PI * f * i) / SR)
    a[i] = v
    b[i] = v
  }
  return [a, b]
}

function render(channels, tempo, semitones, seconds = 3) {
  const w = new Wsola(4096, 512)
  w.setSource(channels)
  w.setTempo(tempo)
  w.setPitchSemitones(semitones)
  const total = Math.round(SR * seconds)
  const out = new Float32Array(total)
  const block = [new Float32Array(128), new Float32Array(128)]
  for (let done = 0; done < total; done += 128) {
    if (!w.process(block, 128)) break
    out.set(block[0].subarray(0, Math.min(128, total - done)), done)
  }
  return out.subarray(Math.round(SR * 0.6)) // skip the glide settling
}

const rows = []
let failed = 0
const record = (label, measure, value, ok, threshold) => {
  rows.push({ case: label, measure, value, threshold, result: ok ? 'pass' : 'FAIL' })
  if (!ok) failed++
}

// ── slowed and pitched down: is the presence band still there ─────────────
// Measured on the old linear read: 88% at 8 kHz and 76% at 12 kHz. That
// missing top is what "muffled" means.
{
  const probes = [8000, 12000]
  const src = tones([[500, 0.25], ...probes.map((f) => [f, 0.25])], 6)
  const y = render(src, 0.75, -4)
  const ratio = Math.pow(2, -4 / 12)
  const ref = bin(y, 500 * ratio)

  const at8 = bin(y, probes[0] * ratio) / ref
  const at12 = bin(y, probes[1] * ratio) / ref
  record('down: 0.75x, -4 st', '8 kHz retained', `${(at8 * 100).toFixed(0)}%`, at8 > 0.93, '> 93%')
  record('down: 0.75x, -4 st', '12 kHz retained', `${(at12 * 100).toFixed(0)}%`, at12 > 0.83, '> 83%')
}

// ── sped up and pitched up: has anything appeared that was never played ───
// A 14 kHz tone at +12 semitones maps to 28 kHz, above Nyquist, so without a
// guard filter it folds to 44100 - 28000 = 16100 Hz. Nothing harmonic can be
// there, so whatever is measured is entirely an artefact. The old read put
// 54.5% of the reference level there.
{
  const src = tones([[1000, 0.3], [14000, 0.3]], 6)
  const y = render(src, 1.25, 12)
  const ref = bin(y, 2000)
  const folded = bin(y, 16100) / ref
  record('up: 1.25x, +12 st', 'folded energy at 16.1 kHz', `${(folded * 100).toFixed(1)}%`, folded < 0.15, '< 15%')
}

// ── neutral has to stay honest ────────────────────────────────────────────
// Nothing is being resampled, so nothing should be touched.
{
  const src = tones([[500, 0.25], [8000, 0.25], [12000, 0.25]], 6)
  const y = render(src, 1, 0)
  const ref = bin(y, 500)
  const at12 = bin(y, 12000) / ref
  record('neutral', '12 kHz retained', `${(at12 * 100).toFixed(0)}%`, at12 > 0.97, '> 97%')
}

console.table(rows)
if (failed) {
  console.error(`\n${failed} resampling check(s) failed.`)
  process.exit(1)
}
console.log('\nthe presence band survives slowing down, and nothing folds speeding up.')
