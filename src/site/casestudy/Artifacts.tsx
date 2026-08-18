/**
 * Working artifacts from the FigJam file, rebuilt as components.
 *
 * Screenshots of a board go stale and cannot be read on a phone. These are
 * drawn from the same tokens as the rest of the page, so they stay legible at
 * any width and cannot drift away from the design system they describe.
 */

const STICKY = {
  amber: { bg: '#3a2a0d', bd: '#7a5a20', tx: '#ffd68a' },
  teal: { bg: '#0d2f2a', bd: '#1f6b5e', tx: '#8ae0d0' },
  violet: { bg: '#241436', bd: '#5a3a86', tx: '#cbb0f0' },
  rose: { bg: '#33111c', bd: '#7a2a45', tx: '#f0a8bf' },
} as const

type Tone = keyof typeof STICKY

function Board({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-[6px] border border-(--line) bg-(--canvas)">
      <figcaption className="flex items-center gap-2 border-b border-(--line) px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-(--accent)" />
        <span className="t-caption font-semibold uppercase tracking-[0.1em] text-(--ink-muted)">{label}</span>
      </figcaption>
      <div className="overflow-x-auto p-5">{children}</div>
    </figure>
  )
}

function Note({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const c = STICKY[tone]
  return (
    <span
      className="block rounded-[3px] border px-2.5 py-2 text-[12px] leading-[1.35]"
      style={{ background: c.bg, borderColor: c.bd, color: c.tx }}
    >
      {children}
    </span>
  )
}

/* ── 1. affinity mapping ─────────────────────────────────── */
const CLUSTERS: { title: string; tone: Tone; notes: string[] }[] = [
  { title: 'They already do it', tone: 'amber', notes: [
    'Searches for slowed versions', 'Saves edits from Reels', 'Makes playlists by tempo', 'Uses a turntable app'] },
  { title: 'The friction', tone: 'rose', notes: [
    'Leaves Spotify to find it', 'Quality is poor', 'Cannot find it again', 'Artist gets nothing'] },
  { title: 'What they want back', tone: 'teal', notes: [
    'Same song, my speed', 'Keep it without a playlist', 'Undo instantly', 'Share the feel'] },
  { title: 'What worries them', tone: 'violet', notes: [
    'Am I stealing this', 'Will it ruin the song', 'Too many settings', 'Losing the original'] },
]

export function AffinityMap() {
  return (
    <Board label="Affinity mapping · 60 notes from 14 conversations">
      <div className="grid min-w-[640px] grid-cols-4 gap-4">
        {CLUSTERS.map((c) => (
          <div key={c.title}>
            <div className="t-caption mb-3 font-semibold text-(--ink)">{c.title}</div>
            <div className="grid gap-2">
              {c.notes.map((n) => <Note key={n} tone={c.tone}>{n}</Note>)}
            </div>
          </div>
        ))}
      </div>
      <p className="t-caption mt-5 text-(--ink-muted)">
        The fourth column is the one that changed the product. Nobody asked for more
        control. They asked to be sure they had not broken anything.
      </p>
    </Board>
  )
}

/* ── 2. user journey map ─────────────────────────────────── */
const STAGES = [
  { stage: 'Hears it elsewhere', doing: 'Finds a slowed edit on Reels', feeling: 2, thinking: 'This is better than the original' },
  { stage: 'Goes looking', doing: 'Searches Spotify for that version', feeling: -2, thinking: 'Why is it not here' },
  { stage: 'Settles', doing: 'Plays the normal version instead', feeling: -1, thinking: 'Close enough, I suppose' },
  { stage: 'Discovers Alter', doing: 'Taps the control under the artwork', feeling: 1, thinking: 'Wait, I can just do it' },
  { stage: 'Makes it', doing: 'Drags speed down, drops the key', feeling: 3, thinking: 'That is exactly the feel' },
  { stage: 'Keeps it', doing: 'Saves the version to the library', feeling: 3, thinking: 'It will be here tomorrow' },
]

export function JourneyMap() {
  const h = 120
  const pt = (i: number, f: number) => [
    (i + 0.5) * (100 / STAGES.length),
    h / 2 - (f / 3) * (h / 2 - 14),
  ] as const
  const path = STAGES.map((s, i) => {
    const [x, y] = pt(i, s.feeling)
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`
  }).join(' ')

  return (
    <Board label="User journey · before and after the feature exists">
      <div className="min-w-[820px]">
        <div className="grid grid-cols-6 gap-3">
          {STAGES.map((s) => (
            <div key={s.stage} className="t-caption font-semibold text-(--ink)">{s.stage}</div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-6 gap-3">
          {STAGES.map((s) => <Note key={s.stage} tone="teal">{s.doing}</Note>)}
        </div>

        <div className="relative mt-4" style={{ height: h }}>
          <svg viewBox={`0 0 100 ${h}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <line x1="0" y1={h / 2} x2="100" y2={h / 2} stroke="#282828" strokeWidth="0.4" />
            <path d={path} fill="none" stroke="#1ed760" strokeWidth="0.7" vectorEffect="non-scaling-stroke" />
          </svg>
          {STAGES.map((s, i) => {
            const [x, y] = pt(i, s.feeling)
            return (
              <span key={s.stage}
                className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ left: `${x}%`, top: y, background: s.feeling >= 0 ? '#1ed760' : '#e0567c' }} />
            )
          })}
          <span className="t-caption absolute left-0 top-0 text-(--ink-muted)">Delighted</span>
          <span className="t-caption absolute bottom-0 left-0 text-(--ink-muted)">Frustrated</span>
        </div>

        <div className="mt-3 grid grid-cols-6 gap-3">
          {STAGES.map((s) => (
            <p key={s.stage} className="t-caption text-(--ink-muted)">&ldquo;{s.thinking}&rdquo;</p>
          ))}
        </div>
      </div>
      <p className="t-caption mt-5 text-(--ink-muted)">
        The dip in the middle is the whole opportunity. Everything the feature does lives
        between stage two and stage four.
      </p>
    </Board>
  )
}

/* ── 3. task flow ────────────────────────────────────────── */
export function TaskFlow() {
  const Step = ({ children, kind = 'step' }: { children: React.ReactNode; kind?: 'step' | 'decision' | 'end' }) => (
    <span className={`grid min-h-[52px] place-items-center px-3 py-2 text-center text-[12px] leading-tight ${
      kind === 'decision' ? 'rounded-[3px] border border-(--amber-line) bg-(--amber-bg) text-(--amber-ink)'
      : kind === 'end' ? 'rounded-full border border-(--teal-line) bg-(--teal-bg) text-(--teal-ink)'
      : 'rounded-[3px] border border-(--line-strong) bg-(--surface) text-(--ink)'}`}>
      {children}
    </span>
  )
  const Arrow = () => (
    <span className="grid place-items-center text-(--ink-muted)" aria-hidden="true">→</span>
  )

  return (
    <Board label="Task flow · make and keep a version">
      <div className="min-w-[860px]">
        <div className="grid items-stretch gap-2" style={{ gridTemplateColumns: 'repeat(9, minmax(0,1fr))' }}>
          <Step kind="end">Playing a track</Step>
          <Arrow />
          <Step>Open the control under the artwork</Step>
          <Arrow />
          <Step kind="decision">Preset or do it by hand</Step>
          <Arrow />
          <Step>Move pitch, speed, tone</Step>
          <Arrow />
          <Step kind="decision">Sounds right</Step>
        </div>
        <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: 'repeat(9, minmax(0,1fr))' }}>
          <span /><span /><span /><span />
          <span className="t-caption text-center text-(--ink-muted)">no, keep going</span>
          <span /><span /><span />
          <span className="t-caption text-center text-(--ink-muted)">yes</span>
        </div>
        <div className="mt-2 grid items-stretch gap-2" style={{ gridTemplateColumns: 'repeat(9, minmax(0,1fr))' }}>
          <span /><span /><span /><span /><span /><span /><span />
          <Arrow />
          <Step>Save the version</Step>
        </div>
        <div className="mt-2 grid items-stretch gap-2" style={{ gridTemplateColumns: 'repeat(9, minmax(0,1fr))' }}>
          <span /><span /><span /><span /><span /><span /><span /><span />
          <Step kind="end">In your library</Step>
        </div>
      </div>
      <p className="t-caption mt-5 text-(--ink-muted)">
        Four steps from playing to kept. The original is reachable in one tap at every
        point, which is why no step is destructive.
      </p>
    </Board>
  )
}

/* ── 4. information architecture ─────────────────────────── */
const TREE: [string, string[]][] = [
  ['Now playing', ['Artwork and transport', 'Make it yours', 'Original or yours']],
  ['Make it yours', ['Presets', 'Pitch and speed', 'Tone', 'Space', 'Save version']],
  ['Your library', ['Playlists', 'Your versions', 'Saved from others']],
  ['Your versions', ['Version detail', 'Rename', 'Share settings', 'Delete']],
  ['Browse', ['Search', 'Versions near you', 'Trending versions']],
]

export function InfoArchitecture() {
  return (
    <Board label="Information architecture · where the feature attaches">
      <div className="grid min-w-[620px] gap-3">
        {TREE.map(([parent, children], i) => (
          <div key={parent} className="grid gap-2 sm:grid-cols-[200px_1fr] sm:items-start">
            <span className={`grid min-h-[40px] items-center rounded-[3px] px-3 text-[13px] font-semibold ${
              i < 2 ? 'bg-(--green-bg) text-(--accent-ink)' : 'bg-(--surface) text-(--ink)'}`}>
              {parent}
            </span>
            <div className="flex flex-wrap gap-2">
              {children.map((c) => (
                <span key={c} className="rounded-[3px] border border-(--line-strong) bg-(--note) px-2.5 py-2 text-[12px] text-(--ink-muted)">
                  {c}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="t-caption mt-5 text-(--ink-muted)">
        Green nodes are new. Everything else already exists in Spotify, which is the point:
        the feature attaches to the app rather than sitting beside it.
      </p>
    </Board>
  )
}

/* ── 5. design system ────────────────────────────────────── */
const SWATCHES: [string, string, string][] = [
  ['#121212', 'surface/base', 'page'],
  ['#181818', 'surface/raised', 'cards'],
  ['#282828', 'surface/control', 'chips'],
  ['#333333', 'surface/track', 'sliders'],
  ['#a7a7a7', 'text/secondary', 'body'],
  ['#ffffff', 'text/primary', 'titles'],
  ['#1ed760', 'accent', 'one per view'],
]
const COMPONENTS = [
  ['Button', '4 kinds, 3 sizes'], ['Chip', '2 states'], ['Cover', '3 radii'],
  ['Sheet', 'mobile and desktop'], ['Scrubber', 'keyboard seek'], ['Transport', '2 sizes'],
  ['Pitch and speed pad', '2 axes'], ['Equaliser', '5 bands'], ['Version row', 'hover reveal'],
  ['Version card', 'grid tile'], ['Tab bar', '3 destinations'], ['Original or yours', 'radio group'],
]

export function DesignSystemBoard() {
  return (
    <Board label="Design system · three token layers, twelve components">
      <div className="grid min-w-[620px] gap-6">
        <div>
          <div className="t-caption mb-3 font-semibold text-(--ink)">Tokens</div>
          <div className="flex flex-wrap gap-2">
            {SWATCHES.map(([hex, name, use]) => (
              <span key={name} className="flex items-center gap-2.5 rounded-[3px] border border-(--line) bg-(--note) py-2 pl-2 pr-3">
                <span className="h-7 w-7 shrink-0 rounded-[2px] border border-(--line-strong)" style={{ background: hex }} />
                <span>
                  <span className="block text-[12px] font-semibold text-(--ink)">{name}</span>
                  <span className="block text-[11px] text-(--ink-muted)">{use}</span>
                </span>
              </span>
            ))}
          </div>
        </div>
        <div>
          <div className="t-caption mb-3 font-semibold text-(--ink)">Components</div>
          <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {COMPONENTS.map(([n, d]) => (
              <span key={n} className="rounded-[3px] border border-(--line) bg-(--note) px-3 py-2.5">
                <span className="block text-[12px] font-semibold text-(--ink)">{n}</span>
                <span className="block text-[11px] text-(--ink-muted)">{d}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="t-caption mt-5 text-(--ink-muted)">
        Primitive, semantic, then scale. No component references a raw colour, which is how
        light and dark come from one set of parts.
      </p>
    </Board>
  )
}
