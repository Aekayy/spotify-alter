import { useEffect, useState } from 'react'
import { BRAND } from '@/brand'
import { TRACKS } from '@/data/tracks'

const SLIDES = [
  {
    img: 'img/hero-1.jpg',
    head: ['It all starts with', 'one dial.'],
    sub: ['Spotify Vibed is where a song stops being fixed.', 'Just move something.'],
    credit: TRACKS[0],
  },
  {
    img: 'img/hero-2.jpg',
    head: ['The same record.', 'A different night.'],
    sub: ['Slow it for the drive home. Lift it for the gym.', 'One recording, however you need it.'],
    credit: TRACKS[1],
  },
  {
    img: 'img/hero-3.jpg',
    head: ['Nothing is copied.', 'Nothing is taken.'],
    sub: ['A version is four numbers rather than a file.', 'The play still counts for the artist.'],
    credit: TRACKS[3],
  },
]

function Waveform() {
  const bars = [7, 13, 20, 11, 17, 9, 14]
  return (
    <span className="flex h-5 items-center gap-[2px]" aria-hidden="true">
      {bars.map((h, i) => <span key={i} className="w-[2px] rounded-[1px] bg-white" style={{ height: h }} />)}
    </span>
  )
}

/**
 * Contained hero card, following the reference layout: the whole hero is a
 * rounded panel inset from the page rather than a full bleed band, with the
 * navigation sitting inside it, a full frame photograph behind, the headline
 * stacked left, pagination dots centred at the foot and a credit bottom right.
 */
export function Hero() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 7500)
    return () => clearInterval(t)
  }, [])
  const s = SLIDES[i]
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <section id="top" className="pt-3">
      <div className="shell">
        <div className="relative isolate overflow-hidden rounded-[8px]" style={{ minHeight: 560 }}>
          {SLIDES.map((sl, k) => (
            <div
              key={sl.img}
              aria-hidden={k !== i}
              className="absolute inset-0 bg-cover bg-center transition-opacity duration-[900ms]"
              style={{ backgroundImage: `url(${sl.img})`, opacity: k === i ? 1 : 0 }}
            />
          ))}
          <div
            className="absolute inset-0"
            style={{ backgroundImage: 'linear-gradient(96deg, rgba(10,10,12,0.92) 0%, rgba(10,10,12,0.78) 34%, rgba(10,10,12,0.34) 62%, rgba(10,10,12,0.12) 100%)' }}
          />

          <div className="relative flex min-h-[560px] flex-col p-6 md:p-9">
            {/* navigation, inside the card */}
            <div className="flex items-center justify-between">
              <a href="#top" className="flex items-center gap-2.5">
                <Waveform />
                <span className="t-body font-semibold tracking-[-0.01em] text-white">
                  {BRAND.host} <span className="text-[#1ed760]">{BRAND.feature}</span>
                </span>
              </a>
              <div className="flex items-center gap-2 sm:gap-3">
                <button onClick={() => go('how')} className="btn btn-ghost hidden text-white/80 hover:text-white sm:inline-flex">
                  How it works
                </button>
                <button onClick={() => go('try')} className="btn btn-white">Try it free</button>
                <button onClick={() => go('artists')} className="btn btn-ghost hidden text-white/80 hover:text-white sm:inline-flex">
                  For artists
                </button>
              </div>
            </div>

            {/* headline block */}
            <div className="mt-16 max-w-[640px] md:mt-20">
              <h1 className="hero-head text-white">
                {s.head[0]}<br />{s.head[1]}
              </h1>
              <p className="t-body mt-6 max-w-[46ch] text-white/85">
                {s.sub[0]}<br />{s.sub[1]}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button onClick={() => go('try')} className="btn btn-white btn-lg">Try it now</button>
                <button onClick={() => go('walkthrough')} className="btn btn-ghost text-white hover:text-white/70">
                  See how it works
                </button>
              </div>
            </div>

            {/* dots centred, credit right */}
            <div className="mt-auto flex items-end justify-between pt-12">
              <span className="w-40" aria-hidden="true" />
              <div className="flex items-center gap-2">
                {SLIDES.map((_, k) => (
                  <button
                    key={k}
                    onClick={() => setI(k)}
                    aria-label={`Slide ${k + 1}`}
                    aria-current={k === i}
                    className="h-2 w-2 rounded-full transition-colors"
                    style={{ background: k === i ? '#ffffff' : 'rgba(255,255,255,0.42)' }}
                  />
                ))}
              </div>
              <div className="w-40 text-right">
                <div className="t-body-sm font-semibold text-white">{s.credit.title}</div>
                <div className="t-body-sm text-white/70">{s.credit.artist}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
