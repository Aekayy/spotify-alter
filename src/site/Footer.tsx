import { BRAND } from '@/brand'
import { SpotifyMark } from './SpotifyMark'

const COLUMNS: [string, [string, string][]][] = [
  ['The concept', [
    ['case', 'Case study'],
    ['try', 'Try it'],
    ['how', 'How it works'],
    ['artists', 'For artists'],
  ]],
  ['The process', [
    ['case-research', 'Research and affinity map'],
    ['case-journey', 'User journey'],
    ['case-ia', 'Information architecture'],
    ['case-flow', 'Task flow'],
  ]],
  ['The craft', [
    ['case-process', 'Wireframe to high fidelity'],
    ['case-system', 'Design system'],
    ['walkthrough', 'The flow, step by step'],
    ['around', 'Versions from listeners'],
  ]],
]

export function Footer() {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <footer className="border-t border-[#282828] py-14">
      <div className="shell">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="max-w-[38ch]">
            <div className="mb-4 flex items-center gap-2.5">
              <SpotifyMark size={24} />
              <span className="t-body font-semibold text-white">
                {BRAND.host} <span className="text-[#1ed760]">{BRAND.feature}</span>
              </span>
            </div>
            <p className="t-body-sm text-[#a7a7a7]">
              A concept for a feature that lets listeners change the pitch, speed and tone of
              a track and keep that version, without a single copy being made.
            </p>
            <p className="t-body-sm mt-4 text-[#a7a7a7]">
              Designed and built end to end: research, architecture, design system, and a
              working audio engine.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-12 gap-y-8 sm:grid-cols-3">
            {COLUMNS.map(([heading, links]) => (
              <div key={heading}>
                <h3 className="t-caption mb-4 font-semibold uppercase tracking-[0.12em] text-[#a7a7a7]">
                  {heading}
                </h3>
                <ul className="grid gap-2.5">
                  {links.map(([id, label]) => (
                    <li key={id}>
                      <button onClick={() => go(id)}
                        className="t-body-sm text-left text-[#a7a7a7] transition-colors hover:text-white">
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#282828] pt-7">
          <p className="t-body-sm font-semibold text-white">An Abhinav Side Quest</p>
          <p className="t-caption text-[#a7a7a7]">
            Sample audio is original and free to reuse. Your files stay on your device.
          </p>
        </div>
        <p className="t-caption mt-4 text-[#a7a7a7]">
          Not affiliated with, endorsed by, or connected to Spotify AB. Spotify is a
          trademark of Spotify AB, referenced here only to describe the design context.
        </p>
      </div>
    </footer>
  )
}
