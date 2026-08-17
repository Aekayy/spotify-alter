import type { ReactNode } from 'react'

export const SCREEN_W = 300
export const SCREEN_H = 620

/**
 * Phone frame, per the DICE reference: a pitch-black rounded rectangle at 40px
 * radius with a small notch, no cast shadow. The reference is explicit that
 * this is a stylised frame rather than a photorealistic device, so there is no
 * bezel gradient, no side buttons and no reflection.
 */
export function PhoneFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative shrink-0 bg-black ${className}`}
      style={{
        width: SCREEN_W + 20,
        height: SCREEN_H + 20,
        borderRadius: 40,
        padding: 10,
      }}
    >
      <div
        className="relative overflow-hidden bg-[#121212]"
        style={{ width: SCREEN_W, height: SCREEN_H, borderRadius: 32 }}
      >
        <div
          className="absolute left-1/2 top-2 z-30 -translate-x-1/2 bg-black"
          style={{ width: 92, height: 22, borderRadius: 100 }}
        />
        {children}
      </div>
    </div>
  )
}
