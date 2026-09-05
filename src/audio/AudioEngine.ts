import { createImpulseResponse } from './reverb'
import { Wsola } from './wsola'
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
  /** Set only if neither the worklet nor the fallback could start. */
  failure: string | null = null

  /**
   * Opened from disk, or a browser that refuses the module, means no worklet.
   * A ScriptProcessorNode running the same Wsola on the main thread covers it.
   * Deprecated, but universally supported and it needs no module fetch, which
   * is exactly the constraint on a file:// page.
   */
  private sp: ScriptProcessorNode | null = null
  private spWsola: Wsola | null = null
  private spPlaying = false
  private spTick = 0
  /** Which path is live, for the handoff docs and for debugging. */
  mode: 'worklet' | 'fallback' | 'starting' = 'starting'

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

    // A file:// page has an opaque origin, and Chrome will not load a worklet
    // module into one. Skip straight to the fallback rather than surfacing an
    // error the reader cannot act on.
    const offline = typeof location !== 'undefined' && location.protocol === 'file:'

    this.ready = (offline ? Promise.reject(new Error('file protocol')) : this.ctx.audioWorklet.addModule(workletUrl()))
      .then(() => {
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
        // A processor that throws is removed from the graph and outputs
        // silence for the rest of the page's life. Nothing surfaces: no
        // console error the page can catch, no rejected promise, just a
        // transport that says it is playing and no sound. Switching to the
        // ScriptProcessor here means the worst case is the degraded path
        // rather than a dead one.
        this.node.onprocessorerror = () => {
          if (this.disposed || this.mode === 'fallback') return
          try { this.node?.disconnect() } catch { /* already detached */ }
          this.node = null
          try {
            this.buildFallback()
            this.mode = 'fallback'
            if (this.pending) { this.spWsola?.setSource(this.pending); this.loaded = true }
          } catch {
            this.failure = 'The audio engine stopped unexpectedly. Reload the page to try again.'
          }
        }
        this.node.connect(this.filters[0])
        this.mode = 'worklet'
      })
      .catch(() => {
        if (this.disposed) return
        try {
          this.buildFallback()
          this.mode = 'fallback'
        } catch (e) {
          this.failure = `The audio engine could not start: ${(e as Error)?.message ?? 'unsupported browser'}`
        }
      })
  }

  /**
   * Same DSP, run on the main thread through a ScriptProcessorNode.
   *
   * This path exists only because a page opened from disk cannot load a
   * worklet module. It is worse in a way that has nothing to do with the DSP,
   * which measures under two per cent of real time: the callback shares the
   * main thread with React, with layout, and with the analyser animation, so
   * anything that blocks that thread for longer than one buffer produces a
   * gap in the audio. Dragging a slider is exactly such a moment, which is why
   * moving pitch or speed was the thing that stuttered.
   *
   * The buffer used to be 16384 frames, which is 372 ms of headroom at 44.1
   * kHz. That was the right call against the old similarity search, which
   * spent a quarter of a million multiply-adds per grain and needed every
   * millisecond of slack it could get. The search now costs a tenth of that,
   * so the same safety margin is available at half the size.
   *
   * 8192 frames is 186 ms. Every frame of that is latency between moving a
   * slider and hearing the result, so halving it is the single most noticeable
   * responsiveness change on this path. Measured against the worst case the
   * engine can be put in, a track pitched up twelve semitones and sped up to
   * 1.5, one callback has to produce 8192 output samples, which is about 24
   * grains, and a grain now costs roughly 40 thousand operations. Just under a
   * million operations against a 186 ms deadline is a margin of well over a
   * hundred times, with the main thread doing React work in between.
   *
   * Served over http the worklet is used instead and none of this applies.
   */
  private buildFallback(): void {
    const w = new Wsola()
    this.spWsola = w
    const node = this.ctx.createScriptProcessor(8192, 0, 2)
    node.onaudioprocess = (e) => {
      const out = [e.outputBuffer.getChannelData(0), e.outputBuffer.getChannelData(1)]
      const frames = out[0].length
      if (!this.spPlaying || !this.loaded) { out[0].fill(0); out[1].fill(0); return }
      const more = w.process(out, frames)
      if (!more) { this.spPlaying = false; this.onEnded?.() }
      this.spTick += frames
      if (this.spTick >= this.ctx.sampleRate / 15) {
        this.spTick = 0
        this.onPosition?.(w.positionSeconds(this.ctx.sampleRate))
      }
    }
    node.connect(this.filters[0])
    this.sp = node
  }

  private loaded = false
  /** last decoded track, so a mid-flight fall back is not silent */
  private pending: Float32Array[] | null = null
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
    if (!this.node && !this.spWsola) return
    this.duration = audio.duration
    // copies, because transferring detaches the originals
    const channels = audio.channels.map((c) => new Float32Array(c))
    // Kept so a mid-playback fall back to the ScriptProcessor can pick the
    // track up rather than coming back empty.
    this.pending = audio.channels.map((c) => new Float32Array(c))
    if (this.node) {
      this.node.port.postMessage({ type: 'load', channels }, channels.map((c) => c.buffer))
    } else if (this.spWsola) {
      this.spWsola.setSource(channels)
    }
    this.loaded = true
  }

  play(): void {
    if (this.node) this.node.port.postMessage({ type: 'play' })
    else this.spPlaying = true
  }

  pause(): void {
    if (this.node) this.node.port.postMessage({ type: 'pause' })
    else this.spPlaying = false
  }

  seek(seconds: number): void {
    if (this.node) this.node.port.postMessage({ type: 'seek', seconds })
    else this.spWsola?.seekSeconds(seconds, this.ctx.sampleRate)
  }

  /**
   * Push settings at the graph. Tempo and pitch go to separate parameters of
   * the stretcher and never touch each other.
   */
  apply(v: VibeSettings): void {
    if (this.disposed) return
    const now = this.ctx.currentTime
    const ramp = 0.04

    const tempo = Math.max(0.5, Math.min(1.5, v.speed))
    const pitch = Math.max(-12, Math.min(12, v.pitch))
    if (this.node) {
      this.node.port.postMessage({ type: 'tempo', value: tempo })
      this.node.port.postMessage({ type: 'pitch', value: pitch })
    } else if (this.spWsola) {
      this.spWsola.setTempo(tempo)
      this.spWsola.setPitchSemitones(pitch)
    }

    v.eq.forEach((gain, i) => {
      this.filters[i]?.gain.setTargetAtTime(Math.max(-12, Math.min(12, gain)), now, ramp)
    })

    const wet = Math.max(0, Math.min(1, v.reverb))
    this.wet.gain.setTargetAtTime(Math.sin((wet * Math.PI) / 2) * 0.85, now, ramp)
    this.dry.gain.setTargetAtTime(Math.cos((wet * Math.PI) / 2), now, ramp)
  }

  /**
   * Output level, 0 to 1.
   *
   * Ramped rather than assigned. A gain node's value is read once per sample,
   * so writing it directly steps the waveform at whatever amplitude it happens
   * to be at, which is a click. setTargetAtTime is the same treatment the EQ
   * and the reverb mix already get.
   *
   * 0.9 rather than 1.0 at the top of the range: the stretcher can overshoot
   * slightly on dense material, and the headroom is cheaper than a limiter.
   */
  setVolume(v: number): void {
    if (this.disposed) return
    const level = Math.max(0, Math.min(1, v)) * 0.9
    this.master.gain.setTargetAtTime(level, this.ctx.currentTime, 0.02)
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    try { this.node?.disconnect() } catch { /* noop */ }
    try { if (this.sp) { this.sp.onaudioprocess = null; this.sp.disconnect() } } catch { /* noop */ }
    void this.ctx.close()
  }
}
