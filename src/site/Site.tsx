import { useState } from 'react'
import { Banner, Nav } from './Nav'
import { Hero } from './Hero'
import { TryIt } from './demo/TryIt'
import { HowItWorks } from './HowItWorks'
import { Showcase } from './Showcase'
import { ForArtists } from './ForArtists'
import { MobileBand } from './MobileBand'
import { Footer } from './Footer'

/**
 * The marketing site.
 *
 * It does not import a single product screen. The only interactive piece is
 * the demo in <TryIt />, which owns its own audio state via useDemo and shares
 * nothing with the application beyond the AudioEngine library.
 */
export default function Site() {
  const [banner, setBanner] = useState(true)

  return (
    <div className="min-h-dvh bg-(--color-black-900)">
      {banner && <Banner onDismiss={() => setBanner(false)} />}
      <Nav />
      <main>
        <Hero />
        <TryIt />
        <HowItWorks />
        <Showcase />
        <ForArtists />
        <MobileBand />
      </main>
      <Footer />
    </div>
  )
}
