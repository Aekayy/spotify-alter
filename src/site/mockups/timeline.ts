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
    body: 'Every track has the same control, in the same place — under the artwork, next to the scrubber.',
    duration: 3.2,
    screen: 'player',
  },
  {
    id: 'drag',
    title: 'Drag the dot',
    body: 'Left and right is speed. Up and down is pitch. They move independently, so the key holds when you slow it down.',
    duration: 6.4,
    screen: 'sheet',
  },
  {
    id: 'tone',
    title: 'Shape the tone',
    body: 'Push the low end, open the top. Five bands, the same ones the equaliser already uses.',
    duration: 4.6,
    screen: 'sheet',
  },
  {
    id: 'compare',
    title: 'Check it against the original',
    body: 'One tap back and forth. The original is never more than a tap away — that is the whole point.',
    duration: 3.6,
    screen: 'sheet',
  },
  {
    id: 'save',
    title: 'Keep it',
    body: 'Saved as four numbers, not a file. It plays this way every time until you switch it back.',
    duration: 4.2,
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

/**
 * The pad path the puck traces during the drag beat, in normalised 0..1
 * coordinates. Ends slower and lower than it started — a slowed, dropped
 * version, which is the most recognisable thing the product does.
 */
export const PAD_X: [number, number][] = [
  [0.00, 0.50], [0.18, 0.50], [0.42, 0.30], [0.62, 0.24], [0.80, 0.28], [1.00, 0.28],
]
export const PAD_Y: [number, number][] = [
  [0.00, 0.50], [0.18, 0.50], [0.42, 0.62], [0.62, 0.66], [0.80, 0.60], [1.00, 0.60],
]

/** Touch dot position per beat, normalised to the phone screen. */
export const TOUCH: Record<string, { x: [number, number][]; y: [number, number][]; press: [number, number][] }> = {
  open: {
    x: [[0, 0.5], [0.45, 0.5], [1, 0.5]],
    y: [[0, 1.15], [0.45, 0.82], [0.75, 0.82], [1, 0.82]],
    press: [[0, 0], [0.5, 0], [0.56, 1], [0.72, 1], [0.8, 0]],
  },
  tone: {
    x: [[0, 0.28], [0.2, 0.28], [0.5, 0.62], [0.72, 0.34], [1, 0.7]],
    y: [[0, 1.15], [0.18, 0.63], [0.5, 0.63], [0.62, 0.73], [0.72, 0.73], [1, 0.73]],
    press: [[0, 0], [0.16, 1], [0.86, 1], [0.94, 0]],
  },
  compare: {
    x: [[0, 0.3], [0.25, 0.3], [0.5, 0.7], [0.75, 0.3], [1, 0.7]],
    y: [[0, 1.15], [0.2, 0.45], [1, 0.45]],
    press: [[0, 0], [0.22, 1], [0.3, 0], [0.45, 0], [0.5, 1], [0.58, 0], [0.7, 0], [0.75, 1], [0.83, 0]],
  },
  save: {
    x: [[0, 0.5], [1, 0.5]],
    y: [[0, 1.15], [0.3, 0.9], [0.5, 0.9], [1, 1.15]],
    press: [[0, 0], [0.34, 0], [0.4, 1], [0.52, 1], [0.6, 0]],
  },
}
