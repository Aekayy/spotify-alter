/**
 * Everything on this page that can be searched for, and the matching that
 * turns what somebody typed into one of them.
 *
 * Kept as plain data and pure functions in its own module for two reasons.
 * It is the only part of the search worth testing, and a test that has to
 * render a header to find out whether "design system" resolves to
 * #case-system is a test nobody will keep running. tools/search-test.mjs
 * imports this directly.
 *
 * The synonyms are not decoration. A reader who wants the affinity map is at
 * least as likely to type "interviews", "users" or "affinity" as they are to
 * type the heading exactly, and a search that only matches headings is a
 * search that punishes people for not having read the page yet.
 */

export interface Searchable {
  /** The element id to scroll to. */
  id: string
  /** What it is called on the page. */
  label: string
  /** Where it sits, shown beside the label in the results. */
  group: string
  /** Other things a reader might reasonably type for it. */
  synonyms: string[]
}

export const SEARCHABLE: Searchable[] = [
  { id: 'top', label: 'Home', group: 'Page', synonyms: ['start', 'beginning', 'hero', 'intro'] },
  { id: 'try', label: 'Try it', group: 'Page', synonyms: ['demo', 'player', 'hear it', 'upload', 'sample', 'listen', 'audio'] },

  { id: 'case', label: 'Case study', group: 'Case study', synonyms: ['overview', 'the work', 'process'] },
  { id: 'case-problem', label: 'The problem', group: 'Case study', synonyms: ['problem', 'why', 'premise'] },
  { id: 'case-research', label: 'Research and affinity map', group: 'Case study', synonyms: ['research', 'affinity', 'affinity map', 'interviews', 'users', 'findings'] },
  { id: 'case-journey', label: 'User journey', group: 'Case study', synonyms: ['journey', 'journey map', 'emotions', 'frustration'] },
  { id: 'case-constraint', label: 'The constraint', group: 'Case study', synonyms: ['constraint', 'rights', 'licensing', 'legal', 'limits'] },
  { id: 'case-decisions', label: 'Decisions', group: 'Case study', synonyms: ['decisions', 'tradeoffs', 'choices', 'rationale'] },
  { id: 'case-ia', label: 'Information architecture', group: 'Case study', synonyms: ['architecture', 'ia', 'sitemap', 'structure', 'navigation'] },
  { id: 'case-flow', label: 'Task flow', group: 'Case study', synonyms: ['flow', 'task flow', 'steps', 'user flow'] },
  { id: 'case-process', label: 'Fidelity', group: 'Case study', synonyms: ['fidelity', 'wireframes', 'sketches', 'iterations', 'lo fi', 'hi fi'] },
  { id: 'case-system', label: 'Design system', group: 'Case study', synonyms: ['design system', 'tokens', 'components', 'library', 'styles', 'type scale'] },
  { id: 'case-outro', label: 'What I learned', group: 'Case study', synonyms: ['learned', 'outcome', 'reflection', 'conclusion', 'takeaways'] },

  { id: 'product', label: 'The product', group: 'The product', synonyms: ['product', 'what got built', 'feature'] },
  { id: 'walkthrough', label: 'How it works', group: 'The product', synonyms: ['walkthrough', 'how', 'four taps', 'four steps'] },
  { id: 'in-app', label: 'In the app', group: 'The product', synonyms: ['app', 'mobile', 'phone', 'ios', 'screens'] },
  { id: 'desktop', label: 'On the desktop', group: 'The product', synonyms: ['desktop', 'web', 'laptop', 'browser'] },
  { id: 'carplay', label: 'In the car', group: 'The product', synonyms: ['carplay', 'car', 'driving', 'drive', 'apple carplay', 'dashboard', 'vehicle', 'road'] },
  { id: 'around', label: 'Around the world', group: 'The product', synonyms: ['world', 'community', 'other people', 'seoul', 'global'] },
  { id: 'library', label: 'Your versions', group: 'The product', synonyms: ['library', 'saved', 'my versions', 'collection'] },
  { id: 'artists', label: 'For artists', group: 'The product', synonyms: ['artists', 'royalties', 'royalty', 'payment', 'creators', 'rights holders', 'money'] },
]

/** Lowercase, strip punctuation, collapse runs of whitespace. */
export function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export interface Hit {
  item: Searchable
  score: number
}

/**
 * Rank the index against a query.
 *
 * The ladder, strongest first: the label is exactly what was typed, the label
 * starts with it, a synonym is exactly it, the label contains it, a synonym
 * contains it, and finally every word typed appears somewhere in the entry.
 * That last rung is what makes "map affinity" work as well as "affinity map".
 *
 * Shorter labels win ties. If somebody types "design" they mean the design
 * system, not the longer entry that merely mentions designing.
 */
export function searchSections(query: string, index: Searchable[] = SEARCHABLE): Hit[] {
  const q = normalise(query)
  if (!q) return []

  const hits: Hit[] = []
  for (const item of index) {
    const label = normalise(item.label)
    const syns = item.synonyms.map(normalise)
    const haystack = [label, ...syns, normalise(item.id.replace(/-/g, ' '))].join(' ')

    let score = 0
    if (label === q) score = 100
    else if (label.startsWith(q)) score = 80
    else if (syns.some((s) => s === q)) score = 70
    else if (label.includes(q)) score = 55
    else if (syns.some((s) => s.startsWith(q))) score = 45
    else if (syns.some((s) => s.includes(q))) score = 35
    else {
      const words = q.split(' ').filter(Boolean)
      if (words.length > 0 && words.every((w) => haystack.includes(w))) score = 20
    }

    // Shorter labels edge ahead of longer ones at the same rung.
    if (score > 0) hits.push({ item, score: score - label.length / 1000 })
  }

  return hits.sort((a, b) => b.score - a.score)
}

/** The single best match, or null when nothing is close enough. */
export function bestSection(query: string, index: Searchable[] = SEARCHABLE): Searchable | null {
  const hits = searchSections(query, index)
  return hits.length ? hits[0].item : null
}
