import { BRAND } from '@/brand'
import { SpotifyMark } from './SpotifyMark'

export function Footer() {
  return (
    <footer className="border-t border-[#282828] py-12">
      <div className="shell">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="max-w-[36ch]">
            <div className="mb-3 flex items-center gap-2.5">
              <SpotifyMark size={22} />
              <span className="t-body font-semibold text-white">
                {BRAND.host} <span className="text-[#1ed760]">{BRAND.feature}</span>
              </span>
            </div>
            <p className="t-body-sm text-[#a7a7a7]">
              A design concept about listener customisation. Not affiliated with, endorsed
              by, or connected to Spotify AB.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-2 sm:grid-cols-3">
            {[
              ['Product', ['Try it', 'How it works', 'For artists']],
              ['Concept', ['Design system', 'Handoff spec', 'Figma file']],
              ['Legal', ['Licensing', 'Privacy', 'Trademarks']],
            ].map(([h, items]) => (
              <div key={h as string}>
                <h3 className="t-caption mb-3 font-semibold uppercase tracking-[0.12em] text-[#a7a7a7]">{h}</h3>
                <ul className="grid gap-2">
                  {(items as string[]).map((i) => (
                    <li key={i} className="t-body-sm text-[#a7a7a7] transition-colors hover:text-white">{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#282828] pt-6">
          <p className="t-caption text-[#a7a7a7]">
            Sample audio is original and free to reuse. Your files stay on your device.
          </p>
          <p className="t-caption text-[#a7a7a7]">Design concept · 2026</p>
        </div>
      </div>
    </footer>
  )
}
