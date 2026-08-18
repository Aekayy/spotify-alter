import type { VibeSettings } from '@/audio/types'
import { PRESETS } from '@/audio/presets'

export interface SavedVersion {
  id: string
  trackId: string
  name: string
  settings: VibeSettings
  createdAt: number
  visibility: 'private' | 'shared'
  author: string
  plays: number
}

const KEY = 'altered.library.v1'

/** Versions attributed to other listeners, so Altered mode has something in it. */
export const COMMUNITY: SavedVersion[] = [
  {
    id: 'c1', trackId: 'midnight-drive', name: 'Midnight Drive · 2am',
    settings: PRESETS[1].settings, createdAt: Date.now() - 86_400_000 * 4,
    visibility: 'shared', author: '@nightdrive', plays: 12_400,
  },
  {
    id: 'c2', trackId: 'neon-rush', name: 'Neon Rush · gym cut',
    settings: PRESETS[0].settings, createdAt: Date.now() - 86_400_000 * 9,
    visibility: 'shared', author: '@barbellfm', plays: 48_900,
  },
  {
    id: 'c3', trackId: 'static-bloom', name: 'Static Bloom · half speed',
    settings: PRESETS[1].settings, createdAt: Date.now() - 86_400_000 * 2,
    visibility: 'shared', author: '@slowweather', plays: 7_100,
  },
  {
    id: 'c4', trackId: 'low-ember', name: 'Low Ember · warm tape',
    settings: PRESETS[3].settings, createdAt: Date.now() - 86_400_000 * 15,
    visibility: 'shared', author: '@tapehiss', plays: 21_300,
  },
  {
    id: 'c5', trackId: 'neon-rush', name: 'Neon Rush · sped up',
    settings: PRESETS[2].settings, createdAt: Date.now() - 86_400_000 * 1,
    visibility: 'shared', author: '@clipsrus', plays: 96_500,
  },
  {
    id: 'c6', trackId: 'midnight-drive', name: 'Midnight Drive · focus',
    settings: PRESETS[4].settings, createdAt: Date.now() - 86_400_000 * 21,
    visibility: 'shared', author: '@deskhours', plays: 5_600,
  },
]

export function loadLibrary(): SavedVersion[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as SavedVersion[]) : []
  } catch {
    return []
  }
}

export function saveLibrary(items: SavedVersion[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // Quota or private mode — the session still works, it just will not persist.
  }
}

export function newId(): string {
  return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}
