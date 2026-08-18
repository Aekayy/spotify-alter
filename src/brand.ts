/**
 * Product naming lives in exactly one place.
 *
 * The name is still under discussion, so nothing else in the codebase hardcodes
 * it — swapping the two strings below renames the entire site, the document
 * title and every piece of marketing copy that references it.
 */
export const BRAND = {
  /** The parent product. Never changes. */
  host: 'Spotify',
  /** The feature name. This is the one in play. */
  feature: 'Alter',
  /** Rendered lockup. */
  get full() { return `${this.host} ${this.feature}` },
  tagline: 'Make a song yours',
  promise: 'Pitch, speed and tone — in your hands. The artist keeps the stream.',
} as const
