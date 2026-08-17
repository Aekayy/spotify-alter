/**
 * Procedurally generated impulse response.
 *
 * Shipping a real convolution IR would mean shipping a licensed .wav. This
 * synthesises an exponentially-decaying noise burst instead — the standard
 * cheap plate approximation. It is generated once and cached per context.
 */
export function createImpulseResponse(
  ctx: BaseAudioContext,
  seconds = 2.4,
  decay = 3.2,
): AudioBuffer {
  const sr = ctx.sampleRate
  const length = Math.max(1, Math.floor(seconds * sr))
  const ir = ctx.createBuffer(2, length, sr)

  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch)
    for (let i = 0; i < length; i++) {
      const t = i / length
      // slight L/R decorrelation so the tail is stereo rather than mono-in-both
      const jitter = ch === 0 ? 1 : 0.94
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay * jitter)
    }
    // short fade-in avoids a click on the first sample of the tail
    const pre = Math.floor(0.008 * sr)
    for (let i = 0; i < pre; i++) data[i] *= i / pre
  }
  return ir
}
