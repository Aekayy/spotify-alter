import { useRef, useState } from 'react'
import { useDemoContext } from './DemoContext'
import { Spectrum } from '@/components/vibe/Spectrum'
import { Cover } from '@/components/ui/Cover'
import { Close, Pause, Play } from '@/components/Icons'
import { mmss } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useInView } from '../useInView'
import { VibePanel } from './VibePanel'

/**
 * The reference's "Search Bar with Upload" component, doing real work:
 * search the cleared sample library on one side, load a file from the visitor's
 * own device on the other, then a flat control panel underneath.
 */
export function TryIt() {
  const d = useDemoContext()
  const inputRef = useRef<HTMLInputElement | null>(null)
  // Green while this section is on screen; quiet once it is not.
  // The panel no longer needs to know whether it is on screen: the green
  // "selected while you are looking at it" treatment lived on the preset
  // buttons and the A/B pair, and both of those moved into VibePanel. The ref
  // stays because the panel is still the reveal target.
  const { ref: panelRef } = useInView<HTMLDivElement>()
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

            {/* The customiser, drawn to the W07 screen in the Figma file. It
                used to be three stacked sliders and a row of preset buttons.
                The pad it replaces them with is not decoration: pitch and
                speed being independent is the argument this whole page makes,
                and two separate sliders quietly imply they might not be. */}
            <div className="min-w-0 border-t border-(--line) p-6 lg:border-t-0">
              <VibePanel />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
