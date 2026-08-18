/**
 * Clicks a sample track on the single file build, loaded exactly the way the
 * listener loads it: from disk, with an opaque origin, so the worklet is
 * refused and the ScriptProcessor path takes over.
 *
 * This exists because that combination broke silently once already. Tracks are
 * inlined as data URLs, and fetch is refused on a file:// page even for those,
 * so every click in the list failed on the network layer while uploads, which
 * never touch fetch, carried on working. Nothing in typechecking or in the
 * render tests could see it: the markup was correct and the handler was wired.
 * Only pressing the button reveals it, so the test presses the button.
 *
 * The first track keeps real, if truncated, audio bytes so the assertion is
 * that the decoder receives genuine data rather than an empty buffer.
 */
const { JSDOM } = require('jsdom')
const fs = require('fs')
const os = require('os')
const path = require('path')

const PAGE = path.join(__dirname, '..', 'spotify-alter-standalone.html')
if (!fs.existsSync(PAGE)) {
  console.log('skipped: build the standalone first with npm run build:standalone')
  process.exit(0)
}

// Trim the inlined media so jsdom is not asked to parse three megabytes of
// base64, but leave the first track's audio genuinely decodable.
const LITE = path.join(os.tmpdir(), 'alter-click-fixture.html')
{
  let html = fs.readFileSync(PAGE, 'utf8')
  const first = /data:audio\/mpeg;base64,([A-Za-z0-9+/=]+)/.exec(html)[1]
  html = html.replace(first, first.slice(0, 20000))
  html = html.replace(/data:image\/jpeg;base64,[A-Za-z0-9+/=]+/g, 'data:image/jpeg;base64,AAAA')
  fs.writeFileSync(LITE, html)
}
const trace = []
const dom = new JSDOM(fs.readFileSync(LITE, 'utf8'), {
  runScripts: 'dangerously', pretendToBeVisual: true, url: 'file:///C:/x/page.html',
  // Stubs have to exist before the bundle evaluates, not after
  beforeParse(win) {
    win.matchMedia = () => ({ matches: false, addEventListener(){}, removeEventListener(){},
      addListener(){}, removeListener(){}, media: '', onchange: null, dispatchEvent(){ return false } })
    win.scrollTo = () => {}
    if (!win.IntersectionObserver) win.IntersectionObserver = class {
      observe(){} unobserve(){} disconnect(){} takeRecords(){ return [] } }
    if (!win.ResizeObserver) win.ResizeObserver = class { observe(){} unobserve(){} disconnect(){} }
    installAudio(win)
  },
})
const w = dom.window
function installAudio(w) {
const node = () => ({ connect(){}, disconnect(){}, gain:{value:1,setTargetAtTime(){}},
  frequency:{value:0},Q:{value:1},type:'peaking',buffer:null,
  fftSize:2048,frequencyBinCount:1024,smoothingTimeConstant:0.8,
  getByteFrequencyData(a){ a.fill(0) }, getByteTimeDomainData(a){ a.fill(128) } })
class FakeCtx {
  constructor(){ this.state='suspended'; this.sampleRate=44100; this.currentTime=0; this.destination=node()
    this.audioWorklet={ addModule: () => { trace.push('addModule'); return Promise.reject(new Error('file protocol')) } } }
  createBiquadFilter(){ return node() } createConvolver(){ return node() }
  createGain(){ return node() } createAnalyser(){ return node() }
  createBuffer(c,l,sr){ return { numberOfChannels:c,length:l,sampleRate:sr,duration:l/sr,getChannelData:()=>new Float32Array(l) } }
  createScriptProcessor(n){ trace.push('scriptProcessor buffer=' + n); return node() }
  decodeAudioData(buf){ trace.push('decodeAudioData bytes=' + (buf?.byteLength ?? 'none'))
    return Promise.resolve(this.createBuffer(2, 44100*3, 44100)) }
  resume(){ trace.push('resume'); this.state='running'; return Promise.resolve() }
  close(){ return Promise.resolve() }
}
w.AudioContext = FakeCtx
w.webkitAudioContext = FakeCtx
w.AudioWorkletNode = class { constructor(){ Object.assign(this, node()) } }
}

setTimeout(() => {
  const doc = w.document
  const track = [...doc.querySelectorAll('button')].find(b => /Midnight Drive/.test(b.textContent||''))
  if (!track) { console.log('FAIL: the sample list rendered no track buttons'); process.exit(1) }
  trace.length = 0
  track.dispatchEvent(new w.MouseEvent('click', { bubbles:true }))
  setTimeout(() => {
    console.log('trace after click:', trace.length ? trace.join(' -> ') : '(nothing happened)')
    const ok = trace.some(t => t.startsWith('decodeAudioData bytes=')) &&
               !trace.includes('decodeAudioData bytes=none')
    const bytes = (trace.find(t => t.startsWith('decodeAudioData bytes=')) || '').split('=')[1]
    console.log(ok ? `PASS: the click reached the decoder with ${bytes} bytes`
                   : 'FAIL: the click never reached the decoder')
    process.exit(ok ? 0 : 1)
  }, 900)
}, 2500)
