/**
 * Runs the worklet file that actually ships, in a scope that behaves like a
 * worklet, and asserts it makes sound.
 *
 * This test exists because of a bug that reached production. The worklet used
 * to be assembled at runtime from Wsola.toString(). At the development target
 * class fields are native and the stringified class was self-contained, so
 * every test passed. At the production target esbuild rewrites the fields into
 * __publicField(this, "N") and hoists that helper to module scope, outside the
 * class body toString() returns. The worklet then loaded, parsed, registered,
 * and threw ReferenceError the instant it constructed the processor.
 *
 * The failure was completely silent. onprocessorerror carries no message, the
 * addModule promise had already resolved, and the page went on reporting that
 * it was playing. Meanwhile file:// takes the ScriptProcessor path, so the
 * only build anyone opened locally was the one build that could not hit it.
 *
 * The two properties worth holding onto:
 *   1. the shipped file runs with nothing but the worklet globals available
 *   2. it produces audio, rather than merely loading without complaint
 */
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import vm from 'node:vm'

const file = fileURLToPath(new URL('../public/vibe-worklet.js', import.meta.url))
if (!existsSync(file)) {
  console.error('worklet asset missing — run npm run worklet first')
  process.exit(1)
}
const code = readFileSync(file, 'utf8')

const SR = 48000
const rows = []
let failed = 0
const check = (name, ok, detail = '') => {
  rows.push({ check: name, result: ok ? 'pass' : 'FAIL', detail })
  if (!ok) failed++
}

// A worklet global scope: no window, no document, no require, no module.
let registered = null
class FakeProcessor {
  constructor() {
    const listeners = []
    this.port = {
      onmessage: null,
      postMessage: (m) => listeners.push(m),
      _sent: listeners,
    }
  }
}
const scope = {
  AudioWorkletProcessor: FakeProcessor,
  registerProcessor: (name, ctor) => { registered = { name, ctor } },
  sampleRate: SR,
  currentFrame: 0,
  currentTime: 0,
  Float32Array,
  Math,
  Object,
  Array,
  console,
}

try {
  vm.createContext(scope)
  vm.runInContext(code, scope, { filename: 'vibe-worklet.js' })
  check('module evaluates in a bare worklet scope', true)
} catch (e) {
  check('module evaluates in a bare worklet scope', false, `${e.name}: ${e.message}`)
}

check('registers a processor', !!registered, registered ? registered.name : 'nothing registered')
check('registers under the expected name', registered?.name === 'vibe-processor', registered?.name ?? '')

let proc = null
if (registered) {
  try {
    proc = new registered.ctor()
    check('processor constructs', true)
  } catch (e) {
    // This is the exact shape of the bug: a helper left outside the class.
    check('processor constructs', false, `${e.name}: ${e.message}`)
  }
}

if (proc) {
  const n = SR * 2
  const a = new Float32Array(n)
  const b = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const v = 0.4 * Math.sin((2 * Math.PI * 220 * i) / SR)
    a[i] = v
    b[i] = v
  }

  let threw = null
  try {
    proc.port.onmessage({ data: { type: 'load', channels: [a, b] } })
    proc.port.onmessage({ data: { type: 'play' } })
  } catch (e) { threw = `${e.name}: ${e.message}` }
  check('accepts a track and a play command', !threw, threw ?? '')

  const out = [new Float32Array(128), new Float32Array(128)]
  let peak = 0
  let processThrew = null
  try {
    for (let k = 0; k < 400; k++) {
      proc.process([], [out])
      for (const s of out[0]) peak = Math.max(peak, Math.abs(s))
    }
  } catch (e) { processThrew = `${e.name}: ${e.message}` }
  check('process runs without throwing', !processThrew, processThrew ?? '')
  check('produces audio', peak > 0.05, `peak ${peak.toFixed(3)}`)

  // Pitch and tempo must still be reachable through the port, since that is
  // the only way the page can talk to it.
  let ctrlThrew = null
  try {
    proc.port.onmessage({ data: { type: 'pitch', value: 5 } })
    proc.port.onmessage({ data: { type: 'tempo', value: 0.8 } })
    for (let k = 0; k < 200; k++) proc.process([], [out])
  } catch (e) { ctrlThrew = `${e.name}: ${e.message}` }
  check('pitch and tempo messages apply', !ctrlThrew, ctrlThrew ?? '')

  const posted = proc.port._sent.filter((m) => m && m.type === 'position')
  check('reports playback position', posted.length > 0, `${posted.length} messages`)
}

console.table(rows)
if (failed) {
  console.error(`\n${failed} worklet asset check(s) failed — this is what silence in production looks like.`)
  process.exit(1)
}
console.log('\nthe shipped worklet loads, constructs and makes sound in a bare worklet scope.')
