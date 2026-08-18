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
    let raf = 0

    const tick = () => {
      analyser.getByteFrequencyData(data)
      const step = Math.floor(data.length / bars)
      for (let i = 0; i < children.length; i++) {
        let sum = 0
        for (let j = 0; j < step; j++) sum += data[i * step + j] ?? 0
        const v = sum / step / 255
        children[i].style.transform = `scaleY(${Math.max(0.06, v * 1.35)})`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [analyser, bars])

  return (
    <div ref={ref} className={`flex h-full min-h-16 items-end gap-[3px] ${className}`} aria-hidden="true">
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
