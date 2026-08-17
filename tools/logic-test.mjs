/** Pure-logic assertions. No DOM, no audio hardware. */
import { mmss, signed, describe } from '../dist-test/lib/format.js'
import { isNeutral, settingsEqual, NEUTRAL } from '../dist-test/audio/types.js'
import { PRESETS } from '../dist-test/audio/presets.js'

let pass = 0, fail = 0
const eq = (label, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  ok ? pass++ : (fail++, console.error(`  ✗ ${label}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`))
}
const ok = (label, cond) => cond ? pass++ : (fail++, console.error(`  ✗ ${label}`))

eq('mmss rounds down', mmss(125.9), '2:05')
eq('mmss pads seconds', mmss(61), '1:01')
eq('mmss guards NaN', mmss(NaN), '0:00')
eq('mmss guards negative', mmss(-5), '0:00')

eq('signed positive', signed(2), '+2')
eq('signed negative uses a real minus', signed(-2), '−2')
eq('signed zero has no sign', signed(0), '0')

eq('describe neutral', describe(NEUTRAL), 'Original')
eq('describe slowed', describe(PRESETS[1].settings), '−2 semitones · 0.86× · bass up · big reverb')
ok('describe singular semitone', describe({ pitch: 1, speed: 1, reverb: 0, eq: [0,0,0,0,0] }) === '+1 semitone')

ok('NEUTRAL is neutral', isNeutral(NEUTRAL))
ok('a preset is not neutral', !isNeutral(PRESETS[0].settings))
ok('eq-only change is not neutral', !isNeutral({ ...NEUTRAL, eq: [1,0,0,0,0] }))
ok('settingsEqual matches itself', settingsEqual(PRESETS[2].settings, PRESETS[2].settings))
ok('settingsEqual separates presets', !settingsEqual(PRESETS[0].settings, PRESETS[1].settings))

for (const p of PRESETS) {
  ok(`${p.id} pitch within ±5`, Math.abs(p.settings.pitch) <= 5)
  ok(`${p.id} speed within engine clamp`, p.settings.speed >= 0.5 && p.settings.speed <= 1.5)
  ok(`${p.id} has 5 eq bands`, p.settings.eq.length === 5)
  ok(`${p.id} eq within ±12 dB`, p.settings.eq.every((g) => Math.abs(g) <= 12))
  ok(`${p.id} reverb within 0..1`, p.settings.reverb >= 0 && p.settings.reverb <= 1)
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
