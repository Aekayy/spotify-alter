/**
 * PitchShifter — granular (delay-line) pitch shifting.
 *
 * Why this exists: the Web Audio API gives you time-stretching for free via
 * HTMLMediaElement.preservesPitch, but it gives you no pitch control at all.
 * To move pitch *independently* of speed we run a classic two-tap crossfading
 * delay shifter:
 *
 *   in ──┬── delayA ── gainA ──┬── out
 *        └── delayB ── gainB ──┘
 *
 * Each delay's delayTime is swept by a looping ramp buffer. A linearly
 * changing delay resamples the signal, which transposes it. The ramp has to
 * reset eventually, and that reset is a discontinuity — so two taps run half a
 * period apart and equal-power crossfade between them, hiding each reset
 * behind the other tap.
 *
 * Trade-off: this is granular, so sustained material picks up a faint warble
 * at large intervals. That is characteristic of the effect, not a defect, and
 * it is the same artefact the "slowed + reverb" genre is built on. Above about
 * ±7 semitones it becomes obvious, which is why the UI clamps to ±12 and the
 * presets stay inside ±5.
 */

const ACTIVE_TIME = 0.12   // seconds each tap is the dominant one
const FADE_TIME = 0.06     // equal-power crossfade window

function createFadeBuffer(ctx: BaseAudioContext, activeTime: number, fadeTime: number): AudioBuffer {
  const sr = ctx.sampleRate
  const length1 = Math.floor(activeTime * sr)
  const length2 = Math.floor((activeTime - 2 * fadeTime) * sr)
  const length = length1 + length2
  const buffer = ctx.createBuffer(1, length, sr)
  const p = buffer.getChannelData(0)

  const fadeLength = Math.floor(fadeTime * sr)
  const fadeIndex1 = fadeLength
  const fadeIndex2 = length1 - fadeLength

  for (let i = 0; i < length1; i++) {
    let v: number
    if (i < fadeIndex1) v = Math.sqrt(i / fadeLength)
    else if (i >= fadeIndex2) v = Math.sqrt(1 - (i - fadeIndex2) / fadeLength)
    else v = 1
    p[i] = v
  }
  for (let i = length1; i < length; i++) p[i] = 0
  return buffer
}

function createDelayTimeBuffer(
  ctx: BaseAudioContext, activeTime: number, fadeTime: number, shiftUp: boolean,
): AudioBuffer {
  const sr = ctx.sampleRate
  const length1 = Math.floor(activeTime * sr)
  const length2 = Math.floor((activeTime - 2 * fadeTime) * sr)
  const length = length1 + length2
  const buffer = ctx.createBuffer(1, length, sr)
  const p = buffer.getChannelData(0)

  for (let i = 0; i < length1; i++) {
    p[i] = shiftUp ? (length1 - i) / length : i / length1
  }
  for (let i = length1; i < length; i++) p[i] = 0
  return buffer
}

export class PitchShifter {
  readonly input: GainNode
  readonly output: GainNode

  private ctx: BaseAudioContext
  private modGain1: GainNode
  private modGain2: GainNode
  private delay1: DelayNode
  private delay2: DelayNode
  private mod1: AudioBufferSourceNode | null = null
  private mod2: AudioBufferSourceNode | null = null
  private fade1: AudioBufferSourceNode | null = null
  private fade2: AudioBufferSourceNode | null = null
  private mix1: GainNode
  private mix2: GainNode
  private shiftUp = false
  private started = false
  private semitones = 0

  constructor(ctx: BaseAudioContext) {
    this.ctx = ctx
    this.input = ctx.createGain()
    this.output = ctx.createGain()

    this.delay1 = ctx.createDelay(1)
    this.delay2 = ctx.createDelay(1)
    this.mix1 = ctx.createGain()
    this.mix2 = ctx.createGain()
    this.mix1.gain.value = 0
    this.mix2.gain.value = 0

    this.modGain1 = ctx.createGain()
    this.modGain2 = ctx.createGain()

    this.input.connect(this.delay1)
    this.input.connect(this.delay2)
    this.delay1.connect(this.mix1)
    this.delay2.connect(this.mix2)
    this.mix1.connect(this.output)
    this.mix2.connect(this.output)

    this.modGain1.connect(this.delay1.delayTime)
    this.modGain2.connect(this.delay2.delayTime)
  }

  /** Start the modulation sources. Must be called after ctx is running. */
  start(): void {
    if (this.started) return
    this.started = true
    this.rebuildSources()
  }

  private rebuildSources(): void {
    const ctx = this.ctx
    const t = ctx.currentTime + 0.05

    for (const n of [this.mod1, this.mod2, this.fade1, this.fade2]) {
      if (n) { try { n.stop() } catch { /* already stopped */ } n.disconnect() }
    }

    const delayBuf = createDelayTimeBuffer(ctx, ACTIVE_TIME, FADE_TIME, this.shiftUp)
    const fadeBuf = createFadeBuffer(ctx, ACTIVE_TIME, FADE_TIME)

    this.mod1 = ctx.createBufferSource()
    this.mod2 = ctx.createBufferSource()
    this.mod1.buffer = delayBuf
    this.mod2.buffer = delayBuf
    this.mod1.loop = true
    this.mod2.loop = true

    this.fade1 = ctx.createBufferSource()
    this.fade2 = ctx.createBufferSource()
    this.fade1.buffer = fadeBuf
    this.fade2.buffer = fadeBuf
    this.fade1.loop = true
    this.fade2.loop = true

    this.mod1.connect(this.modGain1)
    this.mod2.connect(this.modGain2)
    this.fade1.connect(this.mix1.gain)
    this.fade2.connect(this.mix2.gain)

    // Tap 2 runs exactly half a cycle behind tap 1 — that offset is what
    // lets one tap cover the other's ramp reset.
    const half = ACTIVE_TIME - FADE_TIME
    this.mod1.start(t)
    this.mod2.start(t + half)
    this.fade1.start(t)
    this.fade2.start(t + half)

    this.applyAmount()
  }

  private applyAmount(): void {
    // A linearly swept delay resamples the signal: out = in * (1 - d(delay)/dt).
    // Rearranged, the sweep depth over one window is |1 - ratio| * ACTIVE_TIME.
    //
    // The asymmetry matters. Up an octave (ratio 2) needs a depth of
    // 1.0 * ACTIVE_TIME; down an octave (ratio 0.5) needs only 0.5. Deriving
    // depth from the absolute semitone count instead makes every downward
    // shift about twice as deep as it should be, and at -12 it drives the
    // ratio to zero. Regression-tested in tools/dsp-test.mjs.
    const ratio = Math.pow(2, this.semitones / 12)
    const depth = Math.abs(1 - ratio) * ACTIVE_TIME
    this.modGain1.gain.value = Math.max(0, depth)
    this.modGain2.gain.value = Math.max(0, depth)
  }

  /** @param semitones -12..+12; 0 means unity (host should bypass). */
  setPitch(semitones: number): void {
    const clamped = Math.max(-12, Math.min(12, semitones))
    const dirChanged = clamped >= 0 !== this.shiftUp
    this.semitones = clamped
    this.shiftUp = clamped >= 0
    if (this.started && dirChanged) this.rebuildSources()
    else this.applyAmount()
  }

  dispose(): void {
    for (const n of [this.mod1, this.mod2, this.fade1, this.fade2]) {
      if (n) { try { n.stop() } catch { /* noop */ } n.disconnect() }
    }
    this.input.disconnect()
    this.output.disconnect()
  }
}
