/**
 * The walkthrough script.
 *
 * One timeline, five beats, driven by a single rAF loop. Continuous values
 * (puck position, slider fills, the touch dot) are written straight to the DOM
 * through refs rather than React state — at 60fps a setState per frame would
 * re-render the whole section sixty times a second for no benefit.
 * React state changes only when the beat changes.
 */

export interface Beat {
  id: string
  /** the numbered direction shown beside the phone */
  title: string
  body: string
  /** seconds */
  duration: number
  /** which screen is showing */
  screen: 'player' | 'sheet' | 'saved'
}

export const BEATS: Beat[] = [
  {
    id: 'open',
    title: 'Open anything you are listening to',
    body: 'Every track carries the same control in the same place, sitting under the artwork beside the scrubber.',
    duration: 3.4,
    screen: 'player',
  },
  {
    id: 'drag',
    title: 'Drag the dot',
    body: 'Left and right is speed. Up and down is pitch. They move independently, so the key holds even when you slow it right down.',
    duration: 6.6,
    screen: 'sheet',
  },
  {
    id: 'tone',
    title: 'Shape the tone',
    body: 'Push the low end, open the top. Five bands, the same ones the equaliser already gives you.',
    duration: 5.0,
    screen: 'sheet',
  },
  {
    id: 'compare',
    title: 'Check it against the original',
    body: 'One tap back and forth. The original is never more than a tap away, and that is the whole point.',
    duration: 3.8,
    screen: 'sheet',
  },
  {
    id: 'save',
    title: 'Keep it',
    body: 'Saved as four numbers rather than a file. It plays this way every time until you switch it back.',
    duration: 4.6,
    screen: 'saved',
  },
]

export const TOTAL = BEATS.reduce((a, b) => a + b.duration, 0)

export function beatAt(t: number): { index: number; local: number } {
  let acc = 0
  for (let i = 0; i < BEATS.length; i++) {
    if (t < acc + BEATS[i].duration) {
      return { index: i, local: (t - acc) / BEATS[i].duration }
    }
    acc += BEATS[i].duration
  }
  return { index: BEATS.length - 1, local: 1 }
}

export function startOf(index: number): number {
  return BEATS.slice(0, index).reduce((a, b) => a + b.duration, 0)
}

// ── easing ─────────────────────────────────────────────────────
export const easeInOut = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** Sample a keyframe track of [position, value] pairs at local time t. */
export function track(frames: [number, number][], t: number): number {
  if (t <= frames[0][0]) return frames[0][1]
  const last = frames[frames.length - 1]
  if (t >= last[0]) return last[1]
  for (let i = 0; i < frames.length - 1; i++) {
    const [t0, v0] = frames[i]
    const [t1, v1] = frames[i + 1]
    if (t >= t0 && t <= t1) {
      const local = (t - t0) / (t1 - t0)
      return lerp(v0, v1, easeInOut(local))
    }
  }
  return last[1]
}

/** Geometry of the pad inside the 402x874 screen, measured from the layout. */
export const PAD = { left: 20, top: 286, w: 362, h: 249 }

/**
 * The path the puck traces during the drag beat, in normalised 0..1 pad
 * coordinates. It ends slower and lower than it started, which is the most
 * recognisable thing the product does.
 */
export const PAD_X: [number, number][] = [
  [0.00, 0.50], [0.18, 0.50], [0.42, 0.30], [0.62, 0.24], [0.80, 0.28], [1.00, 0.28],
]
export const PAD_Y: [number, number][] = [
  [0.00, 0.50], [0.18, 0.50], [0.42, 0.62], [0.62, 0.66], [0.80, 0.60], [1.00, 0.60],
]

/** Touch dot position per beat, normalised to the phone screen. */
/**
 * Touch dot per beat, normalised to the 402x874 screen. Positions are taken
 * from the real layout: the call to action sits at the foot of the player, the
 * A/B toggle at y 0.25, the equaliser bands at y 0.76, the save button at 0.91.
 */
export const TOUCH: Record<string, { x: [number, number][]; y: [number, number][]; press: [number, number][] }> = {
  open: {
    x: [[0, 0.5], [1, 0.5]],
    y: [[0, 1.15], [0.42, 0.92], [0.8, 0.92], [1, 0.92]],
    press: [[0, 0], [0.48, 0], [0.54, 1], [0.7, 1], [0.78, 0]],
  },
  tone: {
    x: [[0, 0.157], [0.22, 0.157], [0.52, 0.157], [0.66, 0.843], [1, 0.843]],
    y: [[0, 1.15], [0.16, 0.79], [0.42, 0.70], [0.56, 0.74], [0.66, 0.79], [0.86, 0.72], [1, 0.72]],
    press: [[0, 0], [0.14, 1], [0.54, 1], [0.58, 0], [0.64, 0], [0.68, 1], [0.9, 1], [0.96, 0]],
  },
  compare: {
    x: [[0, 0.3], [0.3, 0.3], [0.5, 0.7], [0.72, 0.3], [1, 0.7]],
    y: [[0, 1.15], [0.18, 0.25], [1, 0.25]],
    press: [[0, 0], [0.2, 1], [0.28, 0], [0.46, 0], [0.5, 1], [0.58, 0], [0.68, 0], [0.72, 1], [0.8, 0]],
  },
  save: {
    x: [[0, 0.5], [1, 0.5]],
    y: [[0, 1.15], [0.3, 0.91], [0.55, 0.91], [1, 1.15]],
    press: [[0, 0], [0.34, 0], [0.4, 1], [0.52, 1], [0.6, 0]],
  },
}
