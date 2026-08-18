import { Cover } from '@/components/ui/Cover'
import { Pause, Play, SkipBack, SkipFwd, Sliders, Sparkle } from '@/components/Icons'
import type { Track } from '@/data/tracks'

/**
 * iPhone 17 Pro shell — 402 × 874 pt, scaled down. The screen inside is a real
 * miniature of the mobile Now Playing layout rather than a flat image, so it
 * cannot drift out of sync with the app.
 */
export function PhoneMockup({
  track, altered = false, scale = 0.52, className = '',
}: { track: Track; altered?: boolean; scale?: number; className?: string }) {
  const W = 402, H = 874
  return (
    <div className={className} style={{ width: W * scale, height: H * scale }}>
      <div
        data-theme="dark"
        className="relative rounded-[54px] bg-[#0a0a0a] p-[11px] text-(--ink) shadow-[0_28px_70px_rgba(0,0,0,0.5)] ring-1 ring-white/10"
        style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: 'top left' }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[44px] bg-(--color-black-900)">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
            style={{ backgroundImage: `linear-gradient(180deg, ${track.cover[0]}88, ${track.cover[1]}22 45%, transparent)` }}
          />
          {/* dynamic island */}
          <div className="absolute left-1/2 top-[11px] z-10 h-[34px] w-[124px] -translate-x-1/2 rounded-full bg-(--page)" />

          <div className="relative flex h-full flex-col px-6 pb-8 pt-[62px]">
            <div className="mb-8 text-center">
              <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-(--color-text-secondary)">
                {altered ? 'Playing your version' : 'Playing from album'}
              </div>
              <div className="mt-0.5 text-[12px] font-semibold">{track.album}</div>
            </div>

            <Cover from={track.cover[0]} to={track.cover[1]} src={track.art} rounded="sm" shadow className="mb-9 aspect-square w-full">
              {altered && (
                <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-(--page)/65 px-2.5 py-1">
                  <Sparkle size={12} className="text-(--color-accent)" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.08em]">Your version</span>
                </div>
              )}
            </Cover>

            <div className="mb-5">
              <div className="text-[24px] font-extrabold leading-tight tracking-[-0.02em]">{track.title}</div>
              <div className="mt-0.5 text-[15px] text-(--color-text-secondary)">
                {altered ? `${track.artist} · altered by you` : track.artist}
              </div>
            </div>

            <div className="mb-6">
              <div className="h-1 w-full overflow-hidden rounded-full bg-(--color-surface-track)">
                <div className="h-full w-[38%] rounded-full bg-white" />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-(--color-text-secondary)">
                <span>1:12</span><span>−2:04</span>
              </div>
            </div>

            {altered && (
              <div className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-(--color-surface-control) p-1">
                <span className="grid h-9 place-items-center rounded-full text-[13px] font-bold text-(--color-text-secondary)">Original</span>
                <span className="grid h-9 place-items-center rounded-full bg-(--color-accent) text-[13px] font-bold text-black">Yours</span>
              </div>
            )}

            <div className="mb-7 flex items-center justify-between">
              <SkipBack size={28} className="text-(--ink)" />
              <SkipBack size={30} className="text-(--ink)" />
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-black">
                {altered ? <Pause size={26} /> : <Play size={26} className="ml-[2px]" />}
              </span>
              <SkipFwd size={30} className="text-(--ink)" />
              <SkipFwd size={28} className="text-(--ink)" />
            </div>

            <div className="mt-auto flex items-center gap-3 rounded-[8px] bg-(--color-surface-control) px-4 py-3.5">
              <Sliders size={20} className="shrink-0 text-(--color-accent)" />
              <span className="min-w-0">
                <span className="block text-[14px] font-bold">{altered ? 'Edit this version' : 'Make it yours'}</span>
                <span className="block truncate text-[12px] text-(--color-text-secondary)">
                  {altered ? '−2 semitones · 0.86× · big reverb' : 'Pitch, speed and tone'}
                </span>
              </span>
            </div>

            <div className="mx-auto mt-5 h-[5px] w-[134px] rounded-full bg-white/35" />
          </div>
        </div>
      </div>
    </div>
  )
}
