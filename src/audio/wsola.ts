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

  /** source index used by the previous grain, for the similarity target */
  private prevStart = 0
  /** smoothed control values, so a slider drag does not step the audio */
  private tempoTarget = 1
  private rhoTarget = 1

  /**
   * Defaults chosen by measurement, not by feel. Sweeping grain against search
   * over seven tempo and pitch combinations on a chord:
   *
   *   grain 4096, search 512  ->  3.0 % mean off-partial energy
   *   grain 2048, search 512  ->  11.1 %
   *   grain 1024, search 256  ->  35.4 %   (the previous default)
   *
   * 4096 at 44.1 kHz is a 93 ms grain, close to SoundTouch's own 82 ms
   * sequence. Long grains preserve harmonics and smear transients slightly;
   * for music that trade is the right way round.
   */
  constructor(grain = 4096, search = 512) {
    this.N = grain
    // Three quarter overlap rather than half. At Hs = N/2 each output sample
    // is the sum of two grains, so a single bad join is half the signal. At
    // Hs = N/4 it is four, and one imperfect join is much less audible. This
    // is the single biggest quality change on real music.
    this.Hs = grain >> 2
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
    this.prevStart = 0
    this.tempo = this.tempoTarget
    this.rho = this.rhoTarget
  }

  /**
   * 1 = original tempo. Does not affect pitch.
   *
   * Targets are glided toward rather than jumped to. Snapping the analysis hop
   * mid grain leaves the accumulator holding material written at the old rate,
   * which is heard as a tick every time a slider moves.
   */
  setTempo(t: number): void { this.tempoTarget = Math.max(0.25, Math.min(4, t)) }

  /** Semitones. Does not affect tempo. */
  setPitchSemitones(semi: number): void {
    this.rhoTarget = Math.pow(2, Math.max(-24, Math.min(24, semi)) / 12)
  }

  /** One pole glide, run once per grain. Reaches the target in about 40 ms. */
  private glide(): void {
    const k = 0.25
    this.tempo += (this.tempoTarget - this.tempo) * k
    this.rho += (this.rhoTarget - this.rho) * k
    if (Math.abs(this.tempoTarget - this.tempo) < 1e-4) this.tempo = this.tempoTarget
    if (Math.abs(this.rhoTarget - this.rho) < 1e-4) this.rho = this.rhoTarget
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
   * Textbook WSOLA similarity search.
   *
   * The target is the natural continuation of the grain that was just used:
   * the source samples one synthesis hop after it started. The candidate whose
   * samples best match that target is the one that will overlap-add without a
   * phase jump.
   *
   * The previous version correlated against the accumulator instead, which is
   * already windowed and partly summed, so it was matching against a signal
   * that does not exist in the source. That measured as 82 per cent
   * off-partial energy on a chord and is what the distortion was.
   */
  /**
   * Find the source offset whose waveform best continues the previous grain.
   *
   * Measured before optimising: over eight seconds of stereo the whole
   * stretcher costs under two per cent of real time, and a coarse-to-fine
   * search that cut the correlation work by ten times changed that total by
   * nothing at all. The search is not where the time goes, so it stays in the
   * plain, obviously correct form. The one shortcut kept is the unit-stretch
   * case below, which is free.
   */
  private bestOffset(cand: number, hop: number): number {
    const src = this.chans[0]
    const L = Math.min(512, this.Hs * 2)
    if (this.search <= 0 || this.writePos === 0) return cand

    // At unit stretch every grain already lands where it belongs, so there is
    // nothing for the search to improve. This is the state the player sits in
    // whenever the listener is not pulling tempo away from the original.
    if (Math.abs(hop - this.Hs) < 0.5) return cand

    // The window has to cover at least one period of the lowest frequency that
    // matters, otherwise there is no offset to find. Clamping it to half an
    // analysis hop was tried and measured far worse for exactly that reason.
    const span = this.search

    const t0 = this.prevStart + this.Hs
    if (t0 < 0 || t0 + L >= src.length) return cand

    let targetEnergy = 1e-9
    for (let i = 0; i < L; i++) targetEnergy += src[t0 + i] * src[t0 + i]
    const targetNorm = Math.sqrt(targetEnergy)

    let best = cand
    let bestScore = -Infinity
    for (let d = -span; d <= span; d += 2) {
      const p = (cand + d) | 0
      if (p < 0 || p + L >= src.length) continue
      let dot = 0
      let energy = 1e-9
      for (let i = 0; i < L; i++) {
        const s = src[p + i]
        dot += s * src[t0 + i]
        energy += s * s
      }
      // proper normalised cross correlation, so a loud candidate cannot win
      // on volume alone
      const score = dot / (Math.sqrt(energy) * targetNorm)
      if (score > bestScore) { bestScore = score; best = p }
    }
    return best
  }

  /** Mix one grain into the accumulator and advance the source cursor. */
  private pushGrain(): void {
    const nch = this.chans.length
    if (nch === 0) return
    const len = this.chans[0].length

    this.glide()

    // tau = rho / tempo, and the analysis hop is the synthesis hop over tau
    const tau = this.rho / this.tempo
    const Ha = this.Hs / tau

    const start = this.bestOffset(this.pos | 0, Ha)
    this.prevStart = start

    // Hann at three quarter overlap sums to two, so scale the grain down to
    // keep unity gain and stay clear of clipping.
    const norm = (2 * this.Hs) / this.N

    // Each grain is mixed in one synthesis hop further along than the last.
    // Writing them all at the same offset is not overlap-add, it is just
    // summing windows on top of each other.
    const at = this.writePos
    for (let c = 0; c < nch; c++) {
      const src = this.chans[c]
      const acc = this.acc[c]
      for (let i = 0; i < this.N; i++) {
        const s = start + i
        acc[at + i] += (s >= 0 && s < len ? src[s] : 0) * this.window[i] * norm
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
