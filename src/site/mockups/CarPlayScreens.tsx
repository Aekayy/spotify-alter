/**
 * The CarPlay screens, drawn in code at their real 800 x 480.
 *
 * Every other mockup on this site is built the same way rather than dropped in
 * as a picture, and for the same reason: an exported image goes stale the
 * moment the design moves, and it cannot be themed, scaled or read by a screen
 * reader. These are miniatures of the Figma frames, so if the design changes
 * the fix is here rather than in an export pipeline.
 *
 * Marked data-theme="dark" because they depict a car screen, which is dark
 * whatever the page around it is doing. That declaration is also what exempts
 * the literal colours below from the theme check.
 */

export const CP_W = 800
export const CP_H = 480

function Status() {
  return (
    <div className="absolute inset-x-0 top-0 flex h-9 items-center justify-between px-6">
      <span className="text-[14px] font-semibold text-white/90">9:41</span>
      <span className="flex items-end gap-[3px]">
        {[4, 7, 10, 13].map((h) => (
          <span key={h} className="w-[3.5px] rounded-[1px] bg-white/85" style={{ height: h }} />
        ))}
        <span className="ml-2 flex h-[11px] w-[24px] items-center rounded-[3px] border border-white/55 px-[2px]">
          <span className="h-[5px] w-[17px] rounded-[1.5px] bg-white/85" />
        </span>
      </span>
    </div>
  )
}

/** The art-derived wash and the veil that keeps type legible on top of it. */
function Ambient({ from, to }: { from: string; to: string }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          left: -150, top: -140, width: 1100, height: 760, opacity: 0.5,
          filter: 'blur(180px)',
          backgroundImage: `linear-gradient(115deg, ${from}, ${to})`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0.2), rgba(0,0,0,0.55) 55%, rgba(0,0,0,0.85))' }}
      />
    </>
  )
}

function Transport() {
  return (
    <div className="absolute" style={{ left: 396, top: 296, width: 356, height: 84 }}>
      <svg className="absolute left-[44px] top-[22px]" width="40" height="40" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)" aria-hidden="true">
        <path d="M6 5h2.2v14H6zM20 5v14L9.5 12z" />
      </svg>
      <div className="absolute left-[136px] top-0 grid h-[84px] w-[84px] place-items-center rounded-full bg-white shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
        <svg width="34" height="34" viewBox="0 0 14 14" fill="#000" aria-hidden="true">
          <rect x="1.5" y="1" width="3.6" height="12" /><rect x="8.9" y="1" width="3.6" height="12" />
        </svg>
      </div>
      <svg className="absolute left-[272px] top-[22px]" width="40" height="40" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)" aria-hidden="true">
        <path d="M15.8 5H18v14h-2.2zM4 5v14l10.5-7z" />
      </svg>
    </div>
  )
}

/** The five icon-only slots CPNowPlayingTemplate allows, and no more. */
function CustomButtons({ active }: { active: number[] }) {
  const paths = [
    'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
    'M4 7h10M18 7h2M4 17h4M12 17h8M16 4v6M8 14v6',
    'M17 4l3 3-3 3M3 7h4l3.5 5M20 7h-5l-3.5 5L8 17H3',
    'M12 20.5S3.5 15 3.5 8.9A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 1.9C20.5 15 12 20.5 12 20.5z',
    'M5 12h.01M12 12h.01M19 12h.01',
  ]
  return (
    <div className="absolute flex gap-[10px]" style={{ left: 28, top: 430 }}>
      {paths.map((d, i) => {
        const on = active.includes(i)
        return (
          <span
            key={i}
            className="grid h-[52px] w-[52px] place-items-center rounded-full"
            style={{
              background: on ? '#1ed760' : 'rgba(255,255,255,0.12)',
              boxShadow: on ? 'none' : 'inset 0 0 0 1px rgba(255,255,255,0.16)',
            }}
          >
            <svg width="23" height="23" viewBox="0 0 24 24" fill={i === 0 || i === 3 ? (on ? '#000' : 'rgba(255,255,255,0.85)') : 'none'}
                 stroke={i === 0 || i === 3 ? 'none' : (on ? '#000' : 'rgba(255,255,255,0.85)')}
                 strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={d} />
            </svg>
          </span>
        )
      })}
    </div>
  )
}

/**
 * Now Playing. The version that is running is the only thing that changes
 * between the two states, which is the point the screen has to make in a
 * glance: same song, different setting, and the setting is named.
 */
export function CarPlayNowPlaying({ altered = false }: { altered?: boolean }) {
  const art = altered ? ['#a487e0', '#2f1a5e'] : ['#f7b26a', '#a8380f']
  const wash = altered ? ['#8f6bd1', '#2a1550'] : ['#f2a154', '#8a2f10']
  return (
    <div data-theme="dark" data-device="carplay" className="relative overflow-hidden bg-black text-white" style={{ width: CP_W, height: CP_H }}>
      <Ambient from={wash[0]} to={wash[1]} />
      <Status />

      <div
        className="absolute rounded-[14px]"
        style={{ left: 28, top: 100, width: 292, height: 292,
                 backgroundImage: `linear-gradient(145deg, ${art[0]}, ${art[1]})`,
                 boxShadow: '0 24px 48px rgba(0,0,0,0.55)' }}
      />
      {altered && (
        <span className="absolute inline-flex items-center gap-2 rounded-full bg-[#1ed760] px-3.5 py-[9px]"
              style={{ left: 44, top: 336 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#000" aria-hidden="true">
            <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
          </svg>
          <span className="text-[13px] font-bold tracking-[0.6px] text-black">YOUR FAST DRIVE MIX</span>
        </span>
      )}

      <div className="absolute" style={{ left: 396, top: 102, width: 360 }}>
        <div className="text-[13px] font-bold tracking-[1.4px] text-white/60">
          {altered ? 'UP NEXT · SUNFLOWER, ALSO RE-TUNED' : 'PLAYING FROM ALBUM'}
        </div>
        <div className="mt-[10px] text-[52px] font-extrabold leading-[56px] tracking-[-1.6px]">
          {altered ? 'Nights' : 'Pink + White'}
        </div>
        <div className={`mt-[8px] text-[21px] ${altered ? 'text-[#1ed760]' : 'text-white/65'}`}>
          {altered ? 'Frank Ocean · +2 semitones · 1.06×' : 'Frank Ocean · Blonde'}
        </div>
      </div>

      <div className="absolute" style={{ left: 396, top: 246, width: 356 }}>
        <div className="h-1 w-full rounded-full bg-white/20">
          <div className="h-full rounded-full" style={{ width: altered ? '65%' : '42%', background: altered ? '#1ed760' : '#fff' }} />
        </div>
        <div className="mt-[8px] flex justify-between text-[14px] text-white/55">
          <span>{altered ? '2:04' : '1:12'}</span><span>{altered ? '-1:31' : '-2:04'}</span>
        </div>
      </div>

      <Transport />
      <CustomButtons active={altered ? [0, 3] : [0]} />
    </div>
  )
}

const VIBES: [string, string, boolean][] = [
  ['Fast drive', 'Punchier, brighter, a touch quicker', true],
  ['Slow drive', 'Slowed down, warmer, wider', false],
  ['Normal songs', 'Exactly as the artists made them', false],
  ['Sing along', 'Vocals up, everything else back', false],
  ['My saved versions', '24 you made and kept', false],
]

/** The vibe list. One tap per row, and nothing nested behind any of them. */
export function CarPlayVibes() {
  return (
    <div data-theme="dark" data-device="carplay" className="relative overflow-hidden bg-black text-white" style={{ width: CP_W, height: CP_H }}>
      <Ambient from="#1ed760" to="#06301a" />
      <Status />

      <svg className="absolute" style={{ left: 28, top: 48 }} width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M15 19l-7-7 7-7" stroke="rgba(255,255,255,0.85)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="absolute text-[32px] font-extrabold tracking-[-0.8px]" style={{ left: 72, top: 44 }}>Vibes</div>
      <span className="absolute inline-flex items-center gap-[7px] rounded-full px-3 py-[7px]"
            style={{ right: 28, top: 50, background: 'rgba(30,215,96,0.16)', boxShadow: 'inset 0 0 0 1px rgba(30,215,96,0.5)' }}>
        <span className="text-[12px] font-bold tracking-[1.2px] text-[#1ed760]">ALTER</span>
      </span>

      {VIBES.map(([title, sub, on], i) => (
        <div
          key={title}
          className="absolute flex items-center rounded-[14px]"
          style={{
            left: 28, top: 104 + i * 74, width: 744, height: 66,
            background: on ? 'rgba(30,215,96,0.16)' : 'rgba(255,255,255,0.07)',
            boxShadow: on ? 'inset 0 0 0 1.5px rgba(30,215,96,0.55)' : 'none',
          }}
        >
          <span className="ml-3 grid h-[46px] w-[46px] shrink-0 place-items-center rounded-[12px]"
                style={{ background: on ? '#1ed760' : 'rgba(255,255,255,0.12)' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="8" stroke={on ? '#000' : 'rgba(255,255,255,0.9)'} strokeWidth="1.8" />
              <path d="M12 12l3.5-2.5" stroke={on ? '#000' : 'rgba(255,255,255,0.9)'} strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <span className="ml-4 min-w-0">
            <span className={`block text-[23px] font-bold tracking-[-0.3px] ${on ? 'text-[#1ed760]' : 'text-white'}`}>{title}</span>
            <span className="block text-[15px] text-white/55">{sub}</span>
          </span>
          <span className="ml-auto mr-4 shrink-0">
            {on ? (
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="#1ed760" strokeWidth="2" />
                <path d="M8.5 12.2l2.4 2.4 4.6-4.8" stroke="#1ed760" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 5l7 7-7 7" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
        </div>
      ))}
      <span className="absolute rounded-full bg-white/25" style={{ right: 10, top: 110, width: 4, height: 150 }} />
    </div>
  )
}
