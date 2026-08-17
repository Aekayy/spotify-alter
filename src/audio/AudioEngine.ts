import { PitchShifter } from './PitchShifter'
import { createImpulseResponse } from './reverb'
import { EQ_BANDS, type VibeSettings } from './types'

/**
 * AudioEngine — the whole signal path for a customised playback.
 *
 *   <audio> ─ MediaElementSource ─┬─ bypass ─────────────┬─ EQ×5 ─┬─ dry ──┬─ master ─ analyser ─ out
 *                                 └─ PitchShifter ───────┘        └─ conv ─ wet ─┘
 *
 * Speed is handled on the element itself (playbackRate + preservesPitch), not
 * in the graph — browsers ship a good time-stretcher and there is no reason to
 * reimplement it. Pitch is handled in the graph because they ship nothing.
 *
 * The bypass path exists because a granular shifter is never perfectly
 * transparent at unity. At pitch === 0 we route around it entirely, so an
 * untouched track is bit-identical to the original.
 */
export class AudioEngine {
  private ctx: AudioContext
  private el: HTMLAudioElement
  private source: MediaElementAudioSourceNode
  private shifter: PitchShifter
  private bypass: GainNode
  private shifted: GainNode
  private filters: BiquadFilterNode[]
  private dry: GainNode
  private wet: GainNode
  private convolver: ConvolverNode
  private master: GainNode
  readonly analyser: AnalyserNode

  private disposed = false

  constructor(el: HTMLAudioElement) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    this.ctx = new Ctor()
    this.el = el
    this.el.crossOrigin = 'anonymous'

    this.source = this.ctx.createMediaElementSource(el)

    this.shifter = new PitchShifter(this.ctx)
    this.bypass = this.ctx.createGain()
    this.shifted = this.ctx.createGain()
    this.bypass.gain.value = 1
    this.shifted.gain.value = 0

    this.filters = EQ_BANDS.map((band) => {
      const f = this.ctx.createBiquadFilter()
      f.type = band.type
      f.frequency.value = band.hz
      f.Q.value = band.type === 'peaking' ? 1.0 : 0.7
      f.gain.value = 0
      return f
    })

    this.convolver = this.ctx.createConvolver()
    this.convolver.buffer = createImpulseResponse(this.ctx)
    this.dry = this.ctx.createGain()
    this.wet = this.ctx.createGain()
    this.dry.gain.value = 1
    this.wet.gain.value = 0

    this.master = this.ctx.createGain()
    this.master.gain.value = 0.9

    this.analyser = this.ctx.createAnalyser()
    this.analyser.fftSize = 512
    this.analyser.smoothingTimeConstant = 0.82

    // wire: source splits into bypass + shifter, recombines into the EQ chain
    this.source.connect(this.bypass)
    this.source.connect(this.shifter.input)
    this.shifter.output.connect(this.shifted)

    const eqIn = this.filters[0]
    this.bypass.connect(eqIn)
    this.shifted.connect(eqIn)
    for (let i = 0; i < this.filters.length - 1; i++) {
      this.filters[i].connect(this.filters[i + 1])
    }
    const eqOut = this.filters[this.filters.length - 1]

    eqOut.connect(this.dry)
    eqOut.connect(this.convolver)
    this.convolver.connect(this.wet)
    this.dry.connect(this.master)
    this.wet.connect(this.master)

    this.master.connect(this.analyser)
    this.analyser.connect(this.ctx.destination)
  }

  get state(): AudioContextState { return this.ctx.state }

  /** Browsers suspend contexts until a gesture. Call from a click handler. */
  async resume(): Promise<void> {
    if (this.disposed) return
    if (this.ctx.state !== 'running') await this.ctx.resume()
    this.shifter.start()
  }

  apply(v: VibeSettings): void {
    if (this.disposed) return
    const now = this.ctx.currentTime
    const ramp = 0.04 // short glide keeps slider drags from zippering

    // ── speed: on the element, pitch-preserved
    const rate = Math.max(0.5, Math.min(1.5, v.speed))
    this.el.playbackRate = rate
    // preservesPitch is the standard; the prefixed forms are still needed on
    // older WebKit, and TS does not know about them.
    const anyEl = this.el as HTMLAudioElement & {
      mozPreservesPitch?: boolean; webkitPreservesPitch?: boolean
    }
    anyEl.preservesPitch = true
    anyEl.mozPreservesPitch = true
    anyEl.webkitPreservesPitch = true

    // ── pitch: graph, with bypass at unity
    const wantShift = v.pitch !== 0
    this.shifter.setPitch(v.pitch)
    this.bypass.gain.setTargetAtTime(wantShift ? 0 : 1, now, ramp)
    this.shifted.gain.setTargetAtTime(wantShift ? 1 : 0, now, ramp)

    // ── EQ
    v.eq.forEach((gain, i) => {
      const f = this.filters[i]
      if (f) f.gain.setTargetAtTime(Math.max(-12, Math.min(12, gain)), now, ramp)
    })

    // ── reverb, equal-power so total loudness stays put
    const wet = Math.max(0, Math.min(1, v.reverb))
    this.wet.gain.setTargetAtTime(Math.sin((wet * Math.PI) / 2) * 0.85, now, ramp)
    this.dry.gain.setTargetAtTime(Math.cos((wet * Math.PI) / 2), now, ramp)
  }

  /** Peak-normalised spectrum, 0..1, for the visualiser. */
  spectrum(out: Uint8Array): Uint8Array {
    this.analyser.getByteFrequencyData(out)
    return out
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.shifter.dispose()
    try { this.source.disconnect() } catch { /* noop */ }
    void this.ctx.close()
  }
}
