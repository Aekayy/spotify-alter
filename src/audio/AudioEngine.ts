import { createImpulseResponse } from './reverb'
import { EQ_BANDS, type VibeSettings } from './types'
import { PROCESSOR_NAME, workletUrl } from './worklet'

export interface LoadedAudio {
  channels: Float32Array[]
  sampleRate: number
  duration: number
}

/**
 * The playback graph.
 *
 *   AudioWorklet (WSOLA + resample) -> EQ x5 -> dry ---+-> master -> analyser -> out
 *                                              \- conv -> wet -/
 *
 * Audio is decoded to a buffer and pulled by the worklet rather than pushed by
 * a media element. That is the change that makes real independent tempo and
 * pitch possible: a time-stretcher has to consume its input at a rate it
 * chooses, and a live MediaElementSource always delivers at exactly 1x.
 *
 * The two controls map onto BASS_FX's attributes one to one:
 *   tempo    -> BASS_ATTRIB_TEMPO
 *   pitch    -> BASS_ATTRIB_TEMPO_PITCH
 */
export class AudioEngine {
  private ctx: AudioContext
  private node: AudioWorkletNode | null = null
  private filters: BiquadFilterNode[] = []
  private convolver: ConvolverNode
  private dry: GainNode
  private wet: GainNode
  private master: GainNode
  readonly analyser: AnalyserNode

  private ready: Promise<void>
  private disposed = false
  private duration = 0
  /** Set if the worklet module could not be loaded at all. */
  failure: string | null = null

  onPosition: ((seconds: number) => void) | null = null
  onEnded: (() => void) | null = null

  constructor() {
    const Ctor = window.AudioContext
      ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    this.ctx = new Ctor()

    this.filters = EQ_BANDS.map((band) => {
      const f = this.ctx.createBiquadFilter()
      f.type = band.type
      f.frequency.value = band.hz
      f.Q.value = band.type === 'peaking' ? 1.0 : 0.7
      f.gain.value = 0
      return f
    })
    for (let i = 0; i < this.filters.length - 1; i++) this.filters[i].connect(this.filters[i + 1])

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

    const eqOut = this.filters[this.filters.length - 1]
    eqOut.connect(this.dry)
    eqOut.connect(this.convolver)
    this.convolver.connect(this.wet)
    this.dry.connect(this.master)
    this.wet.connect(this.master)
    this.master.connect(this.analyser)
    this.analyser.connect(this.ctx.destination)

    this.ready = this.ctx.audioWorklet.addModule(workletUrl()).catch((e) => {
      this.failure = `The audio engine could not start: ${e?.message ?? 'worklet blocked'}`
      throw e
    }).then(() => {
      if (this.disposed) return
      this.node = new AudioWorkletNode(this.ctx, PROCESSOR_NAME, {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [2],
      })
      this.node.port.onmessage = (e) => {
        const m = e.data as { type: string; seconds?: number }
        if (m.type === 'position' && m.seconds !== undefined) this.onPosition?.(m.seconds)
        if (m.type === 'ended') this.onEnded?.()
      }
      this.node.connect(this.filters[0])
    })
  }

  private loaded = false
  get sampleRate(): number { return this.ctx.sampleRate }
  get trackDuration(): number { return this.duration }
  get hasAudio(): boolean { return this.loaded }

  /**
   * Browsers suspend contexts until a gesture. Call from a click handler.
   *
   * The context is resumed before the worklet module is awaited: doing it the
   * other way round can push resume() past the end of the activation window,
   * and a suspended context never calls process(), which reads as silence with
   * no error anywhere.
   */
  async resume(): Promise<void> {
    if (this.ctx.state !== 'running') {
      try { await this.ctx.resume() } catch { /* no activation yet */ }
    }
    await this.ready
  }

  /** Decode an mp3, m4a, wav or anything else the browser can handle. */
  async decode(data: ArrayBuffer): Promise<LoadedAudio> {
    const buf = await this.ctx.decodeAudioData(data)
    const channels: Float32Array[] = []
    for (let c = 0; c < Math.min(2, buf.numberOfChannels); c++) {
      channels.push(new Float32Array(buf.getChannelData(c)))
    }
    if (channels.length === 1) channels.push(new Float32Array(channels[0]))
    return { channels, sampleRate: buf.sampleRate, duration: buf.duration }
  }

  async load(audio: LoadedAudio): Promise<void> {
    await this.ready
    if (!this.node) return
    this.duration = audio.duration
    // copies, because transferring detaches the originals
    const channels = audio.channels.map((c) => new Float32Array(c))
    this.node.port.postMessage({ type: 'load', channels }, channels.map((c) => c.buffer))
    this.loaded = true
  }

  play(): void { this.node?.port.postMessage({ type: 'play' }) }
  pause(): void { this.node?.port.postMessage({ type: 'pause' }) }
  seek(seconds: number): void { this.node?.port.postMessage({ type: 'seek', seconds }) }

  /**
   * Push settings at the graph. Tempo and pitch go to separate parameters of
   * the stretcher and never touch each other.
   */
  apply(v: VibeSettings): void {
    if (this.disposed) return
    const now = this.ctx.currentTime
    const ramp = 0.04

    this.node?.port.postMessage({ type: 'tempo', value: Math.max(0.5, Math.min(1.5, v.speed)) })
    this.node?.port.postMessage({ type: 'pitch', value: Math.max(-12, Math.min(12, v.pitch)) })

    v.eq.forEach((gain, i) => {
      this.filters[i]?.gain.setTargetAtTime(Math.max(-12, Math.min(12, gain)), now, ramp)
    })

    const wet = Math.max(0, Math.min(1, v.reverb))
    this.wet.gain.setTargetAtTime(Math.sin((wet * Math.PI) / 2) * 0.85, now, ramp)
    this.dry.gain.setTargetAtTime(Math.cos((wet * Math.PI) / 2), now, ramp)
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    try { this.node?.disconnect() } catch { /* noop */ }
    void this.ctx.close()
  }
}
