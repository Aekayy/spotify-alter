import { useEffect, useRef } from 'react'

/** Live analyser readout. Purely decorative, but it proves the graph is hot. */
export function Spectrum({ analyser, bars = 28, className = '' }: {
  analyser: AnalyserNode | null; bars?: number; className?: string
}) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!analyser || !ref.current) return
    const data = new Uint8Array(analyser.frequencyBinCount)
    const children = Array.from(ref.current.children) as HTMLElement[]
    const last = new Float32Array(children.length).fill(-1)
    let raf = 0
    let prev = 0

    const tick = (now: number) => {
      // Thirty frames a second, not sixty. When the page falls back to a
      // ScriptProcessor the audio is generated on this same thread, so every
      // style write here is time the audio callback does not get. Halving the
      // rate is free visually on something this small and gives that callback
      // room. The redundant-write guard below matters for the same reason:
      // most bars do not change band between frames, and skipping those avoids
      // a style recalculation for each one.
      raf = requestAnimationFrame(tick)
      if (now - prev < 33) return
      prev = now

      analyser.getByteFrequencyData(data)
      const step = Math.floor(data.length / bars)
      for (let i = 0; i < children.length; i++) {
        let sum = 0
        for (let j = 0; j < step; j++) sum += data[i * step + j] ?? 0
        const v = sum / step / 255
        if (Math.abs(v - last[i]) < 0.01) continue
        last[i] = v
        // The gain gives quiet passages some life, but it used to be applied
        // unclamped, so anything loud scaled past 1 and the bars grew straight
        // out of the top of the box. Clamped here, and the container also
        // clips, so a future change to this curve cannot spill either.
        children[i].style.transform = `scaleY(${Math.min(1, Math.max(0.06, v * 1.35))})`
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [analyser, bars])

  return (
    <div ref={ref} className={`flex h-full min-h-16 items-end gap-[3px] overflow-hidden ${className}`} aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => (
        <div
          key={i}
          className="h-full flex-1 origin-bottom rounded-t-[3px] bg-(--color-accent)"
          style={{ transform: 'scaleY(0.06)' }}
        />
      ))}
    </div>
  )
}
