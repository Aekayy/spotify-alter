# Altered

A listener-customisation feature concept for Spotify. Change a song's pitch, speed and tone in real time, save the result to your library, and flip back to the original whenever you want.

The premise: if you pay a subscription every month, the listening should feel like yours. Nothing here takes anything from the artist — every play is still their recording, still their stream, still their royalty. What changes is only how it sounds to you.

Built as a design-engineering piece: real Web Audio DSP, not a mocked UI.

---

## Run it

```bash
npm install
npm run dev
```

Open the printed URL. Audio starts on your first click — browsers block it before that, by design.

```bash
npm run build      # production bundle
npm test           # logic assertions + offline DSP verification
npm run typecheck  # strict tsc, no emit
```

## What's in the box

| | |
|---|---|
| **Stack** | React 18 · TypeScript (strict) · Vite 6 · Tailwind v4 |
| **Audio** | Web Audio API — granular pitch shifter, element time-stretch, 5-band EQ, convolution reverb |
| **State** | One `PlayerProvider` context. No external state library. |
| **Persistence** | `localStorage`. Saved versions survive a reload. |
| **Bundle** | ~207 kB raw, ~63 kB gzipped |
| **Layouts** | Mobile below 768 px, desktop web app above |

---

## The audio graph

```
<audio>
  │  playbackRate + preservesPitch   ← speed lives here, not in the graph
  ▼
MediaElementSource
  ├──────────────► bypass gain ──────┐        ← active when pitch === 0
  └─► PitchShifter ─► shifted gain ──┤
                                     ▼
                    lowshelf 80 ─ peak 250 ─ peak 1k ─ peak 4k ─ highshelf 10k
                                     │
                       ┌─────────────┴─────────────┐
                       ▼                           ▼
                   dry gain                   ConvolverNode ─► wet gain
                       └─────────────┬─────────────┘
                                     ▼
                                master gain ─► AnalyserNode ─► destination
```

**Speed is handled on the media element.** `preservesPitch` gives you a time-stretcher the browser already ships. Reimplementing it in the graph would be slower and worse.

**Pitch is handled in the graph**, because the platform offers nothing. `PitchShifter` runs two delay lines whose delay times are swept by looping ramp buffers — a linearly changing delay resamples the signal, which transposes it. Each ramp has to reset, and that reset is a discontinuity, so two taps run half a window apart and equal-power crossfade, hiding each reset behind the other.

**The bypass path is not an optimisation, it's a correctness guarantee.** A granular shifter is never perfectly transparent at unity. Routing around it at `pitch === 0` means an untouched track is bit-identical to the original — which is exactly the promise the product makes.

### Verifying the DSP

`npm test` renders a 440 Hz sine through the shifter offline at five intervals and measures the dominant output frequency by Goertzel probe:

| semitones | expected | measured | error |
|---:|---:|---:|---:|
| 0 | 440 Hz | 440 Hz | 0 ¢ |
| +12 | 880 Hz | 873 Hz | −14 ¢ |
| +7 | 659 Hz | 657 Hz | −6 ¢ |
| −12 | 220 Hz | 223 Hz | +23 ¢ |
| −5 | 330 Hz | 323 Hz | −35 ¢ |

This test earned its keep. The first implementation derived the sweep depth from the *absolute* semitone count, which is only correct going up. Going up an octave needs a depth of `1.0 × window`; going down needs `0.5`. The bug made every downward shift roughly twice as deep as it should be, and at −12 it collapsed the ratio to zero. Upward shifts looked perfect the whole time.

---

## The design system

Tokens live in `src/index.css` under `@theme`, in three layers that mirror the Figma file exactly: primitives → semantic roles → scale. Nothing in a component references a raw hex.

Values are Spotify's published ramp:

| role | value | |
|---|---|---|
| `surface-base` | `#121212` | app background |
| `surface-raised` | `#181818` | cards, sidebar |
| `surface-control` | `#282828` | chips, controls |
| `surface-track` | `#333333` | slider tracks |
| `text-primary` | `#ffffff` | |
| `text-secondary` | `#a7a7a7` | the workhorse grey |
| `text-disabled` | `#6a6a6a` | |
| `accent` | `#1ed760` | |
| `accent-hover` | `#1fdf64` | brighter, not darker |
| `text-onbrand` | `#000000` | ink on green — never white |

Radii follow the same source: `4px` on album art, `8px` on cards, `500px` on pills.

Two rules worth naming, because getting them wrong is what makes a Spotify redesign look off:

1. **Green buttons take black text.** Always.
2. **The Now Playing transport is white, not green.** Spotify reserves the green circular FAB for collection pages — album, playlist. Inside the player, the play button is white on dark. This is the single most common tell in a concept redesign.

### Typography

Spotify sets everything in **Circular** (and its custom cut, Spotify Mix). Circular is licensed through Lineto; Spotify's variant is not obtainable at all. This repo uses **Figtree**, the closest freely available geometric sans. Side by side with the real app, the letterforms differ. There is no version of this project where that is not true.

---

## Cover art and audio

Both stand in for licensed assets:

- **Covers** render as deterministic two-stop gradients per track. In production this is an `<img>` fed by the album art URL from the Web API.
- **Audio** is four original instrumentals synthesised for this repo — see `tools/gen_tracks.py`, regenerate with `npm run tracks`. They are free to redistribute. They are not Spotify catalogue tracks, and the artist names attached to them are fictional.

## The constraint this concept has to answer

**The Spotify Web Playback SDK does not expose raw PCM.** That is deliberate — it is what makes the DRM work. So this feature cannot be built on top of Spotify playback as a web app today. Any real implementation would have to live inside the native client, below the decryption boundary, where the decoded buffer already exists.

That changes the shape of the product but not its logic, because of how saving works here:

> **A version is a recipe, never a file.** Saving stores `{ pitch, speed, eq, reverb }` — about 40 bytes. Sharing publishes those numbers, and the recipient's client applies them to *their own* licensed stream. No audio is ever copied, stored, or transmitted. The play still counts for the artist, because the play still happens.

That framing is what makes the feature defensible to a rights holder, and it is why the save sheet says *"Sharing publishes the settings only, never the audio."*

---

## Layout

```
src/
├── audio/          engine, pitch shifter, reverb IR, presets, types
├── store/          PlayerProvider (transport + library), persistence
├── components/
│   ├── ui/         Button, Chip, Cover, Sheet
│   ├── player/     Scrubber, Transport, OriginalOrYours
│   ├── vibe/       VibeSheet, PitchSpeedPad, EqBands, Reverb, Spectrum
│   ├── library/    VersionRow, VersionCard
│   ├── chrome/     TabBar, Sidebar, NowPlayingBar
│   └── onboarding/ five-step first run
├── screens/        NowPlaying, AlteredHome, YourVersions, Search, SaveVersion
├── data/           demo catalogue
└── lib/            formatting, drag, class merge
```

See [`docs/HANDOFF.md`](docs/HANDOFF.md) for component APIs, interaction states and accessibility notes.

## Accessibility

Every control is keyboard operable. The pitch/speed pad takes arrow keys, the scrubber takes left/right, sliders are real `<input type="range">` with labels. `aria-pressed` on toggles, `role="radiogroup"` on the original/yours switch, focus rings on `:focus-visible` only. `prefers-reduced-motion` collapses all animation.

## Known limitations

- Granular pitch shifting warbles on sustained material past roughly ±7 semitones. Presets stay inside ±5 for that reason; the pad still allows ±12 as a deliberate choice.
- Figtree stands in for Circular.
- Not tested on Safari — the sandbox this was built in has no browser. Chrome and Firefox paths are handled, including the prefixed `preservesPitch` variants WebKit still needs.

## Licence

MIT for the code. Demo audio is original and released under the same terms.
