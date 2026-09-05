import { useState } from 'react'
import { useDemoContext } from './demo/DemoContext'
import { Cover } from '@/components/ui/Cover'
import { mmss } from '@/lib/format'
import { cn } from '@/lib/cn'

/**
 * The floor of the shell, and the one place two of the reference's components
 * take turns in the same slot.
 *
 * website.md puts a sticky promotional banner at the viewport floor: full
 * width, magenta to blue gradient, copy on the left, white pill on the right.
 * It also describes a player, because the thing being described is a music
 * app. On the real product both exist and the banner sits under the player.
 *
 * Stacking them would spend a hundred and eighty pixels of a laptop screen on
 * chrome before a single word of the page. So the slot switches instead: the
 * banner is what you see until the first press of play, and from then on it is
 * the player. That is honest about which one matters at which moment, and it
 * means the demo announces itself rather than hiding in a long scroll.
 *
 * The player itself is the desktop player bar from the web designs, laid out
 * to the same three column measure: what is playing on the left, transport and
 * scrubber centred, and the alter and volume controls on the right.
 *
 * Every control here does something. Shuffle and repeat change what the skip
 * button does rather than being painted on, the speaker mutes, and the volume
 * slider is wired to the engine's master gain. A player bar with decorative
 * buttons would look right in a screenshot and be a lie in a demo.
 */
export function FloorBar() {
  const d = useDemoContext()
  const [liked, setLiked] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [muted, setMuted] = useState(false)

  // Loaded counts, not just playing. Pausing should not throw the reader back
  // to a banner they have already walked past.
  const live = d.playing || d.time > 0.05 || d.loading
  const pct = d.duration > 0 ? Math.min(1, d.time / d.duration) : 0

  const index = d.samples.findIndex((t) => t.id === d.track.id)
  const jump = (step: number) => {
    if (repeat) { d.seek(0); return }
    if (d.samples.length === 0) return
    if (shuffle) {
      let n = index
      while (d.samples.length > 1 && n === index) n = Math.floor(Math.random() * d.samples.length)
      d.pickSample(d.samples[n].id)
      return
    }
    const n = (index + step + d.samples.length) % d.samples.length
    d.pickSample(d.samples[Math.max(0, n)].id)
  }
  // Three seconds in, back means the start of this track. Before that it means
  // the previous one. Every player works this way and nobody has to be told.
  const back = () => { if (d.time > 3) d.seek(0); else jump(-1) }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    d.setVolume(next ? 0 : d.volume > 0 ? d.volume : 0.8)
  }

  if (!live) {
    return (
      <div className="promo fixed inset-x-0 bottom-0 z-50 h-(--floor-h)">
        <div className="flex h-full items-center justify-between gap-6 px-4 sm:px-6">
          <div className="min-w-0">
            <p className="t-caption font-bold uppercase tracking-[0.14em]">A concept, not a release</p>
            <p className="t-body mt-1 truncate font-bold">
              Change the pitch, the speed and the room. The recording never moves.
            </p>
          </div>
          <button
            onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn btn-invert shrink-0"
          >
            Hear it now
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 h-(--floor-h) border-t border-(--line) bg-(--page)">
      <div className="grid h-full grid-cols-[1fr_auto] items-center gap-4 px-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">

        {/* ── what is playing ── */}
        <div className="flex min-w-0 items-center gap-3.5">
          <Cover
            from={d.track.cover[0]}
            to={d.track.cover[1]}
            src={d.track.art}
            alt={`${d.track.title} by ${d.track.artist}`}
            rounded="xs"
            className="h-14 w-14 shrink-0"
          />
          <div className="min-w-0">
            {/* LocalTrack extends Track, so an uploaded file already carries a
                title. Only the credit line differs: a file from the visitor's
                own device has no artist to name. */}
            <p className="t-body truncate font-semibold text-(--ink)">{d.track.title}</p>
            <p className="t-body-sm truncate text-(--ink-muted)">
              {d.local ? 'From your device' : d.track.artist}
            </p>
          </div>
          <button
            onClick={() => setLiked((v) => !v)}
            aria-label={liked ? 'Remove from your versions' : 'Save to your versions'}
            aria-pressed={liked}
            className={cn('shrink-0 transition-colors', liked ? 'text-(--accent)' : 'text-(--ink-muted) hover:text-(--ink)')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} aria-hidden="true">
              <path d="M12 20.5S3.5 15 3.5 8.9A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 1.9C20.5 15 12 20.5 12 20.5z"
                    stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* ── transport and scrubber ── */}
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-5">
            <button
              onClick={() => setShuffle((v) => !v)}
              aria-label="Shuffle the sample tracks"
              aria-pressed={shuffle}
              className={cn('hidden transition-colors sm:block', shuffle ? 'text-(--accent)' : 'text-(--ink-muted) hover:text-(--ink)')}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M17 4l3 3-3 3M17 14l3 3-3 3M3 7h4l3.5 5M20 7h-5l-3.5 5L8 17H3M20 17h-3"
                      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <button onClick={back} aria-label="Previous" className="text-(--ink-muted) transition-colors hover:text-(--ink)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M6 5h2.2v14H6zM20 5v14L9.5 12z" />
              </svg>
            </button>

            <button
              onClick={d.toggle}
              aria-label={d.playing ? 'Pause' : 'Play'}
              className="grid h-10 w-10 place-items-center rounded-(--radius-buttons) bg-(--ink) text-(--page)
                         transition-transform hover:scale-105"
            >
              {d.playing ? (
                <svg width="15" height="15" viewBox="0 0 14 14" aria-hidden="true">
                  <rect x="1.5" y="1" width="3.6" height="12" fill="currentColor" />
                  <rect x="8.9" y="1" width="3.6" height="12" fill="currentColor" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M2.5 1l10 6-10 6z" fill="currentColor" />
                </svg>
              )}
            </button>

            <button onClick={() => jump(1)} aria-label="Next" className="text-(--ink-muted) transition-colors hover:text-(--ink)">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M15.8 5H18v14h-2.2zM4 5v14l10.5-7z" />
              </svg>
            </button>

            <button
              onClick={() => setRepeat((v) => !v)}
              aria-label="Repeat this track"
              aria-pressed={repeat}
              className={cn('hidden transition-colors sm:block', repeat ? 'text-(--accent)' : 'text-(--ink-muted) hover:text-(--ink)')}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M17 2l3 3-3 3M7 22l-3-3 3-3M20 5H8a4 4 0 0 0-4 4v1M4 19h12a4 4 0 0 0 4-4v-1"
                      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="hidden w-full max-w-[520px] items-center gap-2 md:flex">
            <span className="t-caption w-9 shrink-0 text-right tabular-nums text-(--ink-muted)">{mmss(d.time)}</span>
            <input
              type="range"
              min={0}
              max={Math.max(0.1, d.duration)}
              step={0.01}
              value={Math.min(d.time, d.duration)}
              onChange={(e) => d.seek(Number(e.target.value))}
              aria-label="Seek"
              className="track-slider"
              style={{ '--fill': `${pct * 100}%` } as React.CSSProperties}
            />
            <span className="t-caption w-9 shrink-0 tabular-nums text-(--ink-muted)">{mmss(d.duration)}</span>
          </div>
        </div>

        {/* ── alter and volume ── */}
        <div className="hidden items-center justify-end gap-4 md:flex">
          <button
            onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}
            className={cn(
              'inline-flex h-8 items-center gap-2 rounded-(--radius-buttons) px-3.5 transition-colors',
              d.touched
                ? 'border border-(--accent) text-(--accent)'
                : 'bg-(--surface-2) text-(--ink) hover:bg-(--surface-3)',
            )}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h10M18 7h2M4 17h4M12 17h8M16 4v6M8 14v6"
                    stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
            <span className="t-caption font-bold">{d.touched ? 'Your version' : 'Make it yours'}</span>
          </button>

          <button
            onClick={() => document.getElementById('library')?.scrollIntoView({ behavior: 'smooth' })}
            aria-label="Your versions"
            className="text-(--ink-muted) transition-colors hover:text-(--ink)"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              aria-pressed={muted}
              className="text-(--ink-muted) transition-colors hover:text-(--ink)"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 9v6h3.5L12 19V5L7.5 9z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                {muted
                  ? <path d="M16 9.5l4 5M20 9.5l-4 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  : <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
              </svg>
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : d.volume}
              onChange={(e) => { setMuted(false); d.setVolume(Number(e.target.value)) }}
              aria-label="Volume"
              className="track-slider w-[90px]"
              style={{ '--fill': `${(muted ? 0 : d.volume) * 100}%` } as React.CSSProperties}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
