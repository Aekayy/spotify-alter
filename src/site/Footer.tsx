import { BRAND } from '@/brand'
import { Sparkle } from '@/components/Icons'

export function Footer() {
  return (
    <footer className="border-t border-[--color-border-hairline] py-12">
      <div className="shell">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="max-w-[38ch]">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-[--color-accent] text-black">
                <Sparkle size={14} />
              </span>
              <span className="text-[15px] font-bold">
                {BRAND.host}<span className="text-[--color-accent]"> {BRAND.feature}</span>
              </span>
            </div>
            <p className="text-[13px] leading-relaxed text-[--color-text-secondary]">
              A design concept exploring listener customisation. Not affiliated with,
              endorsed by, or connected to Spotify AB.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-14 gap-y-2 sm:grid-cols-3">
            {[
              ['Product', ['Sample library', 'Your files', 'How it works']],
              ['Concept', ['Design system', 'Handoff spec', 'Figma file']],
              ['Legal', ['Licensing', 'Privacy', 'Trademarks']],
            ].map(([h, items]) => (
              <div key={h as string}>
                <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[--color-text-disabled]">{h}</h3>
                <ul className="grid gap-2">
                  {(items as string[]).map((i) => (
                    <li key={i}>
                      <span className="text-[13px] text-[--color-text-secondary] transition-colors hover:text-white">{i}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[--color-border-hairline] pt-6">
          <p className="text-[12px] text-[--color-text-disabled]">
            Sample audio is original and free to reuse. Local files never leave your device.
          </p>
          <p className="text-[12px] text-[--color-text-disabled]">Design concept · 2026</p>
        </div>
      </div>
    </footer>
  )
}
