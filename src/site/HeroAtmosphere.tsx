/**
 * The moving colour behind the hero.
 *
 * Two layers. Underneath, three wide fields of colour drifting on long,
 * offset cycles so they never line up into an obvious loop. Over them, a pair
 * of waveforms panning at different speeds and directions, which is the part
 * that says music rather than just gradient. Everything is low contrast and
 * slow on purpose: it sits below the scrim and the headline, so it has to read
 * as atmosphere, not as something competing to be looked at.
 *
 * The palette is drawn from the album art in the demo rather than invented, so
 * the hero feels like it belongs to the same product as the track list.
 */
export function HeroAtmosphere() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="hero-field hero-field-a"
        style={{
          left: '-14%', top: '-26%', width: '68%', height: '128%',
          background: 'radial-gradient(circle, rgba(30,215,96,0.30) 0%, rgba(30,215,96,0) 68%)',
        }}
      />
      <div
        className="hero-field hero-field-b"
        style={{
          right: '-16%', top: '-20%', width: '62%', height: '116%',
          background: 'radial-gradient(circle, rgba(46,95,212,0.26) 0%, rgba(46,95,212,0) 68%)',
        }}
      />
      <div
        className="hero-field hero-field-c"
        style={{
          left: '26%', bottom: '-38%', width: '58%', height: '104%',
          background: 'radial-gradient(circle, rgba(232,115,74,0.20) 0%, rgba(232,115,74,0) 68%)',
        }}
      />

      {/* Waveforms. The viewBox is 2000 wide for a 1000 wide tile, and the
          second half repeats the first exactly, so translating by -50% lands
          back where it started. */}
      <div className="absolute inset-x-0 bottom-0 h-[46%] opacity-[0.16]">
        <div className="hero-wave hero-wave-slow h-full w-[200%]">
          <svg viewBox="0 0 2000 200" preserveAspectRatio="none" className="h-full w-full">
            <path d={tile(200, 128, 34)} fill="none" stroke="#1ed760" strokeWidth="2" />
          </svg>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[34%] opacity-[0.22]">
        <div className="hero-wave h-full w-[200%]">
          <svg viewBox="0 0 2000 200" preserveAspectRatio="none" className="h-full w-full">
            <path d={tile(250, 140, 26)} fill="none" stroke="#ffffff" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </div>
  )
}

/**
 * One period-tiled sine across 2000 units.
 *
 * Built as a string at module load rather than animated per frame: the motion
 * is a CSS transform on a static path, so the browser can hand the whole thing
 * to the compositor and the main thread stays free for the audio engine.
 */
function tile(period: number, mid: number, amp: number): string {
  let d = `M 0 ${mid}`
  for (let x = 0; x < 2000; x += period) {
    const q = period / 4
    d += ` Q ${x + q} ${mid - amp} ${x + period / 2} ${mid}`
    d += ` Q ${x + period / 2 + q} ${mid + amp} ${x + period} ${mid}`
  }
  return d
}
