/*
 * @theme-exempt — phone screens, drawn inside a device frame
 *
 * These are pixels of the Spotify app, and the Spotify app is dark in both
 * themes. Everything here renders inside PhoneFrame, which carries
 * data-theme="dark", so the literal values below sit on the surface they were
 * chosen for. A light variant would be a picture of an app that does not exist.
 */
import { Cover } from '@/components/ui/Cover'
import {
  Check, ChevronDown, ChevronRight, Dots, Download, Globe, Heart, Lock, Pause, Play,
  Repeat, Share, Shuffle, SkipBack, SkipFwd, Sliders, Sparkle,
} from '@/components/Icons'
import { EQ_BANDS } from '@/audio/types'
import { TRACKS } from '@/data/tracks'

const T = TRACKS[0]

/**
 * The product screens, rebuilt at their real 402x874 canvas.
 *
 * These follow the Figma file rather than being simplified diagrams: the same
 * spacing, the same type ramp, the same components. The frame scales them down
 * for the page, so what the walkthrough shows is the interface as designed.
 */

function StatusBar({ dark = false }: { dark?: boolean }) {
  const ink = dark ? 'bg-black' : 'bg-white'
  const text = dark ? 'text-black' : 'text-white'
  return (
    <div className="relative flex h-[54px] items-end justify-between px-6 pb-[6px]">
      <span className={`text-[15px] font-semibold ${text}`}>9:41</span>
      <span className="flex items-center gap-[5px]">
        <span className="flex items-end gap-[2px]">
          {[3, 6, 9, 12].map((h) => <span key={h} className={`w-[3px] rounded-[1px] ${ink}`} style={{ height: h }} />)}
        </span>
        <span className={`h-[13px] w-[17px] rounded-[2px] ${ink}`} style={{ clipPath: 'polygon(0 40%,35% 40%,50% 0,65% 40%,100% 40%,100% 100%,0 100%)' }} />
        <span className={`relative h-[13px] w-[26px] rounded-[4px] border ${dark ? 'border-black/60' : 'border-white/60'}`}>
          <span className={`absolute inset-[2px] right-[7px] rounded-[2px] ${ink}`} />
        </span>
      </span>
    </div>
  )
}

/** Beat 1 and 5: Now Playing. */
export function PlayerScreen() {
  return (
    <div className="relative h-full w-full bg-[#121212]">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[62%]"
        style={{ backgroundImage: `linear-gradient(180deg, ${T.cover[0]}88 0%, ${T.cover[1]}33 42%, transparent 100%)` }}
      />
      <div className="relative flex h-full flex-col">
        <StatusBar />

        <div className="flex items-center justify-between px-5 pt-2">
          <ChevronDown size={22} className="text-white" />
          <div className="text-center">
            <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#a7a7a7]">Playing from album</div>
            <div className="text-[12px] font-semibold text-white">{T.album}</div>
          </div>
          <Dots size={22} className="text-white" />
        </div>

        <div className="px-6 pt-7">
          <Cover from={T.cover[0]} to={T.cover[1]} src={T.art} alt="" rounded="sm" shadow
            className="aspect-square w-full" />
        </div>

        <div className="flex items-start justify-between gap-4 px-6 pt-7">
          <div className="min-w-0">
            <div className="truncate text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-white">{T.title}</div>
            <div className="mt-1 truncate text-[15px] text-[#a7a7a7]">{T.artist}</div>
          </div>
          <Heart size={22} className="mt-1 shrink-0 text-[#a7a7a7]" />
        </div>

        <div className="px-6 pt-6">
          <div className="h-1 w-full overflow-hidden rounded-full bg-[#333333]">
            <div className="h-full w-[38%] rounded-full bg-white" />
          </div>
          <div className="mt-2 flex justify-between text-[11px] font-medium tabular-nums text-[#a7a7a7]">
            <span>1:12</span><span>2:04</span>
          </div>
        </div>

        <div className="flex items-center justify-between px-6 pt-6">
          <Shuffle size={22} className="text-[#a7a7a7]" />
          <SkipBack size={30} className="text-white" />
          <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-black">
            <Pause size={26} />
          </span>
          <SkipFwd size={30} className="text-white" />
          <Repeat size={22} className="text-[#a7a7a7]" />
        </div>

        <div className="mt-auto px-6 pb-8">
          <div data-anim="cta-row"
            className="flex items-center gap-3 rounded-[8px] bg-[#282828] px-4 py-4">
            <Sliders size={20} className="shrink-0 text-[#1ed760]" />
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-bold text-white">Make it yours</span>
              <span className="block truncate text-[12px] text-[#a7a7a7]">Pitch, speed and tone. Save it to your library.</span>
            </span>
            <ChevronRight size={18} className="shrink-0 text-[#a7a7a7]" />
          </div>
        </div>
      </div>
    </div>
  )
}

interface SheetProps {
  /** Static mockups pass a settled state; the walkthrough leaves this off and
   *  drives the same elements through its data-anim hooks instead. */
  preset?: { pitch: number; speed: number; eq: number[]; yours: boolean }
}

/** Beats 2 to 4: the customisation sheet. */
export function SheetScreen({ preset }: SheetProps = {}) {
  const padX = preset ? 0.28 : 0.5
  const padY = preset ? 0.60 : 0.5
  const eqv = preset?.eq ?? [0, 0, 0, 0, 0]
  const yours = preset?.yours ?? false
  const pitchLabel = preset ? `−${Math.abs(preset.pitch)}` : '0'
  const speedLabel = (preset?.speed ?? 1).toFixed(2)
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 bg-black/55" />
      <div className="absolute inset-x-0 bottom-0 top-[92px] rounded-t-[16px] bg-[#1a1a1a] shadow-[0_-12px_40px_rgba(0,0,0,0.5)]">
        <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-[#3e3e3e]" />

        <div className="px-5 pt-4">
          <div className="text-[24px] font-extrabold leading-tight tracking-[-0.01em] text-white">Make it yours</div>
          <p className="mt-1 text-[13px] text-[#a7a7a7]">{T.title} · {T.artist}</p>

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-full bg-[#282828] p-1">
            <span data-anim="ab-original"
            className="grid h-9 place-items-center rounded-full text-[13px] font-bold"
            style={{ background: yours ? 'transparent' : '#1ed760', color: yours ? '#a7a7a7' : '#000000' }}>Original</span>
            <span data-anim="ab-yours"
            className="grid h-9 place-items-center rounded-full text-[13px] font-bold"
            style={{ background: yours ? '#1ed760' : 'transparent', color: yours ? '#000000' : '#a7a7a7' }}>Yours</span>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#a7a7a7]">Pitch and speed</span>
              <span data-anim="pad-readout" className="text-[12px] font-semibold tabular-nums text-white">
                {pitchLabel} · {speedLabel}×
              </span>
            </div>
            <div data-anim="pad" className="relative aspect-[16/11] w-full overflow-hidden rounded-[12px] border border-[#282828] bg-[#1a1a1a]">
              {[25, 50, 75].map((p) => <div key={`v${p}`} className="absolute top-0 h-full w-px bg-white/[0.13]" style={{ left: `${p}%` }} />)}
              {[25, 50, 75].map((p) => <div key={`h${p}`} className="absolute left-0 h-px w-full bg-white/[0.13]" style={{ top: `${p}%` }} />)}
              <div className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25" />
              <span className="absolute left-2.5 top-2 text-[10px] font-semibold uppercase tracking-wide text-[#a7a7a7]">Higher</span>
              <span className="absolute bottom-2 left-2.5 text-[10px] font-semibold uppercase tracking-wide text-[#a7a7a7]">Lower</span>
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold uppercase tracking-wide text-[#a7a7a7]">Faster</span>
              <div
                data-anim="puck"
                className="absolute left-0 top-0 h-[26px] w-[26px] rounded-full bg-[#1ed760] will-change-transform"
                style={{ transform: `translate3d(${padX * 362 - 13}px, ${padY * 249 - 13}px, 0)` }}
              />
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#a7a7a7]">Tone</span>
              <span className="text-[12px] font-semibold text-[#a7a7a7]">Flat</span>
            </div>
            <div className="flex items-end justify-between gap-2 rounded-[12px] border border-[#282828] bg-[#1a1a1a] px-3 py-3">
              {EQ_BANDS.map((band, i) => (
                <div key={band.id} className="flex flex-1 flex-col items-center gap-2">
                  <span data-anim={`eq-${i}-readout`}
                    className="text-[11px] font-semibold tabular-nums"
                    style={{ color: eqv[i] ? '#ffffff' : '#a7a7a7' }}>
                    {eqv[i] ? `+${eqv[i]}` : '0'}
                  </span>
                  <div className="relative h-24 w-full">
                    <div className="absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 rounded-full bg-[#333333]" />
                    <div data-anim={`eq-${i}-fill`} className="absolute left-1/2 w-1 -translate-x-1/2 rounded-full bg-[#1ed760]"
                      style={{ bottom: '50%', height: `${(Math.abs(eqv[i]) / 24) * 100}%` }} />
                    <div data-anim={`eq-${i}-thumb`} className="absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-white"
                      style={{ bottom: `${50 + (eqv[i] / 24) * 100}%` }} />
                  </div>
                  <span className="text-[10px] font-medium text-[#a7a7a7]">{band.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div data-anim="save-btn" className="mt-6 grid h-12 place-items-center rounded-full bg-[#1ed760] text-[15px] font-bold text-black">
            Save version
          </div>
          <p className="mt-3 text-center text-[11px] leading-relaxed text-[#a7a7a7]">
            Your settings are saved, never the audio. {T.artist} still gets the stream.
          </p>
        </div>
      </div>
    </div>
  )
}

/**
 * A fourth screen for the static mockups: the saved library.
 *
 * Not part of the walkthrough timeline, so nothing here is driven by data-anim
 * hooks. It exists so the feature band can show a different surface in each
 * frame rather than the same screen three times.
 */
export function LibraryScreen() {
  const rows: [string, string, string][] = [
    ['Midnight Drive · 2am', 'Slowed · −2', '#E8734A'],
    ['Neon Rush · gym cut', 'Sped up · +3', '#2E5FD4'],
    ['Tide Glass · half speed', 'Slowed · −2', '#154E4A'],
    ['Low Ember · warm tape', 'Night drive · −1', '#C9452F'],
    ['Cross Signal · focus', 'Focus · 0', '#8E44AD'],
  ]
  return (
    <div className="relative h-full w-full bg-[#121212]">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[42%]"
        style={{ backgroundImage: `linear-gradient(180deg, ${T.cover[0]}66, transparent)` }}
      />
      <div className="relative">
        <StatusBar />
        <div className="px-5 pt-2">
          <ChevronDown size={22} className="rotate-90 text-white" />
        </div>

        <div className="px-5 pt-6">
          <Cover from={T.cover[0]} to={T.cover[1]} src={T.art} alt="" rounded="sm" shadow
            className="mx-auto h-[148px] w-[148px]" />
          <div className="mt-7 text-[32px] font-extrabold leading-none tracking-[-0.02em] text-white">
            Your versions
          </div>
          <div className="mt-3 flex items-center gap-2 text-[13px] text-[#a7a7a7]">
            <span className="h-5 w-5 rounded-full bg-[#1ed760]" />
            <span className="font-semibold text-white">You</span>
            <span>·</span><span>22 versions</span>
          </div>

          <div className="mt-5 flex items-center gap-5">
            <Share size={22} className="text-[#a7a7a7]" />
            <Download size={22} className="text-[#a7a7a7]" />
            <Dots size={22} className="text-[#a7a7a7]" />
            <span className="ml-auto grid h-14 w-14 place-items-center rounded-full bg-[#1ed760] text-black">
              <Play size={24} className="ml-[2px]" />
            </span>
          </div>

          <div className="mt-6 grid gap-1">
            {rows.map(([name, meta, col], i) => (
              <div key={name} className="flex items-center gap-3 py-1.5">
                <span className="h-12 w-12 shrink-0 rounded-[4px]"
                  style={{ backgroundImage: `linear-gradient(145deg, ${col}, #1a1a1a)` }} />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-[15px] font-semibold ${i === 0 ? 'text-[#1ed760]' : 'text-white'}`}>
                    {name}
                  </span>
                  <span className="block truncate text-[13px] text-[#a7a7a7]">{meta}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Beat 5: name and keep it. */
export function SavedScreen() {
  const rows: [string, string][] = [
    ['Pitch', '−2 semitones'],
    ['Speed', '0.78×'],
    ['Tone', 'Bass +5, Air +3'],
    ['Space', '30%'],
  ]
  return (
    <div className="relative h-full w-full bg-[#121212]">
      <StatusBar />
      <div className="px-5 pt-6">
        <div className="flex flex-col items-center text-center">
          <Cover from={T.cover[0]} to={T.cover[1]} src={T.art} alt="" rounded="sm" shadow className="h-[104px] w-[104px]" />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#0d3a1e] px-2.5 py-1">
            <Sparkle size={12} className="text-[#1ed760]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#1ed760]">Your version</span>
          </span>
          <div className="mt-4 text-[24px] font-extrabold leading-tight tracking-[-0.01em] text-white">Name it</div>
          <p className="mt-2 max-w-[34ch] text-[13px] leading-relaxed text-[#a7a7a7]">
            This is how it appears in your library and to anyone you share it with.
          </p>
        </div>

        <div className="mt-5 flex h-12 items-center rounded-[8px] border border-[#1ed760] bg-[#1a1a1a] px-4">
          <span className="flex-1 truncate text-[15px] font-semibold text-white">Midnight Drive · 2am</span>
          <span className="text-[11px] tabular-nums text-[#a7a7a7]">19/48</span>
        </div>

        <dl className="mt-5 divide-y divide-[#282828] rounded-[8px] bg-[#1a1a1a] px-4">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2.5">
              <dt className="text-[13px] text-[#a7a7a7]">{k}</dt>
              <dd className="text-[13px] font-semibold tabular-nums text-white">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <span className="flex h-11 items-center justify-center gap-2 rounded-full border border-white bg-white/[0.08] text-[13px] font-bold text-white">
            <Lock size={16} /> Private
          </span>
          <span className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#282828] text-[13px] font-bold text-[#a7a7a7]">
            <Globe size={16} /> Share it
          </span>
        </div>

        <div data-anim="confirm" className="mt-5 flex h-12 items-center justify-center gap-2 rounded-full bg-[#1ed760] text-[15px] font-bold text-black">
          <Check size={18} /> Saved to your library
        </div>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-[#a7a7a7]">
          Private versions are yours alone. Sharing publishes the settings only, never the audio.
        </p>
      </div>
    </div>
  )
}
