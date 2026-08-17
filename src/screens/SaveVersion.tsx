import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { Button } from '@/components/ui/Button'
import { Cover } from '@/components/ui/Cover'
import { Globe, Lock, Sparkle } from '@/components/Icons'
import { usePlayer } from '@/store/PlayerProvider'
import { EQ_BANDS } from '@/audio/types'
import { signed } from '@/lib/format'
import { cn } from '@/lib/cn'

interface Props { open: boolean; onClose: () => void; onSaved: () => void }

export function SaveVersion({ open, onClose, onSaved }: Props) {
  const { track, settings, saveVersion } = usePlayer()
  const [name, setName] = useState('')
  const [visibility, setVisibility] = useState<'private' | 'shared'>('private')

  const placeholder = `${track.title} · mine`
  const summary: [string, string][] = [
    ['Pitch', signed(settings.pitch, ' semitones')],
    ['Speed', `${settings.speed.toFixed(2)}×`],
    ['Tone', EQ_BANDS.map((b, i) => settings.eq[i] !== 0 ? `${b.label} ${signed(settings.eq[i])}` : null)
      .filter(Boolean).join(', ') || 'Flat'],
    ['Space', `${Math.round(settings.reverb * 100)}%`],
  ]

  return (
    <Sheet open={open} onClose={onClose} title="Name your version">
      <div className="px-5 pb-7 pt-5 md:px-7">
        <div className="mb-5 flex flex-col items-center text-center">
          <Cover from={track.cover[0]} to={track.cover[1]} src={track.art} rounded="sm" shadow className="mb-3 h-[104px] w-[104px]" />
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-(--radius-pill) bg-(--color-accent-tint) px-2.5 py-1">
            <Sparkle size={12} className="text-(--color-accent)" />
            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-(--color-accent)">Your version</span>
          </span>
          <h2 className="text-[24px] font-extrabold leading-tight tracking-[-0.01em]">Name it</h2>
          <p className="mt-1.5 max-w-[34ch] text-[13px] leading-relaxed text-(--color-text-secondary)">
            This is how it appears in your library and to anyone you share it with.
          </p>
        </div>

        <label className="mb-5 block">
          <span className="sr-only">Version name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 48))}
            placeholder={placeholder}
            maxLength={48}
            className="h-12 w-full rounded-(--radius-sm) border border-(--color-border-hairline) bg-(--color-black-700) px-4 text-[15px] font-semibold text-white placeholder:text-(--color-text-disabled) focus:border-(--color-accent) focus:outline-none"
          />
          <span className="mt-1.5 block text-right text-[11px] tabular-nums text-(--color-text-disabled)">
            {name.length}/48
          </span>
        </label>

        <dl className="mb-5 divide-y divide-(--color-border-hairline) rounded-(--radius-sm) bg-(--color-black-700) px-4">
          {summary.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between py-2.5">
              <dt className="text-[13px] text-(--color-text-secondary)">{k}</dt>
              <dd className="text-[13px] font-semibold tabular-nums text-white">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mb-4 grid grid-cols-2 gap-2">
          {([['private', 'Private', Lock], ['shared', 'Share it', Globe]] as const).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setVisibility(id)}
              aria-pressed={visibility === id}
              className={cn(
                'flex h-11 items-center justify-center gap-2 rounded-(--radius-pill) border text-[13px] font-bold transition-colors',
                visibility === id
                  ? 'border-white bg-white/[0.08] text-white'
                  : 'border-(--color-border-hairline) text-(--color-text-secondary) hover:text-white',
              )}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        <p className="mb-5 text-center text-[11px] leading-relaxed text-(--color-text-disabled)">
          Private versions are yours alone. Sharing publishes the settings only, never the audio.
        </p>

        <Button
          kind="primary" size="lg" full
          onClick={() => { saveVersion(name || placeholder, visibility); setName(''); onSaved() }}
        >
          Save to my library
        </Button>
        <button
          onClick={onClose}
          className="mt-3 block w-full text-center text-[13px] font-semibold text-(--color-text-secondary) transition-colors hover:text-white"
        >
          Not now
        </button>
      </div>
    </Sheet>
  )
}
