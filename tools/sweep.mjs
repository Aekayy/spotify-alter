import { Wsola } from '../dist-test/audio/wsola.js'
const SR = 44100
function chord(seconds) {
  const n = Math.floor(seconds * SR), a = new Float32Array(n)
  const P = [220, 261.63, 329.63, 440, 523.25]
  for (let i = 0; i < n; i++) { let v = 0; for (const f of P) v += Math.sin(2*Math.PI*f*i/SR); a[i] = v/P.length*0.7 }
  return a
}
function render(src, tempo, semis, grain, search) {
  const w = new Wsola(grain, search)
  w.setSource([src]); w.setTempo(tempo); w.setPitchSemitones(semis)
  const out = [new Float32Array(128)], chunks = []
  let n = 0
  for (;;) { const more = w.process(out, 128); chunks.push(out[0].slice()); n++; if (!more || n > 12000) break }
  const flat = new Float32Array(chunks.length*128); chunks.forEach((c,i)=>flat.set(c,i*128)); return flat
}
function off(buf, ratio) {
  const start = Math.floor(buf.length*0.35), len = Math.min(1<<15, buf.length-start)
  const x = buf.subarray(start, start+len)
  const g = f => { const k=2*Math.PI*f/SR, c=2*Math.cos(k); let s1=0,s2=0
    for (let i=0;i<x.length;i++){const s0=x[i]+c*s1-s2;s2=s1;s1=s0}
    return (s1*s1+s2*s2-c*s1*s2)/(x.length*x.length) }
  let on=0; for (const f of [220,261.63,329.63,440,523.25]) on += g(f*ratio)
  let tot=0; for (let f=120;f<1500;f+=7) tot += g(f)
  return 1 - Math.min(1, on/(tot||1e-12))
}
const CASES = [[0.7,0],[1.3,0],[1.0,-4],[1.0,4],[0.78,-2],[1.25,3],[0.5,-7]]
const src = chord(5)
const rows = []
for (const grain of [1024, 2048, 4096]) {
  for (const search of [128, 256, 384, 512]) {
    let sum = 0, worst = 0
    for (const [t, s] of CASES) {
      const e = off(render(src, t, s, grain, search), Math.pow(2, s/12))
      sum += e; worst = Math.max(worst, e)
    }
    rows.push({ grain, search, 'mean off %': (sum/CASES.length*100).toFixed(1), 'worst %': (worst*100).toFixed(1) })
  }
}
rows.sort((a,b)=>parseFloat(a['mean off %'])-parseFloat(b['mean off %']))
console.table(rows)
console.log('best:', JSON.stringify(rows[0]))
