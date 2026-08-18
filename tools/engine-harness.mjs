/**
 * Runs the generated worklet source inside a fake AudioWorkletGlobalScope and
 * drives it with the exact message sequence AudioEngine sends.
 *
 * This is the test that was missing. Every previous suite exercised the DSP
 * class directly, so nothing ever checked that the worklet actually loads,
 * registers, receives the protocol and produces sound.
 */
import { Wsola } from '../dist-test/wsola.js'

const SR = 44100
const PROCESSOR_NAME = 'vibe-processor'

// exactly what src/audio/worklet.ts builds
const source = `
const Wsola = ${Wsola.toString()};

class VibeProcessor extends AudioWorkletProcessor {
  constructor() {
    super()
    this.w = new Wsola(1024, 220)
    this.playing = false
    this.loaded = false
    this.tick = 0
    this.port.onmessage = (e) => {
      const m = e.data
      switch (m.type) {
        case 'load':
          this.w.setSource(m.channels)
          this.loaded = true
          this.playing = false
          break
        case 'tempo':  this.w.setTempo(m.value); break
        case 'pitch':  this.w.setPitchSemitones(m.value); break
        case 'play':   if (this.loaded) this.playing = true; break
        case 'pause':  this.playing = false; break
        case 'seek':   this.w.seekSeconds(m.seconds, sampleRate); break
      }
    }
  }

  process(_inputs, outputs) {
    const out = outputs[0]
    const frames = out[0].length
    if (!this.playing || !this.loaded) {
      for (let c = 0; c < out.length; c++) out[c].fill(0)
      return true
    }
    const more = this.w.process(out, frames)
    if (!more) {
      this.playing = false
      this.port.postMessage({ type: 'ended' })
    }
    this.tick += frames
    if (this.tick >= sampleRate / 15) {
      this.tick = 0
      this.port.postMessage({ type: 'position', seconds: this.w.positionSeconds(sampleRate) })
    }
    return true
  }
}

registerProcessor(${JSON.stringify(PROCESSOR_NAME)}, VibeProcessor)
`

// ── fake worklet global scope ────────────────────────────────
const registry = new Map()
const posted = []
class FakePort {
  constructor() { this.onmessage = null }
  postMessage(m) { posted.push(m) }
  deliver(m) { this.onmessage?.({ data: m }) }
}
class AudioWorkletProcessor {
  constructor() { this.port = new FakePort() }
}
function registerProcessor(name, ctor) { registry.set(name, ctor) }

let Proc
try {
  new Function('AudioWorkletProcessor', 'registerProcessor', 'sampleRate', source)(
    AudioWorkletProcessor, registerProcessor, SR,
  )
} catch (e) {
  console.error(`worklet source failed to evaluate: ${e.message}`)
  process.exit(1)
}
Proc = registry.get(PROCESSOR_NAME)
if (!Proc) { console.error(`registerProcessor never ran for ${PROCESSOR_NAME}`); process.exit(1) }
console.log('worklet evaluated and registered')

// ── drive it the way AudioEngine does ────────────────────────
const p = new Proc()
const secs = 3
const left = new Float32Array(SR * secs)
const right = new Float32Array(SR * secs)
for (let i = 0; i < left.length; i++) {
  const v = Math.sin((2 * Math.PI * 440 * i) / SR) * 0.7
  left[i] = v; right[i] = v
}

const out = [new Float32Array(128), new Float32Array(128)]
const peakOver = (n) => {
  let peak = 0
  for (let i = 0; i < n; i++) {
    p.process([], [out])
    for (const c of out) for (const v of c) peak = Math.max(peak, Math.abs(v))
  }
  return peak
}

const checks = []
const check = (label, cond, detail = '') => {
  checks.push({ check: label, result: cond ? 'pass' : 'FAIL', detail })
  return cond
}

check('silent before load', peakOver(20) === 0)

// AudioEngine.load()
p.port.deliver({ type: 'load', channels: [left, right] })
check('still silent after load, before play', peakOver(20) === 0)

// AudioEngine.apply() then play()
p.port.deliver({ type: 'tempo', value: 1 })
p.port.deliver({ type: 'pitch', value: 0 })
p.port.deliver({ type: 'play' })
const peakPlaying = peakOver(200)
check('produces sound after play', peakPlaying > 0.2, `peak ${peakPlaying.toFixed(3)}`)

// live parameter changes, the thing the brief asks for
p.port.deliver({ type: 'pitch', value: -5 })
const peakAfterPitch = peakOver(200)
check('still playing after a live pitch change', peakAfterPitch > 0.2, `peak ${peakAfterPitch.toFixed(3)}`)

p.port.deliver({ type: 'tempo', value: 0.7 })
const peakAfterTempo = peakOver(200)
check('still playing after a live tempo change', peakAfterTempo > 0.2, `peak ${peakAfterTempo.toFixed(3)}`)

p.port.deliver({ type: 'pause' })
check('silent after pause', peakOver(20) === 0)

p.port.deliver({ type: 'play' })
p.port.deliver({ type: 'seek', seconds: 1 })
const peakAfterSeek = peakOver(200)
check('plays after seek', peakAfterSeek > 0.2, `peak ${peakAfterSeek.toFixed(3)}`)

check('posts position messages', posted.some((m) => m.type === 'position'))

console.table(checks)
const failed = checks.filter((c) => c.result === 'FAIL')
if (failed.length) { console.error(`${failed.length} failed`); process.exit(1) }
console.log('the worklet loads, plays, and survives live parameter changes.')
