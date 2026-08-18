import puppeteer from 'puppeteer'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { mkdirSync } from 'node:fs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const shots = join(root, 'tools', 'shots')
mkdirSync(shots, { recursive: true })
const BASE = process.env.BASE ?? 'http://127.0.0.1:4178'

const errors = []
const browser = await puppeteer.launch({
  headless: 'new',
  args: [
    '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage',
    '--autoplay-policy=no-user-gesture-required',
    '--use-fake-ui-for-media-stream', '--mute-audio',
  ],
})

async function newPage(w, h) {
  const p = await browser.newPage()
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2 })
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`[console] ${m.text()}`) })
  p.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`))
  p.on('requestfailed', (r) => errors.push(`[404] ${r.url()} ${r.failure()?.errorText}`))
  return p
}

const clickText = async (page, text) => {
  const done = await page.evaluate((t) => {
    const els = [...document.querySelectorAll('button')]
    const el = els.find((e) => e.textContent?.trim().toLowerCase().includes(t.toLowerCase()))
    if (!el) return false
    el.click(); return true
  }, text)
  if (!done) throw new Error(`could not find button: ${text}`)
  await new Promise((r) => setTimeout(r, 500))
}

// ── mobile ────────────────────────────────────────────────────
const m = await newPage(402, 874)
await m.goto(BASE, { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 700))
await m.screenshot({ path: join(shots, 'm1-onboarding.png') })

await clickText(m, 'Show me')
await m.screenshot({ path: join(shots, 'm2-hear-the-difference.png') })
await clickText(m, 'I hear it')
await m.screenshot({ path: join(shots, 'm3-taste.png') })
await clickText(m, 'Skip for now').catch(() => clickText(m, 'Continue'))
await m.screenshot({ path: join(shots, 'm4-guided-pad.png') })
await clickText(m, 'Sounds good')
await m.screenshot({ path: join(shots, 'm5-yours-now.png') })
await clickText(m, 'Save and finish')
await new Promise((r) => setTimeout(r, 600))
await m.screenshot({ path: join(shots, 'm6-home.png') })

// audio graph must be live after the gesture path above
const audio = await m.evaluate(() => {
  const el = document.querySelector('audio')
  return {
    hasElement: !!el,
    src: el?.currentSrc?.split('/').pop() ?? null,
    rate: el?.playbackRate ?? null,
    preservesPitch: el?.preservesPitch ?? null,
    paused: el?.paused ?? null,
  }
})

await clickText(m, 'Your Library').catch(() => {})
await new Promise((r) => setTimeout(r, 400))
await m.screenshot({ path: join(shots, 'm7-your-versions.png') })
await clickText(m, 'Search').catch(() => {})
await new Promise((r) => setTimeout(r, 400))
await m.screenshot({ path: join(shots, 'm8-search.png') })

// ── desktop ───────────────────────────────────────────────────
const d = await newPage(1440, 900)
await d.evaluateOnNewDocument(() => {
  localStorage.setItem('altered.onboarded.v1', '1')
})
await d.goto(BASE, { waitUntil: 'networkidle0' })
await new Promise((r) => setTimeout(r, 700))
await d.screenshot({ path: join(shots, 'w1-home.png') })
await clickText(d, 'Make it yours').catch(() => {})
await new Promise((r) => setTimeout(r, 500))
await d.screenshot({ path: join(shots, 'w2-vibe-sheet.png') })

await browser.close()
console.log(JSON.stringify({ audio, errors }, null, 2))
