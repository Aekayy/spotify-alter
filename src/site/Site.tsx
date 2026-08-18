import { Nav } from './Nav'
import { Hero } from './Hero'
import { TryIt } from './demo/TryIt'
import { DemoProvider } from './demo/DemoContext'
import { FloatingCta } from './FloatingCta'
import { Product } from './Product'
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
  return (
    <DemoProvider>
    <div className="min-h-dvh bg-[#121212]">
      <Nav />
      <main>
        <Hero />
        <TryIt />
        <CaseStudy />
        <Product>
          <Walkthrough />
          <FeatureBand />
          <WebBand />
          <Showcase />
          <HowItWorks />
          <ForArtists />
        </Product>
      </main>
      <FloatingCta />
      <Footer />
    </div>
    </DemoProvider>
  )
}
