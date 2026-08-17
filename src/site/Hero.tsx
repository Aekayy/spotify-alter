import { BRAND } from '@/brand'
import { Button } from '@/components/ui/Button'
import { Cover } from '@/components/ui/Cover'
import { Spectrum } from '@/components/vibe/Spectrum'
import { usePlayer } from '@/store/PlayerProvider'
import { PRESETS } from '@/audio/presets'
import { Pause, Play, Sparkle } from '@/components/Icons'
import { describe } from '@/lib/format'
import { isNeutral } from '@/audio/types'

/**
 * The hero doubles as the demo. Rather than a stock artist photograph, the
 * visual is the live player — a screenshot cannot demonstrate a pitch shifter,
 * so the fastest possible proof is putting a working one above the fold.
 */
export function Hero({ onOpenPlayer }: { onOpenPlayer: () => void }) {
  const { track, playing, toggle, replace, settings, analyser, rendering, setRendering } = usePlayer()
  const customised = !isNeutral(settings)

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-60"
        style={{ backgroundImage: `radial-gradient(80% 60% at 20% 0%, ${track.cover[0]}55, transparent 70%), radial-gradient(60% 50% at 85% 10%, ${track.cover[1]}44, transparent 70%)` }}
      />

      <div className="shell relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-5 text-[--color-accent]">A {BRAND.host} feature</p>
          <h1 className="display text-white">
            {BRAND.tagline}.<br />
            <span className="text-[--color-text-secondary]">Without taking it from anyone.</span>
          </h1>
          <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.5] text-[--color-text-secondary]">
            Slow it down, lift the pitch, push the low end. Save the version and it plays
            that way every time — while the artist keeps the stream, the play count and
            the royalty.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button kind="primary" size="lg" onClick={onOpenPlayer}>Open the player</Button>
            <Button kind="outline" size="lg" onClick={() => document.getElementById('yours')?.scrollIntoView({ behavior: 'smooth' })}>
              Use my own files
            </Button>
          </div>

          <p className="mt-5 text-[13px] text-[--color-text-disabled]">
            No account. No upload. Eight cleared sample tracks included.
          </p>
        </div>

        {/* live demo card */}
        <div className="hairline rounded-[4px] bg-[--color-black-800] p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <Cover from={track.cover[0]} to={track.cover[1]} rounded="xs" className="h-20 w-20 shrink-0 sm:h-24 sm:w-24">
              {customised && rendering === 'yours' && (
                <span className="absolute left-1 top-1 rounded-[3px] bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider">
                  Yours
                </span>
              )}
            </Cover>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[18px] font-bold">{track.title}</div>
              <div className="truncate text-[14px] text-[--color-text-secondary]">{track.artist}</div>
              <div className="mt-1 truncate text-[12px] text-[--color-accent]">
                {customised && rendering === 'yours' ? describe(settings) : 'Original mix'}
              </div>
            </div>
            <button
              onClick={toggle}
              aria-label={playing ? 'Pause' : 'Play'}
              className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-black transition-transform hover:scale-105 active:scale-95"
            >
              {!playing && <span className="absolute inset-0 animate-pulse-ring rounded-full bg-white/40" />}
              {playing ? <Pause size={20} /> : <Play size={20} className="ml-[2px]" />}
            </button>
          </div>

          <div className="mt-5 h-8 opacity-70">
            <Spectrum analyser={analyser} bars={40} />
          </div>

          <p className="eyebrow mt-5 mb-2.5 text-[--color-text-disabled]">Try one</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => { replace(PRESETS[5].settings); setRendering('original') }}
              className={`h-8 rounded-[4px] px-3 text-[13px] font-medium transition-colors ${
                rendering === 'original' ? 'bg-white text-black' : 'bg-[--color-surface-control] text-white hover:bg-[--color-surface-hover]'
              }`}
            >
              Original
            </button>
            {[1, 0, 3].map((i) => {
              const p = PRESETS[i]
              const on = rendering === 'yours' && describe(settings) === describe(p.settings)
              return (
                <button
                  key={p.id}
                  onClick={() => { replace(p.settings); setRendering('yours') }}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-[4px] px-3 text-[13px] font-medium transition-colors ${
                    on ? 'bg-[--color-accent] text-black' : 'bg-[--color-surface-control] text-white hover:bg-[--color-surface-hover]'
                  }`}
                >
                  {on && <Sparkle size={12} />}{p.name}
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-[--color-text-disabled]">
            Same recording every time. Only the playback changes.
          </p>
        </div>
      </div>
    </section>
  )
}
