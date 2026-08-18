export function mmss(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function signed(n: number, unit = ''): string {
  const r = Math.round(n * 10) / 10
  if (r === 0) return `0${unit}`
  return `${r > 0 ? '+' : '−'}${Math.abs(r)}${unit}`
}

/** "+2 semitones · 0.86× · big reverb" — the human summary of a settings object. */
export function describe(v: {
  pitch: number; speed: number; reverb: number; eq: number[]
}): string {
  const parts: string[] = []
  if (v.pitch !== 0) parts.push(`${signed(v.pitch)} semitone${Math.abs(v.pitch) === 1 ? '' : 's'}`)
  if (v.speed !== 1) parts.push(`${v.speed.toFixed(2)}×`)
  const bass = v.eq[0] ?? 0
  const air = v.eq[4] ?? 0
  if (bass >= 3) parts.push('bass up')
  if (air >= 3) parts.push('brighter')
  if (bass <= -3) parts.push('bass down')
  if (v.reverb >= 0.35) parts.push('big reverb')
  else if (v.reverb >= 0.12) parts.push('some reverb')
  return parts.length ? parts.join(' · ') : 'Original'
}

export function relativeDate(ts: number): string {
  const days = Math.floor((Date.now() - ts) / 86_400_000)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  const months = Math.floor(days / 30)
  return `${months} month${months === 1 ? '' : 's'} ago`
}
