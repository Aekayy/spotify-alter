import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from 'react'
import { AudioEngine } from '@/audio/AudioEngine'
import { NEUTRAL, isNeutral, type VibeSettings } from '@/audio/types'
import {
  TRACKS, isLocal, srcOf, trackFromFile, type LocalTrack, type Track,
} from '@/data/tracks'
import { COMMUNITY, loadLibrary, newId, saveLibrary, type SavedVersion } from './library'

export type Rendering = 'original' | 'yours'
export type Source = 'samples' | 'local'

export interface RejectedFile { name: string; reason: string }

interface PlayerValue {
  track: Track
  tracks: Track[]
  localTracks: LocalTrack[]
  queue: Track[]
  source: Source
  playing: boolean
  ready: boolean
  time: number
  duration: number
  settings: VibeSettings
  rendering: Rendering
  library: SavedVersion[]
  community: SavedVersion[]
  analyser: AnalyserNode | null
  rejected: RejectedFile[]

  play: () => void
  pause: () => void
  toggle: () => void
  seek: (seconds: number) => void
  selectTrack: (id: string, settings?: VibeSettings) => void
  next: () => void
  prev: () => void
  setSource: (s: Source) => void
  addFiles: (files: FileList | File[]) => number
  removeLocal: (id: string) => void
  clearRejected: () => void
  update: (patch: Partial<VibeSettings>) => void
  replace: (settings: VibeSettings) => void
  reset: () => void
  setRendering: (r: Rendering) => void
  saveVersion: (name: string, visibility: 'private' | 'shared') => SavedVersion
  removeVersion: (id: string) => void
  playVersion: (v: SavedVersion) => void
}

const Ctx = createContext<PlayerValue | null>(null)

/** Formats a browser will actually decode. Anything else is rejected up front. */
const ACCEPTED = /\.(mp3|m4a|aac|wav|flac|ogg|oga|opus|webm)$/i
const MAX_BYTES = 120 * 1024 * 1024

export function PlayerProvider({ children }: { children: ReactNode }) {
  const elRef = useRef<HTMLAudioElement | null>(null)
  const engineRef = useRef<AudioEngine | null>(null)
  /** Object URLs we own and must revoke — leaking these pins whole files in memory. */
  const urlsRef = useRef<Set<string>>(new Set())

  const [track, setTrack] = useState<Track>(TRACKS[0])
  const [localTracks, setLocalTracks] = useState<LocalTrack[]>([])
  const [source, setSourceState] = useState<Source>('samples')
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(TRACKS[0].duration)
  const [settings, setSettings] = useState<VibeSettings>(NEUTRAL)
  const [rendering, setRenderingState] = useState<Rendering>('original')
  const [library, setLibrary] = useState<SavedVersion[]>(() => loadLibrary())
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)
  const [rejected, setRejected] = useState<RejectedFile[]>([])

  const queue = source === 'local' ? localTracks : TRACKS

  // One element and one MediaElementSource for the life of the app.
  // createMediaElementSource throws on a second call for the same element.
  useEffect(() => {
    const el = new Audio()
    el.preload = 'auto'
    el.loop = true
    el.src = TRACKS[0].src
    elRef.current = el

    const onTime = () => setTime(el.currentTime)
    const onMeta = () => setDuration(el.duration || 0)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    el.addEventListener('timeupdate', onTime)
    el.addEventListener('loadedmetadata', onMeta)
    el.addEventListener('play', onPlay)
    el.addEventListener('pause', onPause)

    const urls = urlsRef.current
    return () => {
      el.removeEventListener('timeupdate', onTime)
      el.removeEventListener('loadedmetadata', onMeta)
      el.removeEventListener('play', onPlay)
      el.removeEventListener('pause', onPause)
      el.pause()
      engineRef.current?.dispose()
      engineRef.current = null
      for (const u of urls) URL.revokeObjectURL(u)
      urls.clear()
    }
  }, [])

  const ensureEngine = useCallback(async () => {
    const el = elRef.current
    if (!el) return null
    if (!engineRef.current) {
      const engine = new AudioEngine(el)
      engineRef.current = engine
      setAnalyser(engine.analyser)
    }
    await engineRef.current.resume()
    setReady(true)
    return engineRef.current
  }, [])

  const effective = rendering === 'original' ? NEUTRAL : settings
  useEffect(() => { engineRef.current?.apply(effective) }, [effective])

  const play = useCallback(() => {
    void (async () => {
      const engine = await ensureEngine()
      engine?.apply(rendering === 'original' ? NEUTRAL : settings)
      try { await elRef.current?.play() } catch { /* needs a gesture */ }
    })()
  }, [ensureEngine, rendering, settings])

  const pause = useCallback(() => { elRef.current?.pause() }, [])
  const toggle = useCallback(() => { playing ? pause() : play() }, [playing, pause, play])

  const seek = useCallback((seconds: number) => {
    const el = elRef.current
    if (!el) return
    el.currentTime = Math.max(0, Math.min(seconds, el.duration || 0))
    setTime(el.currentTime)
  }, [])

  const findTrack = useCallback((id: string): Track | undefined =>
    TRACKS.find((t) => t.id === id) ?? localTracks.find((t) => t.id === id), [localTracks])

  const selectTrack = useCallback((id: string, nextSettings?: VibeSettings) => {
    const t = findTrack(id)
    if (!t) return
    const el = elRef.current
    setTrack(t)
    setDuration(t.duration || 0)
    if (isLocal(t)) setSourceState('local')
    if (nextSettings) {
      setSettings(nextSettings)
      setRenderingState(isNeutral(nextSettings) ? 'original' : 'yours')
    }
    if (el) {
      el.src = srcOf(t)
      el.currentTime = 0
      setTime(0)
      void (async () => {
        const engine = await ensureEngine()
        engine?.apply(nextSettings ?? (rendering === 'original' ? NEUTRAL : settings))
        try { await el.play() } catch { /* needs a gesture */ }
      })()
    }
  }, [findTrack, ensureEngine, rendering, settings])

  const step = useCallback((delta: number) => {
    const list = queue.length ? queue : TRACKS
    const i = list.findIndex((t) => t.id === track.id)
    const nextTrack = list[(Math.max(0, i) + delta + list.length) % list.length]
    if (nextTrack) selectTrack(nextTrack.id)
  }, [queue, track.id, selectTrack])

  const addFiles = useCallback((files: FileList | File[]) => {
    const list = Array.from(files)
    const bad: RejectedFile[] = []
    const good: LocalTrack[] = []

    setLocalTracks((prev) => {
      const seen = new Set(prev.map((t) => t.id))
      list.forEach((file, i) => {
        const audioish = file.type.startsWith('audio/') || ACCEPTED.test(file.name)
        if (!audioish) { bad.push({ name: file.name, reason: 'not an audio file' }); return }
        if (file.size > MAX_BYTES) { bad.push({ name: file.name, reason: 'over 120 MB' }); return }
        const t = trackFromFile(file, prev.length + i)
        if (seen.has(t.id)) { URL.revokeObjectURL(t.objectUrl); bad.push({ name: file.name, reason: 'already added' }); return }
        seen.add(t.id)
        urlsRef.current.add(t.objectUrl)
        good.push(t)
      })
      return good.length ? [...prev, ...good] : prev
    })

    if (bad.length) setRejected((r) => [...r, ...bad])
    if (good.length) {
      setSourceState('local')
      // play the first thing they dropped — the point is immediate feedback
      queueMicrotask(() => selectTrack(good[0].id))
    }
    return good.length
  }, [selectTrack])

  const removeLocal = useCallback((id: string) => {
    setLocalTracks((prev) => {
      const gone = prev.find((t) => t.id === id)
      if (gone) {
        URL.revokeObjectURL(gone.objectUrl)
        urlsRef.current.delete(gone.objectUrl)
      }
      const rest = prev.filter((t) => t.id !== id)
      if (track.id === id) {
        const fallback = rest[0] ?? TRACKS[0]
        queueMicrotask(() => selectTrack(fallback.id))
      }
      return rest
    })
  }, [track.id, selectTrack])

  const setSource = useCallback((s: Source) => {
    setSourceState(s)
    const list = s === 'local' ? localTracks : TRACKS
    if (list.length && !list.some((t) => t.id === track.id)) selectTrack(list[0].id)
  }, [localTracks, track.id, selectTrack])

  const update = useCallback((patch: Partial<VibeSettings>) => {
    setSettings((prev) => {
      const merged = { ...prev, ...patch }
      if (!isNeutral(merged)) setRenderingState('yours')
      return merged
    })
  }, [])

  const replace = useCallback((next: VibeSettings) => {
    setSettings(next)
    setRenderingState(isNeutral(next) ? 'original' : 'yours')
  }, [])

  const reset = useCallback(() => { setSettings(NEUTRAL); setRenderingState('original') }, [])

  const setRendering = useCallback((r: Rendering) => {
    setRenderingState(r)
    void ensureEngine()
  }, [ensureEngine])

  const persist = useCallback((items: SavedVersion[]) => {
    setLibrary(items); saveLibrary(items)
  }, [])

  const saveVersion = useCallback((name: string, visibility: 'private' | 'shared') => {
    const v: SavedVersion = {
      id: newId(), trackId: track.id, name: name.trim() || `${track.title} · mine`,
      settings, createdAt: Date.now(), visibility, author: 'You', plays: 0,
    }
    persist([v, ...library])
    return v
  }, [track, settings, library, persist])

  const removeVersion = useCallback((id: string) => {
    persist(library.filter((v) => v.id !== id))
  }, [library, persist])

  const playVersion = useCallback((v: SavedVersion) => {
    selectTrack(v.trackId, v.settings)
  }, [selectTrack])

  const value = useMemo<PlayerValue>(() => ({
    track, tracks: TRACKS, localTracks, queue, source, playing, ready, time, duration,
    settings, rendering, library, community: COMMUNITY, analyser, rejected,
    play, pause, toggle, seek, selectTrack,
    next: () => step(1), prev: () => step(-1),
    setSource, addFiles, removeLocal, clearRejected: () => setRejected([]),
    update, replace, reset, setRendering, saveVersion, removeVersion, playVersion,
  }), [
    track, localTracks, queue, source, playing, ready, time, duration, settings,
    rendering, library, analyser, rejected,
    play, pause, toggle, seek, selectTrack, step, setSource, addFiles, removeLocal,
    update, replace, reset, setRendering, saveVersion, removeVersion, playVersion,
  ])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function usePlayer(): PlayerValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePlayer must be used inside <PlayerProvider>')
  return v
}
