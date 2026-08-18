import { Wsola } from './wsola'

/**
 * The AudioWorklet runs in its own global scope with no access to the bundle,
 * so the processor cannot import Wsola. Rather than keep a second copy of the
 * DSP in `public/`, the class is stringified and concatenated into the worklet
 * source at runtime.
 *
 * One source of truth: the offline test and the browser run identical code.
 * The only requirement is that Wsola stays self-contained, with no imports and
 * no closure over module scope.
 */
export const PROCESSOR_NAME = 'vibe-processor'

function source(): string {
  // Bound to a name explicitly. Bundlers emit the class as an anonymous
  // expression, so pasting toString() straight in produces `class { ... }`,
  // which is a syntax error and takes the whole worklet down with it.
  return `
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
}

let cached: string | null = null

/** Object URL for the worklet module. Built once per page. */
export function workletUrl(): string {
  if (!cached) {
    cached = URL.createObjectURL(new Blob([source()], { type: 'application/javascript' }))
  }
  return cached
}
