import { BRAND } from '@/brand'
import { SpotifyMark } from './SpotifyMark'

/** Where the portfolio lives, now that there is one to go back to. */
const PORTFOLIO = 'https://www.abhikrish.us'

/**
 * The way back, and what this is.
 *
 * This was a four level breadcrumb: Home, Projects, Side Quests, Spotify Alter.
 * Two things were wrong with it. The ancestors were plain text rather than
 * links, because the portfolio did not exist yet and a breadcrumb whose links
 * go nowhere is worse than none at all. And a trail is the wrong shape anyway
 * for a site someone arrives at from a link rather than by walking down a
 * hierarchy: it describes a path they never took.
 *
 * So it is a destination instead of a trail. One button that goes somewhere
 * real, then the mark and the name of the thing you are looking at. Three
 * elements, and the only interactive one is the one worth pressing.
 *
 * Still marked up as a nav, because that is what it is. The link is first in
 * the DOM so it is also the first thing a keyboard reaches.
 */
export function Breadcrumb() {
  return (
    <nav aria-label="Site" className="flex min-w-0 items-center gap-3 sm:gap-4">
      <a
        href={PORTFOLIO}
        /* --radius-badges, not a pill. The app inside uses pills; the site
           around it is square, and a test enforces that. */
        className="group flex shrink-0 items-center gap-2 rounded-(--radius-badges)
                   border border-(--line) px-3 py-1.5 text-(--ink-muted)
                   transition-colors hover:border-(--line-strong) hover:text-(--ink)"
      >
        {/* Moves a little on hover, in the direction it is about to take you. */}
        <svg
          width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"
          className="shrink-0 transition-transform duration-200 ease-(--ease-out) group-hover:-translate-x-0.5"
        >
          <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {/* The label goes on a phone, the arrow does not. At 375px this sits
            beside a mark, a title and a call to action, and an arrow pointing
            left is understood on its own. */}
        <span className="t-body-sm hidden whitespace-nowrap sm:inline">Back to portfolio</span>
        <span className="sr-only sm:hidden">Back to portfolio</span>
      </a>

      <span aria-hidden="true" className="h-5 w-px shrink-0 bg-(--line)" />

      <span className="flex min-w-0 items-center gap-2">
        <SpotifyMark size={18} className="shrink-0" />
        <span
          aria-current="page"
          className="t-body-sm truncate font-semibold tracking-[-0.01em] text-(--ink)"
        >
          {BRAND.full}
        </span>
      </span>
    </nav>
  )
}
