# Handoff

Component APIs, states and behaviour. Pairs with the Figma file — layer names in Figma match component names here.

---

## Tokens

Never hardcode a colour. Every value below is a CSS custom property declared in `src/index.css` under `@theme`, consumed as `bg-(--color-surface-card)` etc.

### Surfaces
| token | hex | use |
|---|---|---|
| `--color-surface-base` | `#121212` | app background, scroll container |
| `--color-surface-raised` | `#181818` | sidebar, cards on base |
| `--color-surface-sheet` | `#1a1a1a` | modal and bottom sheet |
| `--color-surface-control` | `#282828` | chips, segmented controls, list tiles |
| `--color-surface-track` | `#333333` | slider and scrubber tracks |
| `--color-surface-hover` | `#242424` | row and card hover |

### Text
| token | hex | use |
|---|---|---|
| `--color-text-primary` | `#ffffff` | titles, active labels |
| `--color-text-secondary` | `#a7a7a7` | subtitles, inactive nav, metadata |
| `--color-text-tertiary` | `#b3b3b3` | dense metadata rows |
| `--color-text-disabled` | `#6a6a6a` | placeholders, legal microcopy |
| `--color-text-onbrand` | `#000000` | **any text on green** |

### Accent
| token | hex | use |
|---|---|---|
| `--color-accent` | `#1ed760` | primary action, selected chip, collection FAB |
| `--color-accent-hover` | `#1fdf64` | hover — brighter, never darker |
| `--color-accent-tint` | `#0d3a1e` | selected preset background |

### Scale
`--radius-xs 4px` (album art) · `--radius-sm 8px` (cards, sheets) · `--radius-md 12px` (pads) · `--radius-pill 500px` (buttons, chips)

Spacing uses Tailwind's default 4px scale.

---

## Components

### `Button`
`kind`: `primary` | `outline` | `ghost` | `subtle` — `size`: `sm` (32) | `md` (44) | `lg` (48) — `full`: boolean

| kind | fill | border | label | when |
|---|---|---|---|---|
| `primary` | `accent` | — | **black, bold** | one per view, the single most important action |
| `outline` | none | `1px border-strong` | white | everything secondary |
| `ghost` | none | — | `text-secondary` | tertiary, dismissals |
| `subtle` | `surface-control` | — | white | dense toolbars |

States: hover `scale(1.04)` + accent brightens · active `scale(0.96)` · disabled `opacity 0.4`, pointer-events off. Feedback is **scale, not colour** — that's Spotify's convention.

### `Chip`
Filter pill, 32px. Unselected `#2a2a2a` + white. Selected `accent` + black. `aria-pressed` reflects state.

### `Tag`
Small uppercase marker, `black-400` background, 10px bold, `0.06em` tracking. Occupies the slot Spotify uses for the explicit "E" badge. Used for pitch deltas on rows.

### `Cover`
Gradient stand-in for album art. `rounded`: `xs` (4, list rows and cards) | `sm` (8, Now Playing) | `md` (12). `shadow` adds the heavy `0 8px 28px rgba(0,0,0,0.5)` drop that Spotify puts under playlist covers.

### `Sheet`
Bottom sheet on mobile, centred dialog at `md`. Traps Escape, locks body scroll, `role="dialog"` + `aria-modal`. Grab handle only renders on mobile. Max height `92dvh`, content scrolls inside.

### `Scrubber`
`role="slider"` with `aria-valuetext` as `m:ss`. Thumb hidden until hover. Track turns green on hover, matching Spotify. Left/right arrows seek ±5s. Pointer capture means the drag survives leaving the element.

### `Transport`
Shuffle · previous · **play/pause** · next · repeat.

> The play button is **white with a black glyph**, not green. Green circular FABs belong to collection pages only. `size="lg"` is 64px (Now Playing), `md` is 48px.

### `OriginalOrYours`
`role="radiogroup"`, two options. Selected segment is `accent` + black ink. Only rendered when the current settings are non-neutral — there is nothing to compare against otherwise.

This is the load-bearing component of the whole concept: the original must always be one tap away.

### `PitchSpeedPad`
2D control. X = speed `0.5…1.5`, Y = pitch `+12…−12` (up is higher). Puck is `accent`, 24px, with a soft green glow. Centre carries a hairline ring marking untouched. Arrow keys nudge — vertical ±1 semitone, horizontal ±0.02×.

Two axes is an honest representation *because* the engine keeps them independent. If they were coupled the way a turntable couples them, this would have to be one diagonal slider.

### `EqBands`
Five `<input type="range">`, rotated −90°, `−12…+12` dB, 1 dB steps. Fill grows from centre, so flat reads as flat. Band labels are plain language — Bass, Low, Mid, Presence, Air — mapped to 80 / 250 / 1k / 4k / 10k Hz. "Flat" resets.

### `VersionRow`
Transparent, no radius, 48px art at `--radius-xs`, `•••` revealed on hover or focus. Title turns `accent` when that version is playing — Spotify's convention for the current track. Subtitle is the human-readable settings summary from `describe()`.

### `VersionCard`
Grid tile. Square art at `--radius-xs`, tag overlaid top-left on a `black/60` blur. Title 14 bold, subtitle 12 `text-secondary`. No play overlay — Spotify's mobile cards do not have one.

### `TabBar` / `Sidebar`
Three destinations: Home, Search, Your Library. Mobile tab bar is scrimmed with a gradient rather than a hard edge. Active is white with a filled icon; inactive is `text-secondary` with an outline icon. Desktop replaces it with the sidebar, which also lists saved versions.

---

## Interaction notes

**Audio requires a gesture.** The `AudioContext` is constructed lazily on first play and `resume()`d inside the handler. Building it at mount produces a suspended context and silent playback with no error.

**One element, one graph, forever.** `createMediaElementSource` throws if called twice on the same element, and an element can only belong to one graph. `PlayerProvider` owns a single `Audio()` for the app's lifetime and swaps `.src`.

**Parameter changes glide.** Every automation uses `setTargetAtTime` with a 40ms constant. Setting `.value` directly during a slider drag produces zipper noise.

**Reverb is equal-power.** Wet is `sin(x·π/2)`, dry is `cos(x·π/2)`, so perceived loudness holds steady across the sweep.

---

## Accessibility checklist

- [x] All interactive elements reachable by keyboard
- [x] Custom controls carry `role` + `aria-value*` / `aria-pressed`
- [x] Focus visible on `:focus-visible` only, 2px white, 2px offset
- [x] Touch targets ≥ 44px
- [x] `prefers-reduced-motion` collapses animation to 0.01ms
- [x] Text contrast — `#a7a7a7` on `#121212` is 7.0:1, `#000` on `#1ed760` is 11.4:1
- [ ] Screen reader pass on VoiceOver and NVDA — **not yet done**
- [ ] Live region announcing version switches — **not yet built**

---

## What is deliberately not built

- **Playback of other people's versions applies their settings to the local demo track.** Real implementation resolves the track through the user's own entitlement first.
- **No backend.** Versions live in `localStorage`. Sharing is UI-only.
- **No auth.** There is no account model.
- **Queue, lyrics, device switching** are out of scope — they belong to the host app.


---

## Site components

### `Nav` / `Banner`
Nav is transparent over the hero and switches to `--color-black-900` at 95% with a
backdrop blur past 24px of scroll. Banner is a dismissible strip stating the
no-upload guarantee — it is the first thing a sceptical visitor needs.

### `Hero`
The hero visual is the **live player**, not a photograph. A pitch shifter cannot be
demonstrated in a still image, so the fastest possible proof is a working one above
the fold. Preset chips switch the rendering in place; the play button carries a pulse
ring while paused to draw the first click.

### `SourcePicker`
Two panels of equal weight — sample library and local files. The local panel is a drop
target across its whole area, not just the dashed box. Rejected files surface by name
with a reason (`not an audio file`, `over 120 MB`, `already added`) rather than failing
silently.

### `Trending`
Six-column tile grid at `xl`, degrading to 4 / 3 / 2. Cards are bare containers per the
reference — no background, border or shadow. Play affordance appears on hover only.

### `PhoneMockup`
An iPhone 17 Pro shell (402 × 874, 54px outer radius, Dynamic Island) containing a real
miniature of the mobile Now Playing layout — not a screenshot. It cannot drift out of
sync with the app because it is built from the same tokens and icons.

> Ready to be restyled against the incoming mobile design file. Everything inside the
> frame is a normal component tree; only `DeviceMockup.tsx` needs to change.

### `SiteBar`
Persistent transport docked to the bottom of the marketing page, sharing one
`PlayerProvider` with the full player. Navigating between the site and the app does not
interrupt playback.

---

## Local file handling

| Concern | Handling |
|---|---|
| Accepted formats | `audio/*` plus explicit extension allowlist for browsers that report an empty MIME type |
| Size cap | 120 MB per file, checked before an object URL is created |
| Duplicates | Keyed on `name + size`; a repeat is rejected and its URL revoked immediately |
| Memory | Every object URL is tracked in a ref and revoked on removal and on unmount |
| Metadata | `Artist - Title` is parsed from the filename when present, otherwise the whole stem becomes the title |
| Privacy | No upload endpoint exists in the codebase |
