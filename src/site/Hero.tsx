import { useEffect, useState } from 'react'
import { BRAND } from '@/brand'
import { AnimatedPhone } from './mockups/AnimatedPhone'

const SLIDES = [
  {
    img: 'img/hero-1.jpg',
    head: ['Make a song', 'yours.'],
    sub: 'Change the pitch, the speed, the room it sits in. Your version plays that way every time, and the artist keeps the stream.',
  },
  {
    img: 'img/hero-2.jpg',
    head: ['The same record.', 'A different night.'],
    sub: 'Slow it down for the drive home. Lift it for the gym. One recording, however you need it to sound.',
  },
  {
    img: 'img/hero-3.jpg',
    head: ['Nothing is copied.', 'Nothing is taken.'],
    sub: 'A version is four numbers rather than a file. Playback changes on your device, and the play still counts for the artist.',
  },
]

/**
 * Split hero. The left column carries the display headline and CTAs; the right
 * holds the phone mockup inside a dark panel, as the mockup reference stages
 * it. The phone runs the walkthrough rather than sitting still, because the
 * product is a thing you do, not a thing you look at.
 */
export function Hero() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 8000)
    return () => clearInterval(t)
  }, [])
  const s = SLIDES[i]

  return (
    <section id="top" className="relative overflow-hidden">
      {SLIDES.map((sl, k) => (
        <div
          key={sl.img}
          aria-hidden={k !== i}
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
          style={{ backgroundImage: `url(${sl.img})`, opacity: k === i ? 1 : 0 }}
        />
      ))}
      <div
        className="absolute inset-0"
        style={{ backgroundImage: 'linear-gradient(90deg, #121212 0%, rgba(18,18,18,0.94) 32%, rgba(18,18,18,0.62) 60%, rgba(18,18,18,0.3) 100%)' }}
      />

      <div className="shell relative py-24 md:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_auto]">
          <div className="max-w-[520px]">
            <p className="t-caption mb-6 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
              A {BRAND.host} feature
            </p>
            <h1 className="display text-white">
              {s.head[0]}<br />{s.head[1]}
            </h1>
            <p className="t-body mt-6 max-w-[44ch] text-white/85">{s.sub}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}
                className="btn btn-white btn-lg">
                Get started
              </button>
              <button onClick={() => document.getElementById('walkthrough')?.scrollIntoView({ behavior: 'smooth' })}
                className="btn btn-outline btn-lg">
                Watch it work
              </button>
            </div>

            <div className="mt-12 flex items-center gap-2">
              {SLIDES.map((_, k) => (
                <button
                  key={k}
                  onClick={() => setI(k)}
                  aria-label={`Slide ${k + 1}`}
                  aria-current={k === i}
                  className="h-2 w-2 rounded-full transition-colors"
                  style={{ background: k === i ? '#ffffff' : 'rgba(167,167,167,0.4)' }}
                />
              ))}
            </div>
          </div>

          {/* the mockup, staged in a panel as the reference does */}
          <div className="hidden justify-self-end rounded-[4px] bg-[#101010] p-10 ring-1 ring-white/[0.08] lg:block">
            <AnimatedPhone scale={0.7} />
          </div>
        </div>
      </div>
    </section>
  )
}
