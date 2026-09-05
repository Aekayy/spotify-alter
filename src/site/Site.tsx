import { useEffect } from 'react'
import { TopBar } from './TopBar'
import { LibraryRail } from './LibraryRail'
import { FloorBar } from './FloorBar'
import { Hero } from './Hero'
import { TryIt } from './demo/TryIt'
import { DemoProvider } from './demo/DemoContext'
import { Product } from './Product'
import { Showcase } from './Showcase'
import { ForArtists } from './ForArtists'
import { CaseStudy } from './casestudy/CaseStudy'
import { FeatureBand } from './FeatureBand'
import { WebBand } from './WebBand'
import { CarPlayBand } from './CarPlayBand'
import { Walkthrough } from './mockups/Walkthrough'
import { Footer } from './Footer'
import { startReveal } from './reveal'

/**
 * The shell, rebuilt to website.md.
 *
 * The page used to be a centred marketing column: a full width nav band, a
 * 1200px measure, sections stacked down the middle. The reference is a
 * streaming app instead, so the page is now the app's own furniture: a black
 * canvas with a 64px bar across the top, a 340px library rail on the left, a
 * rounded carbon column beside it, and a bar pinned to the floor.
 *
 * Nothing was dropped in the move. Every section that existed before is still
 * here in the same order, with the same anchors, because the rail and the
 * footer both link to them by id. What changed is the frame around them and
 * the shape language inside: pills instead of squares, 6px on content, one
 * green reserved for play, and a type ramp that tops out at 24px.
 *
 * The two plates float on the canvas with an 8px gutter. That gutter is doing
 * real work: without it the carbon columns meet the black edge of the viewport
 * and the whole thing reads as one flat surface with lines drawn on it.
 */
export default function Site() {
  // Started after mount, so the hidden state only ever exists on a page where
  // the script that removes it is already running.
  useEffect(() => startReveal(), [])

  return (
    <DemoProvider>
      <div className="min-h-dvh bg-(--page) text-(--ink)">
        <TopBar />

        <div className="shell-grid">
          <LibraryRail />

          <div className="plate main-column min-w-0">
            <main>
              <Hero />
              <TryIt />
              <CaseStudy />
              <Product>
                <Walkthrough />
                <FeatureBand />
                <WebBand />
                {/* Phone, then desktop, then the car. The order is deliberate:
                    the car is the surface that takes everything away, so it
                    only makes sense once the reader has seen what there was. */}
                <CarPlayBand />
                <Showcase />
                <ForArtists />
              </Product>
            </main>
            <Footer />
          </div>
        </div>

        <FloorBar />
      </div>
    </DemoProvider>
  )
}
