import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioEngine } from '@/audio/AudioEngine'
import { NEUTRAL, isNeutral, type VibeSettings } from '@/audio/types'
import { TRACKS, trackFromFile, type LocalTrack, type Track } from '@/data/tracks'

export type Rendering = 'original' | 'yours'

/**
 * State for the marketing site's demo panel — and nothing else.
 *
 * Deliberately not the product's PlayerProvider. The site has no library, no
 * saved versions, no queue and no navigation, so it does not carry that state.
 * The only thing shared with the product is AudioEngine, which is a library.
 */
export function useDemo() {
  const elRef = useRef<HTMLAudioElement | null>(null)
  const engineRef = useRef<AudioEngine | null>(null)
  const urlRef = useRef<string | null>(null)

  const [track, setTrack] = useState<Track>(TRACKS[0])
  const [local, setLocal] = useState<LocalTrack | null>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(TRACKS[0].duration)
  const [settings, setSettingsState] = useState<VibeSettings>(NEUTRAL)
  const [rendering, setRendering] = useState<Rendering>('original')
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)
  const [error, setError] = useState<string | null>(null)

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
    const onError = () => setError('That file could not be decoded. Try MP3, M4A or WAV.')
    el.addEventListener('timeupdate', onTime)
    el.addEventListener('loadedmetadata', onMeta)
    el.addEventListener('play', onPlay)
    el.addEventListener('pause', onPause)
    el.addEventListener('error', onError)

    return () => {
      el.removeEventListener('timeupdate', onTime)
      el.removeEventListener('loadedmetadata', onMeta)
      el.removeEventListener('play', onPlay)
      el.removeEventListener('pause', onPause)
      el.removeEventListener('error', onError)
      el.pause()
      engineRef.current?.dispose()
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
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
    return engineRef.current
  }, [])

  // push settings at the graph whenever they or the A/B choice change
  useEffect(() => {
    engineRef.current?.apply(rendering === 'original' ? NEUTRAL : settings)
  }, [settings, rendering])

  const play = useCallback(() => {
    void (async () => {
      const engine = await ensureEngine()
      engine?.apply(rendering === 'original' ? NEUTRAL : settings)
      try { await elRef.current?.play() } catch { /* needs a gesture */ }
    })()
  }, [ensureEngine, rendering, settings])

  const toggle = useCallback(() => {
    playing ? elRef.current?.pause() : play()
  }, [playing, play])

  const seek = useCallback((s: number) => {
    const el = elRef.current
    if (!el) return
    el.currentTime = Math.max(0, Math.min(s, el.duration || 0))
    setTime(el.currentTime)
  }, [])

  const load = useCallback((t: Track, url: string) => {
    const el = elRef.current
    setTrack(t)
    setDuration(t.duration || 0)
    setError(null)
    if (!el) return
    el.src = url
    el.currentTime = 0
    setTime(0)
    void (async () => {
      const engine = await ensureEngine()
      engine?.apply(rendering === 'original' ? NEUTRAL : settings)
      try { await el.play() } catch { /* needs a gesture */ }
    })()
  }, [ensureEngine, rendering, settings])

  const pickSample = useCallback((id: string) => {
    const t = TRACKS.find((x) => x.id === id) ?? TRACKS[0]
    load(t, t.src)
  }, [load])

  const pickFile = useCallback((file: File) => {
    const audioish = file.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|flac|ogg|oga|opus|webm)$/i.test(file.name)
    if (!audioish) { setError(`${file.name} is not an audio file.`); return }
    if (file.size > 120 * 1024 * 1024) { setError(`${file.name} is over 120 MB.`); return }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    const t = trackFromFile(file, 0)
    urlRef.current = t.objectUrl
    setLocal(t)
    load(t, t.objectUrl)
  }, [load])

  const setSettings = useCallback((patch: Partial<VibeSettings>) => {
    setSettingsState((prev) => {
      const merged = { ...prev, ...patch }
      if (!isNeutral(merged)) setRendering('yours')
      return merged
    })
  }, [])

  const applyPreset = useCallback((v: VibeSettings) => {
    setSettingsState(v)
    setRendering(isNeutral(v) ? 'original' : 'yours')
  }, [])

  const reset = useCallback(() => {
    setSettingsState(NEUTRAL)
    setRendering('original')
  }, [])

  const compare = useCallback((r: Rendering) => {
    setRendering(r)
    void ensureEngine()
  }, [ensureEngine])

  return {
    track, local, playing, time, duration, settings, rendering, analyser, error,
    samples: TRACKS,
    toggle, seek, pickSample, pickFile, setSettings, applyPreset, reset, compare,
    dismissError: () => setError(null),
    touched: !isNeutral(settings),
  }
}
