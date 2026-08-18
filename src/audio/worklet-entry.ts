/**
 * The AudioWorklet module, as a real module.
 *
 * This used to be a template string: the Wsola class was stringified with
 * toString() and concatenated into a Blob at runtime. That works right up
 * until the bundler stops emitting native class fields. At the production
 * target esbuild rewrites `N` into `__publicField(this, "N")` and hoists
 * __publicField to module scope, where toString() cannot see it. The worklet
 * then loaded, parsed, and threw ReferenceError the moment it constructed the
 * processor, which killed it silently: no console error the page could catch,
 * no audio, and a transport that still showed itself as playing.
 *
 * Nothing about that was visible in development, because the dev target keeps
 * class fields native, and it was invisible from disk too, because a file://
 * page cannot load a worklet at all and takes the ScriptProcessor path.
 *
 * Bundling this file properly removes the whole failure mode. The helper, if
 * the target still needs one, is emitted inside the same file as the class
 * that uses it. There is still exactly one copy of the DSP: this imports it.
 */
import { Wsola } from './wsola'
import { PROCESSOR_NAME } from './processor-name'

declare const sampleRate: number
declare const registerProcessor: (name: string, ctor: unknown) => void
declare const AudioWorkletProcessor: {
  new (): { readonly port: MessagePort }
}

type LoadMessage =
  | { type: 'load'; channels: Float32Array[] }
  | { type: 'tempo' | 'pitch'; value: number }
  | { type: 'play' | 'pause' }
  | { type: 'seek'; seconds: number }

class VibeProcessor extends AudioWorkletProcessor {
  private w = new Wsola()
  private playing = false
  private loaded = false
  private tick = 0

  constructor() {
    super()
    this.port.onmessage = (e: MessageEvent<LoadMessage>) => {
      const m = e.data
      switch (m.type) {
        case 'load':
          this.w.setSource(m.channels)
          this.loaded = true
          this.playing = false
          break
        case 'tempo': this.w.setTempo(m.value); break
        case 'pitch': this.w.setPitchSemitones(m.value); break
        case 'play': if (this.loaded) this.playing = true; break
        case 'pause': this.playing = false; break
        case 'seek': this.w.seekSeconds(m.seconds, sampleRate); break
      }
    }
  }

  process(_inputs: Float32Array[][], outputs: Float32Array[][]): boolean {
    const out = outputs[0]
    if (!out || out.length === 0) return true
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

registerProcessor(PROCESSOR_NAME, VibeProcessor)
