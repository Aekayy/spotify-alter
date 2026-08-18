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
    if (!e.name.endsWith('.jpg')) continue
    const uri = b64(p, 'image/jpeg')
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

// A classic script, deliberately not type=module. A file:// page has an opaque
// origin and Chrome will not execute module scripts there, which renders blank.
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Spotify Alter</title>
<style>:root{color-scheme:dark}html,body{margin:0;background:#121212;color:#fff;font-family:Figtree,system-ui,sans-serif}</style>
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
