import { useCallback, useState } from 'react'
import { AnimatedPhone } from './AnimatedPhone'
import { BEATS } from './timeline'
import { cn } from '@/lib/cn'

export function Walkthrough() {
  const [beat, setBeat] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [seek, setSeek] = useState<{ index: number; nonce: number } | null>(null)

  const onBeatChange = useCallback((i: number) => setBeat((b) => (b === i ? b : i)), [])

  return (
    <section id="walkthrough" className="scroll-mt-20 border-y border-(--line) bg-(--surface) py-16 md:py-[64px]">
      <div className="shell">
        <div className="mb-12 max-w-[58ch]">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-(--accent-ink)">
            How it works
          </p>
          <h2 className="t-heading text-(--ink)">From song to yours in four taps</h2>
          <p className="t-body mt-5 max-w-[44ch] text-(--ink-muted)">
            One screen, no menus. Pick any step to jump to it.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[auto_1fr] lg:gap-16">
          <div className="mx-auto lg:mx-0">
            <AnimatedPhone
              scale={0.66}
              playing={playing}
              seek={seek}
              onBeatChange={onBeatChange}
            />
            <button
              onClick={() => setPlaying((p) => !p)}
              className="btn btn-outline mt-6 w-full"
              aria-label={playing ? 'Pause the walkthrough' : 'Play the walkthrough'}
            >
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>

          <ol className="grid content-start gap-0">
            {BEATS.map((b, i) => {
              const active = i === beat
              return (
                <li key={b.id}>
                  <button
                    onClick={() => { setSeek({ index: i, nonce: Date.now() }); setPlaying(true) }}
                    aria-current={active ? 'step' : undefined}
                    className={cn(
                      'group flex w-full gap-5 border-t border-(--line) py-5 text-left transition-colors',
                      i === BEATS.length - 1 && 'border-b',
                    )}
                  >
                    <span className={cn(
                      't-caption mt-1 w-6 shrink-0 font-bold tabular-nums transition-colors',
                      active ? 'text-(--accent-ink)' : 'text-(--ink-muted)',
                    )}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn(
                        't-sub block transition-colors',
                        active ? 'text-(--ink)' : 'text-(--ink-muted) group-hover:text-(--ink-muted)',
                      )}>
                        {b.title}
                      </span>
                      <span className={cn(
                        't-body-sm mt-1.5 block max-w-[52ch] transition-colors',
                        active ? 'text-(--ink-muted)' : 'text-(--ink-muted)',
                      )}>
                        {b.body}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-4 block h-[2px] w-full origin-left bg-(--accent) transition-transform duration-200"
                        style={{ transform: `scaleX(${active ? 1 : 0})` }}
                      />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
