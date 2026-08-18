/**
 * WSOLA time-stretch plus resampling, giving genuinely independent tempo and
 * pitch. This is the same decomposition BASS_FX exposes as BASS_ATTRIB_TEMPO
 * and BASS_ATTRIB_TEMPO_PITCH, and that SoundTouch implements underneath it.
 *
 * The maths, because getting it backwards is the easy mistake:
 *
 *   resampling by rho      -> pitch x rho,   speed x rho
 *   time-stretch by tau    -> pitch unchanged, speed x 1/tau
 *
 * Stretch first, then resample, and the two compose:
 *
 *   pitch = rho
 *   speed = rho / tau        so for a wanted speed s,  tau = rho / s
 *
 * So pitch is set entirely by the resample ratio and tempo entirely by the
 * stretch factor. Moving one cannot move the other, which is the guarantee
 * this class exists to provide.
 *
 * WSOLA rather than plain overlap-add: before each grain is mixed in, the
 * source position is searched within a small window for the offset that best
 * correlates with what has already been written. Skipping that search is what
 * makes granular pitch shifting warble.
 *
 * Deliberately self-contained, with no imports and no closure over anything.
 * The class is stringified into an AudioWorklet at runtime, and it is imported
 * directly by the offline test, so both run identical code.
 */
export class Wsola {
  /** grain length in samples */
  private readonly N: number
  /** synthesis hop; N/2 with a Hann window sums to unity */
  private readonly Hs: number
  /** +/- search range for the correlation match */
  private readonly search: number
  private readonly window: Float32Array

  /** source channels */
  private chans: Float32Array[] = []
  /** fractional read position in the source, in samples */
  private pos = 0
  /** overlap-add accumulator, one per channel */
  private acc: Float32Array[] = []
  /**
   * Where the next grain starts inside `acc`. Everything before it has had all
   * the contributions it is going to get, so it is also the point up to which
   * the accumulator can be read.
   */
  private writePos = 0
  /** fractional read cursor into `acc`, used for the resample stage */
  private outPos = 0

  private tempo = 1
  private rho = 1

  constructor(grain = 1024, search = 220) {
    this.N = grain
    this.Hs = grain >> 1
    this.search = search
    this.window = new Float32Array(grain)
    for (let i = 0; i < grain; i++) {
      this.window[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / grain)
    }
  }

  setSource(channels: Float32Array[]): void {
    this.chans = channels
    this.acc = channels.map(() => new Float32Array(this.N * 4))
    this.pos = 0
    this.outPos = 0
    this.writePos = 0
  }

  /** 1 = original tempo. Does not affect pitch. */
  setTempo(t: number): void { this.tempo = Math.max(0.25, Math.min(4, t)) }

  /** Semitones. Does not affect tempo. */
  setPitchSemitones(semi: number): void {
    this.rho = Math.pow(2, Math.max(-24, Math.min(24, semi)) / 12)
  }

  /** Source position in seconds, for the transport display. */
  positionSeconds(sampleRate: number): number { return this.pos / sampleRate }

  seekSeconds(sec: number, sampleRate: number): void {
    this.pos = Math.max(0, sec * sampleRate)
    this.outPos = 0
    this.writePos = 0
    for (const a of this.acc) a.fill(0)
  }

  get finished(): boolean {
    return this.chans.length > 0 && this.pos >= this.chans[0].length
  }

  /**
   * Find the offset within +/- search of `cand` whose samples best match what
   * is already sitting in the accumulator at the join point. Normalised cross
   * correlation on the first channel only; the others follow it so the stereo
   * image cannot drift apart.
   */
  private bestOffset(cand: number): number {
    if (this.search <= 0 || this.writePos === 0) return cand
    const src = this.chans[0]
    const ref = this.acc[0]
    const base = this.writePos
    const L = 256
    let best = cand
    let bestScore = -Infinity
    for (let d = -this.search; d <= this.search; d += 4) {
      const p = cand + d
      if (p < 0 || p + L >= src.length) continue
      let dot = 0
      let energy = 1e-9
      for (let i = 0; i < L; i += 2) {
        const s = src[(p + i) | 0]
        dot += s * ref[base + i]
        energy += s * s
      }
      const score = dot / Math.sqrt(energy)
      if (score > bestScore) { bestScore = score; best = p }
    }
    return best
  }

  /** Mix one grain into the accumulator and advance the source cursor. */
  private pushGrain(): void {
    const nch = this.chans.length
    if (nch === 0) return
    const len = this.chans[0].length

    // tau = rho / tempo, and the analysis hop is the synthesis hop over tau
    const tau = this.rho / this.tempo
    const Ha = this.Hs / tau

    const start = this.bestOffset(this.pos | 0)

    // Each grain is mixed in one synthesis hop further along than the last.
    // Writing them all at the same offset is not overlap-add, it is just
    // summing windows on top of each other.
    const at = this.writePos
    for (let c = 0; c < nch; c++) {
      const src = this.chans[c]
      const acc = this.acc[c]
      for (let i = 0; i < this.N; i++) {
        const s = start + i
        acc[at + i] += (s >= 0 && s < len ? src[s] : 0) * this.window[i]
      }
    }
    this.writePos += this.Hs
    this.pos += Ha
  }

  /** Slide the window left by one hop once the head has been read. */
  private consumeHop(): void {
    for (const acc of this.acc) {
      acc.copyWithin(0, this.Hs)
      acc.fill(0, acc.length - this.Hs)
    }
    this.writePos -= this.Hs
    this.outPos -= this.Hs
  }

  /**
   * Fill `out` with the next block. Reads the stretched accumulator with a
   * step of rho, which is the resample stage that sets pitch.
   */
  process(out: Float32Array[], frames: number): boolean {
    const nch = out.length
    if (this.chans.length === 0) {
      for (let c = 0; c < nch; c++) out[c].fill(0)
      return false
    }

    for (let n = 0; n < frames; n++) {
      while (this.outPos + 1 >= this.writePos) {
        if (this.finished) {
          for (let c = 0; c < nch; c++) out[c].fill(0, n)
          return false
        }
        // slide before writing so the accumulator stays bounded
        while (this.outPos >= this.Hs) this.consumeHop()
        this.pushGrain()
      }

      const i = this.outPos | 0
      const frac = this.outPos - i
      for (let c = 0; c < nch; c++) {
        const acc = this.acc[Math.min(c, this.acc.length - 1)]
        out[c][n] = acc[i] * (1 - frac) + acc[i + 1] * frac
      }
      this.outPos += this.rho
    }
    return true
  }
}
