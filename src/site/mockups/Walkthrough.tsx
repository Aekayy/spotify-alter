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
    <section id="walkthrough" className="scroll-mt-20 border-y border-[#282828] bg-[#181818] py-16 md:py-[64px]">
      <div className="shell">
        <div className="mb-12 max-w-[58ch]">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
            The whole thing, end to end
          </p>
          <h2 className="t-heading text-white">Four taps and it is yours</h2>
          <p className="t-body mt-5 max-w-[46ch] text-[#a7a7a7]">
            It all happens on one screen without leaving the song. Watch it through, or
            pick any step to jump straight there.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[auto_1fr] lg:gap-16">
          <div className="mx-auto lg:mx-0">
            <div className="flex items-center justify-center rounded-[4px] bg-[#101010] p-8 hairline">
              <AnimatedPhone
                scale={0.66}
                playing={playing}
                seek={seek}
                onBeatChange={onBeatChange}
              />
            </div>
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
                      'group flex w-full gap-5 border-t border-[#282828] py-5 text-left transition-colors',
                      i === BEATS.length - 1 && 'border-b',
                    )}
                  >
                    <span className={cn(
                      't-caption mt-1 w-6 shrink-0 font-bold tabular-nums transition-colors',
                      active ? 'text-[#1ed760]' : 'text-[#6a6a6a]',
                    )}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn(
                        't-sub block transition-colors',
                        active ? 'text-white' : 'text-[#6a6a6a] group-hover:text-[#a7a7a7]',
                      )}>
                        {b.title}
                      </span>
                      <span className={cn(
                        't-body-sm mt-1.5 block max-w-[52ch] transition-colors',
                        active ? 'text-[#a7a7a7]' : 'text-[#6a6a6a]',
                      )}>
                        {b.body}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-4 block h-[2px] w-full origin-left bg-[#1ed760] transition-transform duration-200"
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
