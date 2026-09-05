# Spotify Alter — Figma file structure, screens and prototypes

File `wpx2axsKRYsfeHyFFdnrax`. 61 screens across two pages, nine sections, nine
prototype flows, all audited.

| Page | Screens | Sections | Links |
|---|---|---|---|
| `02 · Vibe · Mobile` | 42 (mobile 402×874 + CarPlay 800×480) | 5 | 144 |
| `05 · Vibe · Web` | 19 (1440×900) | 4 | 304 |

The Starter plan caps the file at three pages, so everything is organised with
Figma sections rather than pages.

---

## 1. Web — `05 · Vibe · Web`

Four sections stacked at x = −96, width 9332, 186 px gutters.

### `W1 · Browse and discover` (y −96)

| Screen | What it is |
|---|---|
| W01 · Altered home | the Altered catalogue, shelves of versions |
| W02 · Home · Original mode | the same app with the toggle flipped — plain catalogue, no vibe badges, no creator credits |
| W03 · Search · altered results | focused field, filter chips, top result, 128 results |
| W04 · Versions of this song | 147 versions of Snooze, sorted, with the royalty line stated up front |
| W05 · Creator profile | @nightdrive — 1,204 versions, follow, their shelves |

### `W2 · Make a version` (y 1086)

| Screen | What it is |
|---|---|
| W06 · Song · original | the song page with Make it yours, play, see all versions |
| W07 · Make it yours · presets | the customiser panel, preset feels + pitch/speed pad |
| W08 · Make it yours · advanced tone | pad collapsed to a readout, five-band EQ expanded |
| W09 · Re-tuning your version | processing — ring at 72%, five steps resolving, Save disabled |
| W10 · Name your version | modal — name field, what-changed chips, visibility, royalty note |
| W11 · Version saved | modal — confirmation with the new version as a card |

### `W3 · Your library` (y 2268)

| Screen | What it is |
|---|---|
| W12 · Your versions | the table: title, vibe, pitch, speed, saved |
| W13 · Your versions · empty | zero state, dashed placeholder, sidebar list empty too |
| W14 · Playing your version | your version playing, with an Original / Yours A-B toggle |
| W15 · Remove version · confirm | destructive modal that names what survives |

### `W4 · Share and transparency` (y 3450)

| Screen | What it is |
|---|---|
| W16 · Share a version | link field, send-to targets, visibility, build-on-it toggle |
| W17 · Shared link · landing | what the recipient sees — sender banner, save, hear the original |
| W18 · Where the money goes | three steps, a stat band, three common questions |
| W19 · Continue in the car | device handoff to phone and CarPlay |

**Web flows:** `W1 · Browse and discover` → W01, `W2 · Make a version` → W06,
`W3 · Your library` → W12, `W4 · Share and transparency` → W16.

---

## 2. Mobile and CarPlay — `02 · Vibe · Mobile`

| Section | y | Contents |
|---|---|---|
| `01 · Onboarding` | −96 | O1–O5 |
| `02 · Alter · core flow` | 1104 | 01–08 |
| `03 · Drive · mobile companion` | 3304 | D1–D15 |
| `04 · CarPlay · in-car` | 6804 | C1–C8 (800×480) |
| `05 · Alter · remaining states` | 8344 | A1–A6 |

**Mobile flows:** Onboarding → O1, Alter core → 01, Drive → D1, CarPlay → C6,
Alter remaining states → A1.

CarPlay is sealed: no link crosses into or out of that section in either
direction, so presenting the CarPlay flow never shows a phone screen and the phone
flows never show a car screen.

---

## 3. Prototype integrity

Both pages audited programmatically after wiring. Every check passes on both:

- **Zero dangling destinations.**
- **Zero frame-size mismatches** — no transition resizes the presentation viewport.
- **Zero self-links.**
- **Zero frame-level catch-alls** — every hotspot is a real button, row, card,
  icon, nav item, scrim or sheet. Clicking dead space does nothing.
- **Zero orphans** — every frame has at least one way in and one way out.
- **Zero cross-device links** on the mobile page.

**163 inherited reactions were wiped from the web page before rewiring.** The three
original web screens carried prototype links, and every clone made from them
inherited those links — so W15, a confirm dialog, had table rows wired to the
customiser, and every card on five screens pointed at the wrong destination. All
304 web links are now authored deliberately.

The same problem, in a different form, was cleaned up earlier on the mobile page:
13 whole-frame click targets I had added on top of screens that were already
properly wired, which made a click on any empty pixel jump forward.

### Transitions

| Kind | Used for |
|---|---|
| Dissolve 180–250 ms | default screen-to-screen, modals |
| Smart animate 300–350 ms | mode toggle, panel expansion, shared layouts |
| Move in / out from bottom | mobile sheets |
| After delay | W09→W10 (2 s); D5→D6, D8→D6, D9→D10, D10→D11, D11→D6; C4→C2, C7→C2, C8→C2 |

The timed steps matter for the video: processing, confirmation and voice screens
advance on their own, so a recording reads as the product behaving rather than
someone clicking through screenshots.

---

## 4. Conventions

**Web** — 1440×900. Sidebar 260, main 1180, player bar 90 at y 810, customiser
panel 400 at x 1040. Content is auto-layout, 40 px gutters, 1100 content width,
cards 204×274 in shelves with 20 px gaps. Page title ExtraBold 34–40, shelf
heading Bold 21, body Regular 13–15.

**Mobile** — 402×874, 520 px pitch. **CarPlay** — 800×480, 900 px pitch.

**Type** — Figtree throughout. Note `SemiBold`, no space.

| Token | Hex | Use |
|---|---|---|
| bg | `#121212` | page (CarPlay `#0d0d0d`) |
| el | `#181818` | cards, rows, sidebar, player bar |
| rz | `#282828` | raised chips, inactive segments |
| ln | `#333333` | hairlines, tracks |
| ink | `#ffffff` | primary text |
| mut | `#a7a7a7` | secondary text |
| qt | `#b3b3b3` | tertiary text |
| dim | `#6a6a6a` / `#7c7c7c` | ghost strokes, captions |
| acc | `#1ed760` | Spotify green |
| accdk | `#122b1b` | selected / tinted surface |
| dng | `#e91429` | destructive |

**Components reused** — `chrome/status-bar` `17:14240`, `chrome/tab-bar` `17:14396`,
`control/scrubber` `18:14339`, `control/eq-bands` `18:14298`, 59 `ic/*` icons at
`16:14xxx`.

**Still missing:** no car or steering-wheel glyph in the icon set. `ic/gauge`
stands in. Draw `ic/car` on the system page once rather than improvising per screen.

---

## 5. Figma API notes worth keeping

1. **`layoutSizingHorizontal = 'FILL'` silently resets `textAutoResize`.** Re-assert
   `'HEIGHT'` after, every time. This caused three separate bugs: clipped subtitles
   on D2, cards collapsing to hug width on D3, and stacked-over text in the W10 and
   W11 dialogs.
2. **Cloning a screen clones its prototype links.** Wipe reactions on any clone
   before rewiring, or stale destinations silently ship.
3. **`arcData` with `innerRadius: 0` draws a pie, not a ring.** Use ~0.88, set
   `fills`, clear `strokes`.
4. **`appendChild` returns undefined** — `parent.appendChild(x).y = 10` throws and
   leaves a half-built frame. Use a `put(parent, node, x, y)` helper.
5. **`figma.createPage()` is unavailable** on the Starter plan.
6. **Section children are positioned relative to the section** — after
   `section.appendChild(frame)` set `frame.x = absX - section.x`.
7. **Self-links are rejected** by `setReactionsAsync` with a misleading "destination
   may not exist" error. The destination usually exists; it is just the same frame.
8. **`await node.screenshot({scale})` inside `use_figma` returns images inline**, up
   to five per call. On a plan with an MCP call cap this is the difference between
   finishing and not.
9. **Instances inherit reactions from their main component**, so auditing
   `node.reactions` across a subtree surfaces links you did not author.
