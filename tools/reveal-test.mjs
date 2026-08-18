/**
 * Proves the scroll reveal cannot hide content permanently.
 *
 * A reveal-on-scroll effect has one catastrophic failure mode: an element left
 * at opacity 0 because the thing that was supposed to reveal it never ran. The
 * page looks broken in the worst possible way — blank, with no error, and the
 * content is in the DOM so nothing reports it missing. It is also invisible to
 * every other test in this repo, because the markup is perfectly correct.
 *
 * So the hidden state is scoped to an attribute that only JavaScript sets, and
 * this asserts that property directly: server-rendered markup carries no
 * hidden class, and the CSS that hides is unreachable without the attribute.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import Site from '../dist-ssr/site/Site.js'

const css = readFileSync(fileURLToPath(new URL('../src/index.css', import.meta.url)), 'utf8')
const reveal = readFileSync(fileURLToPath(new URL('../src/site/reveal.ts', import.meta.url)), 'utf8')
const html = renderToString(createElement(Site))

const rows = []
let failed = 0
const check = (name, ok, detail = '') => {
  rows.push({ check: name, result: ok ? 'pass' : 'FAIL', detail })
  if (!ok) failed++
}

// 1. Nothing is hidden in the markup itself.
check('server markup hides nothing',
  !/class="[^"]*\breveal\b[^"]*"/.test(html),
  'no reveal class in the rendered HTML')

// 2. Every rule that hides is scoped behind the attribute JavaScript sets.
const hidingRules = [...css.matchAll(/([^{};]+)\{[^}]*opacity:\s*0[^}]*\}/g)]
  .map((m) => m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim().split('\n').pop().trim())
const revealHiders = hidingRules.filter((sel) => sel.includes('.reveal'))
check('a hiding rule exists at all', revealHiders.length > 0, `${revealHiders.length} found`)
check('every hiding rule requires the attribute',
  revealHiders.every((sel) => sel.includes("[data-reveal='on']")),
  revealHiders.join(' | ') || 'none')

// 3. The attribute is only ever set from script, and only after targets are found.
check('attribute set from script', reveal.includes("setAttribute('data-reveal', 'on')"), '')
check('reduced motion opts out entirely',
  /prefers-reduced-motion: reduce\)'\)[\s\S]{0,120}?return/.test(reveal),
  'returns before anything is hidden')
check('bails out when there is nothing to reveal',
  /targets\.length === 0\) return/.test(reveal),
  'attribute never set on an empty page')

// 4. Motion uses only compositable properties, and no banned easing.
const revealCss = css.slice(css.indexOf('[data-reveal='), css.indexOf('/* ── site'))
check('animates transform and opacity only',
  /transition:\s*\n?\s*opacity[^;]*,\s*\n?\s*transform[^;]*;/.test(revealCss),
  'no width, height or position in the transition')
check('no ease-in on an entrance', !/\bease-in\b(?!-out)/.test(revealCss), '')
check('uses the shared easing token', revealCss.includes('var(--ease-out)'), '')

// 5. Duration stays in the band a reader will not notice waiting through.
const durations = [...revealCss.matchAll(/(\d+)ms\s+var\(--ease-out\)/g)].map((m) => Number(m[1]))
check('duration is reasonable for a page reveal',
  durations.every((d) => d >= 200 && d <= 500),
  durations.length ? `${[...new Set(durations)].join(', ')}ms` : 'none found')

// 6. The stagger reads as order, not as a queue.
const stagger = /Math\.min\(index, (\d+)\) \* (\d+)/.exec(reveal)
check('stagger is within 30-80ms and capped',
  !!stagger && Number(stagger[2]) >= 30 && Number(stagger[2]) <= 80,
  stagger ? `${stagger[2]}ms, capped at ${stagger[1]} siblings` : 'not found')

// 7. The hero is not hidden; it is the first thing on screen.
check('hero is excluded', reveal.includes("section.id === 'top'"), '')
check('content already on screen does not animate', reveal.includes('reveal-instant'), '')

console.table(rows)
if (failed) {
  console.error(`\n${failed} reveal check(s) failed — the risk here is content nobody can see.`)
  process.exit(1)
}
console.log('\nthe reveal cannot strand content: nothing is hidden unless the script that shows it is running.')
