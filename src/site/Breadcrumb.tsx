import { BRAND } from '@/brand'
import { SpotifyMark } from './SpotifyMark'

/**
 * Where this project sits inside the portfolio.
 *
 * This replaces the Spotify lockup that used to be here, and the change is
 * about scope rather than decoration. On its own the site reads as though
 * Spotify built it. As Home → Side Quests → Spotify Alter it reads as one
 * piece of work by one designer, which is what a portfolio has to say.
 *
 * The two ancestors are plain text, not links. The portfolio they point at
 * does not exist yet, and a breadcrumb whose links 404 is worse than one that
 * is honestly inert — a reviewer clicks it, gets nothing, and stops trusting
 * the rest. They become anchors the day there is somewhere to go.
 *
 * Marked up as an ordered list inside a labelled nav because that is what a
 * breadcrumb is; assistive technology announces the trail and the current page
 * rather than reading three unrelated words.
 */
export function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
      <img
        src="img/ak-logo.png"
        alt="Abhinav Krishnan"
        width={30}
        height={30}
        className="h-[30px] w-[30px] shrink-0 rounded-[6px] object-cover"
      />

      <ol className="flex min-w-0 items-center gap-1.5 sm:gap-2">
        {/* Hidden on phones. Three levels, two marks and a theme toggle do not
            fit beside a call to action at 375px, and the level that matters is
            the one you are on. */}
        {/* Four levels is a lot of bar, so they drop off from the left as room
            runs out: the further from the current page, the sooner it goes.
            Home and Projects need a wide viewport, Side Quests holds on to the
            tablet range, and the project itself never leaves. */}
        <li className="hidden lg:block">
          <span className="t-body-sm text-(--ink-muted)">Home</span>
        </li>
        <Chevron className="hidden lg:block" />
        <li className="hidden lg:block">
          <span className="t-body-sm text-(--ink-muted)">Projects</span>
        </li>
        <Chevron className="hidden lg:block" />
        <li className="hidden md:block">
          <span className="t-body-sm whitespace-nowrap text-(--ink-muted)">Side Quests</span>
        </li>
        <Chevron className="hidden md:block" />

        <li className="flex min-w-0 items-center gap-1.5">
          <SpotifyMark size={17} className="shrink-0" />
          <span
            aria-current="page"
            className="t-body-sm truncate font-semibold tracking-[-0.01em] text-(--ink)"
          >
            {BRAND.full}
          </span>
        </li>
      </ol>
    </nav>
  )
}

/** Separator. Decorative, so the list order carries the meaning instead. */
function Chevron({ className = '' }: { className?: string }) {
  return (
    <li aria-hidden="true" className={className}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-(--line-strong)">
        <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </li>
  )
}
