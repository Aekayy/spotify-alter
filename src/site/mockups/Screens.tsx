import { Cover } from '@/components/ui/Cover'
import { Check, Pause, Play, SkipBack, SkipFwd, Sliders, Sparkle } from '@/components/Icons'
import { TRACKS } from '@/data/tracks'

const T = TRACKS[0]

/** Shared chrome: status bar with the time, matching the product. */
function StatusBar() {
  return (
    <div className="flex items-center justify-between px-6 pt-3 text-[10px] font-semibold text-white">
      <span>9:41</span>
      <span className="flex items-center gap-1">
        <span className="inline-block h-[7px] w-[11px] rounded-[1px] bg-white/80" />
        <span className="inline-block h-[8px] w-[14px] rounded-[2px] border border-white/70" />
      </span>
    </div>
  )
}

/** Beat 1 — the player, with the control the walkthrough is about to tap. */
export function PlayerScreen() {
  return (
    <div className="flex h-full flex-col">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[55%]"
        style={{ backgroundImage: `linear-gradient(180deg, ${T.cover[0]}88, transparent)` }}
      />
      <div className="relative">
        <StatusBar />
        <div className="mt-6 px-6">
          <p className="text-center text-[8px] font-bold uppercase tracking-[0.12em] text-white/60">
            Playing from album
          </p>
          <p className="mt-0.5 text-center text-[10px] font-semibold text-white">{T.album}</p>

          <Cover from={T.cover[0]} to={T.cover[1]} src={T.art} alt="" rounded="sm"
            className="mx-auto mt-6 aspect-square w-full" />

          <div className="mt-5">
            <div className="text-[19px] font-extrabold leading-tight tracking-[-0.02em] text-white">{T.title}</div>
            <div className="mt-0.5 text-[12px] text-[#a7a7a7]">{T.artist}</div>
          </div>

          <div className="mt-4 h-[3px] w-full overflow-hidden rounded-full bg-[#333333]">
            <div className="h-full w-[38%] bg-white" />
          </div>

          <div className="mt-5 flex items-center justify-between">
            <SkipBack size={20} className="text-white/70" />
            <SkipBack size={22} className="text-white" />
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-black">
              <Pause size={18} />
            </span>
            <SkipFwd size={22} className="text-white" />
            <SkipFwd size={20} className="text-white/70" />
          </div>

          {/* the tap target for beat 1 */}
          <div data-anim="cta-row"
            className="mt-6 flex items-center gap-3 rounded-[8px] bg-[#282828] px-3 py-3 transition-colors">
            <Sliders size={17} className="shrink-0 text-[#1ed760]" />
            <span className="min-w-0">
              <span className="block text-[12px] font-bold text-white">Make it yours</span>
              <span className="block truncate text-[10px] text-[#a7a7a7]">Pitch, speed and tone</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Beats 2–4 — the customisation sheet. Everything with data-anim is driven. */
export function SheetScreen() {
  return (
    <div className="flex h-full flex-col bg-[#1a1a1a]">
      <StatusBar />
      <div className="mx-auto mt-3 h-1 w-9 rounded-full bg-[#3e3e3e]" />

      <div className="px-5 pt-4">
        <h3 className="text-[17px] font-extrabold leading-tight tracking-[-0.01em] text-white">Make it yours</h3>
        <p className="mt-0.5 text-[10px] text-[#a7a7a7]">{T.title} · {T.artist}</p>

        {/* A/B toggle — beat 4 */}
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-[#282828] p-1">
          <span data-anim="ab-original"
            className="grid h-7 place-items-center rounded-full bg-[#1ed760] text-[11px] font-bold text-black transition-colors">
            Original
          </span>
          <span data-anim="ab-yours"
            className="grid h-7 place-items-center rounded-full text-[11px] font-bold text-[#a7a7a7] transition-colors">
            Yours
          </span>
        </div>

        {/* pad — beat 2 */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#a7a7a7]">Pitch and speed</span>
            <span data-anim="pad-readout" className="text-[10px] font-semibold tabular-nums text-white">0 · 1.00×</span>
          </div>
          <div data-anim="pad" className="relative h-[112px] w-full overflow-hidden rounded-[8px] border border-[#282828] bg-[#121212]">
            {[25, 50, 75].map((p) => (
              <div key={`v${p}`} className="absolute top-0 h-full w-px bg-white/10" style={{ left: `${p}%` }} />
            ))}
            {[25, 50, 75].map((p) => (
              <div key={`h${p}`} className="absolute left-0 h-px w-full bg-white/10" style={{ top: `${p}%` }} />
            ))}
            <div className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25" />
            <span className="absolute left-2 top-1.5 text-[7px] font-semibold uppercase tracking-wide text-[#6a6a6a]">Higher</span>
            <span className="absolute bottom-1.5 left-2 text-[7px] font-semibold uppercase tracking-wide text-[#6a6a6a]">Lower</span>
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[7px] font-semibold uppercase tracking-wide text-[#6a6a6a]">Faster</span>
            <div data-anim="puck"
              className="absolute h-5 w-5 rounded-full bg-[#1ed760]"
              style={{ left: '50%', top: '50%', transform: 'translate(-50%,-50%)' }} />
          </div>
        </div>

        {/* sliders — beat 3 */}
        <div className="mt-4 grid gap-3">
          {[
            ['Bass', 'slider-bass'],
            ['Air', 'slider-air'],
          ].map(([label, key]) => (
            <div key={key}>
              <div className="mb-1 flex items-baseline justify-between">
                <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#a7a7a7]">{label}</span>
                <span data-anim={`${key}-readout`} className="text-[10px] font-semibold tabular-nums text-white">0</span>
              </div>
              <div className="relative h-1 w-full rounded-full bg-[#333333]">
                <div data-anim={`${key}-fill`} className="absolute left-1/2 h-full rounded-full bg-[#1ed760]" style={{ width: '0%' }} />
                <div data-anim={`${key}-thumb`} className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" style={{ left: '50%' }} />
              </div>
            </div>
          ))}
        </div>

        {/* save — beat 5 target */}
        <div data-anim="save-btn"
          className="mt-5 grid h-10 place-items-center rounded-full bg-[#1ed760] text-[12px] font-bold text-black transition-transform">
          Save version
        </div>
      </div>
    </div>
  )
}

/**
 * Beat 5 — the confirmation.
 *
 * The DICE reference keeps its entire system monochrome except one neon-green
 * confirmation screen. That maps onto Spotify green exactly, so this is the
 * single colour moment in the section, as the reference intends.
 */
export function SavedScreen() {
  return (
    <div className="flex h-full flex-col bg-[#1ed760] text-black">
      <div className="flex items-center justify-between px-6 pt-3 text-[10px] font-semibold">
        <span>9:41</span>
        <span className="inline-block h-[8px] w-[14px] rounded-[2px] border border-black/60" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-black text-[#1ed760]">
          <Check size={26} />
        </span>
        <h3 className="mt-6 text-[26px] font-extrabold leading-[1.05] tracking-[-0.02em]">
          That one is<br />yours now
        </h3>
        <p className="mt-3 text-[12px] leading-relaxed text-black/70">
          {T.title} · slowed, dropped two semitones. It plays this way every time until you switch it back.
        </p>

        <div className="mt-7 flex items-center gap-1.5 rounded-full bg-black/10 px-3 py-1.5">
          <Sparkle size={12} />
          <span className="text-[10px] font-bold uppercase tracking-[0.08em]">In your library</span>
        </div>

        <div className="mt-8 grid h-10 w-full place-items-center rounded-full bg-black text-[12px] font-bold text-white">
          Back to the song
        </div>
        <p className="mt-4 text-[10px] leading-relaxed text-black/60">
          {T.artist} still gets the stream. Royalties and play counts are unchanged.
        </p>
      </div>
    </div>
  )
}

export { Play }
