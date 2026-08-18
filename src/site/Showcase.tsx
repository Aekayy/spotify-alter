import { PhoneFrame } from './mockups/PhoneFrame'
import { WebBrowseScreen, WEB_H, WEB_W } from './mockups/WebScreens'
import { LibraryScreen } from './mockups/Screens'
import { TRACKS } from '@/data/tracks'
import { COMMUNITY } from '@/store/library'
import { describe } from '@/lib/format'
import { Cover } from '@/components/ui/Cover'

function BrowserFrame({ scale, children }: { scale: number; children: React.ReactNode }) {
  const w = Math.round(WEB_W * scale)
  const h = Math.round(WEB_H * scale)
  return (
    <div data-theme="dark" className="overflow-hidden rounded-[8px] bg-[#0a0a0a] ring-1 ring-white/10 text-(--ink)" style={{ width: w }}>
      <div className="flex items-center gap-2 bg-(--surface) px-3 py-2.5">
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <span key={c} className="h-[10px] w-[10px] rounded-full" style={{ background: c }} />
        ))}
        <span className="ml-3 flex h-6 flex-1 items-center rounded-[4px] bg-(--surface-2) px-3">
          <span className="t-caption text-(--ink-muted)">open.spotify.com</span>
        </span>
      </div>
      <div className="relative overflow-hidden" style={{ width: w, height: h }}>
        <div style={{ width: WEB_W, height: WEB_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

/**
 * What other listeners have already made.
 *
 * Shown as the browse surface rather than a grid of cards, because the point is
 * that these live inside Spotify next to everything else, not in a separate
 * gallery on a marketing page.
 */
export function Showcase() {
  const recent = COMMUNITY.slice(0, 4)

  return (
    <section id="around" className="scroll-mt-20 py-16 md:py-[64px]">
      <div className="shell">
        {/* Left aligned, like every other band on the page. This heading and
            the browser below it used to be centred while the library block
            underneath started at the page margin, so the section had three
            different left edges stacked on top of each other. */}
        <div className="mb-10 max-w-[54ch]">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-(--accent-ink)">
            Around the world
          </p>
          <h2 className="t-heading-sm mb-3 max-w-[20ch] text-(--ink)">
            Play it the way someone in Seoul does
          </h2>
          <p className="t-body max-w-[46ch] text-(--ink-muted)">
            Versions saved by listeners anywhere show up in browse. Same recording, their
            settings, your copy of the track.
          </p>
        </div>

        <div className="flex">
          <div className="hidden xl:block"><BrowserFrame scale={0.6}><WebBrowseScreen /></BrowserFrame></div>
          <div className="hidden lg:block xl:hidden"><BrowserFrame scale={0.48}><WebBrowseScreen /></BrowserFrame></div>
          <div className="hidden sm:block lg:hidden"><BrowserFrame scale={0.38}><WebBrowseScreen /></BrowserFrame></div>
          <div className="sm:hidden"><BrowserFrame scale={0.23}><WebBrowseScreen /></BrowserFrame></div>
        </div>

        {/* ── the library, phone left, copy and recent saves right ── */}
        <div id="library" className="mt-20 scroll-mt-20 grid items-center gap-12 lg:grid-cols-[auto_1fr] lg:gap-16">
          <div className="mx-auto lg:mx-0">
            <PhoneFrame scale={0.52}><LibraryScreen /></PhoneFrame>
          </div>

          <div>
            <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-(--accent-ink)">
              Your library
            </p>
            <h3 className="t-heading-sm max-w-[18ch] text-(--ink)">Everything you keep, in one place</h3>
            <p className="t-body mt-5 max-w-[42ch] text-(--ink-muted)">
              Saved versions sit alongside your playlists. Open one and it plays your way.
              Switch back to the original whenever you like.
            </p>

            {/* fills the space the copy leaves, and shows what a saved version holds */}
            <div className="mt-8 grid gap-2 sm:grid-cols-2">
              {recent.map((v) => {
                const t = TRACKS.find((x) => x.id === v.trackId) ?? TRACKS[0]
                return (
                  <div key={v.id} className="flex items-center gap-3 rounded-[4px] border border-(--line) bg-(--surface) p-3">
                    <Cover from={t.cover[0]} to={t.cover[1]} src={t.art} alt="" rounded="xs" className="h-12 w-12 shrink-0" />
                    <span className="min-w-0">
                      <span className="t-body-sm block truncate font-semibold text-(--ink)">{v.name}</span>
                      <span className="t-caption block truncate text-(--ink-muted)">{describe(v.settings)}</span>
                    </span>
                  </div>
                )
              })}
            </div>

            <button
              onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn btn-invert btn-lg mt-8"
            >
              Make one of your own
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
