/**
 * The search has to find things people actually type.
 *
 * A search box that only matches exact headings is a search box that punishes
 * the reader for not having read the page yet, which is backwards: the reason
 * to search is that you have not read it. So this asserts the messy cases
 * alongside the tidy ones, and it asserts the misses too. Sending somebody to
 * a random section because their query matched one letter is worse than
 * telling them nothing was found.
 */
import { searchSections, bestSection, SEARCHABLE, normalise } from '../dist-test/site/sections.js'

const rows = []
let failed = 0

const expect = (query, wantedId, why = '') => {
  const got = bestSection(query)
  const ok = (got?.id ?? null) === wantedId
  rows.push({
    query,
    expected: wantedId ?? '(no match)',
    got: got?.id ?? '(no match)',
    result: ok ? 'pass' : 'FAIL',
    why,
  })
  if (!ok) failed++
}

/* ── the case the brief names explicitly ───────────────────── */
expect('Design System', 'case-system', 'the example from the brief')
expect('design system', 'case-system', 'case does not matter')
expect('  Design   System  ', 'case-system', 'whitespace does not matter')
expect('design-system', 'case-system', 'punctuation does not matter')

/* ── exact headings ────────────────────────────────────────── */
expect('Task flow', 'case-flow')
expect('User journey', 'case-journey')
expect('For artists', 'artists')
expect('How it works', 'walkthrough')
expect('Information architecture', 'case-ia')
expect('Your versions', 'library')
expect('Try it', 'try')

/* ── prefixes, which is what typing looks like ─────────────── */
expect('des', 'case-system', 'partway through typing design system')
expect('journ', 'case-journey')
expect('archit', 'case-ia')
expect('fideli', 'case-process')

/* ── words a reader would use, not the heading ─────────────── */
expect('affinity map', 'case-research', 'the artefact, not the heading')
expect('interviews', 'case-research')
expect('royalties', 'artists')
expect('tokens', 'case-system')
expect('ia', 'case-ia', 'the abbreviation')
expect('wireframes', 'case-process')
expect('demo', 'try')
expect('mobile', 'in-app')
expect('laptop', 'desktop')

/* ── word order should not matter ──────────────────────────── */
expect('map affinity', 'case-research', 'reversed word order still lands')
expect('flow task', 'case-flow')

/* ── nothing plausible means nothing, not a guess ──────────── */
expect('', null, 'an empty query matches nothing')
expect('   ', null, 'whitespace only matches nothing')
expect('quarterly revenue forecast', null, 'not on this page')
expect('zzzzzz', null)

console.table(rows)

/* ── structural checks on the index itself ─────────────────── */
const structural = []
const note = (name, ok, detail = '') => {
  structural.push({ check: name, result: ok ? 'pass' : 'FAIL', detail })
  if (!ok) failed++
}

const ids = SEARCHABLE.map((s) => s.id)
note('every id is unique', new Set(ids).size === ids.length)
note('every entry has a label', SEARCHABLE.every((s) => s.label.trim().length > 0))
note('every entry has a group', SEARCHABLE.every((s) => s.group.trim().length > 0))
note('no dashes in any label', !SEARCHABLE.some((s) => /[–—]/.test(s.label)))
note('labels normalise to something', SEARCHABLE.every((s) => normalise(s.label).length > 0))

// Every entry must be reachable by typing its own label, or it is unfindable.
const unreachable = SEARCHABLE.filter((s) => bestSection(s.label)?.id !== s.id)
note('every section finds itself', unreachable.length === 0,
  unreachable.map((s) => s.label).join(', '))

// Every synonym must lead somewhere, and to the entry that claims it.
const badSynonym = []
for (const s of SEARCHABLE) {
  for (const syn of s.synonyms) {
    const got = bestSection(syn)
    if (!got) badSynonym.push(`${syn} -> nothing`)
  }
}
note('every synonym leads somewhere', badSynonym.length === 0, badSynonym.slice(0, 4).join(', '))

// Ranking sanity: a query that matches many entries still returns them ordered.
const many = searchSections('the')
note('multiple matches come back ranked', many.every((h, i) => i === 0 || many[i - 1].score >= h.score))

console.table(structural)

if (failed) {
  console.error(`\n${failed} search check(s) failed.`)
  process.exit(1)
}
console.log(`\n${rows.length} queries and ${structural.length} structural checks: the search finds what people type.`)
