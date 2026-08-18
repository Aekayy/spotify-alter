import { Home, Library, Search } from '@/components/Icons'
import { cn } from '@/lib/cn'

export type Tab = 'home' | 'search' | 'library'

const TABS: { id: Tab; label: string; Icon: typeof Home }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'search', label: 'Search', Icon: Search },
  { id: 'library', label: 'Your Library', Icon: Library },
]

export function TabBar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav
      aria-label="Primary"
      className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 md:hidden"
    >
      {/* Spotify scrims the nav rather than giving it a hard edge */}
      <div className="h-12 bg-gradient-to-t from-(--color-black-900) to-transparent" />
      <div className="flex items-start justify-around bg-(--color-black-900) pb-[max(env(safe-area-inset-bottom),10px)] pt-1.5">
        {TABS.map(({ id, label, Icon }) => {
          const on = active === id
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              aria-current={on ? 'page' : undefined}
              className={cn(
                'flex w-20 flex-col items-center gap-1 pb-1 transition-colors duration-150',
                on ? 'text-white' : 'text-(--color-text-secondary)',
              )}
            >
              <Icon size={24} filled={on} />
              <span className="text-[10px] font-medium leading-none">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
