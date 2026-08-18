# Spotify Alter

A listener-customisation feature concept for Spotify. Change a song's pitch, speed and tone in real time, save the result to your library, and flip back to the original whenever you want.

The premise: if you pay a subscription every month, the listening should feel like yours. Nothing here takes anything from the artist — every play is still their recording, still their stream, still their royalty. What changes is only how it sounds to you.

Built as a design-engineering piece: real Web Audio DSP, not a mocked UI.

> **Name is provisional.** It lives in `src/brand.ts` as a single constant. Changing
> `feature: 'Alter'` renames the site, the document title and every piece of copy
> that references it.

## Two surfaces, deliberately separate

```
index.html  →  src/main.tsx      →  the marketing website
app.html    →  src/app-main.tsx  →  the product
```

The website is a website. It explains the feature, argues the case to artists,
and has one interactive section where you can hear the effect on a sample track
or on a file from your own machine. That demo owns its own audio state
(`src/site/demo/useDemo.ts`) and has no library, no saving and no navigation.

The product is the application — Now Playing, saved versions, onboarding,
search. It does not know the website exists.

They share the design tokens, the icon set and `AudioEngine`, and nothing else.
The render suite asserts this: it fails if a product screen ever appears in the
site's output.

```bash
npm run dev              # the website, at /
                         # the product, at /app.html
```

## Two ways to hear it

**The sample library** is eight original instrumentals synthesised for this project
(`tools/gen_tracks.py`). They carry no third-party rights, so the site can be shared,
deployed and demoed without a copyright claim. Regenerate with `npm run tracks`.

**Your own file** loads straight from the device. A `File` becomes an object URL and
goes directly into the audio graph — there is no upload endpoint anywhere in this
project, and the network tab will confirm it. Accepts MP3, M4A, AAC, WAV, FLAC, OGG
and Opus up to 120 MB, by picker or drag-and-drop. Object URLs are revoked when
replaced and on unmount, so nothing is pinned in memory.

Both live in the same **Try it** section on the site, as two tabs.

---

## Run it

**Windows, no terminal:** double-click `start-windows.bat`. It installs
dependencies the first time, then opens the site in your browser.

**Any platform, with a terminal:**

```bash
npm install
npm run dev
```

Audio starts on your first click, because browsers block it before that.

### Opening the file directly

`spotify-alter-standalone.html` is a single self-contained file. Double-click
it and everything works, including the sample tracks and your own uploads.

It exists because a page opened from disk runs on `file://`, which browsers
treat as an opaque origin. **AudioWorklet modules cannot be loaded into one.**
The engine detects that and falls back to a `ScriptProcessorNode` running the
identical WSOLA code on the main thread. Deprecated, but universally supported
and it needs no module fetch, which is the whole constraint.

The fallback is a little more likely to glitch under load, since it shares the
main thread with rendering. Serve over HTTP and the worklet path is used
instead. `engine.mode` reports which one is live.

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
| **Surfaces** | Two separate builds — marketing site and product |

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

**Tempo and pitch are separate attributes of one stretcher**, mirroring how BASS_FX exposes `BASS_ATTRIB_TEMPO` and `BASS_ATTRIB_TEMPO_PITCH` over SoundTouch. The decomposition:

```
resampling by rho     ->  pitch x rho,     speed x rho
time-stretch by tau   ->  pitch unchanged, speed x 1/tau

stretch, then resample:   pitch = rho,     speed = rho / tau
so for a wanted speed s:  tau = rho / s
```

Pitch is set entirely by the resample ratio, tempo entirely by the stretch factor. Moving one cannot move the other. `npm test` measures both axes on eight cases and fails if either leaks into the other.

**Why a decoded buffer rather than a media element.** A time-stretcher has to consume its input at a rate it chooses. A live `MediaElementSource` always delivers at exactly 1x, so it can never feed one. Audio is decoded up front and pulled by the worklet, which is also how BASS works.

**Why WSOLA rather than plain overlap-add.** Before each grain is mixed in, the source position is searched within a small window for the offset that best correlates with what has already been written. Skipping that search is what makes granular pitch shifting warble, which the previous implementation did past about seven semitones.

### Verifying the DSP

`npm test` runs three suites: 45 logic assertions, an offline DSP verification, and a server-render of both surfaces.

The DSP suite renders a 440 Hz tone through the real `Wsola` class and measures **frequency and duration together** on every case, because the product's core claim is that the two are independent:

| case | want Hz | got Hz | want s | got s |
|---|---:|---:|---:|---:|
| neutral | 440 | 440 | 4.00 | 4.00 |
| pitch +7 only | 659 | 662 | 4.00 | 4.00 |
| pitch −12 only | 220 | 220 | 4.00 | 4.02 |
| tempo 0.5 only | 440 | 441 | 8.00 | 8.00 |
| tempo 1.5 only | 440 | 440 | 2.67 | 2.67 |
| −5 and 0.78 together | 330 | 330 | 5.13 | 5.12 |

Pitch lands within 14 cents, duration within 0.4%.

Both of these tests have caught real bugs. The overlap-add originally wrote every grain to the same offset instead of advancing the write head by one synthesis hop, which produced about 20 ms of audio and then silence. And the worklet source, which is built by stringifying the class, was emitting `class { ... }` with no binding, because bundlers write the class anonymously. That one is a syntax error that only appears in a browser, so there is now a guard asserting the generated source compiles standalone.

---

## The design system

Tokens live in `src/index.css` under `@theme`, in three layers that mirror the Figma file exactly: primitives → semantic roles → scale. Nothing in a component references a raw hex.

### Where the site style came from

The marketing site follows a supplied SoundCloud style reference (`musicweb.md`) for
**structure**, and Spotify for **brand**. Two of the reference's rules contradict
Spotify directly, and Spotify won both:

| | Reference says | Shipped | Why |
|---|---|---|---|
| Button shape | 4px radius, never pill | **Pill** | The green pill is Spotify's most recognisable component |
| CTA colour | No CTA colour; buttons are white | **Green, black ink** | Same reason |
| Link accent | `#699fff` | **`#1ED760`** | One accent per system; a second hue reads as foreign inside Spotify |

Everything else is the reference: near-black canvas, flat with no drop shadows,
inset hairlines instead of elevation, 4px on artwork and inputs, the six-column tile
grid, 64px section rhythm, one light `#f2f2f2` band breaking the dark page, and the
whisper-weight display headline. That last one is the strongest idea in the document —
a 60px headline at light weight reads as editorial restraint where 700 would shout.

One deviation worth naming: the reference specifies weight 100 at display scale.
Figtree bottoms out at 300, so `.display` uses 300 with tightened tracking to hold the
same airy read.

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
├── site/           the marketing website
│   └── demo/       its self-contained Try it panel
├── screens/        product only — NowPlaying, AlteredHome, YourVersions, Search, SaveVersion
├── data/           demo catalogue
└── lib/            formatting, drag, class merge
```

See [`docs/HANDOFF.md`](docs/HANDOFF.md) for component APIs, interaction states and accessibility notes.

## Accessibility

Every control is keyboard operable. The pitch/speed pad takes arrow keys, the scrubber takes left/right, sliders are real `<input type="range">` with labels. `aria-pressed` on toggles, `role="radiogroup"` on the original/yours switch, focus rings on `:focus-visible` only. `prefers-reduced-motion` collapses all animation.

## Known limitations

- Granular pitch shifting warbles on sustained material past roughly ±7 semitones. Presets stay inside ±5 for that reason; the pad still allows ±12 as a deliberate choice.
- Figtree stands in for Circular.
- **Not opened in a browser.** The sandbox this was built in has no Chrome and no way to install one. Types, build, logic, DSP and a full server-render of both surfaces all pass, but no human or headless browser has looked at it. Run `npm run dev` before demoing.
- Local files are session-scoped. Object URLs cannot be persisted, so a reload clears the list — by design, not a bug.
- DRM-protected files (purchased M4P, some FLAC containers) will fail to decode. The engine surfaces those as rejected rather than failing silently.

## Licence

MIT for the code. Demo audio is original and released under the same terms.
