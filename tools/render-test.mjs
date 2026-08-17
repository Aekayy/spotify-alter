/**
 * Renders the full component tree to a string in Node.
 *
 * Typechecking proves the shapes line up; it does not prove a component
 * actually runs. This catches undefined components, bad hook order, throws in
 * render, and missing required props — without needing a browser.
 */
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import App from '../dist-ssr/App.js'

const html = renderToString(createElement(App))

const checks = [
  ['renders something',            html.length > 4000],
  ['brand lockup present',         /Spotify/.test(html) && /Vibed/.test(html)],
  ['hero headline present',        /Make a song yours/.test(html)],
  ['sample library section',       /Sample library/.test(html)],
  ['local files section',          /Your files/.test(html)],
  ['drop target present',          /drag them in/i.test(html)],
  ['file input present',           /type="file"/.test(html)],
  ['all 8 sample tracks listed',   (html.match(/Midnight Drive|Neon Rush|Static Bloom|Low Ember|Paper Lanterns|Cross Signal|Tide Glass|Iron Window/g) ?? []).length >= 8],
  ['how-it-works section',         /How it works/.test(html)],
  ['royalty argument present',     /royalty/i.test(html)],
  ['light band present',           /Every version follows you/.test(html)],
  ['phone mockup rendered',        /Playing your version/.test(html)],
  ['transport bar present',        /aria-label="Pause"|aria-label="Play"/.test(html)],
  ['footer disclaimer present',    /Not affiliated/.test(html)],
  ['no raw undefined leaked',      !/>undefined</.test(html)],
  ['no NaN leaked',                !/>NaN</.test(html)],
]

let bad = 0
for (const [label, ok] of checks) {
  if (!ok) { bad++; console.error(`  ✗ ${label}`) }
}
console.log(`${checks.length - bad}/${checks.length} render checks passed  (${(html.length / 1024).toFixed(1)} kB of HTML)`)
process.exit(bad ? 1 : 0)
