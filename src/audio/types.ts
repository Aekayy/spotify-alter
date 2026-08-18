export const EQ_BANDS = [
  { id: 'sub',  label: 'Bass',    hz: 80,    type: 'lowshelf'  as BiquadFilterType },
  { id: 'low',  label: 'Low',     hz: 250,   type: 'peaking'   as BiquadFilterType },
  { id: 'mid',  label: 'Mid',     hz: 1000,  type: 'peaking'   as BiquadFilterType },
  { id: 'high', label: 'Presence',hz: 4000,  type: 'peaking'   as BiquadFilterType },
  { id: 'air',  label: 'Air',     hz: 10000, type: 'highshelf' as BiquadFilterType },
] as const

export type EqGains = [number, number, number, number, number]

export interface VibeSettings {
  /** semitones, -12..+12 */
  pitch: number
  /** playback rate multiplier, 0.5..1.5 */
  speed: number
  /** per-band gain in dB, -12..+12 */
  eq: EqGains
  /** convolution wet mix, 0..1 */
  reverb: number
}

export const NEUTRAL: VibeSettings = {
  pitch: 0,
  speed: 1,
  eq: [0, 0, 0, 0, 0],
  reverb: 0,
}

export function isNeutral(v: VibeSettings): boolean {
  return v.pitch === 0 && v.speed === 1 && v.reverb === 0 && v.eq.every((g) => g === 0)
}

export function settingsEqual(a: VibeSettings, b: VibeSettings): boolean {
  return a.pitch === b.pitch && a.speed === b.speed && a.reverb === b.reverb
    && a.eq.every((g, i) => g === b.eq[i])
}
