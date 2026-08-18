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
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Spotify Alter</title>
<!-- Holding styles for the moment before the bundle's stylesheet is attached.
     They have to agree with the default theme; when this said #121212 the page
     flashed dark before settling, and any element the app had not yet painted
     showed light text on it. -->
<style>:root{color-scheme:light}html,body{margin:0;background:#fff;color:#0f0f10;font-family:Figtree,system-ui,sans-serif}</style>
<script>try{if(localStorage.getItem('alter-theme')==='dark'){document.documentElement.setAttribute('data-theme','dark');document.documentElement.style.background='#121212'}}catch(e){}</script>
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
