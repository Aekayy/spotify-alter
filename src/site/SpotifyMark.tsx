/**
 * The Spotify mark: green disc, three arcs.
 *
 * Reproduced here because this is a concept for a Spotify feature and the
 * lockup has to read as one. Spotify AB owns the mark; see LICENSE for the
 * trademark notice that ships with this repo.
 */
export function SpotifyMark({ size = 26, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      role="img"
      aria-label="Spotify"
    >
      <circle cx="12" cy="12" r="12" fill="#1ED760" />
      <g fill="none" stroke="#121212" strokeLinecap="round">
        <path d="M5.9 9.15c3.7-1.28 9.1-0.98 12.5 1.07" strokeWidth="2.35" />
        <path d="M6.95 12.5c3.05-1.05 7.6-0.8 10.4 0.95" strokeWidth="1.95" />
        <path d="M7.9 15.55c2.45-0.82 6.05-0.62 8.3 0.78" strokeWidth="1.6" />
      </g>
    </svg>
  )
}
