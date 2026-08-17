import { useRef, useState } from 'react'
import { useDemo } from './useDemo'
import { Cover } from '@/components/ui/Cover'
import { Spectrum } from '@/components/vibe/Spectrum'
import { PRESETS } from '@/audio/presets'
import { Close, Pause, Play, Plus, Undo } from '@/components/Icons'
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
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-(--color-text-secondary)">{label}</span>
        <span className="text-[13px] font-semibold tabular-nums text-white">{format(value)}</span>
      </span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1 w-full cursor-pointer appearance-none rounded-full bg-(--color-surface-track)
                   [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white
                   [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full
                   [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white"
      />
    </label>
  )
}

/**
 * The one interactive section on the marketing site.
 *
 * Scope is deliberately narrow: choose a source, change three things, hear the
 * difference against the original. No library, no saving, no navigation — the
 * product does all of that, and the product is a separate application.
 */
export function TryIt() {
  const d = useDemo()
  const [tab, setTab] = useState<'samples' | 'yours'>('samples')
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const pct = d.duration > 0 ? Math.min(1, d.time / d.duration) : 0

  return (
    <section id="try" className="scroll-mt-24 border-y border-(--color-border-hairline) bg-(--color-black-800)/40 py-16 md:py-20">
      <div className="shell">
        <div className="mb-10 max-w-[58ch]">
          <p className="eyebrow mb-4 text-(--color-accent)">Try it</p>
          <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">
            Hear it on something you know
          </h2>
          <p className="mt-4 text-[17px] leading-[1.5] text-(--color-text-secondary)">
            Pick one of our tracks, or load a song from your own device. Move the controls
            while it plays and switch back to the original whenever you like.
          </p>
        </div>

        <div className="hairline overflow-hidden rounded-[4px] bg-(--color-black-900)">
          <div className="flex border-b border-(--color-border-hairline)">
            {([['samples', 'Sample tracks'], ['yours', 'Your own file']] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                aria-selected={tab === id}
                role="tab"
                className={cn(
                  'relative px-5 py-3.5 text-[14px] font-semibold transition-colors',
                  tab === id ? 'text-white' : 'text-(--color-text-secondary) hover:text-white',
                )}
              >
                {label}
                {tab === id && <span className="absolute inset-x-4 bottom-0 h-[2px] bg-(--color-accent)" />}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-[1fr_1.05fr]">
            {/* ── source ── */}
            <div className="border-b border-(--color-border-hairline) p-5 lg:border-b-0 lg:border-r">
              {tab === 'samples' ? (
                <>
                  <div className="grid max-h-[300px] gap-0.5 overflow-y-auto scroll-y pr-1">
                    {d.samples.map((t) => {
                      const on = d.track.id === t.id
                      return (
                        <button
                          key={t.id}
                          onClick={() => d.pickSample(t.id)}
                          className="group flex items-center gap-3 rounded-[4px] p-2 text-left transition-colors hover:bg-white/[0.07]"
                        >
                          <Cover from={t.cover[0]} to={t.cover[1]} rounded="xs" className="h-10 w-10 shrink-0" />
                          <span className="min-w-0 flex-1">
                            <span className={cn('block truncate text-[14px] font-semibold', on ? 'text-(--color-accent)' : 'text-white')}>
                              {t.title}
                            </span>
                            <span className="block truncate text-[12px] text-(--color-text-secondary)">{t.artist}</span>
                          </span>
                          <span className="shrink-0 text-[12px] tabular-nums text-(--color-text-disabled)">{mmss(t.duration)}</span>
                        </button>
                      )
                    })}
                  </div>
                  <p className="mt-4 text-[12px] leading-relaxed text-(--color-text-disabled)">
                    Eight originals written for this project. No rights attached — reuse them anywhere.
                  </p>
                </>
              ) : (
                <>
                  <input
                    ref={inputRef}
                    type="file"
                    accept="audio/*,.mp3,.m4a,.aac,.wav,.flac,.ogg,.opus"
                    className="sr-only"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) d.pickFile(f); e.target.value = '' }}
                  />
                  <button
                    onClick={() => inputRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault(); setDragging(false)
                      const f = e.dataTransfer?.files?.[0]; if (f) d.pickFile(f)
                    }}
                    className={cn(
                      'flex w-full flex-col items-center justify-center gap-3 rounded-[4px] border border-dashed px-6 py-12 transition-colors',
                      dragging ? 'border-(--color-accent) bg-(--color-accent-tint)' : 'border-(--color-black-300) hover:border-(--color-text-secondary)',
                    )}
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-(--color-surface-control)">
                      <Plus size={22} className="text-white" />
                    </span>
                    <span className="text-[15px] font-semibold text-white">
                      {dragging ? 'Drop it here' : d.local ? 'Choose a different file' : 'Choose a file or drag it in'}
                    </span>
                    <span className="text-[12px] text-(--color-text-disabled)">
                      MP3, M4A, WAV, FLAC, OGG · up to 120 MB
                    </span>
                  </button>

                  {d.local && (
                    <div className="mt-4 flex items-center gap-3 rounded-[4px] bg-(--color-surface-control) p-2.5">
                      <Cover from={d.local.cover[0]} to={d.local.cover[1]} rounded="xs" className="h-10 w-10 shrink-0" />
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-semibold">{d.local.title}</span>
                        <span className="block truncate text-[12px] text-(--color-text-secondary)">{d.local.artist}</span>
                      </span>
                    </div>
                  )}

                  <p className="mt-4 text-[12px] leading-relaxed text-(--color-text-disabled)">
                    Your file is read straight into the audio graph and never leaves this device.
                    There is no upload here — check the network tab.
                  </p>
                </>
              )}

              {d.error && (
                <div className="mt-4 flex items-start justify-between gap-3 rounded-[4px] bg-[#3a0d12] px-3 py-2.5">
                  <p className="text-[12px] leading-relaxed text-[#ff9a9a]">{d.error}</p>
                  <button onClick={d.dismissError} aria-label="Dismiss" className="shrink-0 text-[#ff9a9a] hover:text-white">
                    <Close size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* ── controls ── */}
            <div className="p-5">
              <div className="mb-5 flex items-center gap-4">
                <Cover from={d.track.cover[0]} to={d.track.cover[1]} rounded="xs" className="h-14 w-14 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-bold">{d.track.title}</div>
                  <div className="truncate text-[13px] text-(--color-text-secondary)">{d.track.artist}</div>
                </div>
                <button
                  onClick={d.toggle}
                  aria-label={d.playing ? 'Pause' : 'Play'}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-black transition-transform hover:scale-105 active:scale-95"
                >
                  {d.playing ? <Pause size={19} /> : <Play size={19} className="ml-[2px]" />}
                </button>
              </div>

              <div
                role="slider" tabIndex={0}
                aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(d.duration)}
                aria-valuenow={Math.round(d.time)} aria-valuetext={mmss(d.time)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') d.seek(d.time + 5)
                  if (e.key === 'ArrowLeft') d.seek(d.time - 5)
                }}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect()
                  d.seek(((e.clientX - r.left) / r.width) * d.duration)
                }}
                className="group mb-1 flex h-3 cursor-pointer items-center"
              >
                <div className="h-1 w-full overflow-hidden rounded-full bg-(--color-surface-track)">
                  <div className="h-full rounded-full bg-white group-hover:bg-(--color-accent)" style={{ width: `${pct * 100}%` }} />
                </div>
              </div>
              <div className="mb-5 flex justify-between text-[11px] tabular-nums text-(--color-text-secondary)">
                <span>{mmss(d.time)}</span><span>{mmss(d.duration)}</span>
              </div>

              <div className="mb-5 h-7 opacity-60">
                <Spectrum analyser={d.analyser} bars={36} />
              </div>

              <div className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-(--color-surface-control) p-1">
                {(['original', 'yours'] as const).map((k) => (
                  <button
                    key={k}
                    onClick={() => d.compare(k)}
                    disabled={k === 'yours' && !d.touched}
                    aria-pressed={d.rendering === k}
                    className={cn(
                      'h-9 rounded-full text-[13px] font-bold transition-colors disabled:opacity-40',
                      d.rendering === k ? 'bg-(--color-accent) text-black' : 'text-(--color-text-secondary) hover:text-white',
                    )}
                  >
                    {k === 'original' ? 'Original' : 'Yours'}
                  </button>
                ))}
              </div>

              <div className="mb-5 flex flex-wrap gap-2">
                {PRESETS.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => d.applyPreset(p.settings)}
                    className="h-8 rounded-[4px] bg-(--color-surface-control) px-3 text-[13px] font-medium text-white transition-colors hover:bg-(--color-surface-hover)"
                  >
                    {p.name}
                  </button>
                ))}
                {d.touched && (
                  <button
                    onClick={d.reset}
                    className="inline-flex h-8 items-center gap-1.5 px-2 text-[13px] font-semibold text-(--color-text-secondary) transition-colors hover:text-white"
                  >
                    <Undo size={14} /> Reset
                  </button>
                )}
              </div>

              <div className="grid gap-4">
                <Slider label="Pitch" value={d.settings.pitch} min={-12} max={12} step={1}
                  format={(v) => `${signed(v)} semitones`} onChange={(pitch) => d.setSettings({ pitch })} />
                <Slider label="Speed" value={d.settings.speed} min={0.5} max={1.5} step={0.01}
                  format={(v) => `${v.toFixed(2)}×`} onChange={(speed) => d.setSettings({ speed })} />
                <Slider label="Space" value={d.settings.reverb} min={0} max={1} step={0.01}
                  format={(v) => `${Math.round(v * 100)}%`} onChange={(reverb) => d.setSettings({ reverb })} />
              </div>

              <p className="mt-5 text-[12px] leading-relaxed text-(--color-text-disabled)">
                Pitch and speed move independently — drag one and the other holds.
                Full tone control and saved versions live in the app.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
