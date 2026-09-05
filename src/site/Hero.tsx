import { useEffect, useState } from 'react'
import { HeroAtmosphere } from './HeroAtmosphere'

const SLIDES = [
  {
    img: 'img/hero-1.jpg',
    head: ['Make it sound', 'like yours.'],
    sub: ['Move the pitch. Change the speed. Open up the room.', 'Then keep it that way.'],
  },
  {
    img: 'img/hero-2.jpg',
    head: ['Slowed. Sped up.', 'Kept.'],
    sub: ['The versions people already make by hand,', 'built into the player.'],
  },
  {
    img: 'img/hero-3.jpg',
    head: ['Change the sound.', 'Not the record.'],
    sub: ['Playback changes on your device. The recording is untouched,', 'so the artist keeps the stream and the royalty.'],
  },
]

/**
 * The banner card at the head of the main column.
 *
 * This was a 560px marketing hero with a 68px headline. website.md is firm
 * that the hierarchy on this shell is compact, so the card is shorter, the
 * headline sits on the display step at 32px, and the corner radius is the
 * reference's 6px rather than the old 8px. It is the only element on the page
 * allowed above the 24px heading cap, and .display is the single place that
 * exception is declared.
 *
 * Everything that made the old hero work is still here: three photographs
 * crossfading, drifting colour fields over them, pagination that can be paused,
 * and a headline block that stays legible because the scrim is heaviest under
 * the words rather than spread evenly across the picture.
 *
 * Scoped dark, and it has to be. This card is a photograph under a heavy
 * scrim, so it is a dark surface whatever the page around it is doing.
 */
export function Hero() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // WCAG 2.2.2: anything that moves for more than five seconds needs a way to
  // stop it. Hover and keyboard focus also pause, so reading is never a race.
  useEffect(() => {
    if (paused || reduced) return
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 7500)
    return () => clearInterval(t)
  }, [paused, reduced])

  const s = SLIDES[i]
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section id="top" className="pt-4">
      <div className="shell">
        <div
          data-theme="dark"
          className="relative isolate overflow-hidden rounded-[6px]"
          style={{ minHeight: 360 }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {SLIDES.map((sl, k) => (
            <div
              key={sl.img}
              aria-hidden={k !== i}
              className="absolute inset-0 bg-cover bg-center transition-opacity duration-[900ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
              style={{ backgroundImage: `url(${sl.img})`, opacity: k === i ? 1 : 0 }}
            />
          ))}

          {/* Between the photograph and the scrim on purpose. The scrim is
              heaviest on the left, so the colour stays out of the way of the
              headline and only really shows in the open space on the right. */}
          <HeroAtmosphere />

          <div
            className="absolute inset-0"
            style={{ backgroundImage: 'linear-gradient(96deg, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.82) 34%, rgba(0,0,0,0.38) 64%, rgba(0,0,0,0.14) 100%)' }}
          />

          <div className="relative flex min-h-[360px] flex-col p-5 sm:p-7">
            <p className="t-caption font-bold uppercase tracking-[0.14em] text-(--ink)/70">
              A Spotify concept
            </p>

            <div className="mt-4 max-w-[560px]">
              <h1 className="hero-head text-(--ink)">
                {s.head[0]}<br />{s.head[1]}
              </h1>
              <p className="t-body mt-4 max-w-[52ch] text-(--ink)/85">
                {s.sub[0]}<br />{s.sub[1]}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button onClick={() => go('try')} className="btn btn-invert btn-lg">Try it on a track</button>
                <button onClick={() => go('walkthrough')} className="btn btn-ghost text-(--ink)">
                  Watch the four steps
                </button>
              </div>
            </div>

            <div className="mt-auto flex items-end justify-between pt-8">
              <div className="flex items-center gap-1">
                {SLIDES.map((sl, k) => (
                  <button
                    key={k}
                    onClick={() => setI(k)}
                    aria-label={`Show slide ${k + 1}: ${sl.head.join(' ')}`}
                    aria-current={k === i}
                    className="grid h-11 w-6 place-items-center"
                  >
                    <span
                      className="h-2 w-2 rounded-full transition-[background-color] duration-200"
                      style={{ background: k === i ? '#ffffff' : 'rgba(255,255,255,0.42)' }}
                    />
                  </button>
                ))}
                <button
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume the slideshow' : 'Pause the slideshow'}
                  className="ml-1 grid h-11 w-11 place-items-center text-(--ink)/70 transition-colors hover:text-(--ink)"
                >
                  {paused
                    ? <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M1 1l10 6-10 6z" fill="currentColor" /></svg>
                    : <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><rect x="1" y="1" width="3.4" height="12" fill="currentColor" /><rect x="7.6" y="1" width="3.4" height="12" fill="currentColor" /></svg>}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
