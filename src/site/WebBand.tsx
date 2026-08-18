import { useState } from 'react'
import { WebAlterScreen, WebBrowseScreen, WEB_H, WEB_W } from './mockups/WebScreens'
import { cn } from '@/lib/cn'

/** Browser chrome, sized so the 1440 x 900 screen inside scales cleanly. */
function BrowserFrame({ scale, children }: { scale: number; children: React.ReactNode }) {
  const w = Math.round(WEB_W * scale)
  const h = Math.round(WEB_H * scale)
  return (
    <div className="overflow-hidden rounded-[8px] bg-[#0a0a0a] ring-1 ring-white/10" style={{ width: w }}>
      <div className="flex items-center gap-2 bg-[#1a1a1a] px-3 py-2.5">
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <span key={c} className="h-[10px] w-[10px] rounded-full" style={{ background: c }} />
        ))}
        <span className="ml-3 flex h-6 flex-1 items-center rounded-[4px] bg-[#242424] px-3">
          <span className="t-caption text-[#6a6a6a]">open.spotify.com</span>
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

const VIEWS = [
  {
    id: 'alter',
    tab: 'Altering a track',
    title: 'The panel sits beside the song',
    body: 'No modal, no separate page. The controls open in the right rail so the track you are changing stays in front of you.',
    screen: <WebAlterScreen />,
  },
  {
    id: 'browse',
    tab: 'Browsing versions',
    title: 'Everything saved, from everywhere',
    body: 'Filter by the kind of change rather than by genre. Slowed, sped up, night drive. Each one plays on your own copy.',
    screen: <WebBrowseScreen />,
  },
]

/**
 * The desktop surfaces. Tabbed rather than stacked, because two full browser
 * frames side by side would each be too small to read anything in.
 */
export function WebBand() {
  const [i, setI] = useState(0)
  const v = VIEWS[i]

  return (
    <section id="desktop" className="scroll-mt-20 border-y border-[#282828] bg-[#181818] py-16 md:py-[64px]">
      <div className="shell">
        <div className="mb-10 max-w-[58ch]">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
            On the desktop
          </p>
          <h2 className="t-heading text-white">The same feature, more room</h2>
          <p className="t-body mt-5 max-w-[48ch] text-[#a7a7a7]">
            Desktop has space the phone does not, so the controls sit open beside the track
            instead of rising over it.
          </p>
        </div>

        <div className="mb-8 flex flex-wrap gap-2" role="tablist">
          {VIEWS.map((view, k) => (
            <button
              key={view.id}
              role="tab"
              aria-selected={k === i}
              onClick={() => setI(k)}
              className={cn('btn h-11 px-4',
                k === i ? 'btn-primary' : 'bg-[#282828] text-white hover:bg-[#333333]')}
            >
              {view.tab}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[auto_1fr] lg:gap-14">
          <div className="mx-auto lg:mx-0">
            {/* two sizes so it stays legible on a laptop and on a wide display */}
            <div className="hidden xl:block"><BrowserFrame scale={0.52}>{v.screen}</BrowserFrame></div>
            <div className="hidden lg:block xl:hidden"><BrowserFrame scale={0.42}>{v.screen}</BrowserFrame></div>
            <div className="lg:hidden"><BrowserFrame scale={0.34}>{v.screen}</BrowserFrame></div>
          </div>
          <div className="max-w-[42ch]">
            <h3 className="t-heading-sm text-white">{v.title}</h3>
            <p className="t-body mt-4 text-[#a7a7a7]">{v.body}</p>
            <ul className="mt-8 grid gap-4">
              {[
                ['Right rail, not a modal', 'The track never leaves the screen.'],
                ['Same tokens as mobile', 'One system, two densities.'],
                ['Keyboard reachable', 'Every control is tabbable and labelled.'],
              ].map(([h, b]) => (
                <li key={h} className="border-t border-[#282828] pt-4">
                  <span className="t-body-sm block font-semibold text-white">{h}</span>
                  <span className="t-body-sm block text-[#a7a7a7]">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
