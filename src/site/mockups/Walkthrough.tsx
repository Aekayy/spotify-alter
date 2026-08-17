import { useCallback, useEffect, useRef, useState } from 'react'
import { PhoneFrame, SCREEN_H, SCREEN_W } from './PhoneFrame'
import { PlayerScreen, SheetScreen, SavedScreen } from './Screens'
import {
  BEATS, PAD, PAD_X, PAD_Y, TOUCH, TOTAL, beatAt, clamp01, easeOut, lerp, startOf, track,
} from './timeline'
import { cn } from '@/lib/cn'

type Screen = 'player' | 'sheet' | 'saved'

/** Cumulative state at any point in the timeline — values persist across beats. */
function stateAt(index: number, local: number) {
  const id = BEATS[index].id
  const done = (beat: string) => BEATS.findIndex((b) => b.id === beat) < index

  let padX = 0.5, padY = 0.5
  if (id === 'drag') { padX = track(PAD_X, local); padY = track(PAD_Y, local) }
  else if (done('drag')) { padX = 0.28; padY = 0.60 }

  // five bands, matching the product. Only the outer two move.
  let eq = [0, 0, 0, 0, 0]
  if (id === 'tone') {
    const bass = lerp(0, 5, clamp01(easeOut(clamp01((local - 0.14) / 0.36))))
    const air = lerp(0, 3, clamp01(easeOut(clamp01((local - 0.66) / 0.28))))
    eq = [bass, 0, 0, 0, air]
  } else if (done('tone')) { eq = [5, 0, 0, 0, 3] }

  let yours = done('drag')
  if (id === 'compare') {
    // taps at roughly .25 / .5 / .75 of the beat
    yours = local < 0.25 ? true : local < 0.5 ? false : local < 0.75 ? true : false
  } else if (id === 'save') yours = true

  const pitch = Math.round((0.5 - padY) * 24)
  const speed = 0.5 + padX
  return { padX, padY, eq, yours, pitch, speed }
}

function screenFor(index: number, local: number): Screen {
  const b = BEATS[index]
  if (b.id === 'save') return local < 0.55 ? 'sheet' : 'saved'
  return b.screen
}

export function Walkthrough() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const touchRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef(0)
  const clockRef = useRef(0)
  const lastRef = useRef(0)

  const [beat, setBeat] = useState(0)
  const [screen, setScreen] = useState<Screen>('player')
  const [playing, setPlaying] = useState(true)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    if (mq.matches) setPlaying(false)
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  /** Write continuous values straight to the DOM — no re-render per frame. */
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
      puck.style.boxShadow = id === 'drag' ? '0 0 0 8px rgba(30,215,96,0.18)' : 'none'
    }
    const readout = q('pad-readout')
    if (readout) {
      const p = s.pitch === 0 ? '0' : s.pitch > 0 ? `+${s.pitch}` : `−${Math.abs(s.pitch)}`
      readout.textContent = `${p} · ${s.speed.toFixed(2)}×`
    }

    s.eq.forEach((val, i) => {
      const fill = q(`eq-${i}-fill`)
      const thumb = q(`eq-${i}-thumb`)
      const out = q(`eq-${i}-readout`)
      const pct = (Math.abs(val) / 24) * 100
      if (fill) {
        fill.style.height = `${pct}%`
        fill.style.bottom = val >= 0 ? '50%' : `${50 - pct}%`
      }
      if (thumb) thumb.style.bottom = `${50 + (val / 24) * 100}%`
      if (out) {
        out.textContent = val === 0 ? '0' : `+${val.toFixed(0)}`
        out.style.color = val === 0 ? '#6a6a6a' : '#ffffff'
      }
    })

    const orig = q('ab-original')
    const yrs = q('ab-yours')
    if (orig && yrs) {
      orig.style.background = s.yours ? 'transparent' : '#1ed760'
      orig.style.color = s.yours ? '#a7a7a7' : '#000000'
      yrs.style.background = s.yours ? '#1ed760' : 'transparent'
      yrs.style.color = s.yours ? '#000000' : '#a7a7a7'
    }

    const cta = q('cta-row')
    if (cta) cta.style.background = id === 'open' && local > 0.5 && local < 0.75 ? '#333333' : '#282828'

    const save = q('save-btn')
    if (save) save.style.transform = id === 'save' && local > 0.4 && local < 0.55 ? 'scale(0.95)' : 'scale(1)'

    // the touch dot
    const dot = touchRef.current
    if (dot) {
      const t = TOUCH[id]
      if (!t) {
        dot.style.opacity = '0'
      } else if (id === 'drag') {
        dot.style.opacity = '1'
        dot.style.left = `${PAD.left + s.padX * PAD.w}px`
        dot.style.top = `${PAD.top + s.padY * PAD.h}px`
        dot.style.transform = 'translate(-50%,-50%) scale(0.8)'
        dot.style.background = 'rgba(255,255,255,0.4)'
      } else {
        dot.style.opacity = '1'
        dot.style.left = `${track(t.x, local) * SCREEN_W}px`
        dot.style.top = `${track(t.y, local) * SCREEN_H}px`
        const pressed = track(t.press, local)
        dot.style.transform = `translate(-50%,-50%) scale(${lerp(1, 0.74, pressed)})`
        dot.style.background = `rgba(255,255,255,${lerp(0.22, 0.44, pressed)})`
      }
    }
  }, [])

  // the loop
  useEffect(() => {
    if (!playing) return
    lastRef.current = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastRef.current) / 1000)
      lastRef.current = now
      clockRef.current = (clockRef.current + dt) % TOTAL
      const { index, local } = beatAt(clockRef.current)
      setBeat((b) => (b === index ? b : index))
      const sc = screenFor(index, local)
      setScreen((s) => (s === sc ? s : sc))
      paint(index, local)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [playing, paint])

  // paint once when paused or on a manual jump
  useEffect(() => {
    if (playing) return
    const { index, local } = beatAt(clockRef.current)
    setBeat(index)
    setScreen(screenFor(index, local))
    paint(index, local)
  }, [playing, paint])

  const jump = (i: number) => {
    clockRef.current = startOf(i) + 0.01
    const { index, local } = beatAt(clockRef.current)
    setBeat(index)
    setScreen(screenFor(index, local))
    paint(index, local)
  }

  return (
    <section id="walkthrough" ref={rootRef} className="scroll-mt-20 border-y border-[#282828] bg-[#181818] py-16 md:py-[64px]">
      <div className="shell">
        <div className="mb-12 max-w-[58ch]">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
            The whole thing, end to end
          </p>
          <h2 className="t-heading text-white">Four taps and it is yours</h2>
          <p className="t-body mt-5 max-w-[46ch] text-[#a7a7a7]">
            It all happens on one screen without leaving the song. Watch it through, or
            pick any step to jump straight there.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[auto_1fr] lg:gap-16">
          {/* ── the phone ── */}
          <div className="mx-auto lg:mx-0">
            <div className="relative">
              <PhoneFrame>
                <div className="absolute inset-0" style={{ opacity: screen === 'player' ? 1 : 0, transition: 'opacity .35s ease' }}>
                  <PlayerScreen />
                </div>
                <div className="absolute inset-0" style={{ opacity: screen === 'sheet' ? 1 : 0, transition: 'opacity .35s ease' }}>
                  <SheetScreen />
                </div>
                <div className="absolute inset-0" style={{ opacity: screen === 'saved' ? 1 : 0, transition: 'opacity .35s ease' }}>
                  <SavedScreen />
                </div>

                {/* touch indicator */}
                <div
                  ref={touchRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute z-20 rounded-full ring-2 ring-white/70"
                  style={{
                    width: 34, height: 34, left: '50%', top: '120%',
                    background: 'rgba(255,255,255,0.22)',
                    transform: 'translate(-50%,-50%)',
                    opacity: 0,
                    transition: 'opacity .25s ease',
                  }}
                />
              </PhoneFrame>

              <button
                onClick={() => setPlaying((p) => !p)}
                className="btn btn-outline mt-6 w-full"
                aria-label={playing ? 'Pause the walkthrough' : 'Play the walkthrough'}
              >
                {playing ? 'Pause' : 'Play'}
              </button>
              {reduced && (
                <p className="t-caption mt-3 text-center text-[#6a6a6a]">
                  Motion is reduced in your system settings, so step through it instead.
                </p>
              )}
            </div>
          </div>

          {/* ── the directions ── */}
          <ol className="grid content-start gap-0">
            {BEATS.map((b, i) => {
              const active = i === beat
              return (
                <li key={b.id}>
                  <button
                    onClick={() => jump(i)}
                    aria-current={active ? 'step' : undefined}
                    className={cn(
                      'group flex w-full gap-5 border-t border-[#282828] py-5 text-left transition-colors',
                      i === BEATS.length - 1 && 'border-b',
                    )}
                  >
                    <span className={cn(
                      't-caption mt-1 w-6 shrink-0 font-bold tabular-nums transition-colors',
                      active ? 'text-[#1ed760]' : 'text-[#6a6a6a]',
                    )}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn(
                        't-sub block transition-colors',
                        active ? 'text-white' : 'text-[#6a6a6a] group-hover:text-[#a7a7a7]',
                      )}>
                        {b.title}
                      </span>
                      <span className={cn(
                        't-body-sm mt-1.5 block max-w-[52ch] transition-colors',
                        active ? 'text-[#a7a7a7]' : 'text-[#6a6a6a]',
                      )}>
                        {b.body}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-4 block h-[2px] w-full origin-left bg-[#1ed760] transition-transform duration-200"
                        style={{ transform: `scaleX(${active ? 1 : 0})` }}
                      />
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
