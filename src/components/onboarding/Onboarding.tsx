import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Cover } from '@/components/ui/Cover'
import { Chip } from '@/components/ui/Chip'
import { PitchSpeedPad } from '@/components/vibe/PitchSpeedPad'
import { OriginalOrYours } from '@/components/player/OriginalOrYours'
import { Check, Sparkle } from '@/components/Icons'
import { usePlayer } from '@/store/PlayerProvider'
import { PRESETS } from '@/audio/presets'
import { cn } from '@/lib/cn'

const KEY = 'altered.onboarded.v1'
export const hasOnboarded = (): boolean => {
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
}

interface Props { onDone: () => void }

/**
 * Five steps. Step 4 is the important one: the user changes the sound with
 * their own hand before we ever ask them to save anything. Explaining pitch
 * shifting in copy does not land — hearing it does.
 */
export function Onboarding({ onDone }: Props) {
  const { track, settings, update, replace, rendering, setRendering, play, playing, saveVersion } = usePlayer()
  const [step, setStep] = useState(0)
  const [taste, setTaste] = useState<string[]>([])

  const finish = () => {
    try { localStorage.setItem(KEY, '1') } catch { /* private mode */ }
    onDone()
  }

  const next = () => setStep((s) => s + 1)

  const steps = [
    // ── 0 · welcome
    {
      title: 'Make a song yours',
      body: 'Change the pitch, the speed, the tone. Keep it in your library. The artist still gets the stream — you are always listening to their recording.',
      art: true,
      cta: 'Show me',
      action: () => { play(); next() },
    },
    // ── 1 · hear the difference
    {
      title: 'Hear the difference',
      body: 'This is the same recording either way. Tap between them.',
      cta: 'I hear it',
      action: () => { replace(PRESETS[1].settings); setRendering('yours'); next() },
      slot: (
        <div className="grid gap-4">
          <OriginalOrYours value={rendering} onChange={(r) => { setRendering(r); if (!playing) play() }} />
          <p className="text-center text-[12px] text-(--color-text-secondary)">
            {rendering === 'original'
              ? 'Original — exactly as released'
              : 'Slowed two semitones, longer tail'}
          </p>
        </div>
      ),
      onEnter: () => { replace(PRESETS[1].settings); setRendering('original') },
    },
    // ── 2 · taste
    {
      title: 'What do you reach for?',
      body: 'Pick a couple. We will lead with these when you open a track.',
      cta: taste.length ? 'Continue' : 'Skip for now',
      action: next,
      slot: (
        <div className="flex flex-wrap justify-center gap-2">
          {PRESETS.map((p) => (
            <Chip
              key={p.id}
              selected={taste.includes(p.id)}
              onClick={() => setTaste((t) => t.includes(p.id) ? t.filter((x) => x !== p.id) : [...t, p.id])}
            >
              {taste.includes(p.id) && <Check size={13} />} {p.name}
            </Chip>
          ))}
        </div>
      ),
    },
    // ── 3 · guided
    {
      title: 'Drag the dot',
      body: 'Left and right changes speed. Up and down changes pitch. Move it while the track plays.',
      cta: 'Sounds good',
      action: next,
      slot: (
        <div className="rounded-(--radius-md) bg-(--color-black-800) p-3">
          <PitchSpeedPad
            pitch={settings.pitch}
            speed={settings.speed}
            onChange={(v) => { update(v); setRendering('yours'); if (!playing) play() }}
          />
        </div>
      ),
    },
    // ── 4 · save
    {
      title: 'That one is yours now',
      body: 'It plays this way every time you open it, until you switch it back.',
      cta: 'Save and finish',
      action: () => { saveVersion(`${track.title} · my first`, 'private'); finish() },
      slot: (
        <ul className="grid gap-2.5 rounded-(--radius-sm) bg-(--color-black-800) p-4 text-left">
          {[
            ['Flip any time', 'One tap on the player switches between the original and yours.'],
            ['The artist still gets paid', 'It plays the real recording. Streams and royalties are untouched.'],
            ['Share the recipe, not the file', 'If you publish it, people get your settings applied to their own copy.'],
          ].map(([h, b]) => (
            <li key={h} className="flex gap-3">
              <Check size={16} className="mt-0.5 shrink-0 text-(--color-accent)" />
              <span>
                <span className="block text-[13px] font-bold">{h}</span>
                <span className="block text-[12px] leading-relaxed text-(--color-text-secondary)">{b}</span>
              </span>
            </li>
          ))}
        </ul>
      ),
    },
  ]

  const s = steps[step]

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-(--color-black-900)">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[45%] opacity-70"
        style={{ backgroundImage: `linear-gradient(180deg, ${track.cover[0]}66, transparent)` }}
      />

      <div className="relative flex items-center justify-between px-5 pt-5">
        <div className="flex gap-1.5">
          {/* Width is animated here rather than transform. scaleX on a 4px pill
              deforms its rounded caps, and there is no transform equivalent that
              keeps them circular. Five elements, on a step change only, so the
              layout cost is negligible. */}
          {steps.map((_, i) => (
            <span
              key={i}
              className={cn('h-1 rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]',
                i === step ? 'w-6 bg-white' : 'w-1.5 bg-white/25')}
            />
          ))}
        </div>
        <button onClick={finish} className="text-[13px] font-semibold text-(--color-text-secondary) hover:text-white">
          Skip
        </button>
      </div>

      <div className="scroll-y relative flex flex-1 flex-col items-center justify-center gap-6 px-6 py-8 text-center">
        <div className="w-full max-w-[420px]">
          {s.art && (
            <Cover from={track.cover[0]} to={track.cover[1]} src={track.art} rounded="sm" shadow className="mx-auto mb-7 h-[176px] w-[176px]">
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-black/55 py-2 backdrop-blur-sm">
                <Sparkle size={12} className="text-(--color-accent)" />
                <span className="text-[10px] font-bold uppercase tracking-[0.08em]">Altered</span>
              </div>
            </Cover>
          )}

          <h1 className="text-[28px] font-extrabold leading-[1.12] tracking-[-0.02em]">{s.title}</h1>
          <p className="mx-auto mt-3 max-w-[40ch] text-[14px] leading-relaxed text-(--color-text-secondary)">
            {s.body}
          </p>

          {s.slot && <div className="mt-7">{s.slot}</div>}
        </div>
      </div>

      <div className="relative px-6 pb-[max(env(safe-area-inset-bottom),22px)] pt-2">
        <div className="mx-auto max-w-[420px]">
          <Button kind="primary" size="lg" full onClick={s.action}>{s.cta}</Button>
          {step > 0 && (
            <button
              onClick={() => setStep((v) => Math.max(0, v - 1))}
              className="mt-3 block w-full text-center text-[13px] font-semibold text-(--color-text-secondary) hover:text-white"
            >
              Back
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
