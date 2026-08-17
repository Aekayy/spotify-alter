import { BRAND } from '@/brand'
import { Button } from '@/components/ui/Button'
import { Cover } from '@/components/ui/Cover'
import { Sparkle } from '@/components/Icons'
import { TRACKS } from '@/data/tracks'

const t = TRACKS[0]

/**
 * Static hero. The reference calls for a full-bleed editorial photograph;
 * licensed photography is not available here, so the visual is a
 * before/after pair that states the product's whole idea in one glance —
 * one recording, two ways of hearing it.
 */
export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-55"
        style={{ backgroundImage: `radial-gradient(75% 55% at 18% 0%, ${t.cover[0]}4d, transparent 70%), radial-gradient(55% 45% at 88% 8%, ${t.cover[1]}3d, transparent 70%)` }}
      />

      <div className="shell relative grid items-center gap-14 lg:grid-cols-[1.08fr_1fr]">
        <div>
          <p className="eyebrow mb-5 text-(--color-accent)">A {BRAND.host} feature</p>
          <h1 className="display text-white">
            {BRAND.tagline}.<br />
            <span className="text-(--color-text-secondary)">Without taking it from anyone.</span>
          </h1>
          <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.5] text-(--color-text-secondary)">
            Slow it down, lift the pitch, open up the room. Your version plays that way
            every time you press play — while the artist keeps the stream, the play count
            and the royalty.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button kind="primary" size="lg"
              onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}>
              Try it on a track
            </Button>
            <Button kind="outline" size="lg"
              onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })}>
              See how it works
            </Button>
          </div>

          <p className="mt-5 text-[13px] text-(--color-text-disabled)">
            No account needed to try it. Works on your own files too.
          </p>
        </div>

        <div className="grid gap-3">
          {[
            { label: 'Original', sub: t.artist, accent: false, meta: 'As released' },
            { label: 'Your version', sub: `${t.artist} · altered by you`, accent: true, meta: '−2 semitones · 0.86× · big reverb' },
          ].map((row) => (
            <div key={row.label}
              className={`hairline flex items-center gap-4 rounded-[4px] p-4 ${row.accent ? 'bg-(--color-black-700)' : 'bg-(--color-black-800)'}`}>
              <Cover from={t.cover[0]} to={t.cover[1]} rounded="xs" className="h-16 w-16 shrink-0">
                {row.accent && (
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/60 py-1">
                    <Sparkle size={10} className="text-(--color-accent)" />
                    <span className="text-[8px] font-bold uppercase tracking-[0.08em]">Yours</span>
                  </span>
                )}
              </Cover>
              <div className="min-w-0 flex-1">
                <div className="mb-0.5 text-[11px] font-bold uppercase tracking-[0.1em] text-(--color-text-disabled)">
                  {row.label}
                </div>
                <div className="truncate text-[17px] font-bold">{t.title}</div>
                <div className="truncate text-[13px] text-(--color-text-secondary)">{row.sub}</div>
              </div>
              <div className={`shrink-0 text-right text-[11px] tabular-nums ${row.accent ? 'text-(--color-accent)' : 'text-(--color-text-disabled)'}`}>
                {row.meta.split(' · ').map((m) => <div key={m}>{m}</div>)}
              </div>
            </div>
          ))}
          <p className="px-1 text-[12px] leading-relaxed text-(--color-text-disabled)">
            Same recording in both rows. Only the playback differs — nothing is re-recorded,
            copied or re-uploaded.
          </p>
        </div>
      </div>
    </section>
  )
}
