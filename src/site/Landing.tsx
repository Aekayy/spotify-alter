import { useState } from 'react'
import { Banner, Nav } from './Nav'
import { Hero } from './Hero'
import { SourcePicker } from './SourcePicker'
import { Trending } from './Trending'
import { HowItWorks } from './HowItWorks'
import { MobileBand } from './MobileBand'
import { Footer } from './Footer'
import { SiteBar } from './SiteBar'
import { VibeSheet } from '@/components/vibe/VibeSheet'
import { SaveVersion } from '@/screens/SaveVersion'
import { usePlayer } from '@/store/PlayerProvider'

export function Landing({ onOpenPlayer }: { onOpenPlayer: () => void }) {
  const [banner, setBanner] = useState(true)
  const [vibe, setVibe] = useState(false)
  const [save, setSave] = useState(false)
  const { track, settings, update, replace } = usePlayer()

  return (
    <div className="min-h-dvh bg-[--color-black-900] pb-[68px]">
      {banner && <Banner onDismiss={() => setBanner(false)} />}
      <Nav onOpenPlayer={onOpenPlayer} />

      <main>
        <Hero onOpenPlayer={onOpenPlayer} />
        <SourcePicker />
        <Trending />
        <HowItWorks />
        <MobileBand />
      </main>

      <Footer />
      <SiteBar onOpenVibe={() => setVibe(true)} onOpenPlayer={onOpenPlayer} />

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
      <SaveVersion open={save} onClose={() => setSave(false)} onSaved={() => { setSave(false); onOpenPlayer() }} />
    </div>
  )
}
