/**
 * Opens the standalone file the way a browser does and asserts it actually
 * renders. Three separate blank-page bugs have now shipped because nothing
 * ever executed the built output outside a bundler.
 */
const fs = require('node:fs')
const { JSDOM } = require('jsdom')

const file = process.argv[2]
const html = fs.readFileSync(file, 'utf8')

const errors = []
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  url: 'file:///C:/Users/test/spotify-alter-standalone.html',
  virtualConsole: new (require('jsdom').VirtualConsole)()
    .on('jsdomError', (e) => errors.push(`jsdomError: ${e.message}`))
    .on('error', (m) => errors.push(`console.error: ${m}`)),
})

// things jsdom does not implement that the page touches
const w = dom.window
w.matchMedia = w.matchMedia || ((q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} }))
w.IntersectionObserver = w.IntersectionObserver || class { observe() {} disconnect() {} }
w.requestAnimationFrame = w.requestAnimationFrame || ((cb) => setTimeout(() => cb(Date.now()), 16))
w.cancelAnimationFrame = w.cancelAnimationFrame || clearTimeout

setTimeout(() => {
  const root = w.document.getElementById('root')
  const text = (root?.textContent ?? '').replace(/\s+/g, ' ').trim()
  const nodes = root?.querySelectorAll('*').length ?? 0

  const checks = [
    ['root element exists', !!root],
    ['root is populated', nodes > 50, `${nodes} nodes`],
    ['hero headline rendered', /Make it sound/.test(text)],
    ['upload control rendered', /Upload your own/.test(text)],
    ['sample tracks rendered', /Midnight Drive/.test(text)],
    ['no uncaught errors', errors.length === 0, errors.slice(0, 2).join(' | ')],
  ]

  let bad = 0
  for (const [label, ok, detail] of checks) {
    if (!ok) { bad++; console.error(`  FAIL ${label}${detail ? `  (${detail})` : ''}`) }
    else console.log(`  pass ${label}${detail ? `  (${detail})` : ''}`)
  }
  if (bad) console.error(`\n${bad} failed`)
  else console.log(`\nthe standalone file renders when opened from disk.`)
  process.exit(bad ? 1 : 0)
}, 1200)
