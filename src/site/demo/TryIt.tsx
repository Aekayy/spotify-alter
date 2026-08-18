import { useMemo, useRef, useState } from 'react'
import { useDemoContext } from './DemoContext'
import { Spectrum } from '@/components/vibe/Spectrum'
import { Cover } from '@/components/ui/Cover'
import { PRESETS } from '@/audio/presets'
import { Close, Pause, Play, Search, Undo } from '@/components/Icons'
import { mmss, signed } from '@/lib/format'
import { cn } from '@/lib/cn'

function Slider({
  label, value, min, max, step, format, onChange,
}: {
  label: string; value: number; min: number; max: number; step: number
  format: (v: number) => string; onChange: (v: number) => void
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-baseline justify-between">
        <span className="t-caption font-semibold uppercase tracking-[0.1em] text-[#a7a7a7]">{label}</span>
        <span className="t-body-sm font-semibold tabular-nums text-white">{format(value)}</span>
      </span>
      <input
        type="range" min={min} max={max} step={step} value={value} aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1 w-full cursor-pointer appearance-none rounded-full bg-[#333333]
                   [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white
                   [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full
                   [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white"
      />
    </label>
  )
}

/**
 * The reference's "Search Bar with Upload" component, doing real work:
 * search the cleared sample library on one side, load a file from the visitor's
 * own device on the other, then a flat control panel underneath.
 */
export function TryIt() {
  const d = useDemoContext()
  const [q, setQ] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)

  const results = useMemo(() => {
    const n = q.trim().toLowerCase()
    if (!n) return d.samples
    return d.samples.filter((t) =>
      t.title.toLowerCase().includes(n) || t.artist.toLowerCase().includes(n) || t.mood.includes(n))
  }, [q, d.samples])

  const pct = d.duration > 0 ? Math.min(1, d.time / d.duration) : 0

  return (
    <section id="try" className="scroll-mt-20 py-16 md:py-[64px]">
      <div className="shell">
        <p className="t-caption mb-4 text-center font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
          Try it
        </p>
        <h2 className="t-heading-sm mx-auto mb-3 max-w-[24ch] text-center text-white">
          Hear it for yourself
        </h2>
        <p className="t-body mx-auto mb-9 max-w-[46ch] text-center text-[#a7a7a7]">
          Eight tracks to play with. Or bring your own. No account, nothing to install.
        </p>

        {/* ── search + upload row ── */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault(); setDragging(false)
            const f = e.dataTransfer?.files?.[0]; if (f) d.pickFile(f)
          }}
          className={cn(
            'mx-auto flex max-w-[760px] flex-col items-stretch gap-3 sm:flex-row sm:items-center',
            dragging && 'rounded-[4px] outline outline-1 outline-[#1ed760]',
          )}
        >
          <div className="relative flex-1">
            <label htmlFor="try-search" className="sr-only">Search the sample library</label>
            <input
              id="try-search" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search by title, artist or mood"
              className="field"
            />
            <Search size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white" />
          </div>
          <span className="t-body-sm hidden shrink-0 px-1 text-[#a7a7a7] sm:block">or</span>
          <input
            ref={inputRef} type="file" className="sr-only"
            accept="audio/*,.mp3,.m4a,.aac,.wav,.flac,.ogg,.opus"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) d.pickFile(f); e.target.value = '' }}
          />
          <button onClick={() => inputRef.current?.click()} className="btn btn-white h-12 shrink-0 px-5">
            Upload your own
          </button>
        </div>

        <p className="t-caption mx-auto mt-3 max-w-[760px] text-center text-[#a7a7a7]">
          Your file stays on your device. Nothing is uploaded.
        </p>

        {d.error && (
          <div className="mx-auto mt-4 flex max-w-[760px] items-start justify-between gap-3 rounded-[4px] bg-[#3a0d12] px-4 py-3">
            <p className="t-body-sm text-[#ff9a9a]">{d.error}</p>
            <button onClick={d.dismissError} aria-label="Dismiss" className="shrink-0 text-[#ff9a9a] hover:text-white">
              <Close size={14} />
            </button>
          </div>
        )}

        {/* ── results ── */}
        <div className="mx-auto mt-10 grid max-w-[1200px] grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {results.map((t) => {
            const on = d.track.id === t.id
            return (
              <button key={t.id} onClick={() => d.pickSample(t.id)} className="group text-left">
                <Cover from={t.cover[0]} to={t.cover[1]} src={t.art} alt={`${t.title} by ${t.artist}`}
                  rounded="xs" className="mb-4 aspect-square w-full" />
                <div className={cn('t-body-sm truncate font-semibold', on ? 'text-[#1ed760]' : 'text-white')}>
                  {t.title}
                </div>
                <div className="t-body-sm truncate text-[#a7a7a7]">{t.artist}</div>
              </button>
            )
          })}
          {results.length === 0 && (
            <p className="t-body-sm col-span-full py-6 text-center text-[#a7a7a7]">
              Nothing matches “{q}”. Try one of your own.
            </p>
          )}
        </div>

        {/* ── control panel ── */}
        <div className="hairline mx-auto mt-10 max-w-[1200px] rounded-[4px] bg-[#181818]">
          <div className="grid lg:grid-cols-[1fr_1px_1fr]">
            <div className="p-6">
              <div className="mb-5 flex items-center gap-4">
                <Cover from={d.track.cover[0]} to={d.track.cover[1]} src={d.track.art}
                  alt={`${d.track.title} by ${d.track.artist}`} rounded="xs" className="h-16 w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="t-body truncate font-semibold text-white">{d.track.title}</div>
                  <div className="t-body-sm truncate text-[#a7a7a7]">{d.track.artist}</div>
                </div>
                <button
                  onClick={d.toggle}
                  disabled={d.loading}
                  aria-label={d.loading ? 'Loading' : d.playing ? 'Pause' : 'Play'}
                  className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-[#121212] disabled:opacity-60"
                >
                  {!d.playing && !d.loading && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-white/40" />}
                  {d.loading
                    ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#121212]/25 border-t-[#121212]" />
                    : d.playing ? <Pause size={19} /> : <Play size={19} className="ml-[2px]" />}
                </button>
              </div>

              <div
                role="slider" tabIndex={0} aria-label="Seek"
                aria-valuemin={0} aria-valuemax={Math.round(d.duration)}
                aria-valuenow={Math.round(d.time)} aria-valuetext={mmss(d.time)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') d.seek(d.time + 5)
                  if (e.key === 'ArrowLeft') d.seek(d.time - 5)
                }}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  d.seek(((e.clientX - r.left) / r.width) * d.duration)
                }}
                className="mb-1 flex h-3 cursor-pointer items-center"
              >
                <div className="h-1 w-full overflow-hidden rounded-full bg-[#333333]">
                  <div className="h-full bg-white" style={{ width: `${pct * 100}%` }} />
                </div>
              </div>
              <div className="t-caption mb-6 flex justify-between tabular-nums text-[#a7a7a7]">
                <span>{mmss(d.time)}</span><span>{mmss(d.duration)}</span>
              </div>

              <div className="h-8 opacity-60"><Spectrum analyser={d.analyser} bars={44} /></div>
            </div>

            <div className="hidden bg-[#282828] lg:block" />

            <div className="border-t border-[#282828] p-6 lg:border-t-0">
              <div className="mb-5 flex gap-2">
                {(['original', 'yours'] as const).map((k) => (
                  <button
                    key={k} onClick={() => d.compare(k)}
                    disabled={k === 'yours' && !d.touched}
                    aria-pressed={d.rendering === k}
                    className={cn('btn flex-1 disabled:opacity-40',
                      d.rendering === k ? 'btn-primary' : 'btn-outline')}
                  >
                    {k === 'original' ? 'Original' : 'Your version'}
                  </button>
                ))}
              </div>

              <div className="mb-6 flex flex-wrap gap-2">
                {PRESETS.slice(0, 4).map((p) => (
                  <button key={p.id} onClick={() => d.applyPreset(p.settings)}
                    className="btn h-11 bg-[#282828] px-4 text-white hover:bg-[#333333]">
                    {p.name}
                  </button>
                ))}
                {d.touched && (
                  <button onClick={d.reset} className="btn btn-ghost h-11">
                    <Undo size={14} /> Reset
                  </button>
                )}
              </div>

              <div className="grid gap-5">
                <Slider label="Pitch" value={d.settings.pitch} min={-12} max={12} step={1}
                  format={(v) => `${signed(v)} semitones`} onChange={(pitch) => d.setSettings({ pitch })} />
                <Slider label="Speed" value={d.settings.speed} min={0.5} max={1.5} step={0.01}
                  format={(v) => `${v.toFixed(2)}×`} onChange={(speed) => d.setSettings({ speed })} />
                <Slider label="Space" value={d.settings.reverb} min={0} max={1} step={0.01}
                  format={(v) => `${Math.round(v * 100)}%`} onChange={(reverb) => d.setSettings({ reverb })} />
              </div>

              <p className="t-caption mt-5 text-[#a7a7a7]">
                Pitch and speed move independently. The full equaliser lives in the app.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
