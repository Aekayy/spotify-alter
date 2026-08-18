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
 * Contained hero card: a rounded panel inset from the page rather than a full
 * bleed band, with a photograph behind, drifting colour over it, the headline
 * stacked left and pagination centred at the foot.
 *
 * The navigation used to sit inside this panel. It now has its own band above,
 * so the top padding here is ordinary breathing room rather than clearance for
 * a floating bar.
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
    <section id="top" className="pt-4 md:pt-6">
      <div className="shell">
        {/*
          Scoped dark, and it has to be.

          This card is a photograph under a heavy dark scrim, so it is a dark
          surface in both themes — the picture does not get lighter because the
          page did. When the site was retokenised, the headline's text-white
          became text-(--ink), which is right everywhere except here: in light
          mode it resolved to near black and put black type on a black scrim.
          Declaring the subtree dark makes --ink white inside it, which is what
          everything sitting on this image needs to be.
        */}
        <div
          data-theme="dark"
          className="relative isolate overflow-hidden rounded-[8px]"
          style={{ minHeight: 560 }}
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
            style={{ backgroundImage: 'linear-gradient(96deg, rgba(10,10,12,0.92) 0%, rgba(10,10,12,0.78) 34%, rgba(10,10,12,0.34) 62%, rgba(10,10,12,0.12) 100%)' }}
          />

          <div className="relative flex min-h-[560px] flex-col p-6 pt-10 md:p-9 md:pt-12">

            {/* headline block */}
            <div className="mt-6 max-w-[640px] md:mt-10">
              <h1 className="hero-head text-(--ink)">
                {s.head[0]}<br />{s.head[1]}
              </h1>
              <p className="t-body mt-6 max-w-[46ch] text-(--ink)/85">
                {s.sub[0]}<br />{s.sub[1]}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button onClick={() => go('try')} className="btn btn-invert btn-lg">Try it on a track</button>
                <button onClick={() => go('walkthrough')} className="btn btn-ghost text-(--ink) hover:text-(--ink)/70">
                  Watch the four steps
                </button>
              </div>
            </div>

            {/* dots centred, credit right */}
            <div className="mt-auto flex items-end justify-between pt-12">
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
