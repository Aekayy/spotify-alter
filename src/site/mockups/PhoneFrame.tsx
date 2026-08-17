import type { ReactNode } from 'react'

/** The product's real canvas. Screens are authored at this size, then scaled. */
export const SCREEN_W = 402
export const SCREEN_H = 874

interface Props {
  children: ReactNode
  /** how much to shrink the 402x874 screen to fit the page */
  scale?: number
  className?: string
}

/**
 * Phone frame taken from the reference's hero mockup: a black rounded body
 * with a small notch and no cast shadow. Side buttons and a thin edge
 * highlight keep it from reading as a flat rectangle, which is how the
 * reference's own mockup is drawn.
 *
 * The frame holds a true 40px radius at whatever size it renders, while the
 * screen inside is authored at the product's real 402x874 and scaled down, so
 * the mockup shows the actual interface rather than a redrawn miniature.
 */
export function PhoneFrame({ children, scale = 0.62, className = '' }: Props) {
  const w = Math.round(SCREEN_W * scale)
  const h = Math.round(SCREEN_H * scale)
  const pad = Math.max(9, Math.round(15 * scale))

  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: w + pad * 2, height: h + pad * 2 }}>
      {/* side buttons */}
      <span className="absolute -left-[2px] rounded-l-[2px] bg-[#2a2a2a]"
        style={{ top: h * 0.20, width: 3, height: h * 0.05 }} />
      <span className="absolute -left-[2px] rounded-l-[2px] bg-[#2a2a2a]"
        style={{ top: h * 0.28, width: 3, height: h * 0.09 }} />
      <span className="absolute -left-[2px] rounded-l-[2px] bg-[#2a2a2a]"
        style={{ top: h * 0.39, width: 3, height: h * 0.09 }} />
      <span className="absolute -right-[2px] rounded-r-[2px] bg-[#2a2a2a]"
        style={{ top: h * 0.31, width: 3, height: h * 0.14 }} />

      <div
        className="relative h-full w-full bg-black ring-1 ring-white/[0.16]"
        style={{ borderRadius: 40, padding: pad }}
      >
        <div className="relative h-full w-full overflow-hidden bg-[#121212]" style={{ borderRadius: 40 - pad }}>
          <div
            className="absolute left-1/2 z-30 -translate-x-1/2 bg-black"
            style={{
              width: Math.round(118 * scale),
              height: Math.round(32 * scale),
              top: Math.round(11 * scale),
              borderRadius: 100,
            }}
          />
          <div
            className="relative"
            style={{ width: SCREEN_W, height: SCREEN_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
