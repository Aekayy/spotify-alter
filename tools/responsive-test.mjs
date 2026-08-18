/**
 * Checks nothing is wider than the screen it has to fit on.
 *
 * There is no browser here to lay the page out, so this does the one thing
 * that can be done reliably without one: find every element whose width is
 * pinned in the markup, work out which viewports it is actually rendered at,
 * and compare. That catches the failure that matters — a fixed pixel width
 * larger than a phone, which pushes the whole document sideways and leaves
 * every section scrollable.
 *
 * It cannot catch text wrapping badly or a grid looking cramped. Those need
 * eyes. What it does catch is the class of bug that made the desktop mockup
 * 490px wide inside a 343px column.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('..', import.meta.url))

/** Viewports, and the content width left after the shell's padding. */
const VIEWPORTS = [
  { name: 'phone',        width: 375,  content: 375 - 32 },
  { name: 'large phone',  width: 430,  content: 430 - 32 },
  { name: 'tablet',       width: 768,  content: 768 - 48 },
  { name: 'laptop',       width: 1280, content: 1200 },
]

/** Tailwind's min-width breakpoints. */
const BP = { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 }

/** The mockup screens are rendered at a fixed size then scaled down. */
const SCREEN = { BrowserFrame: 1440, PhoneFrame: 402, AnimatedPhone: 402 }

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (p.endsWith('.tsx')) out.push(p)
  }
  return out
}

const rows = []
let failed = 0

for (const file of walk(join(root, 'src', 'site'))) {
  const src = readFileSync(file, 'utf8')
  const rel = file.slice(root.length)

  for (const [, comp, scaleRaw] of src.matchAll(/<(BrowserFrame|PhoneFrame|AnimatedPhone)\s+scale=\{([\d.]+)\}/g)) {
    const scale = Number(scaleRaw)
    const width = Math.round(SCREEN[comp] * scale)

    // Which viewports does this instance actually appear at? Read the guard on
    // the wrapper immediately before it.
    const at = src.indexOf(`<${comp} scale={${scaleRaw}}`)
    const before = src.slice(Math.max(0, at - 220), at)
    const guard = (before.match(/className="([^"]*)"[^"]*$/) ?? [])[1] ?? ''

    let min = 0
    let max = Infinity
    for (const [bp, px] of Object.entries(BP)) {
      if (new RegExp(`\\b${bp}:block\\b`).test(guard)) min = Math.max(min, px)
      if (new RegExp(`\\b${bp}:hidden\\b`).test(guard)) max = Math.min(max, px - 1)
    }
    // A bare `hidden` means hidden until some breakpoint turns it on. It must
    // not be confused with `sm:hidden`, which means the opposite, so the match
    // is anchored to a whole class rather than a word boundary.
    if (/(^|\s)hidden(\s|$)/.test(guard) && min === 0) min = BP.sm

    for (const v of VIEWPORTS) {
      if (v.width < min || v.width > max) continue
      const fits = width <= v.content
      if (!fits) failed++
      rows.push({
        file: rel,
        element: `${comp} @ ${scale}`,
        viewport: v.name,
        width: `${width}px`,
        available: `${v.content}px`,
        result: fits ? 'fits' : 'OVERFLOWS',
      })
    }
  }
}

// A pinned minimum width is only safe if something above it can scroll.
for (const file of walk(join(root, 'src', 'site'))) {
  const src = readFileSync(file, 'utf8')
  const rel = file.slice(root.length)
  for (const [, px] of src.matchAll(/min-w-\[(\d+)px\]/g)) {
    const w = Number(px)
    if (w <= VIEWPORTS[0].content) continue
    const scrollable = /overflow-x-auto|overflow-auto|overflow-x-scroll/.test(src)
    if (!scrollable) failed++
    rows.push({
      file: rel,
      element: `min-w-[${px}px]`,
      viewport: 'phone',
      width: `${px}px`,
      available: `${VIEWPORTS[0].content}px`,
      result: scrollable ? 'scrolls' : 'OVERFLOWS',
    })
  }
}

console.table(rows)
const bad = rows.filter((r) => r.result === 'OVERFLOWS')
if (bad.length) {
  console.error(`\n${bad.length} element(s) wider than the viewport they render at.`)
  process.exit(1)
}
console.log(`\n${rows.length} sized elements checked across phone, tablet and laptop; none overflow.`)
