/*
 * @theme-exempt — desktop screens, drawn inside browser chrome
 *
 * These are pixels of the Spotify app, and the Spotify app is dark in both
 * themes. Everything here renders inside BrowserFrame, which carries
 * data-theme="dark", so the literal values below sit on the surface they were
 * chosen for. A light variant would be a picture of an app that does not exist.
 */
import { Cover } from '@/components/ui/Cover'
import {
  Dots, Heart, Home, Library, Pause, Play, Repeat, Search, Shuffle,
  SkipBack, SkipFwd, Sliders, Sparkle,
} from '@/components/Icons'
import { EQ_BANDS } from '@/audio/types'
import { TRACKS } from '@/data/tracks'

/**
 * Desktop surfaces, authored at 1440 x 900 and scaled into a browser frame.
 *
 * Written standalone rather than reusing the product's components, because the
 * site deliberately shares no state with the application. These are mockups of
 * that interface, built from the same tokens and icons so they cannot drift on
 * colour or type.
 */
export const WEB_W = 1440
export const WEB_H = 900

const T = TRACKS[0]

function Sidebar() {
  return (
    <aside className="flex w-[248px] shrink-0 flex-col gap-2 p-2">
      <div className="rounded-[8px] bg-[#181818] px-3 py-4">
        {[['Home', Home, true], ['Search', Search, false]].map(([label, Icon, on]) => {
          const I = Icon as typeof Home
          return (
            <div key={label as string} className="flex items-center gap-4 px-2 py-2.5">
              <I size={22} filled={on as boolean} className={on ? 'text-white' : 'text-[#a7a7a7]'} />
              <span className={`text-[15px] font-bold ${on ? 'text-white' : 'text-[#a7a7a7]'}`}>{label as string}</span>
            </div>
          )
        })}
      </div>
      <div className="flex min-h-0 flex-1 flex-col rounded-[8px] bg-[#181818] p-3">
        <div className="mb-3 flex items-center gap-3 px-1">
          <Library size={22} className="text-[#a7a7a7]" />
          <span className="text-[15px] font-bold text-[#a7a7a7]">Your Library</span>
        </div>
        {TRACKS.slice(0, 6).map((t, i) => (
          <div key={t.id} className="flex items-center gap-3 rounded-[4px] p-2">
            <Cover from={t.cover[0]} to={t.cover[1]} src={t.art} alt="" rounded="xs" className="h-11 w-11 shrink-0" />
            <span className="min-w-0">
              <span className={`block truncate text-[14px] font-semibold ${i === 0 ? 'text-[#1ed760]' : 'text-white'}`}>
                {t.title}{i === 0 ? ' · 2am' : ''}
              </span>
              <span className="block truncate text-[12px] text-[#a7a7a7]">
                {i === 0 ? 'Version · You' : t.artist}
              </span>
            </span>
          </div>
        ))}
      </div>
    </aside>
  )
}

function Transport({ altered }: { altered: boolean }) {
  return (
    <footer className="flex h-[76px] shrink-0 items-center gap-6 border-t border-[#282828] px-4">
      <div className="flex w-[26%] min-w-0 items-center gap-3">
        <Cover from={T.cover[0]} to={T.cover[1]} src={T.art} alt="" rounded="xs" className="h-14 w-14 shrink-0" />
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-semibold text-white">{T.title}</span>
          <span className="block truncate text-[12px] text-[#a7a7a7]">
            {altered ? `${T.artist} · altered by you` : T.artist}
          </span>
        </span>
        <Heart size={18} className="ml-1 shrink-0 text-[#a7a7a7]" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
        <div className="flex items-center gap-6">
          <Shuffle size={18} className="text-[#a7a7a7]" />
          <SkipBack size={20} className="text-white" />
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-black">
            {altered ? <Pause size={16} /> : <Play size={16} className="ml-[1px]" />}
          </span>
          <SkipFwd size={20} className="text-white" />
          <Repeat size={18} className="text-[#a7a7a7]" />
        </div>
        <div className="flex w-full max-w-[520px] items-center gap-2">
          <span className="text-[11px] tabular-nums text-[#a7a7a7]">1:12</span>
          <span className="h-1 flex-1 overflow-hidden rounded-full bg-[#333333]">
            <span className="block h-full w-[38%] rounded-full bg-white" />
          </span>
          <span className="text-[11px] tabular-nums text-[#a7a7a7]">2:04</span>
        </div>
      </div>
      <div className="flex w-[26%] items-center justify-end gap-3">
        {altered && <span className="text-[11px] font-medium text-[#1ed760]">−2 · 0.78× · big reverb</span>}
        <span className="grid h-9 w-9 place-items-center rounded-full">
          <Sliders size={20} className={altered ? 'text-[#1ed760]' : 'text-[#a7a7a7]'} />
        </span>
      </div>
    </footer>
  )
}

/** The alter panel open beside the track, which is the desktop equivalent of the sheet. */
export function WebAlterScreen() {
  return (
    <div className="flex h-full w-full flex-col bg-black text-white">
      <div className="flex min-h-0 flex-1 gap-2 p-2">
        <Sidebar />
        <main className="relative min-w-0 flex-1 overflow-hidden rounded-[8px] bg-[#121212]">
          <div className="absolute inset-x-0 top-0 h-[320px]"
            style={{ backgroundImage: `linear-gradient(180deg, ${T.cover[0]}66, transparent)` }} />
          <div className="relative flex gap-8 p-8">
            <Cover from={T.cover[0]} to={T.cover[1]} src={T.art} alt="" rounded="sm" shadow
              className="h-[232px] w-[232px] shrink-0" />
            <div className="min-w-0 pt-8">
              <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#a7a7a7]">Song</div>
              <div className="mt-3 text-[64px] font-extrabold leading-none tracking-[-0.03em]">{T.title}</div>
              <div className="mt-5 flex items-center gap-2 text-[14px] text-[#a7a7a7]">
                <span className="h-6 w-6 rounded-full bg-[#1ed760]" />
                <span className="font-semibold text-white">{T.artist}</span>
                <span>·</span><span>{T.album}</span>
              </div>
            </div>
          </div>
          <div className="relative flex items-center gap-6 px-8">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-[#1ed760] text-black">
              <Play size={24} className="ml-[2px]" />
            </span>
            <Shuffle size={26} className="text-[#a7a7a7]" />
            <Dots size={26} className="text-[#a7a7a7]" />
          </div>
        </main>

        {/* the alter panel */}
        <aside className="w-[360px] shrink-0 rounded-[8px] bg-[#181818] p-5">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-[18px] font-extrabold tracking-[-0.01em]">Make it yours</span>
            <Sparkle size={18} className="text-[#1ed760]" />
          </div>

          <div className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-[#282828] p-1">
            <span className="grid h-9 place-items-center rounded-full text-[13px] font-bold text-[#a7a7a7]">Original</span>
            <span className="grid h-9 place-items-center rounded-full bg-[#1ed760] text-[13px] font-bold text-black">Yours</span>
          </div>

          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#a7a7a7]">Pitch and speed</span>
            <span className="text-[12px] font-semibold tabular-nums">−2 · 0.78×</span>
          </div>
          <div className="relative mb-6 aspect-[16/11] w-full overflow-hidden rounded-[8px] border border-[#282828] bg-[#121212]">
            {[25, 50, 75].map((p) => <span key={`v${p}`} className="absolute top-0 h-full w-px bg-white/10" style={{ left: `${p}%` }} />)}
            {[25, 50, 75].map((p) => <span key={`h${p}`} className="absolute left-0 h-px w-full bg-white/10" style={{ top: `${p}%` }} />)}
            <span className="absolute h-6 w-6 rounded-full bg-[#1ed760]"
              style={{ left: '28%', top: '60%', transform: 'translate(-50%,-50%)', boxShadow: '0 0 0 10px rgba(30,215,96,0.16)' }} />
          </div>

          <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-[#a7a7a7]">Tone</div>
          <div className="mb-6 flex items-end justify-between gap-2 rounded-[8px] border border-[#282828] bg-[#121212] px-3 py-3">
            {EQ_BANDS.map((b, i) => {
              const v = [5, 0, 0, 0, 3][i]
              return (
                <span key={b.id} className="flex flex-1 flex-col items-center gap-2">
                  <span className={`text-[11px] font-semibold tabular-nums ${v ? 'text-white' : 'text-[#a7a7a7]'}`}>{v ? `+${v}` : '0'}</span>
                  <span className="relative h-20 w-full">
                    <span className="absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 rounded-full bg-[#333333]" />
                    <span className="absolute left-1/2 w-1 -translate-x-1/2 rounded-full bg-[#1ed760]"
                      style={{ bottom: '50%', height: `${(v / 24) * 100}%` }} />
                    <span className="absolute left-1/2 h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full bg-white"
                      style={{ bottom: `${50 + (v / 24) * 100}%` }} />
                  </span>
                  <span className="text-[10px] text-[#a7a7a7]">{b.label}</span>
                </span>
              )
            })}
          </div>

          <div className="grid h-11 place-items-center rounded-full bg-[#1ed760] text-[14px] font-bold text-black">
            Save version
          </div>
        </aside>
      </div>
      <Transport altered />
    </div>
  )
}

/** Browsing what other listeners have saved. */
export function WebBrowseScreen() {
  return (
    <div className="flex h-full w-full flex-col bg-black text-white">
      <div className="flex min-h-0 flex-1 gap-2 p-2">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-hidden rounded-[8px] bg-[#121212] p-8">
          <div className="text-[32px] font-extrabold tracking-[-0.02em]">Versions from around the world</div>
          <p className="mt-2 text-[15px] text-[#a7a7a7]">
            Saved by listeners anywhere. Each one plays on your own copy of the track.
          </p>

          <div className="mt-8 flex gap-2">
            {['All', 'Slowed', 'Sped up', 'Night drive', 'Gym'].map((c, i) => (
              <span key={c} className={`grid h-8 place-items-center rounded-full px-4 text-[13px] font-medium ${
                i === 0 ? 'bg-[#1ed760] text-black' : 'bg-[#2a2a2a] text-white'}`}>
                {c}
              </span>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-5 gap-4">
            {TRACKS.slice(0, 10).map((t, i) => (
              <div key={`${t.id}-${i}`}>
                <Cover from={t.cover[0]} to={t.cover[1]} src={t.art} alt="" rounded="xs" className="mb-3 aspect-square w-full">
                  <span className="absolute left-2 top-2 rounded-[3px] bg-black/65 px-1.5 py-[2px] text-[9px] font-bold uppercase tracking-wider">
                    {['Slowed', 'Sped up', 'Night drive', 'Focus', 'Gym'][i % 5]}
                  </span>
                </Cover>
                <div className="truncate text-[14px] font-semibold">{t.title}</div>
                <div className="truncate text-[12px] text-[#a7a7a7]">
                  {['@nightdrive', '@barbellfm', '@slowweather', '@tapehiss', '@clipsrus'][i % 5]}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
      <Transport altered={false} />
    </div>
  )
}
