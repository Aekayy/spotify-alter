import type { ReactNode } from 'react'

/**
 * iPhone 17 Pro, at its real logical geometry.
 *
 *   display        402 x 874 pt
 *   screen radius  58pt
 *   bezel          10pt, uniform
 *   Dynamic Island 125 x 37pt, 12pt from the top
 *
 * Everything is expressed in those points and multiplied by `scale`, so the
 * proportions hold at any size rather than drifting the way hand-tuned pixel
 * values do. The screen inside is authored at the product's real 402 x 874 and
 * scaled, so the mockup shows the actual interface.
 */
export const SCREEN_W = 402
export const SCREEN_H = 874
const RADIUS = 58
const BEZEL = 10
const ISLAND_W = 125
const ISLAND_H = 37
const ISLAND_TOP = 12

interface Props { children: ReactNode; scale?: number; className?: string }

export function PhoneFrame({ children, scale = 0.62, className = '' }: Props) {
  const px = (v: number) => Math.round(v * scale)
  const w = px(SCREEN_W), h = px(SCREEN_H), bez = px(BEZEL)
  const bodyW = w + bez * 2, bodyH = h + bez * 2
  const bodyR = px(RADIUS + BEZEL)

  // side controls, positioned as they sit on the device
  const btn = (top: number, len: number, side: 'l' | 'r') => (
    <span
      key={`${side}${top}`}
      aria-hidden="true"
      className="absolute"
      style={{
        [side === 'l' ? 'left' : 'right']: -px(2),
        top: px(top),
        width: px(3),
        height: px(len),
        borderRadius: px(2),
        background: 'linear-gradient(180deg,#5b5b60,#8e8e96 30%,#6d6d74 70%,#4a4a4f)',
      } as React.CSSProperties}
    />
  )

  return (
    // Marked dark regardless of the page theme. The screen inside is the
    // Spotify app, and the Spotify app is dark; rendering it light would be a
    // mockup of something that does not exist.
    <div data-theme="dark" className={`relative shrink-0 text-(--ink) ${className}`} style={{ width: bodyW, height: bodyH }}>
      {btn(168, 34, 'l')}   {/* action button */}
      {btn(228, 62, 'l')}   {/* volume up */}
      {btn(304, 62, 'l')}   {/* volume down */}
      {btn(250, 96, 'r')}   {/* side button */}
      {btn(388, 44, 'r')}   {/* camera control */}

      {/* titanium band, then the black body inside it */}
      <div
        style={{
          width: bodyW, height: bodyH, borderRadius: bodyR,
          padding: Math.max(1, px(2.5)),
          background: 'linear-gradient(150deg,#9a9aa2 0%,#5d5d64 18%,#c9c9d1 38%,#6a6a71 58%,#43434a 78%,#8a8a92 100%)',
        }}
      >
        <div
          className="relative h-full w-full"
          style={{ borderRadius: bodyR - px(2.5), background: '#08080a', padding: bez - Math.max(1, px(2.5)) }}
        >
          <div
            className="relative overflow-hidden"
            style={{ width: w, height: h, borderRadius: px(RADIUS), background: '#121212' }}
          >
            <div
              className="relative"
              style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}
            >
              {children}
            </div>

            {/* Dynamic Island sits above the interface, as it does on the device */}
            <div
              aria-hidden="true"
              className="absolute left-1/2 z-40 -translate-x-1/2 bg-black"
              style={{ width: px(ISLAND_W), height: px(ISLAND_H), top: px(ISLAND_TOP), borderRadius: px(ISLAND_H / 2) }}
            >
              <span
                className="absolute rounded-full"
                style={{
                  right: px(11), top: '50%', transform: 'translateY(-50%)',
                  width: px(10), height: px(10),
                  background: 'radial-gradient(circle at 35% 35%,#2b3b52,#0b0f16 70%)',
                }}
              />
            </div>

            {/* home indicator */}
            <div
              aria-hidden="true"
              className="absolute left-1/2 z-40 -translate-x-1/2 rounded-full bg-white/40"
              style={{ bottom: px(9), width: px(140), height: px(5) }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
