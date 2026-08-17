import { useCallback, useRef, useState } from 'react'
import { usePlayer } from '@/store/PlayerProvider'
import { Cover } from '@/components/ui/Cover'
import { Button } from '@/components/ui/Button'
import { Close, Download, Lock, Play, Plus } from '@/components/Icons'
import { mmss } from '@/lib/format'
import { cn } from '@/lib/cn'

function bytes(n: number): string {
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

/**
 * Two ways in, given equal weight on the page.
 *
 * Local files never leave the machine — the File is turned into an object URL
 * and handed straight to the <audio> element. There is no upload endpoint in
 * this project, which is also why the effect works on anything the browser can
 * decode without us needing rights to any of it.
 */
export function SourcePicker() {
  const { tracks, localTracks, addFiles, removeLocal, selectTrack, track, playing, rejected, clearRejected } = usePlayer()
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files)
  }, [addFiles])

  return (
    <section id="yours" className="shell scroll-mt-24 py-16 md:py-20">
      <div className="mb-10 max-w-[62ch]">
        <p className="eyebrow mb-4 text-[--color-accent]">Two ways to hear it</p>
        <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">
          Use our tracks, or bring your own
        </h2>
        <p className="mt-4 text-[17px] leading-[1.5] text-[--color-text-secondary]">
          The sample library is original music written for this project, so you can share
          the link without a rights problem. Or point it at your own files — they stay on
          your device.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* ── sample library ───────────────────────────────── */}
        <div id="library" className="hairline scroll-mt-24 rounded-[4px] bg-[--color-black-800] p-5 sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[22px] font-bold tracking-[-0.01em]">Sample library</h3>
              <p className="mt-1 text-[14px] text-[--color-text-secondary]">
                Eight originals. Cleared for any use.
              </p>
            </div>
            <span className="shrink-0 rounded-[4px] bg-[--color-accent-tint] px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[--color-accent]">
              No claims
            </span>
          </div>

          <div className="grid max-h-[340px] gap-0.5 overflow-y-auto scroll-y pr-1">
            {tracks.map((t) => {
              const current = track.id === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => selectTrack(t.id)}
                  className="group flex items-center gap-3 rounded-[4px] p-2 text-left transition-colors hover:bg-white/[0.07]"
                >
                  <Cover from={t.cover[0]} to={t.cover[1]} rounded="xs" className="h-11 w-11 shrink-0">
                    <span className="absolute inset-0 grid place-items-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                      <Play size={16} className="ml-px text-white" />
                    </span>
                  </Cover>
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate text-[14px] font-semibold', current ? 'text-[--color-accent]' : 'text-white')}>
                      {t.title}
                    </span>
                    <span className="block truncate text-[12px] text-[--color-text-secondary]">{t.artist}</span>
                  </span>
                  {current && playing && (
                    <span className="flex h-4 items-end gap-[2px]" aria-label="Now playing">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="w-[2px] bg-[--color-accent]"
                          style={{ height: '100%', animation: `eq-bounce 0.9s ${i * 0.15}s infinite ease-in-out`, transformOrigin: 'bottom' }} />
                      ))}
                    </span>
                  )}
                  <span className="shrink-0 text-[12px] tabular-nums text-[--color-text-disabled]">{mmss(t.duration)}</span>
                </button>
              )
            })}
          </div>

          <p className="mt-4 flex items-start gap-2 text-[12px] leading-relaxed text-[--color-text-disabled]">
            <Download size={14} className="mt-px shrink-0" />
            Synthesised from scratch — see <code className="text-[--color-text-secondary]">tools/gen_tracks.py</code>.
            Reuse them anywhere.
          </p>
        </div>

        {/* ── local files ──────────────────────────────────── */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            'hairline rounded-[4px] p-5 transition-colors sm:p-6',
            dragging ? 'bg-[--color-accent-tint]' : 'bg-[--color-black-800]',
          )}
        >
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[22px] font-bold tracking-[-0.01em]">Your files</h3>
              <p className="mt-1 text-[14px] text-[--color-text-secondary]">
                Anything on this device. Never uploaded.
              </p>
            </div>
            <span className="shrink-0 rounded-[4px] bg-[--color-surface-control] px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[--color-text-secondary]">
              Local
            </span>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="audio/*,.mp3,.m4a,.aac,.wav,.flac,.ogg,.opus"
            multiple
            className="sr-only"
            onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = '' }}
          />

          <button
            onClick={() => inputRef.current?.click()}
            className={cn(
              'flex w-full flex-col items-center justify-center gap-3 rounded-[4px] border border-dashed px-6 py-9 transition-colors',
              dragging ? 'border-[--color-accent] bg-black/20' : 'border-[--color-black-300] hover:border-[--color-text-secondary]',
            )}
          >
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[--color-surface-control]">
              <Plus size={22} className="text-white" />
            </span>
            <span className="text-[15px] font-semibold text-white">
              {dragging ? 'Drop them here' : 'Choose files or drag them in'}
            </span>
            <span className="text-[12px] text-[--color-text-disabled]">
              MP3, M4A, WAV, FLAC, OGG · up to 120 MB each
            </span>
          </button>

          {rejected.length > 0 && (
            <div className="mt-4 rounded-[4px] bg-[#3a0d12] px-3 py-2.5">
              <div className="flex items-start justify-between gap-3">
                <ul className="min-w-0 text-[12px] leading-relaxed text-[#ff9a9a]">
                  {rejected.slice(0, 3).map((r) => (
                    <li key={r.name} className="truncate">
                      <span className="font-semibold">{r.name}</span> — {r.reason}
                    </li>
                  ))}
                  {rejected.length > 3 && <li>and {rejected.length - 3} more</li>}
                </ul>
                <button onClick={clearRejected} aria-label="Dismiss" className="shrink-0 text-[#ff9a9a] hover:text-white">
                  <Close size={14} />
                </button>
              </div>
            </div>
          )}

          {localTracks.length > 0 && (
            <div className="mt-4 grid max-h-[220px] gap-0.5 overflow-y-auto scroll-y pr-1">
              {localTracks.map((t) => {
                const current = track.id === t.id
                return (
                  <div key={t.id} className="group flex items-center gap-3 rounded-[4px] p-2 transition-colors hover:bg-white/[0.07]">
                    <button onClick={() => selectTrack(t.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <Cover from={t.cover[0]} to={t.cover[1]} rounded="xs" className="h-11 w-11 shrink-0" />
                      <span className="min-w-0">
                        <span className={cn('block truncate text-[14px] font-semibold', current ? 'text-[--color-accent]' : 'text-white')}>
                          {t.title}
                        </span>
                        <span className="block truncate text-[12px] text-[--color-text-secondary]">
                          {t.artist} · {bytes(t.fileSize)}
                        </span>
                      </span>
                    </button>
                    <button
                      onClick={() => removeLocal(t.id)}
                      aria-label={`Remove ${t.title}`}
                      className="shrink-0 p-1.5 text-[--color-text-disabled] opacity-0 transition-opacity hover:text-white group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <Close size={14} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}

          <p className="mt-4 flex items-start gap-2 text-[12px] leading-relaxed text-[--color-text-disabled]">
            <Lock size={14} className="mt-px shrink-0" />
            Files are read straight into the audio graph with an object URL. There is no
            upload endpoint in this project — check the network tab.
          </p>

          {localTracks.length === 0 && (
            <Button kind="ghost" size="sm" className="mt-3 w-full" onClick={() => inputRef.current?.click()}>
              Browse this device
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
