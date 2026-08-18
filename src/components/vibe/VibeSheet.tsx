import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { Chip } from '@/components/ui/Chip'
import { Button } from '@/components/ui/Button'
import { PitchSpeedPad } from './PitchSpeedPad'
import { EqBands } from './EqBands'
import { Reverb } from './Reverb'
import { PRESETS } from '@/audio/presets'
import { NEUTRAL, isNeutral, settingsEqual, type EqGains, type VibeSettings } from '@/audio/types'
import { Undo } from '@/components/Icons'

interface Props {
  open: boolean
  onClose: () => void
  settings: VibeSettings
  onChange: (patch: Partial<VibeSettings>) => void
  onReplace: (v: VibeSettings) => void
  onSave: () => void
  trackTitle: string
  artist: string
}

type Mode = 'presets' | 'advanced'

export function VibeSheet({
  open, onClose, settings, onChange, onReplace, onSave, trackTitle, artist,
}: Props) {
  const [mode, setMode] = useState<Mode>('presets')
  const untouched = isNeutral(settings)

  return (
    <Sheet open={open} onClose={onClose} title="Make it yours">
      <div className="px-5 pb-7 pt-4 md:px-7 md:pt-6">
        <header className="mb-5">
          <h2 className="text-[24px] font-extrabold leading-tight tracking-[-0.01em]">Make it yours</h2>
          <p className="mt-1 text-[13px] text-(--color-text-secondary)">
            {trackTitle} · {artist}
          </p>
        </header>

        <div className="mb-5 flex gap-2">
          <Chip selected={mode === 'presets'} onClick={() => setMode('presets')}>Presets</Chip>
          <Chip selected={mode === 'advanced'} onClick={() => setMode('advanced')}>Advanced</Chip>
          {!untouched && (
            <button
              onClick={() => onReplace(NEUTRAL)}
              className="ml-auto inline-flex items-center gap-1.5 text-[12px] font-semibold text-(--color-text-secondary) transition-colors hover:text-white"
            >
              <Undo size={15} /> Reset
            </button>
          )}
        </div>

        {mode === 'presets' ? (
          <div className="grid gap-2">
            {PRESETS.map((p) => {
              const active = settingsEqual(settings, p.settings)
              return (
                <button
                  key={p.id}
                  onClick={() => onReplace(p.settings)}
                  aria-pressed={active}
                  className={`flex items-center justify-between rounded-(--radius-sm) border px-4 py-3 text-left transition-colors duration-150 ${
                    active
                      ? 'border-(--color-accent) bg-(--color-accent-tint)'
                      : 'border-transparent bg-(--color-surface-control) hover:bg-(--color-surface-hover)'
                  }`}
                >
                  <span>
                    <span className="block text-[14px] font-bold">{p.name}</span>
                    <span className="block text-[12px] text-(--color-text-secondary)">{p.blurb}</span>
                  </span>
                  {active && <span className="text-[11px] font-bold uppercase tracking-wide text-(--color-accent)">On</span>}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="grid gap-6">
            <PitchSpeedPad
              pitch={settings.pitch}
              speed={settings.speed}
              onChange={(v) => onChange(v)}
            />
            <EqBands gains={settings.eq} onChange={(eq: EqGains) => onChange({ eq })} />
            <Reverb value={settings.reverb} onChange={(reverb) => onChange({ reverb })} />
          </div>
        )}

        <div className="sticky bottom-0 -mx-5 mt-7 bg-gradient-to-t from-(--color-surface-sheet) via-(--color-surface-sheet) to-transparent px-5 pb-1 pt-4 md:-mx-7 md:px-7">
          <Button kind="primary" size="lg" full onClick={onSave} disabled={untouched}>
            {untouched ? 'Move something first' : 'Save version'}
          </Button>
          <p className="mt-3 text-center text-[11px] leading-relaxed text-(--color-text-disabled)">
            Your settings are saved, never the audio. {artist} still gets the stream.
          </p>
        </div>
      </div>
    </Sheet>
  )
}
