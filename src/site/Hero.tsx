import { useEffect, useState } from 'react'
import { BRAND } from '@/brand'

const SLIDES = [
  {
    img: 'img/hero-1.jpg',
    head: ['Make a song', 'yours.'],
    sub: 'Change the pitch, the speed, the room it sits in. Your version plays that way every time — and the artist keeps the stream.',
  },
  {
    img: 'img/hero-2.jpg',
    head: ['The same record.', 'A different night.'],
    sub: 'Slow it down for the drive home. Lift it for the gym. One recording, however you need it to sound.',
  },
  {
    img: 'img/hero-3.jpg',
    head: ['Nothing is copied.', 'Nothing is taken.'],
    sub: 'A version is four numbers, not a file. Playback changes on your device; the play still counts for the artist.',
  },
]

/**
 * Split hero, per the reference: full-bleed editorial image filling the right
 * two thirds, headline / subhead / CTA stacked left, pagination dots lower
 * right. Display type at 60px light weight so it whispers rather than shouts.
 */
export function Hero() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 7000)
    return () => clearInterval(t)
  }, [])
  const s = SLIDES[i]

  return (
    <section id="top" className="relative min-h-[600px] overflow-hidden md:min-h-[680px]">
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
        style={{ backgroundImage: 'linear-gradient(90deg, #121212 0%, rgba(18,18,18,0.92) 26%, rgba(18,18,18,0.45) 54%, rgba(18,18,18,0.15) 100%)' }}
      />

      <div className="shell relative flex min-h-[600px] items-center py-28 md:min-h-[680px]">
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
            <button onClick={() => document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn btn-outline btn-lg">
              How it works
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 right-6 z-10 flex items-center gap-2 md:right-[max(24px,calc((100vw-1200px)/2+24px))]">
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
    </section>
  )
}
