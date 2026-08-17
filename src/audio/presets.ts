import type { VibeSettings } from './types'

export interface Preset {
  id: string
  name: string
  blurb: string
  settings: VibeSettings
}

/**
 * Preset intervals stay inside ±5 semitones. Beyond that the granular shifter
 * warbles audibly on sustained material — fine as a deliberate choice the user
 * dials in, wrong as a default we hand them.
 */
export const PRESETS: Preset[] = [
  {
    id: 'gym',
    name: 'Gym hype',
    blurb: 'Faster, brighter, more low end',
    settings: { pitch: 2, speed: 1.12, eq: [4, 1, 0, 3, 2], reverb: 0.05 },
  },
  {
    id: 'slowed',
    name: 'Slowed',
    blurb: 'Half a step down, long tail',
    settings: { pitch: -2, speed: 0.86, eq: [3, 1, -1, -1, 0], reverb: 0.42 },
  },
  {
    id: 'sped',
    name: 'Sped up',
    blurb: 'The version that lives on short video',
    settings: { pitch: 3, speed: 1.25, eq: [0, 0, 1, 2, 3], reverb: 0.08 },
  },
  {
    id: 'night',
    name: 'Night drive',
    blurb: 'Warm, wide, slightly behind the beat',
    settings: { pitch: -1, speed: 0.94, eq: [5, 2, -2, -1, 1], reverb: 0.3 },
  },
  {
    id: 'focus',
    name: 'Focus',
    blurb: 'Mids pulled back so it sits under thought',
    settings: { pitch: 0, speed: 0.97, eq: [-1, 0, -4, -3, 1], reverb: 0.22 },
  },
  {
    id: 'clarity',
    name: 'Clarity',
    blurb: 'Nothing moved but the tone',
    settings: { pitch: 0, speed: 1, eq: [-2, -1, 1, 3, 4], reverb: 0 },
  },
]
