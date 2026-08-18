import { useEffect } from 'react'
import { Nav } from './Nav'
import { Hero } from './Hero'
import { TryIt } from './demo/TryIt'
import { DemoProvider } from './demo/DemoContext'
import { Product } from './Product'
import { Showcase } from './Showcase'
import { ForArtists } from './ForArtists'
import { CaseStudy } from './casestudy/CaseStudy'
import { FeatureBand } from './FeatureBand'
import { WebBand } from './WebBand'
import { Walkthrough } from './mockups/Walkthrough'
import { Footer } from './Footer'
import { startReveal } from './reveal'

/**
 * Section order follows musicweb.md: nav, hero, try it, the case study, then
 * the product itself.
 *
 * There is no separate How it works band. It listed the same four moves the
 * walkthrough already demonstrates, so the page said everything twice; the
 * walkthrough carries that heading now because it is the one that shows it.
 */
export default function Site() {
  // Started after mount, so the hidden state only ever exists on a page where
  // the script that removes it is already running.
  useEffect(() => startReveal(), [])

  return (
    <DemoProvider>
    <div className="min-h-dvh bg-(--page) text-(--ink)">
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
          <ForArtists />
        </Product>
      </main>
      <Footer />
    </div>
    </DemoProvider>
  )
}
