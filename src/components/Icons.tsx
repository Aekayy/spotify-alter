import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement> & { size?: number }

function Svg({ size = 24, children, ...rest }: P) {
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill="currentColor" aria-hidden="true" focusable="false" {...rest}
    >
      {children}
    </svg>
  )
}

export const Play = (p: P) => <Svg {...p}><path d="M7.05 3.606 20.4 11.03a1.11 1.11 0 0 1 0 1.94L7.05 20.394A1.11 1.11 0 0 1 5.4 19.424V4.576a1.11 1.11 0 0 1 1.65-.97Z" /></Svg>
export const Pause = (p: P) => <Svg {...p}><path d="M6.4 3.2h3.2a.8.8 0 0 1 .8.8v16a.8.8 0 0 1-.8.8H6.4a.8.8 0 0 1-.8-.8V4a.8.8 0 0 1 .8-.8Zm8 0h3.2a.8.8 0 0 1 .8.8v16a.8.8 0 0 1-.8.8h-3.2a.8.8 0 0 1-.8-.8V4a.8.8 0 0 1 .8-.8Z" /></Svg>
export const SkipBack = (p: P) => <Svg {...p}><path d="M5.6 4a.8.8 0 0 1 .8.8v6.2l10-6.6a.8.8 0 0 1 1.2.7v13.8a.8.8 0 0 1-1.2.7l-10-6.6v6.2a.8.8 0 0 1-.8.8h-.8a.8.8 0 0 1-.8-.8V4.8A.8.8 0 0 1 4.8 4h.8Z" /></Svg>
export const SkipFwd = (p: P) => <Svg {...p}><path d="M18.4 4a.8.8 0 0 1 .8.8v14.4a.8.8 0 0 1-.8.8h-.8a.8.8 0 0 1-.8-.8V13l-10 6.6a.8.8 0 0 1-1.2-.7V5.1a.8.8 0 0 1 1.2-.7l10 6.6V4.8a.8.8 0 0 1 .8-.8h.8Z" /></Svg>
export const Shuffle = (p: P) => <Svg {...p}><path d="M16.2 4.3a.8.8 0 0 1 1.1 0l2.6 2.6a.8.8 0 0 1 0 1.1l-2.6 2.6a.8.8 0 0 1-1.36-.57V8.6h-1.3c-1.1 0-1.8.4-2.6 1.6l-.5.75-1.1-1.65.35-.5C11.9 7.05 13.1 6.4 14.9 6.4h1.3V4.87a.8.8 0 0 1 .23-.57ZM4.4 6.4h2.2c1.8 0 3 .65 4.02 2.2l3.1 4.65c.8 1.2 1.5 1.6 2.6 1.6h1.3v-1.43a.8.8 0 0 1 1.36-.57l2.6 2.6a.8.8 0 0 1 0 1.1l-2.6 2.6a.8.8 0 0 1-1.36-.57V17.1h-1.3c-1.8 0-3-.65-4.02-2.2l-3.1-4.65c-.8-1.2-1.5-1.6-2.6-1.6H4.4a.8.8 0 0 1-.8-.8v-.65a.8.8 0 0 1 .8-.8Zm0 8.7h2.2c.62 0 1.1-.12 1.55-.4l1.05 1.6c-.78.5-1.6.7-2.6.7H4.4a.8.8 0 0 1-.8-.8v-.3a.8.8 0 0 1 .8-.8Z" /></Svg>
export const Repeat = (p: P) => <Svg {...p}><path d="M6.8 5.5h10.4a3.3 3.3 0 0 1 3.3 3.3v4.1a.8.8 0 0 1-.8.8h-.6a.8.8 0 0 1-.8-.8V8.8a1.1 1.1 0 0 0-1.1-1.1H6.8v1.6a.6.6 0 0 1-.98.47L2.6 7.15a.6.6 0 0 1 0-.94l3.22-2.62a.6.6 0 0 1 .98.47V5.5Zm10.4 13H6.8a3.3 3.3 0 0 1-3.3-3.3v-4.1a.8.8 0 0 1 .8-.8h.6a.8.8 0 0 1 .8.8v4.1a1.1 1.1 0 0 0 1.1 1.1h10.4v-1.6a.6.6 0 0 1 .98-.47l3.22 2.62a.6.6 0 0 1 0 .94l-3.22 2.62a.6.6 0 0 1-.98-.47V18.5Z" /></Svg>
export const Heart = ({ filled, ...p }: P & { filled?: boolean }) =>
  filled
    ? <Svg {...p}><path d="M12 21s-7.8-4.7-9.6-9.2C1.2 8.4 3 5 6.4 5c2 0 3.4 1.1 4.3 2.3l.7.9.7-.9C13 6.1 14.4 5 16.4 5c3.4 0 5.2 3.4 4 6.8C18.6 16.3 12 21 12 21Z" /></Svg>
    : <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 20.2S4.9 15.9 3.3 11.9C2.1 8.9 3.6 6 6.4 6c1.7 0 2.9.9 3.7 2l.9 1.2.9-1.2c.8-1.1 2-2 3.7-2 2.8 0 4.3 2.9 3.1 5.9-1.6 4-8.7 8.3-8.7 8.3Z" /></Svg>
export const ChevronDown = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 9 7 7 7-7" /></Svg>
export const ChevronRight = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></Svg>
export const ArrowLeft = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5m0 0 6-6m-6 6 6 6" /></Svg>
export const Dots = (p: P) => <Svg {...p}><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></Svg>
export const DotsV = (p: P) => <Svg {...p}><circle cx="12" cy="5" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="12" cy="19" r="1.8" /></Svg>
export const Home = ({ filled, ...p }: P & { filled?: boolean }) =>
  filled
    ? <Svg {...p}><path d="M12.7 2.3a1 1 0 0 0-1.4 0l-8 7.6A1 1 0 0 0 3 10.6V20a1 1 0 0 0 1 1h5.2v-6h5.6v6H20a1 1 0 0 0 1-1v-9.4a1 1 0 0 0-.3-.7l-8-7.6Z" /></Svg>
    : <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 10.8 12 3.4l8 7.4V20a.8.8 0 0 1-.8.8h-4.4V15H9.2v5.8H4.8A.8.8 0 0 1 4 20v-9.2Z" /></Svg>
export const Search = ({ filled, ...p }: P & { filled?: boolean }) =>
  <Svg {...p} fill="none" stroke="currentColor" strokeWidth={filled ? 2.4 : 1.8} strokeLinecap="round"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m15.8 15.8 4 4" /></Svg>
export const Library = ({ filled, ...p }: P & { filled?: boolean }) =>
  filled
    ? <Svg {...p}><path d="M3.6 3h1.8a.6.6 0 0 1 .6.6v16.8a.6.6 0 0 1-.6.6H3.6a.6.6 0 0 1-.6-.6V3.6a.6.6 0 0 1 .6-.6Zm5.4 0h1.8a.6.6 0 0 1 .6.6v16.8a.6.6 0 0 1-.6.6H9a.6.6 0 0 1-.6-.6V3.6A.6.6 0 0 1 9 3Zm6.03 1.3 1.74-.47a.6.6 0 0 1 .74.42l4.35 16.23a.6.6 0 0 1-.42.73l-1.74.47a.6.6 0 0 1-.74-.42L14.61 5.03a.6.6 0 0 1 .42-.73Z" /></Svg>
    : <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3.4" y="3.4" width="3" height="17.2" rx="0.6" /><rect x="8.8" y="3.4" width="3" height="17.2" rx="0.6" /><rect x="14.2" y="4.6" width="3" height="17.2" rx="0.6" transform="rotate(-15 15.7 13.2)" /></Svg>
export const Sparkle = (p: P) => <Svg {...p}><path d="M12 2.6l1.65 4.98a3 3 0 0 0 1.9 1.9L20.53 11l-4.98 1.65a3 3 0 0 0-1.9 1.9L12 19.53l-1.65-4.98a3 3 0 0 0-1.9-1.9L3.47 11l4.98-1.65a3 3 0 0 0 1.9-1.9L12 2.6ZM19 16l.7 2.1a1.4 1.4 0 0 0 .9.9l2.1.7-2.1.7a1.4 1.4 0 0 0-.9.9L19 23.4l-.7-2.1a1.4 1.4 0 0 0-.9-.9L15.3 19.7l2.1-.7a1.4 1.4 0 0 0 .9-.9L19 16Z" /></Svg>
export const Sliders = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M5 21v-6m0-3V3m7 18v-9m0-3V3m7 18v-4m0-3V3" /><circle cx="5" cy="13.5" r="2.1" fill="currentColor" stroke="none" /><circle cx="12" cy="10.5" r="2.1" fill="currentColor" stroke="none" /><circle cx="19" cy="15.5" r="2.1" fill="currentColor" stroke="none" /></Svg>
export const Check = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></Svg>
export const Plus = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></Svg>
export const Share = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3.6m0 0L8.2 7.4M12 3.6l3.8 3.8" /><path d="M5 13v6.4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V13" /></Svg>
export const Download = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.6V15m0 0-3.8-3.8M12 15l3.8-3.8" /><path d="M5 15v4.4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V15" /></Svg>
export const Lock = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4.8" y="10.4" width="14.4" height="9.8" rx="2" /><path d="M8.4 10.4V7.6a3.6 3.6 0 1 1 7.2 0v2.8" /></Svg>
export const Globe = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="8.4" /><path d="M3.6 12h16.8M12 3.6c2.2 2.3 3.3 5.2 3.3 8.4s-1.1 6.1-3.3 8.4c-2.2-2.3-3.3-5.2-3.3-8.4S9.8 5.9 12 3.6Z" /></Svg>
export const Close = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></Svg>
export const Gear = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="3.2" /><path d="M19.4 14.5a1.6 1.6 0 0 0 .32 1.77l.06.06a1.95 1.95 0 1 1-2.76 2.76l-.06-.06a1.6 1.6 0 0 0-1.77-.32 1.6 1.6 0 0 0-.97 1.47v.17a1.95 1.95 0 1 1-3.9 0v-.09a1.6 1.6 0 0 0-1.05-1.47 1.6 1.6 0 0 0-1.77.32l-.06.06A1.95 1.95 0 1 1 4.68 16.4l.06-.06a1.6 1.6 0 0 0 .32-1.77 1.6 1.6 0 0 0-1.47-.97h-.17a1.95 1.95 0 1 1 0-3.9h.09a1.6 1.6 0 0 0 1.47-1.05 1.6 1.6 0 0 0-.32-1.77l-.06-.06A1.95 1.95 0 1 1 7.34 4.06l.06.06a1.6 1.6 0 0 0 1.77.32h.08a1.6 1.6 0 0 0 .97-1.47v-.17a1.95 1.95 0 1 1 3.9 0v.09a1.6 1.6 0 0 0 .97 1.47 1.6 1.6 0 0 0 1.77-.32l.06-.06a1.95 1.95 0 1 1 2.76 2.76l-.06.06a1.6 1.6 0 0 0-.32 1.77v.08a1.6 1.6 0 0 0 1.47.97h.17a1.95 1.95 0 1 1 0 3.9h-.09a1.6 1.6 0 0 0-1.47.97Z" /></Svg>
export const Undo = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5.5v5h5" /><path d="M4.9 10.5A8 8 0 1 1 4.6 15" /></Svg>
export const Swap = (p: P) => <Svg {...p} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h13m0 0-3.4-3.4M17 8l-3.4 3.4M20 16H7m0 0 3.4-3.4M7 16l3.4 3.4" /></Svg>
