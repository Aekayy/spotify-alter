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
   * Band-limited copy of the accumulator, and how far it has been filled.
   *
   * Resampling reads the accumulator with a step of rho. Above 1 that is
   * decimation, and anything in the source above Nyquist/rho folds back down
   * as inharmonic rubbish, which is the harshness heard when pitch and speed
   * were both pushed up. Filtering has to happen before the read, not after,
   * because once content has folded it is indistinguishable from signal.
   */
  private accLP: Float32Array[] = []
  private lpPos = 0
  /**
   * Direct form I state: two stages per channel, flattened as [ch * 2 + stage].
   *
   * Two cascaded biquads rather than one. A single second order section rolls
   * off at 12 dB per octave, which still let a quarter of the folded energy
   * through at plus twelve semitones. Four poles takes that to a twentieth,
   * for one more multiply-add per sample.
   */
  private lpX1: number[] = []
  private lpX2: number[] = []
  private lpY1: number[] = []
  private lpY2: number[] = []
  private lpCoef = { b0: 1, b1: 0, b2: 0, a1: 0, a2: 0 }
  private lpFor = -1
  private static readonly LP_STAGES = 2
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
    this.accLP = channels.map(() => new Float32Array(this.N * 4))
    this.lpPos = 0
    const slots = channels.length * Wsola.LP_STAGES
    this.lpX1 = new Array(slots).fill(0)
    this.lpX2 = new Array(slots).fill(0)
    this.lpY1 = new Array(slots).fill(0)
    this.lpY2 = new Array(slots).fill(0)
    this.lpFor = -1
    this.pos = 0
    this.outPos = 0
    this.writePos = 0
    this.prevStart = 0
    this.tempo = this.tempoTarget
    this.rho = this.rhoTarget
  }

  /**
   * Second order lowpass, recomputed when the resample ratio moves.
   *
   * The corner tracks Nyquist divided by the read step, with a little margin,
   * so the filter opens right up when nothing is being pitched up and closes
   * exactly as far as decimation requires when it is. At rho of 1 the corner
   * sits near 0.45 of the sample rate and the filter is inaudible, which is
   * why it can be left permanently in circuit rather than switched in and out
   * mid-note.
   */
  private setLowpass(rho: number): void {
    const q = Math.round(rho * 1000) / 1000
    if (q === this.lpFor) return
    this.lpFor = q

    const f0 = 0.45 / Math.max(1, rho)
    const w0 = 2 * Math.PI * f0
    const cw = Math.cos(w0)
    const alpha = Math.sin(w0) / (2 * 0.7071067811865476)
    const a0 = 1 + alpha
    this.lpCoef = {
      b0: ((1 - cw) / 2) / a0,
      b1: (1 - cw) / a0,
      b2: ((1 - cw) / 2) / a0,
      a1: (-2 * cw) / a0,
      a2: (1 - alpha) / a0,
    }
  }

  /**
   * Bring the band-limited copy up to the last settled sample.
   *
   * A position stops changing once the write cursor has passed it, because
   * every later grain is added at or after the cursor. So everything below
   * writePos is final and safe to filter exactly once.
   */
  private advanceFilter(): void {
    // Below unity the read step interpolates rather than decimates, so nothing
    // can fold and there is nothing to guard against. Filtering anyway would
    // only throw away the top of the band, which is the very thing that made
    // slowing a track down sound muffled. Measured at a 15 kHz probe taken
    // down four semitones: 79% retained with the filter in circuit, 93%
    // without it.
    if (this.rho <= 1) {
      for (let c = 0; c < this.acc.length; c++) {
        const src = this.acc[c]
        const dst = this.accLP[c]
        for (let i = this.lpPos; i < this.writePos; i++) dst[i] = src[i]
        // Track the tail so the filter re-engages from the signal it is about
        // to continue, rather than from silence.
        const last = this.writePos - 1
        if (last >= 0) {
          const prev = last > 0 ? src[last - 1] : src[last]
          for (let s = 0; s < Wsola.LP_STAGES; s++) {
            const k = c * Wsola.LP_STAGES + s
            this.lpX1[k] = this.lpY1[k] = src[last]
            this.lpX2[k] = this.lpY2[k] = prev
          }
        }
      }
      this.lpPos = this.writePos
      return
    }

    const { b0, b1, b2, a1, a2 } = this.lpCoef
    for (let c = 0; c < this.acc.length; c++) {
      const src = this.acc[c]
      const dst = this.accLP[c]
      for (let s = 0; s < Wsola.LP_STAGES; s++) {
        const k = c * Wsola.LP_STAGES + s
        let x1 = this.lpX1[k], x2 = this.lpX2[k]
        let y1 = this.lpY1[k], y2 = this.lpY2[k]
        // first stage reads the raw accumulator, the second reads the first
        const from = s === 0 ? src : dst
        for (let i = this.lpPos; i < this.writePos; i++) {
          const x0 = from[i]
          const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
          dst[i] = y0
          x2 = x1; x1 = x0
          y2 = y1; y1 = y0
        }
        this.lpX1[k] = x1; this.lpX2[k] = x2
        this.lpY1[k] = y1; this.lpY2[k] = y2
      }
    }
    this.lpPos = this.writePos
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
    // The band-limited copy is indexed the same way, so it slides with it.
    for (const lp of this.accLP) {
      lp.copyWithin(0, this.Hs)
      lp.fill(0, lp.length - this.Hs)
    }
    this.writePos -= this.Hs
    this.outPos -= this.Hs
    this.lpPos = Math.max(0, this.lpPos - this.Hs)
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
      // Two samples of headroom rather than one: the interpolator below reads
      // one either side of the pair it sits between.
      while (this.outPos + 2 >= this.writePos) {
        if (this.finished) {
          for (let c = 0; c < nch; c++) out[c].fill(0, n)
          return false
        }
        // slide before writing so the accumulator stays bounded
        while (this.outPos >= this.Hs) this.consumeHop()
        this.pushGrain()
        this.setLowpass(this.rho)
        this.advanceFilter()
      }

      const i = this.outPos | 0
      const t = this.outPos - i
      for (let c = 0; c < nch; c++) {
        const a = this.accLP[Math.min(c, this.accLP.length - 1)]

        // Catmull-Rom rather than a straight line between neighbours. Linear
        // interpolation is a crude lowpass whose severity depends on where
        // the fractional position falls, so it both dulls the top end and
        // modulates it as the position drifts. That is what made slowing a
        // track down sound like a blanket over the speaker. A cubic fit
        // through four points tracks the waveform far more closely and costs
        // a handful of multiplies.
        const p0 = i > 0 ? a[i - 1] : a[i]
        const p1 = a[i]
        const p2 = a[i + 1]
        const p3 = a[i + 2]

        const c0 = p1
        const c1 = 0.5 * (p2 - p0)
        const c2 = p0 - 2.5 * p1 + 2 * p2 - 0.5 * p3
        const c3 = 0.5 * (p3 - p0) + 1.5 * (p1 - p2)
        out[c][n] = ((c3 * t + c2) * t + c1) * t + c0
      }
      this.outPos += this.rho
    }
    return true
  }
}
