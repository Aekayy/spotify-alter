import { useCallback, useEffect, useRef, useState } from 'react'
import { PhoneFrame, SCREEN_H, SCREEN_W } from './PhoneFrame'
import { PlayerScreen, SheetScreen, SavedScreen } from './Screens'
import {
  BEATS, PAD, PAD_X, PAD_Y, TOUCH, TOTAL, beatAt, clamp01, easeOut, lerp, startOf, track,
} from './timeline'

type Screen = 'player' | 'sheet' | 'saved'

/** Cumulative state at any point in the timeline. Values persist across beats. */
function stateAt(index: number, local: number) {
  const id = BEATS[index].id
  const done = (beat: string) => BEATS.findIndex((b) => b.id === beat) < index

  let padX = 0.5, padY = 0.5
  if (id === 'drag') { padX = track(PAD_X, local); padY = track(PAD_Y, local) }
  else if (done('drag')) { padX = 0.28; padY = 0.60 }

  let eq = [0, 0, 0, 0, 0]
  if (id === 'tone') {
    const bass = lerp(0, 5, clamp01(easeOut(clamp01((local - 0.14) / 0.36))))
    const air = lerp(0, 3, clamp01(easeOut(clamp01((local - 0.66) / 0.28))))
    eq = [bass, 0, 0, 0, air]
  } else if (done('tone')) { eq = [5, 0, 0, 0, 3] }

  let yours = done('drag')
  if (id === 'compare') {
    yours = local < 0.25 ? true : local < 0.5 ? false : local < 0.75 ? true : false
  } else if (id === 'save') yours = true

  return { padX, padY, eq, yours, pitch: Math.round((0.5 - padY) * 24), speed: 0.5 + padX }
}

function screenFor(index: number, local: number): Screen {
  const b = BEATS[index]
  if (b.id === 'save') return local < 0.55 ? 'sheet' : 'saved'
  return b.screen
}

interface Props {
  scale?: number
  /** external pause, on top of the visibility pause */
  playing?: boolean
  /** bump this to jump to a beat */
  seek?: { index: number; nonce: number } | null
  onBeatChange?: (index: number) => void
  className?: string
}

/**
 * A phone running the walkthrough on its own clock.
 *
 * Self-contained so it can appear more than once on the page: it scopes its
 * DOM queries to its own root, and it pauses when scrolled out of view rather
 * than burning frames off screen. Continuous values are written straight to
 * the DOM; React state changes only when the beat or screen changes.
 */
export function AnimatedPhone({ scale = 0.62, playing = true, seek = null, onBeatChange, className }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const touchRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef(0)
  const clockRef = useRef(0)
  const lastRef = useRef(0)
  const [screen, setScreen] = useState<Screen>('player')
  const [visible, setVisible] = useState(true)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const paint = useCallback((index: number, local: number) => {
    const root = rootRef.current
    if (!root) return
    const q = (sel: string) => root.querySelector<HTMLElement>(`[data-anim="${sel}"]`)
    const s = stateAt(index, local)
    const id = BEATS[index].id

    const puck = q('puck')
    if (puck) {
      puck.style.left = `${s.padX * 100}%`
      puck.style.top = `${s.padY * 100}%`
      puck.style.boxShadow = id === 'drag' ? '0 0 0 10px rgba(30,215,96,0.16)' : 'none'
    }
    const readout = q('pad-readout')
    if (readout) {
      const p = s.pitch === 0 ? '0' : s.pitch > 0 ? `+${s.pitch}` : `−2`.replace('2', String(Math.abs(s.pitch)))
      readout.textContent = `${p} · ${s.speed.toFixed(2)}×`
    }

    s.eq.forEach((val, i) => {
      const fill = q(`eq-${i}-fill`)
      const thumb = q(`eq-${i}-thumb`)
      const out = q(`eq-${i}-readout`)
      const pct = (Math.abs(val) / 24) * 100
      if (fill) { fill.style.height = `${pct}%`; fill.style.bottom = val >= 0 ? '50%' : `${50 - pct}%` }
      if (thumb) thumb.style.bottom = `${50 + (val / 24) * 100}%`
      if (out) {
        out.textContent = val === 0 ? '0' : `+${val.toFixed(0)}`
        out.style.color = val === 0 ? '#6a6a6a' : '#ffffff'
      }
    })

    const orig = q('ab-original'); const yrs = q('ab-yours')
    if (orig && yrs) {
      orig.style.background = s.yours ? 'transparent' : '#1ed760'
      orig.style.color = s.yours ? '#a7a7a7' : '#000000'
      yrs.style.background = s.yours ? '#1ed760' : 'transparent'
      yrs.style.color = s.yours ? '#000000' : '#a7a7a7'
    }

    const cta = q('cta-row')
    if (cta) cta.style.background = id === 'open' && local > 0.5 && local < 0.75 ? '#3e3e3e' : '#282828'

    const save = q('save-btn')
    if (save) save.style.transform = id === 'save' && local > 0.4 && local < 0.55 ? 'scale(0.96)' : 'scale(1)'

    const dot = touchRef.current
    if (!dot) return
    const t = TOUCH[id]
    if (!t) { dot.style.opacity = '0'; return }
    if (id === 'drag') {
      dot.style.opacity = '1'
      dot.style.left = `${(PAD.left + s.padX * PAD.w) / SCREEN_W * 100}%`
      dot.style.top = `${(PAD.top + s.padY * PAD.h) / SCREEN_H * 100}%`
      dot.style.transform = 'translate(-50%,-50%) scale(0.8)'
      dot.style.background = 'rgba(255,255,255,0.4)'
    } else {
      dot.style.opacity = '1'
      dot.style.left = `${track(t.x, local) * 100}%`
      dot.style.top = `${track(t.y, local) * 100}%`
      const pressed = track(t.press, local)
      dot.style.transform = `translate(-50%,-50%) scale(${lerp(1, 0.74, pressed)})`
      dot.style.background = `rgba(255,255,255,${lerp(0.22, 0.44, pressed)})`
    }
  }, [])

  const run = playing && visible && !reduced

  useEffect(() => {
    if (!run) return
    lastRef.current = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastRef.current) / 1000)
      lastRef.current = now
      clockRef.current = (clockRef.current + dt) % TOTAL
      const { index, local } = beatAt(clockRef.current)
      setScreen((s) => (s === screenFor(index, local) ? s : screenFor(index, local)))
      onBeatChange?.(index)
      paint(index, local)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [run, paint, onBeatChange])

  // jump on demand, and paint once whenever the clock is not running
  useEffect(() => {
    if (seek) clockRef.current = startOf(seek.index) + 0.01
    const { index, local } = beatAt(clockRef.current)
    setScreen(screenFor(index, local))
    onBeatChange?.(index)
    paint(index, local)
  }, [seek, run, paint, onBeatChange])

  return (
    <div ref={rootRef} className={className}>
      <PhoneFrame scale={scale}>
        <div className="absolute inset-0" style={{ opacity: screen === 'player' ? 1 : 0, transition: 'opacity .35s ease' }}>
          <PlayerScreen />
        </div>
        <div className="absolute inset-0" style={{ opacity: screen === 'sheet' ? 1 : 0, transition: 'opacity .35s ease' }}>
          <SheetScreen />
        </div>
        <div className="absolute inset-0" style={{ opacity: screen === 'saved' ? 1 : 0, transition: 'opacity .35s ease' }}>
          <SavedScreen />
        </div>
        <div
          ref={touchRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-20 rounded-full ring-2 ring-white/70"
          style={{
            width: 52, height: 52, left: '50%', top: '120%',
            background: 'rgba(255,255,255,0.22)',
            transform: 'translate(-50%,-50%)', opacity: 0,
            transition: 'opacity .25s ease',
          }}
        />
      </PhoneFrame>
    </div>
  )
}
