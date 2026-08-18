import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioEngine } from '@/audio/AudioEngine'
import { NEUTRAL, isNeutral, type VibeSettings } from '@/audio/types'
import { TRACKS, trackFromFile, type LocalTrack, type Track } from '@/data/tracks'

export type Rendering = 'original' | 'yours'

/** Decoding a very long upload would blow out memory, so cap it. */
const MAX_BYTES = 25 * 1024 * 1024
const MAX_MINUTES = 12

/**
 * State for the marketing site's demo panel, and nothing else.
 *
 * Audio is decoded up front rather than streamed, because the stretcher has to
 * pull its input at its own rate. See AudioEngine for why that matters.
 */
export function useDemo() {
  const engineRef = useRef<AudioEngine | null>(null)
  const objectUrlRef = useRef<string | null>(null)

  const [track, setTrack] = useState<Track>(TRACKS[0])
  const [local, setLocal] = useState<LocalTrack | null>(null)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(TRACKS[0].duration)
  const [settings, setSettingsState] = useState<VibeSettings>(NEUTRAL)
  const [rendering, setRendering] = useState<Rendering>('original')
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => () => {
    engineRef.current?.dispose()
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
  }, [])

  const ensure = useCallback(async () => {
    if (!engineRef.current) {
      const e = new AudioEngine()
      e.onPosition = (s) => setTime(s)
      e.onEnded = () => { setPlaying(false); setTime(0); e.seek(0) }
      engineRef.current = e
      setAnalyser(e.analyser)
    }
    await engineRef.current.resume().catch(() => { /* reported via failure */ })
    if (engineRef.current.failure) setError(engineRef.current.failure)
    return engineRef.current
  }, [])

  const effective = useCallback(
    () => (rendering === 'original' ? NEUTRAL : settings),
    [rendering, settings],
  )

  useEffect(() => { engineRef.current?.apply(effective()) }, [effective])

  /** Decode and hand to the engine. Returns false if it could not be read. */
  const loadInto = useCallback(async (data: ArrayBuffer, t: Track) => {
    const e = await ensure()
    setLoading(true)
    try {
      if (e.failure) { setError(e.failure); return false }

      // Decoding and starting playback fail for completely different reasons,
      // so they are reported separately. Lumping them together produced a
      // decode error for what was actually a blocked audio engine.
      let audio
      try {
        audio = await e.decode(data)
      } catch {
        setError('That file could not be read. Try an MP3, M4A or WAV.')
        return false
      }

      if (audio.duration > MAX_MINUTES * 60) {
        setError(`That file is over ${MAX_MINUTES} minutes. Try a shorter one.`)
        return false
      }

      await e.load(audio)
      setTrack(t)
      setDuration(audio.duration)
      setTime(0)
      setError(null)
      e.apply(effective())
      e.play()
      setPlaying(true)
      return true
    } catch (err) {
      setError(`Playback could not start: ${(err as Error)?.message ?? 'unknown error'}`)
      return false
    } finally {
      setLoading(false)
    }
  }, [ensure, effective])

  /** Fetch and decode a sample by id. */
  const fetchSample = useCallback(async (t: Track) => {
    const res = await fetch(t.src)
    if (!res.ok) throw new Error(`${res.status}`)
    return res.arrayBuffer()
  }, [])

  /** Load whatever track is currently selected. Used by the first play press. */
  const loadCurrent = useCallback(async () => {
    try {
      const data = local && track.id === local.id
        ? await (await fetch(local.objectUrl)).arrayBuffer()
        : await fetchSample(track)
      await loadInto(data, track)
    } catch {
      setError('That track could not be loaded.')
    }
  }, [track, local, fetchSample])

  const pickSample = useCallback((id: string) => {
    const t = TRACKS.find((x) => x.id === id) ?? TRACKS[0]
    void (async () => {
      try {
        await loadInto(await fetchSample(t), t)
      } catch {
        setError('That track could not be loaded.')
      }
    })()
  }, [loadInto, fetchSample])

  /** Load a track with a version's settings already applied. */
  const playVersion = useCallback((trackId: string, v: VibeSettings) => {
    setSettingsState(v)
    setRendering(isNeutral(v) ? 'original' : 'yours')
    pickSample(trackId)
  }, [pickSample])

  const pickFile = useCallback((file: File) => {
    const ok = file.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|flac|ogg|oga|opus|webm)$/i.test(file.name)
    if (!ok) { setError(`${file.name} is not an audio file.`); return }
    if (file.size > MAX_BYTES) { setError(`${file.name} is over 25 MB. Try a shorter track.`); return }
    void (async () => {
      const t = trackFromFile(file, 0)
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = t.objectUrl
      setLocal(t)
      await loadInto(await file.arrayBuffer(), t)
    })()
  }, [loadInto])

  /**
   * Play, loading the current track first if nothing has been decoded yet.
   *
   * Without that guard the first press does nothing at all: the worklet has no
   * source, so play() is accepted and produces silence with no error. The old
   * media element hid this because its src was set at construction.
   */
  const toggle = useCallback(() => {
    void (async () => {
      const e = await ensure()
      if (e.failure) { setError(e.failure); return }
      if (playing) { e.pause(); setPlaying(false); return }
      if (!e.hasAudio) { await loadCurrent(); return }
      e.apply(effective())
      e.play()
      setPlaying(true)
    })()
  }, [ensure, playing, effective, loadCurrent])

  const seek = useCallback((s: number) => {
    const clamped = Math.max(0, Math.min(s, duration))
    engineRef.current?.seek(clamped)
    setTime(clamped)
  }, [duration])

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

  const reset = useCallback(() => { setSettingsState(NEUTRAL); setRendering('original') }, [])

  const compare = useCallback((r: Rendering) => {
    setRendering(r)
    void ensure()
  }, [ensure])

  return {
    track, local, playing, loading, time, duration, settings, rendering, analyser, error,
    samples: TRACKS,
    toggle, seek, pickSample, pickFile, playVersion,
    setSettings, applyPreset, reset, compare,
    dismissError: () => setError(null),
    touched: !isNeutral(settings),
  }
}
