import { useRef, useState } from 'react'
import { useDemoContext } from './DemoContext'
import { Spectrum } from '@/components/vibe/Spectrum'
import { Cover } from '@/components/ui/Cover'
import { PRESETS } from '@/audio/presets'
import { settingsEqual } from '@/audio/types'
import { Check, Close, Pause, Play, Undo } from '@/components/Icons'
import { mmss, signed } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useInView } from '../useInView'

function Slider({
  label, value, min, max, step, format, onChange,
}: {
  label: string; value: number; min: number; max: number; step: number
  format: (v: number) => string; onChange: (v: number) => void
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-baseline justify-between">
        <span className="t-caption font-semibold uppercase tracking-[0.1em] text-(--ink-muted)">{label}</span>
        <span className="t-body-sm font-semibold tabular-nums text-(--ink)">{format(value)}</span>
      </span>
      <input
        type="range" min={min} max={max} step={step} value={value} aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1 w-full cursor-pointer appearance-none rounded-full bg-(--surface-3)
                   [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-(--ink)
                   [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full
                   [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-(--ink)"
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
  const inputRef = useRef<HTMLInputElement | null>(null)
  // Green while this section is on screen; quiet once it is not.
  const { ref: panelRef, inView } = useInView<HTMLDivElement>()
  const [dragging, setDragging] = useState(false)

  const pct = d.duration > 0 ? Math.min(1, d.time / d.duration) : 0

  return (
    <section id="try" className="scroll-mt-20 py-16 md:py-[64px]">
      <div className="shell">
        <p className="t-caption mb-4 text-center font-semibold uppercase tracking-[0.14em] text-(--accent-ink)">
          Try it
        </p>
        <h2 className="t-heading-sm mx-auto mb-3 max-w-[24ch] text-center text-(--ink)">
          Hear it for yourself
        </h2>
        <p className="t-body mx-auto mb-9 max-w-[46ch] text-center text-(--ink-muted)">
          Bring a track from your device, or use one of ours. No account, nothing to install.
        </p>

        {/* ── one control: bring your own. Ours are listed below it. */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault(); setDragging(false)
            const f = e.dataTransfer?.files?.[0]; if (f) d.pickFile(f)
          }}
          className={cn(
            'mx-auto flex max-w-[560px] flex-col items-center gap-4 rounded-[4px] border border-dashed px-6 py-8 transition-colors',
            dragging ? 'border-(--accent) bg-(--accent)/10' : 'border-(--line-strong)',
          )}
        >
          <input
            ref={inputRef} type="file" className="sr-only"
            accept="audio/*,.mp3,.m4a,.aac,.wav,.flac,.ogg,.opus"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) d.pickFile(f); e.target.value = '' }}
          />
          <button onClick={() => inputRef.current?.click()} className="btn btn-invert btn-lg">
            {dragging ? 'Drop it here' : 'Upload file'}
          </button>
          <p className="t-body-sm text-center text-(--ink-muted)">
            MP3, M4A, WAV, FLAC or OGG. Up to 25 MB.
          </p>
          <p className="t-caption text-center text-(--ink-muted)">
            Your file stays on your device. Nothing is uploaded.
          </p>
        </div>

        {d.error && (
          <div className="mx-auto mt-4 flex max-w-[560px] items-start justify-between gap-3 rounded-[4px] bg-(--danger-bg) px-4 py-3">
            <p className="t-body-sm text-(--danger-ink)">{d.error}</p>
            <button onClick={d.dismissError} aria-label="Dismiss" className="shrink-0 text-(--danger-ink) hover:text-(--ink)">
              <Close size={14} />
            </button>
          </div>
        )}

        <p className="t-body-sm mt-8 text-center text-(--ink-muted)">
          Or pick one of ours
        </p>

        {/* ── results ── */}
        <div className="mx-auto mt-5 grid max-w-[1200px] grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {d.samples.map((t) => {
            const on = d.track.id === t.id
            return (
              <button key={t.id} onClick={() => d.pickSample(t.id)} className="group text-left">
                <Cover from={t.cover[0]} to={t.cover[1]} src={t.art} alt={`${t.title} by ${t.artist}`}
                  rounded="xs" className="mb-4 aspect-square w-full" />
                <div className={cn('t-body-sm truncate font-semibold', on ? 'text-(--accent-ink)' : 'text-(--ink)')}>
                  {t.title}
                </div>
                <div className="t-body-sm truncate text-(--ink-muted)">{t.artist}</div>
              </button>
            )
          })}
        </div>

        {/* ── control panel ── */}
        <div ref={panelRef} className="hairline mx-auto mt-10 max-w-[1200px] rounded-[4px] bg-(--surface)">
          <div className="grid lg:grid-cols-[1fr_1px_1fr]">
            <div className="flex min-w-0 flex-col p-6">
              <div className="mb-5 flex items-center gap-4">
                <Cover from={d.track.cover[0]} to={d.track.cover[1]} src={d.track.art}
                  alt={`${d.track.title} by ${d.track.artist}`} rounded="xs" className="h-16 w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="t-body truncate font-semibold text-(--ink)">{d.track.title}</div>
                  <div className="t-body-sm truncate text-(--ink-muted)">{d.track.artist}</div>
                </div>
                <button
                  onClick={d.toggle}
                  disabled={d.loading}
                  aria-label={d.loading ? 'Loading' : d.playing ? 'Pause' : 'Play'}
                  className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-(--ink) text-(--page) disabled:opacity-60"
                >
                  {!d.playing && !d.loading && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-(--ink)/30" />}
                  {d.loading
                    ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-(--page)/30 border-t-(--page)" />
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
                <div className="h-1 w-full overflow-hidden rounded-full bg-(--surface-3)">
                  <div className="h-full bg-(--ink)" style={{ width: `${pct * 100}%` }} />
                </div>
              </div>
              <div className="t-caption mb-6 flex justify-between tabular-nums text-(--ink-muted)">
                <span>{mmss(d.time)}</span><span>{mmss(d.duration)}</span>
              </div>

              <div className="mt-2 min-h-[190px] flex-1 rounded-[4px] bg-(--page) p-4">
                <Spectrum analyser={d.analyser} bars={56} className="opacity-85" />
              </div>
            </div>

            <div className="hidden bg-(--surface-2) lg:block" />

            <div className="min-w-0 border-t border-(--line) p-6 lg:border-t-0">
              <div className="mb-5 flex gap-2">
                {(['original', 'yours'] as const).map((k) => (
                  <button
                    key={k} onClick={() => d.compare(k)}
                    disabled={k === 'yours' && !d.touched}
                    aria-pressed={d.rendering === k}
                    // A pair where one is always chosen, so the unselected side
                    // needs a visible frame rather than looking like a label
                    // sitting next to a button.
                    className={cn('btn flex-1 disabled:opacity-40',
                      d.rendering === k
                        ? (inView ? 'btn-selected' : 'btn-selected-quiet')
                        : 'btn-subtle')}
                  >
                    {k === 'original' ? 'Original' : 'Your version'}
                  </button>
                ))}
              </div>

              {/* A preset is shown as selected only while it is actually what
                  you are hearing: the settings still match it and the player
                  is on your version rather than the original. Marking it any
                  other way would claim something the audio does not support. */}
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {PRESETS.slice(0, 4).map((p) => {
                  const active = d.rendering === 'yours' && settingsEqual(p.settings, d.settings)
                  return (
                    <button
                      key={p.id}
                      onClick={() => d.applyPreset(p.settings)}
                      aria-pressed={active}
                      className={cn('btn h-11 px-4',
                        active ? (inView ? 'btn-selected' : 'btn-selected-quiet') : 'btn-subtle')}
                    >
                      {active && <Check size={14} aria-hidden="true" />}
                      {p.name}
                    </button>
                  )
                })}
                {d.touched && (
                  <button onClick={d.reset} className="btn btn-subtle h-11">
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

              <p className="t-caption mt-5 text-(--ink-muted)">
                Pitch and speed move independently. The full equaliser lives in the app.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
