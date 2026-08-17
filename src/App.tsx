import { useState } from 'react'
import { PlayerProvider, usePlayer } from '@/store/PlayerProvider'
import { Sidebar } from '@/components/chrome/Sidebar'
import { TabBar, type Tab } from '@/components/chrome/TabBar'
import { NowPlayingBar } from '@/components/chrome/NowPlayingBar'
import { NowPlaying } from '@/screens/NowPlaying'
import { AlteredHome } from '@/screens/AlteredHome'
import { YourVersions } from '@/screens/YourVersions'
import { Search } from '@/screens/Search'
import { SaveVersion } from '@/screens/SaveVersion'
import { VibeSheet } from '@/components/vibe/VibeSheet'
import { Onboarding, hasOnboarded } from '@/components/onboarding/Onboarding'
import { Cover } from '@/components/ui/Cover'
import { Pause, Play, Sliders } from '@/components/Icons'
import { isNeutral } from '@/audio/types'
import { Landing } from '@/site/Landing'
import { ArrowLeft } from '@/components/Icons'

function MiniPlayer({ onOpen, onOpenVibe }: { onOpen: () => void; onOpenVibe: () => void }) {
  const { track, playing, toggle, settings, rendering, time, duration } = usePlayer()
  const altered = rendering === 'yours' && !isNeutral(settings)
  const pct = duration > 0 ? (time / duration) * 100 : 0

  return (
    <div className="fixed inset-x-2 bottom-[calc(var(--tabbar-h)+6px)] z-30 md:hidden">
      <div className="overflow-hidden rounded-[6px] bg-[#2a2a2a] shadow-[0_6px_20px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-3 px-2 py-2">
          <button onClick={onOpen} className="shrink-0" aria-label="Open now playing">
            <Cover from={track.cover[0]} to={track.cover[1]} rounded="xs" className="h-10 w-10" />
          </button>
          <button onClick={onOpen} className="min-w-0 flex-1 text-left">
            <div className="truncate text-[13px] font-semibold text-white">{track.title}</div>
            <div className="truncate text-[11px] text-[--color-text-secondary]">
              {altered ? `${track.artist} · yours` : track.artist}
            </div>
          </button>
          <button onClick={onOpenVibe} aria-label="Make it yours" className={altered ? 'p-1.5 text-[--color-accent]' : 'p-1.5 text-[--color-text-secondary]'}>
            <Sliders size={20} />
          </button>
          <button onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} className="p-1.5 text-white">
            {playing ? <Pause size={20} /> : <Play size={20} />}
          </button>
        </div>
        <div className="mx-2 mb-1 h-[2px] overflow-hidden rounded-full bg-white/20">
          <div className="h-full bg-white transition-[width] duration-150" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  )
}

function Shell({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>('home')
  const [full, setFull] = useState(false)
  const [vibe, setVibe] = useState(false)
  const [save, setSave] = useState(false)
  const [onboarding, setOnboarding] = useState(() => !hasOnboarded())
  const { track, settings, update, replace } = usePlayer()

  const screen = tab === 'home' ? <AlteredHome /> : tab === 'search' ? <Search /> : <YourVersions />

  return (
    <div className="flex h-[100dvh] flex-col bg-black md:p-2">
      <div className="flex min-h-0 flex-1 gap-2">
        <Sidebar active={tab} onChange={setTab} />

        <main className="scroll-y min-w-0 flex-1 rounded-none bg-[--color-surface-base] pb-[calc(var(--tabbar-h)+64px)] md:rounded-[--radius-sm] md:pb-0">
          <button
            onClick={onExit}
            className="sticky top-0 z-20 flex w-full items-center gap-2 bg-[--color-surface-base]/95 px-4 py-3 text-[13px] font-semibold text-[--color-text-secondary] backdrop-blur transition-colors hover:text-white md:px-6"
          >
            <ArrowLeft size={16} /> Back to site
          </button>
          {screen}
        </main>

        {/* desktop: now playing as a right-hand panel */}
        {full && (
          <aside className="hidden w-[380px] shrink-0 overflow-hidden rounded-[--radius-sm] bg-[--color-surface-raised] lg:block">
            <NowPlaying onClose={() => setFull(false)} onOpenVibe={() => setVibe(true)} />
          </aside>
        )}
      </div>

      <NowPlayingBar onOpenVibe={() => setVibe(true)} onOpenFull={() => setFull((v) => !v)} />

      {/* mobile */}
      <MiniPlayer onOpen={() => setFull(true)} onOpenVibe={() => setVibe(true)} />
      <TabBar active={tab} onChange={setTab} />

      {full && (
        <div className="fixed inset-0 z-40 animate-rise bg-[--color-surface-base] lg:hidden">
          <NowPlaying onClose={() => setFull(false)} onOpenVibe={() => setVibe(true)} />
        </div>
      )}

      <VibeSheet
        open={vibe}
        onClose={() => setVibe(false)}
        settings={settings}
        onChange={update}
        onReplace={replace}
        onSave={() => { setVibe(false); setSave(true) }}
        trackTitle={track.title}
        artist={track.artist}
      />

      <SaveVersion
        open={save}
        onClose={() => setSave(false)}
        onSaved={() => { setSave(false); setTab('library') }}
      />

      {onboarding && <Onboarding onDone={() => setOnboarding(false)} />}
    </div>
  )
}

function Root() {
  const [view, setView] = useState<'site' | 'app'>('site')
  return view === 'site'
    ? <Landing onOpenPlayer={() => { window.scrollTo(0, 0); setView('app') }} />
    : <Shell onExit={() => setView('site')} />
}

export default function App() {
  return (
    <PlayerProvider>
      <Root />
    </PlayerProvider>
  )
}
