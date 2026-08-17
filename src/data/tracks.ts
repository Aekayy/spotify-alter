export interface Track {
  id: string
  title: string
  artist: string
  album: string
  src: string
  /** two-stop gradient standing in for cover art */
  cover: [string, string]
  duration: number
}

/**
 * Demo catalogue.
 *
 * Every audio file here is an original instrumental synthesised for this
 * repo (see tools/gen_tracks.py) and is free to redistribute. They are NOT
 * Spotify catalogue tracks — see the DRM section of the README for what the
 * real integration looks like and why it cannot be done client-side today.
 */
export const TRACKS: Track[] = [
  {
    id: 'midnight-drive',
    title: 'Midnight Drive',
    artist: 'Halvo',
    album: 'Long Way Round',
    src: 'audio/midnight-drive.mp3',
    cover: ['#E8734A', '#7B4BC9'],
    duration: 23.9,
  },
  {
    id: 'neon-rush',
    title: 'Neon Rush',
    artist: 'Kite Parade',
    album: 'Surface Noise',
    src: 'audio/neon-rush.mp3',
    cover: ['#2E5FD4', '#7ED0E8'],
    duration: 20.4,
  },
  {
    id: 'static-bloom',
    title: 'Static Bloom',
    artist: 'Ren Okada',
    album: 'Slow Weather',
    src: 'audio/static-bloom.mp3',
    cover: ['#6E2B4F', '#E07B9A'],
    duration: 21.0,
  },
  {
    id: 'low-ember',
    title: 'Low Ember',
    artist: 'Vantablack Choir',
    album: 'Under Everything',
    src: 'audio/low-ember.mp3',
    cover: ['#C9452F', '#E8B04A'],
    duration: 28.4,
  },
]

export const trackById = (id: string): Track =>
  TRACKS.find((t) => t.id === id) ?? TRACKS[0]
