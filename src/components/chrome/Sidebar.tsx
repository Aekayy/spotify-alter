import { Home, Library, Plus, Search, Sparkle } from '@/components/Icons'
import { cn } from '@/lib/cn'
import type { Tab } from './TabBar'
import { usePlayer } from '@/store/PlayerProvider'
import { trackById } from '@/data/tracks'
import { Cover } from '@/components/ui/Cover'

interface Props { active: Tab; onChange: (t: Tab) => void }

export function Sidebar({ active, onChange }: Props) {
  const { library, community, playVersion } = usePlayer()
  const items = [...library, ...community].slice(0, 8)

  return (
    <aside className="hidden w-[264px] shrink-0 flex-col gap-2 p-2 md:flex">
      <div className="rounded-(--radius-sm) bg-(--color-surface-raised) px-3 py-3">
        <div className="mb-1 flex items-center gap-2 px-2 py-1 text-(--color-accent)">
          <Sparkle size={22} />
          <span className="text-[16px] font-extrabold tracking-[-0.01em] text-white">Altered</span>
        </div>
        {([['home', 'Home', Home], ['search', 'Search', Search]] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => onChange(id)}
            className={cn(
              'flex w-full items-center gap-4 rounded-[4px] px-2 py-2.5 text-[15px] font-bold transition-colors',
              active === id ? 'text-white' : 'text-(--color-text-secondary) hover:text-white',
            )}
          >
            <Icon size={22} filled={active === id} /> {label}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-(--radius-sm) bg-(--color-surface-raised)">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            onClick={() => onChange('library')}
            className={cn(
              'flex items-center gap-3 text-[15px] font-bold transition-colors',
              active === 'library' ? 'text-white' : 'text-(--color-text-secondary) hover:text-white',
            )}
          >
            <Library size={22} filled={active === 'library'} /> Your Library
          </button>
          <button aria-label="Create a version" className="text-(--color-text-secondary) hover:text-white">
            <Plus size={20} />
          </button>
        </div>

        <div className="scroll-y min-h-0 flex-1 px-2 pb-2">
          {items.map((v) => {
            const t = trackById(v.trackId)
            return (
              <button
                key={v.id}
                onClick={() => playVersion(v)}
                className="flex w-full items-center gap-3 rounded-[4px] p-2 text-left transition-colors hover:bg-white/[0.07]"
              >
                <Cover from={t.cover[0]} to={t.cover[1]} src={t.art} rounded="xs" className="h-11 w-11 shrink-0" />
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold text-white">{v.name}</span>
                  <span className="block truncate text-[12px] text-(--color-text-secondary)">
                    Version · {v.author}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
