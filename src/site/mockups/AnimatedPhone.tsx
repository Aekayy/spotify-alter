/*
 * @theme-exempt — the animated phone walkthrough
 *
 * These are pixels of the Spotify app, and the Spotify app is dark in both
 * themes. Everything here renders inside PhoneFrame, which carries
 * data-theme="dark", so the literal values below sit on the surface they were
 * chosen for. A light variant would be a picture of an app that does not exist.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { PhoneFrame, SCREEN_H, SCREEN_W } from './PhoneFrame'
import { PlayerScreen, SheetScreen, SavedScreen } from './Screens'
import {
  BEATS, PAD, PAD_X, PAD_Y, TOUCH, TOTAL, beatAt, clamp01, easeOut, lerp, startOf, track,
} from './timeline'

const TRAIL = 12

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
  if (id === 'compare') yours = local < 0.25 ? true : local < 0.5 ? false : local < 0.75
  else if (id === 'save') yours = true

  // The sheet is a bottom sheet, so it rises from the bottom rather than
  // cross-fading in. Spatial consistency: it arrives the way it would leave.
  let sheetY = 1
  if (id === 'open') sheetY = 1 - clamp01(easeOut(clamp01((local - 0.58) / 0.42)))
  else if (id !== 'end') sheetY = 0
  else sheetY = 0

  // The confirmation materialises rather than fading flat.
  let saved = 0
  if (id === 'save') saved = clamp01(easeOut(clamp01((local - 0.52) / 0.26)))
  else if (id === 'end') saved = 1

  return { padX, padY, eq, yours, sheetY, saved,
           pitch: Math.round((0.5 - padY) * 24), speed: 0.5 + padX }
}

interface Props {
  scale?: number
  playing?: boolean
  seek?: { index: number; nonce: number } | null
  onBeatChange?: (index: number) => void
  className?: string
}

export function AnimatedPhone({ scale = 0.62, playing = true, seek = null, onBeatChange, className }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const touchRef = useRef<HTMLDivElement | null>(null)
  const trailRef = useRef<(HTMLDivElement | null)[]>([])
  const historyRef = useRef<Array<[number, number]>>([])
  const rafRef = useRef(0)
  const clockRef = useRef(0)
  const lastRef = useRef(0)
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
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const paint = useCallback((index: number, local: number) => {
    const root = rootRef.current
    if (!root) return
    const q = (sel: string) => root.querySelector<HTMLElement>(`[data-anim="${sel}"]`)
    const s = stateAt(index, local)
    const id = BEATS[index].id

    // ── layers. transform and opacity only, so this stays on the compositor
    const sheet = q('layer-sheet')
    if (sheet) {
      sheet.style.transform = `translate3d(0, ${(s.sheetY * 100).toFixed(2)}%, 0)`
      sheet.style.visibility = s.sheetY > 0.995 ? 'hidden' : 'visible'
    }
    const saved = q('layer-saved')
    if (saved) {
      saved.style.opacity = String(s.saved)
      saved.style.transform = `scale(${lerp(0.96, 1, s.saved)})`
      saved.style.visibility = s.saved < 0.01 ? 'hidden' : 'visible'
    }

    const puck = q('puck')
    if (puck) {
      puck.style.transform = `translate3d(${s.padX * PAD.w - 13}px, ${s.padY * PAD.h - 13}px, 0)`
      puck.style.boxShadow = id === 'drag' ? '0 0 0 11px rgba(30,215,96,0.16)' : '0 0 0 0 rgba(30,215,96,0)'
    }
    const readout = q('pad-readout')
    if (readout) {
      const p = s.pitch === 0 ? '0' : s.pitch > 0 ? `+${s.pitch}` : `−${Math.abs(s.pitch)}`
      readout.textContent = `${p} · ${s.speed.toFixed(2)}×`
    }

    s.eq.forEach((val, i) => {
      const fill = q(`eq-${i}-fill`), thumb = q(`eq-${i}-thumb`), out = q(`eq-${i}-readout`)
      const pct = (Math.abs(val) / 24) * 100
      if (fill) { fill.style.height = `${pct}%`; fill.style.bottom = val >= 0 ? '50%' : `${50 - pct}%` }
      if (thumb) thumb.style.bottom = `${50 + (val / 24) * 100}%`
      if (out) {
        out.textContent = val === 0 ? '0' : `+${val.toFixed(0)}`
        out.style.color = val === 0 ? '#a7a7a7' : '#ffffff'
      }
    })

    const orig = q('ab-original'), yrs = q('ab-yours')
    if (orig && yrs) {
      orig.style.background = s.yours ? 'transparent' : '#1ed760'
      orig.style.color = s.yours ? '#a7a7a7' : '#000000'
      yrs.style.background = s.yours ? '#1ed760' : 'transparent'
      yrs.style.color = s.yours ? '#000000' : '#a7a7a7'
    }

    const cta = q('cta-row')
    if (cta) cta.style.background = id === 'open' && local > 0.46 && local < 0.6 ? '#3e3e3e' : '#282828'
    const save = q('save-btn')
    if (save) save.style.transform = id === 'save' && local > 0.38 && local < 0.5 ? 'scale(0.96)' : 'scale(1)'

    // ── touch indicator, and a short trail so the drag path is legible
    const dot = touchRef.current
    const t = TOUCH[id]
    let tx = 0, ty = 0, show = false, press = 0

    if (t && id === 'drag') {
      tx = (PAD.left + s.padX * PAD.w) / SCREEN_W
      ty = (PAD.top + s.padY * PAD.h) / SCREEN_H
      show = true; press = 1
    } else if (t) {
      tx = track(t.x, local); ty = track(t.y, local)
      show = ty < 1.05; press = track(t.press, local)
    }

    if (dot) {
      dot.style.opacity = show ? '1' : '0'
      dot.style.left = `${tx * 100}%`
      dot.style.top = `${ty * 100}%`
      dot.style.transform = `translate(-50%,-50%) scale(${lerp(1, 0.78, press)})`
      dot.style.background = `rgba(255,255,255,${lerp(0.20, 0.42, press)})`
    }

    const hist = historyRef.current
    if (id === 'drag') hist.push([tx, ty]); else hist.length = 0
    if (hist.length > TRAIL * 3) hist.splice(0, hist.length - TRAIL * 3)
    trailRef.current.forEach((node, k) => {
      if (!node) return
      const h = hist[hist.length - 1 - (k + 1) * 3]
      if (!h || id !== 'drag') { node.style.opacity = '0'; return }
      node.style.opacity = String(0.30 * (1 - k / TRAIL))
      node.style.left = `${h[0] * 100}%`
      node.style.top = `${h[1] * 100}%`
    })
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
      onBeatChange?.(index)
      paint(index, local)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [run, paint, onBeatChange])

  useEffect(() => {
    if (seek) { clockRef.current = startOf(seek.index) + 0.01; historyRef.current.length = 0 }
    const { index, local } = beatAt(clockRef.current)
    onBeatChange?.(index)
    paint(index, local)
  }, [seek, run, paint, onBeatChange])

  return (
    <div ref={rootRef} className={className}>
      <PhoneFrame scale={scale}>
        {/* the player is the base layer and never moves */}
        <div className="absolute inset-0"><PlayerScreen /></div>

        {/* the sheet rises over it, the way a bottom sheet does */}
        <div
          data-anim="layer-sheet"
          className="absolute inset-0 will-change-transform"
          style={{ transform: 'translate3d(0,100%,0)' }}
        >
          <SheetScreen />
        </div>

        {/* the confirmation materialises */}
        <div
          data-anim="layer-saved"
          className="absolute inset-0 will-change-[opacity,transform]"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          <SavedScreen />
        </div>

        {Array.from({ length: TRAIL }).map((_, k) => (
          <div
            key={k}
            ref={(el) => { trailRef.current[k] = el }}
            aria-hidden="true"
            className="pointer-events-none absolute z-20 rounded-full bg-white"
            style={{ width: 14, height: 14, opacity: 0, transform: 'translate(-50%,-50%)' }}
          />
        ))}
        <div
          ref={touchRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-20 rounded-full ring-2 ring-white/75"
          style={{
            width: 54, height: 54, left: '50%', top: '120%',
            background: 'rgba(255,255,255,0.20)',
            transform: 'translate(-50%,-50%)', opacity: 0,
            transition: 'opacity 180ms cubic-bezier(0.23,1,0.32,1)',
          }}
        />
      </PhoneFrame>
    </div>
  )
}
