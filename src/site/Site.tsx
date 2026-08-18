import { useState } from 'react'
import { Banner, Nav } from './Nav'
import { Hero } from './Hero'
import { TryIt } from './demo/TryIt'
import { DemoProvider } from './demo/DemoContext'
import { FloatingCta } from './FloatingCta'
import { Showcase } from './Showcase'
import { HowItWorks } from './HowItWorks'
import { ForArtists } from './ForArtists'
import { CaseStudy } from './casestudy/CaseStudy'
import { FeatureBand } from './FeatureBand'
import { WebBand } from './WebBand'
import { Walkthrough } from './mockups/Walkthrough'
import { Footer } from './Footer'

/**
 * Section order follows musicweb.md: banner, nav over hero, split hero,
 * search + upload, trending grid, explanatory bands, light device band, footer.
 */
export default function Site() {
  const [banner, setBanner] = useState(true)
  return (
    <DemoProvider>
    <div className="min-h-dvh bg-[#121212]">
      {banner && <Banner onDismiss={() => setBanner(false)} />}
      <Nav />
      <main>
        <Hero />
        <CaseStudy />
        <TryIt />
        <Walkthrough />
        <FeatureBand />
        <WebBand />
        <Showcase />
        <HowItWorks />
        <ForArtists />
      </main>
      <FloatingCta />
      <Footer />
    </div>
    </DemoProvider>
  )
}
