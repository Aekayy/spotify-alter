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
 * Phone frame taken from the reference's hero mockup: a solid black rounded
 * rectangle with a small notch and no cast shadow.
 *
 * The frame keeps a true 40px radius at whatever size it renders, while the
 * screen inside is authored at the product's real 402x874 and scaled down. That
 * way the mockup shows the actual interface rather than a redrawn miniature.
 */
export function PhoneFrame({ children, scale = 0.62, className = '' }: Props) {
  const w = Math.round(SCREEN_W * scale)
  const h = Math.round(SCREEN_H * scale)
  const pad = Math.round(11 * scale * 1.6)

  return (
    <div
      className={`relative shrink-0 bg-black ${className}`}
      style={{ width: w + pad * 2, height: h + pad * 2, borderRadius: 40, padding: pad }}
    >
      <div className="relative overflow-hidden bg-[#121212]" style={{ width: w, height: h, borderRadius: 28 }}>
        <div
          className="absolute left-1/2 z-30 -translate-x-1/2 bg-black"
          style={{ width: Math.round(120 * scale), height: Math.round(30 * scale), top: Math.round(9 * scale), borderRadius: 100 }}
        />
        <div
          style={{
            width: SCREEN_W, height: SCREEN_H,
            transform: `scale(${scale})`, transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
