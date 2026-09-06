/**
 * Packs the standalone single file: classic script, everything inlined.
 * Kept as a script rather than an inline heredoc so it can be rerun and read.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const BUILD = process.argv[2] ?? 'dist-standalone'
const LOWBR = process.argv[3] ?? '/tmp/lowbr'
const OUT = process.argv[4] ?? 'spotify-alter-standalone.html'

let js = readFileSync(join(BUILD, 'standalone.js'), 'utf8')

const b64 = (p, mime) => `data:${mime};base64,${readFileSync(p).toString('base64')}`

let imgs = 0
const walk = (dir, rel = '') => {
  if (!existsSync(dir)) return
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    const r = rel ? `${rel}/${e.name}` : e.name
    if (e.isDirectory()) { walk(p, r); continue }
    // Every raster the site uses, not only photographs. The portfolio mark is
    // a png, and when this only matched .jpg the single file build shipped a
    // broken image where the logo should be.
    const ext = e.name.slice(e.name.lastIndexOf('.')).toLowerCase()
    const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }[ext]
    if (!mime) continue
    const uri = b64(p, mime)
    let hit = false
    for (const ref of [`./${r}`, r, `/${r}`]) {
      for (const q of ['"', "'", '(']) {
        if (js.includes(q + ref)) { js = js.split(q + ref).join(q + uri); hit = true }
      }
    }
    if (hit) imgs++
  }
}
walk(join(BUILD, 'img'), 'img')

let auds = 0
if (existsSync(LOWBR)) {
  for (const name of readdirSync(LOWBR).filter((n) => n.endsWith('.mp3'))) {
    const uri = b64(join(LOWBR, name), 'audio/mpeg')
    for (const ref of [`audio/${name}`, `./audio/${name}`]) {
      for (const q of ['"', "'"]) {
        const token = q + ref + q
        if (js.includes(token)) { js = js.split(token).join(q + uri + q); auds++; break }
      }
    }
  }
}

/*
 * Icons, inlined rather than linked.
 *
 * A page opened from disk resolves a linked icon against the file's own
 * directory, so `<link rel="icon" href="/favicon.ico">` asks for the root of
 * the drive and quietly gets nothing. The tab falls back to a blank sheet,
 * which is exactly the sort of thing that never shows up in a build log.
 * Data URIs have no such problem, and at a few kilobytes against a file this
 * size the cost does not register.
 *
 * 32 for the tab, 192 for bookmarks and install prompts. The 512 is left out
 * on purpose: nothing that opens a local file will ever ask for it, and it is
 * the largest of the set.
 */
const iconAt = (name) => {
  for (const dir of [BUILD, 'public']) {
    const p = join(dir, name)
    if (existsSync(p)) return b64(p, 'image/png')
  }
  return null
}
const icon32 = iconAt('favicon-32.png')
const icon192 = iconAt('favicon-192.png')
const icons = [
  icon32 && `<link rel="icon" type="image/png" sizes="32x32" href="${icon32}">`,
  icon192 && `<link rel="icon" type="image/png" sizes="192x192" href="${icon192}">`,
  icon192 && `<link rel="apple-touch-icon" href="${icon192}">`,
].filter(Boolean).join('\n')
if (!icon32) console.warn('  no favicon found; run tools/gen_favicon.py first')

// A classic script, deliberately not type=module. A file:// page has an opaque
// origin and Chrome will not execute module scripts there, which renders blank.
const html = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Spotify Alter</title>
${icons}
<!-- Holding styles for the moment before the bundle's stylesheet is attached.
     They have to agree with the theme, and there is only one now: website.md
     forbids light surfaces in the core interface, so the canvas is black and
     the pre-paint fill has to be black too. When these two disagree the page
     flashes the wrong colour and any element the app has not painted yet
     shows the wrong text colour on top of it. -->
<style>:root{color-scheme:dark}html,body{margin:0;background:#000;color:#fff;font-family:Figtree,system-ui,sans-serif}</style>
</head>
<body>
<div id="root"></div>
<noscript>This page needs JavaScript.</noscript>
<script>
${js}
</script>
</body>
</html>
`
writeFileSync(OUT, html)
const mb = (Buffer.byteLength(html) / 1024 / 1024).toFixed(1)
console.log(`standalone written: ${OUT}  ${mb} MB  images ${imgs}  audio ${auds}  module tags ${html.split('type="module"').length - 1}`)
