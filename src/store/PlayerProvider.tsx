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

  // Audio is decoded up front and pulled by the stretcher worklet. See
  // AudioEngine for why a live media element cannot drive independent tempo.
  useEffect(() => {
    const urls = urlsRef.current
    return () => {
      engineRef.current?.dispose()
      engineRef.current = null
      for (const u of urls) URL.revokeObjectURL(u)
      urls.clear()
    }
  }, [])

  const selectTrackRef = useRef<((id: string) => void) | null>(null)

  const ensureEngine = useCallback(async () => {
    if (!engineRef.current) {
      const engine = new AudioEngine()
      engine.onPosition = (s) => setTime(s)
      engine.onEnded = () => setPlaying(false)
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
      if (!engine) return
      // Nothing is decoded until a track is chosen, so the first press has to
      // load one. Calling play() on an empty worklet is silent and silent
      // failures are the worst kind.
      if (!engine.hasAudio) { selectTrackRef.current?.(track.id); return }
      engine.apply(rendering === 'original' ? NEUTRAL : settings)
      engine.play()
      setPlaying(true)
    })()
  }, [ensureEngine, rendering, settings, track.id])

  const pause = useCallback(() => {
    engineRef.current?.pause()
    setPlaying(false)
  }, [])
  const toggle = useCallback(() => { playing ? pause() : play() }, [playing, pause, play])

  const seek = useCallback((seconds: number) => {
    const clamped = Math.max(0, Math.min(seconds, duration))
    engineRef.current?.seek(clamped)
    setTime(clamped)
  }, [duration])

  const findTrack = useCallback((id: string): Track | undefined =>
    TRACKS.find((t) => t.id === id) ?? localTracks.find((t) => t.id === id), [localTracks])

  const selectTrack = useCallback((id: string, nextSettings?: VibeSettings) => {
    const t = findTrack(id)
    if (!t) return
    setTrack(t)
    if (isLocal(t)) setSourceState('local')
    if (nextSettings) {
      setSettings(nextSettings)
      setRenderingState(isNeutral(nextSettings) ? 'original' : 'yours')
    }
    void (async () => {
      const engine = await ensureEngine()
      if (!engine) return
      try {
        const res = await fetch(srcOf(t))
        const audio = await engine.decode(await res.arrayBuffer())
        await engine.load(audio)
        setDuration(audio.duration)
        setTime(0)
        engine.apply(nextSettings ?? (rendering === 'original' ? NEUTRAL : settings))
        engine.play()
        setPlaying(true)
      } catch { /* unreadable source */ }
    })()
  }, [findTrack, ensureEngine, rendering, settings])

  selectTrackRef.current = selectTrack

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
