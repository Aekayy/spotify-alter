export interface Track {
  id: string
  title: string
  artist: string
  album: string
  src: string
  /** cover artwork */
  art: string
  /** two-stop gradient — the loading placeholder behind the artwork */
  cover: [string, string]
  duration: number
  /** loose genre tag, used by the trending filters */
  mood: 'after hours' | 'momentum' | 'ambient' | 'low end'
  /** fabricated play count, for shelf metadata only */
  plays: number
}

/**
 * Sample library.
 *
 * Every file is an original instrumental synthesised for this project
 * (tools/gen_tracks.py) and carries no third-party rights. That is deliberate:
 * the whole point of the sample set is that anyone can load the site, hear the
 * effect working, and never trip a copyright claim. Regenerate with
 * `npm run tracks`.
 */
export const TRACKS: Track[] = [
  { id: 'midnight-drive', title: 'Midnight Drive', artist: 'Halvo', album: 'Long Way Round',
    src: 'audio/midnight-drive.mp3', art: 'img/covers/midnight-drive.jpg', cover: ['#E8734A', '#7B4BC9'], duration: 23.9, mood: 'after hours', plays: 48_210 },
  { id: 'neon-rush', title: 'Neon Rush', artist: 'Kite Parade', album: 'Surface Noise',
    src: 'audio/neon-rush.mp3', art: 'img/covers/neon-rush.jpg', cover: ['#2E5FD4', '#7ED0E8'], duration: 20.4, mood: 'momentum', plays: 96_540 },
  { id: 'static-bloom', title: 'Static Bloom', artist: 'Ren Okada', album: 'Slow Weather',
    src: 'audio/static-bloom.mp3', art: 'img/covers/static-bloom.jpg', cover: ['#6E2B4F', '#E07B9A'], duration: 21.0, mood: 'ambient', plays: 12_880 },
  { id: 'low-ember', title: 'Low Ember', artist: 'Vantablack Choir', album: 'Under Everything',
    src: 'audio/low-ember.mp3', art: 'img/covers/low-ember.jpg', cover: ['#C9452F', '#E8B04A'], duration: 28.4, mood: 'low end', plays: 31_470 },
  { id: 'paper-lanterns', title: 'Paper Lanterns', artist: 'Mora Bell', album: 'Quiet Hours',
    src: 'audio/paper-lanterns.mp3', art: 'img/covers/paper-lanterns.jpg', cover: ['#245C8C', '#6BC0D9'], duration: 21.9, mood: 'after hours', plays: 7_640 },
  { id: 'cross-signal', title: 'Cross Signal', artist: 'Tessellate', album: 'Interference',
    src: 'audio/cross-signal.mp3', art: 'img/covers/cross-signal.jpg', cover: ['#8E44AD', '#E8567C'], duration: 19.2, mood: 'momentum', plays: 64_900 },
  { id: 'tide-glass', title: 'Tide Glass', artist: 'Ilse Vann', album: 'Shorelines',
    src: 'audio/tide-glass.mp3', art: 'img/covers/tide-glass.jpg', cover: ['#154E4A', '#5BBFA6'], duration: 25.6, mood: 'ambient', plays: 18_330 },
  { id: 'iron-window', title: 'Iron Window', artist: 'Kalt', album: 'Foundry',
    src: 'audio/iron-window.mp3', art: 'img/covers/iron-window.jpg', cover: ['#4A2C7A', '#9B6BE8'], duration: 30.1, mood: 'low end', plays: 22_150 },
]

export const MOODS = ['after hours', 'momentum', 'ambient', 'low end'] as const

export const trackById = (id: string): Track =>
  TRACKS.find((t) => t.id === id) ?? TRACKS[0]

/** A track the user dragged in from their own machine. */
export interface LocalTrack extends Track {
  local: true
  /** object URL — must be revoked when the track is removed */
  objectUrl: string
  fileSize: number
}

const LOCAL_COVERS: [string, string][] = [
  ['#1DB954', '#0E5C2B'], ['#3E7BFA', '#8FB4FF'], ['#F2A33C', '#C9452F'],
  ['#B36BE8', '#4A2C7A'], ['#E0567C', '#6E2B4F'], ['#38C7C7', '#155E5E'],
]

export function trackFromFile(file: File, index: number): LocalTrack {
  const clean = file.name.replace(/\.[^.]+$/, '')
  // "Artist - Title" is the most common export convention; fall back gracefully
  const dash = clean.split(/\s+[-–—]\s+/)
  const [artist, title] = dash.length >= 2 ? [dash[0], dash.slice(1).join(' - ')] : ['From your device', clean]
  return {
    id: `local:${file.name}:${file.size}`,
    title: title || clean,
    artist,
    album: 'Your files',
    src: '',
    art: '',
    objectUrl: URL.createObjectURL(file),
    cover: LOCAL_COVERS[index % LOCAL_COVERS.length],
    duration: 0,
    mood: 'momentum',
    plays: 0,
    local: true,
    fileSize: file.size,
  }
}

export const isLocal = (t: Track): t is LocalTrack => 'local' in t && (t as LocalTrack).local === true
/** Resolve the URL the <audio> element should load. */
export const srcOf = (t: Track): string => (isLocal(t) ? t.objectUrl : t.src)
