/**
 * Discontinuity, measured at the three moments the engine used to click.
 *
 * quality-test already covers level, harmonic distortion and a single
 * parameter change. None of those caught what this one does, because all three
 * failures were switches rather than distortion: the signal stayed clean on
 * either side of them and only broke at the instant of crossing.
 *
 *   1. Pitch crossing zero. The anti-alias lowpass was hard bypassed at or
 *      below unity and hard engaged above it, and re-engaging seeded the
 *      biquad delay lines by stuffing the last input sample into every slot.
 *      That is not a settled state for a lowpass, so it rang.
 *
 *   2. Tempo crossing unity. The similarity search was skipped entirely at
 *      unit stretch, so gliding through 1.0 turned it on mid note and the
 *      grain start could jump by the full search span in one hop.
 *
 *   3. Seeking. lpPos, accLP and prevStart were not reset with the rest of the
 *      position state, so the first thing out of the engine after a seek was
 *      the band limited tail of wherever the track had just been.
 *
 * The first two are measured as slew: the largest sample to sample step during
 * the crossing, against the largest step the same signal takes when nothing is
 * moving. A click is by definition a step the material cannot produce on its
 * own. The third is measured by frequency, because a stale buffer sounds fine
 * and is simply the wrong part of the song.
 */
import { Wsola } from '../dist-test/audio/wsola.js'

const SR = 44100
const BLOCK = 128

/** A linear chirp, so every instant of the source has a distinct frequency. */
function chirp(seconds, f0 = 200, f1 = 2000, amp = 0.7) {
  const n = Math.floor(seconds * SR)
  const a = new Float32Array(n)
  const k = (f1 - f0) / seconds
  for (let i = 0; i < n; i++) {
    const t = i / SR
    a[i] = Math.sin(2 * Math.PI * (f0 * t + 0.5 * k * t * t)) * amp
  }
  return a
}

function steady(freq, seconds, amp = 0.7) {
  const n = Math.floor(seconds * SR)
  const a = new Float32Array(n)
  for (let i = 0; i < n; i++) a[i] = Math.sin((2 * Math.PI * freq * i) / SR) * amp
  return a
}

/** Largest sample to sample step in a range. */
function maxSlew(x, from = 0, to = x.length) {
  let m = 0
  for (let i = Math.max(1, from); i < Math.min(to, x.length); i++) {
    const d = Math.abs(x[i] - x[i - 1])
    if (d > m) m = d
  }
  return m
}

/** Zero crossing rate turned into a frequency estimate. */
function estimateHz(x, from, len) {
  let crossings = 0
  const to = Math.min(from + len, x.length)
  for (let i = from + 1; i < to; i++) {
    if ((x[i - 1] < 0 && x[i] >= 0) || (x[i - 1] >= 0 && x[i] < 0)) crossings++
  }
  const seconds = (to - from) / SR
  return crossings / 2 / seconds
}

/**
 * Render, driving the parameters per block through a callback so a sweep can
 * be as gradual or as brutal as the case needs.
 */
function run(src, seconds, drive) {
  const w = new Wsola()
  w.setSource([src])
  const out = [new Float32Array(BLOCK)]
  const total = Math.floor((seconds * SR) / BLOCK)
  const flat = new Float32Array(total * BLOCK)
  for (let b = 0; b < total; b++) {
    drive(w, (b * BLOCK) / SR, b)
    const more = w.process(out, BLOCK)
    flat.set(out[0], b * BLOCK)
    if (!more) break
  }
  return flat
}

const rows = []
let failed = 0
const record = (name, measure, value, threshold, ok, note = '') => {
  rows.push({ case: name, measure, value, threshold, result: ok ? 'pass' : 'FAIL', note })
  if (!ok) failed++
}

/* ── 1. pitch swept through zero ───────────────────────────── */
{
  const src = steady(440, 12)
  // Baseline: hold at minus three for the whole render, nothing moving.
  const flat = run(src, 6, (w) => { w.setTempo(1); w.setPitchSemitones(-3) })
  const base = maxSlew(flat, SR, 5 * SR)

  // Sweep minus three to plus three across two seconds, so it passes through
  // the exact ratio where the old bypass switched.
  const swept = run(src, 6, (w, t) => {
    w.setTempo(1)
    const p = t < 2 ? -3 : t > 4 ? 3 : -3 + ((t - 2) / 2) * 6
    w.setPitchSemitones(p)
  })
  const during = maxSlew(swept, Math.floor(2.2 * SR), Math.floor(3.8 * SR))
  const ratio = during / base
  record('pitch swept -3 to +3', 'slew vs steady', `${ratio.toFixed(2)}x`, '< 1.60x', ratio < 1.6)
}

/* ── 2. tempo swept through unity ──────────────────────────── */
{
  const src = steady(440, 12)
  const flat = run(src, 6, (w) => { w.setTempo(0.8); w.setPitchSemitones(0) })
  const base = maxSlew(flat, SR, 5 * SR)

  const swept = run(src, 6, (w, t) => {
    w.setPitchSemitones(0)
    const s = t < 2 ? 0.8 : t > 4 ? 1.2 : 0.8 + ((t - 2) / 2) * 0.4
    w.setTempo(s)
  })
  const during = maxSlew(swept, Math.floor(2.2 * SR), Math.floor(3.8 * SR))
  const ratio = during / base
  record('tempo swept 0.8 to 1.2', 'slew vs steady', `${ratio.toFixed(2)}x`, '< 1.60x', ratio < 1.6)
}

/* ── 3. the worst jump the controls allow, in one step ─────── */
{
  const src = steady(440, 12)
  const flat = run(src, 4, (w) => { w.setTempo(1); w.setPitchSemitones(-12) })
  const base = maxSlew(flat, SR, 3 * SR)

  const jumped = run(src, 6, (w, t) => {
    w.setTempo(1)
    w.setPitchSemitones(t < 3 ? -12 : 12)
  })
  const during = maxSlew(jumped, Math.floor(3 * SR), Math.floor(3.5 * SR))
  // A twenty four semitone jump legitimately changes the waveform's own slew
  // rate by four times, so this threshold is about the absence of an edge on
  // top of that, not about the step being invisible.
  const ratio = during / base
  record('pitch jumped -12 to +12', 'slew vs steady', `${ratio.toFixed(2)}x`, '< 6.00x', ratio < 6)
}

/* ── 4. seek lands where it was asked to ───────────────────── */
{
  const src = chirp(10, 200, 2000)
  // 200 Hz rising to 2000 Hz over ten seconds, so the instantaneous frequency
  // at five seconds is 1100 and at two seconds is 560. Neutral settings, so
  // the output frequency should equal the source frequency exactly.
  let done = false
  const flat = run(src, 6, (w, t) => {
    w.setTempo(1); w.setPitchSemitones(0)
    if (!done && t >= 2) { w.seekSeconds(5, SR); done = true }
  })

  const at = Math.floor(2 * SR)
  // Skip the first 512 samples: the accumulator is legitimately empty and
  // filling, and that ramp is not what this is testing.
  const hz = estimateHz(flat, at + 512, 4096)
  const wanted = 200 + ((2000 - 200) / 10) * 5
  const stale = 200 + ((2000 - 200) / 10) * 2
  const errNew = Math.abs(hz - wanted)
  const errOld = Math.abs(hz - stale)
  record('seek to 5s', 'frequency after seek', `${hz.toFixed(0)} Hz`, `${wanted.toFixed(0)} Hz`,
    errNew < 90 && errNew < errOld, `stale position would read ${stale.toFixed(0)} Hz`)
}

/* ── 5. seek does not produce an edge ──────────────────────── */
{
  const src = chirp(10, 200, 2000)
  const base = maxSlew(run(src, 4, (w) => { w.setTempo(1); w.setPitchSemitones(0) }), SR, 3 * SR)
  let done = false
  const flat = run(src, 6, (w, t) => {
    w.setTempo(1); w.setPitchSemitones(0)
    if (!done && t >= 2) { w.seekSeconds(5, SR); done = true }
  })
  const at = Math.floor(2 * SR)
  const during = maxSlew(flat, at, at + 2048)
  const ratio = during / base
  record('seek discontinuity', 'slew vs steady', `${ratio.toFixed(2)}x`, '< 2.50x', ratio < 2.5)
}

/* ── 6. nothing anywhere in the range clips ────────────────── */
{
  const src = steady(440, 8, 0.7)
  let worst = 0
  for (const [tempo, semi] of [[1, 0], [0.5, -12], [1.5, 12], [0.75, 7], [1.25, -7]]) {
    const flat = run(src, 4, (w) => { w.setTempo(tempo); w.setPitchSemitones(semi) })
    for (let i = 0; i < flat.length; i++) {
      const a = Math.abs(flat[i])
      if (a > worst) worst = a
    }
  }
  record('five settings', 'peak level', worst.toFixed(3), '< 1.000', worst < 1)
}

console.table(rows)
if (failed) {
  console.error(`\n${failed} discontinuity check(s) failed.`)
  process.exit(1)
}
console.log('\nno click at either crossing, and a seek lands where it was asked to.')
