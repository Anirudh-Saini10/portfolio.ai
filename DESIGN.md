# Design: Portfolio.AI v2

Status: v1, 13 Dec 2026, written from prototype v7. Structure, routes and data are in `ARCHITECTURE.md`. The street (pixel world) gets its own section once it is designed.

## 1. Direction

**Monochrome type with one live surface.** The main site is near-black, off-white type and one orange. Its personality comes from three things: a dot-matrix name, a dithered background that reacts to the cursor, and small pixel details (the square full stop, square bullets, the pixel cursor). Everything else stays quiet so the work can be read.

Principles:

1. **Content sits in solid windows.** The background is alive, but nothing you need to read sits on it. Panels are opaque, and headings that sit on the background get a quiet zone.
2. **Show the real thing.** Real logos, real screenshots, real numbers and real certificate links. Illustrations are labelled as illustrations.
3. **Plain text over decoration.** Status, category and stack are plain text, not badges.
4. **One accent, used sparingly.** Orange marks the primary action, the active tab, bullets and "new". A project may bring its own brand colour into its own panel, and nowhere else.
5. **Each life page has its own material.** Paper for `/life`, newsprint for `/newspaper`, a dark room for music, a lit marquee for cinema. They share the top bar, the type and the cursor.

## 2. Colour

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0a0a0a` | Page background, background-canvas "off" cells |
| `--panel` | `#121211` | Every solid window: Ask, Work tabs and panels, doorway, contact |
| `--panel-2` | `#0e0e0d` / `#111110` | Inner surfaces: the Sources rail, the input bar, the Ask thread |
| `--line` | `#232321` | Hairlines inside panels |
| `--line-2` | `#33332f` | Section rules, button borders |
| `--panel-border` | `#262624` | Panel borders |
| `--ink` | `#efeee8` | Headings and primary text |
| `--ink-2` | `#bdbcb5` | Body text |
| `--mute` | `#85847e` | Meta, captions, labels (the prototype's `#7c7b75` is only 4.4:1 on panels) |
| `--acc` | `#ff5a1f` | The one accent |
| `--acc-soft` | `#ff9a6b` | Distinctions on dark ("Elite + Silver Medal") |

**Brand accents.** These are allowed only inside their own panel, through `--pacc`, which bullets and the outlined action button pick up.
- Litify: `#ffcf1f`.
- ProctorVision: `#4f7cff`, with `#9db4ff` for text on dark.

**Life pages.**

| Page | Background | Ink | Accent |
|---|---|---|---|
| `/life` | `#ebe9e3` paper | `#141414`, body `#3c3b37`, meta `#6b6a64` | `#d9430c` |
| `/newspaper` | `#f2eee6` newsprint | `#141414` | `#9b2c0a` kickers |
| `/life/music` | `#0b0b0a` | main-site inks | each mood's own colour, on its square and on hover |
| `/life/cinema` | `#090808` | main-site inks | marquee `#ffd9a8`, glow `#ff8a3d` |

**Contrast.** On `--panel`, body text (`--ink-2`) is about 10:1 and meta (`--mute`) about 5:1, so both pass WCAG AA. Never put `--mute` text directly on the background canvas.

## 3. Type

| Role | Font | Size / weight / tracking |
|---|---|---|
| Name (hero) | **Doto** 900 | `clamp(64px, 12.4vw, 192px)`, line-height .86 |
| Numbers that matter (Pulse stats, cinema scores, tab counts, ranks) | **Doto** 900 | 14–36 px |
| Everything else | **Host Grotesk** 400–600 | Body 16 px / 1.5; panel body 15.5 / 1.65 |
| Section headings | Host Grotesk 600 | `clamp(36px, 4.6vw, 64px)`, −0.035em, line-height 1 |
| Panel titles | Host Grotesk 600 | `clamp(30px, 3.2vw, 44px)`, −0.035em; grid cards 30 px |
| Page titles | Host Grotesk 600 | `clamp(56px, 8vw, 124px)`, −0.05em |
| Role line | Host Grotesk 500 | `clamp(18px, 1.55vw, 22px)` |
| Labels | Host Grotesk 500 | 12 px, uppercase, 0.06em |
| Street signs and HUD | **Tiny5** | 8 px on the low-res canvas, thresholded to crisp pixels |
| Newspaper headlines | **Newsreader** 800 | `clamp(36px, 4.4vw, 64px)` |
| ProctorVision's own UI (telemetry strip, "v0.1") | system mono | 10–19 px, 0.12em on labels |

Doto rules:
- **Full stops.** Doto's full stop reads as a plus sign at display sizes. Draw it as a square span (`.sq`, `.dp`) instead.
- **No tilde or spaces.** Write "11s", not "~11 s".
- **Never for body text.**

## 4. Space, shape, layout

- **Container.** 1240 px max, 36 px side padding.
- **Sections.** 88 px top padding, so a nav jump lands with the heading just under the 64 px top bar.
- **Radii.**
  - Panels 16 px; the Ask window 18 px; cards and tiles 12–14 px.
  - Buttons are fully rounded.
  - Pixel details (bullets, legend keys, browser-frame dots, the full stop) are square, never round.
- **Panels.** `--panel` fill, a 1 px `--panel-border`, 28–30 px padding. Never nest a bordered card inside a bordered card. Inside a panel, use hairlines.
- **Two-column panels.** `1fr 1.1fr`, 36 px gap, stacking under 860 px.

## 5. The live background

- **What it is.** A full-screen canvas behind the main site. It is drawn at quarter resolution (4 px cells) with a Bayer 4×4 ordered dither and scaled up with `image-rendering: pixelated`.
- **Pattern.** Slow interfering sine waves. Brighter towards the bottom of the viewport: `base = (0.18 + 0.55·y²) · (1 − 0.42·scrollFraction)`, so below the hero it runs at about 60%.
- **Ink.** "On" cells are `#282724`. Near the cursor, a soft glow (Gaussian, radius about 26 cells, easing 0.12 per frame) adds cells and tints them towards `--acc`.
- **Quiet zones.** Every element that sits directly on the canvas is a quiet zone: section headings, the role line, the hero lead, stats and CTAs, and the footer. Under it the pattern drops to 12%, easing back over 34 px with a smoothstep. The rectangles are re-read every frame, so the pattern parts around the words as you scroll.
- **Budget.** About 30 fps. It pauses when a page or the street is open, and holds a still frame under `prefers-reduced-motion`.
- **Not on life pages.** Their materials replace it.

## 6. Components

**Top bar.**
- **Layout.** 64 px, fixed. It turns to `#0a0a0acc` with a 10 px blur once you scroll.
- **Contents.** Nav at 14 px, then three buttons: Sound, Resume ↓ and **Take a walk**. Take a walk is the orange-outlined button with two blinking pixels.
- **Light pages.** The bar switches to dark ink.

**Buttons.**
- **Solid.** Ink fill and near-black text, 48 px tall, turning orange on hover. Only one per view: "Ask my AI twin".
- **Large outline.** "Contact me", 48 px, sitting beside the solid button.
- **Small outline.** 36 px, for panel actions.
- **Accent outline.** For "Play the game ▸", in the panel's `--pacc`.
- **Text links.** Ink-2 with a 1 px underline that turns ink on hover.

**Meta line.** `Category · Status · Date`: 13.5 px `--mute` text with `#45453f` separators. "Still building" is the only status in orange. No pills, no dots.

**Stack line.** `Next.js / TypeScript / FastAPI`: 13.5 px `--ink-2` with `#4a4a44` slashes, wrapping freely.

**Highlight list.** 15 px rows with hairlines between them and a 6 px square bullet in `--pacc`. Long lists flow into two columns inside wide panels.

**Numbers row.** Four cells divided by hairlines, with no boxes. The value is in Doto (26–36 px) and the label is 12.5 px `--mute`. Only real numbers go here.

**Ask window.**
- **Size.** It fits one screen with its heading: `clamp(460px, 100vh − 230px, 640px)`.
- **Layout.**
  - The head reads "The twin" with the model line on the right.
  - The thread scrolls inside the window. Questions sit in 12 px-radius bubbles; answers are bare text with orange superscript footnotes.
  - Suggestions are one horizontal row of outline chips that fades out at the right edge.
  - The input bar is 20 px text.
- **Sources rail.** 330 px wide. Each entry shows its number in orange, the file and section, a 4 px similarity bar and an excerpt. Entries slide in one after another.

**Work tabs.** A solid bar of plain text tabs with Doto counts. The active tab is ink with a 2 px orange underline and an orange count.

**Work panels.**
- **Litify.** Its real logo, transparent, is used as the title. A browser-framed screenshot of the live store: a 30 px bar with three square dots and "litify.shop".
- **Pulse.** A fleet illustration: 7,700 squares (3 px, 1 px gap). Lit squares are in customer homes; amber and orange are flags. A legend and an "illustration, not live data" caption sit under it.
- **ProctorVision.**
  - **Identity.** The shield mark and "ProctorVision v0.1".
  - **Preview.** A dithered "what it sees" frame: an off-white face box and a blue phone box, each with a filled label, plus the risk bar.
  - **Telemetry strip.** Gaze, head yaw, risk and fps in system mono, with a blue waveform.

**Certificate rows.** These are grouped like the stack rows: the group name and count on the left, the rows on the right. Each row shows the title (17 px, 600), the issuer in `--mute` and any distinction in `--acc-soft`, with **View ↗** at the far right. Awards have no link.

**Stack tiles.** 112 px tiles with a 28 px Simple Icons logo in ink. A tool without a logo gets a Doto monogram (SQL, AWS, ZU). A plain "also" line under each group lists concepts.

**Off the clock doorway.** A solid panel with the heading and one line on the left. On the right, three rows: name (20 px), what's there, and an arrow that turns orange on hover. Under them is the orange link "Or walk there ▸".

**Now playing card.** 400 px, translucent `#0f0f0ecc` with a 6 px blur. It holds the art, three animated equalizer bars, the title and artist, and a 3 px progress bar.

## 7. Life pages

- **`/life`.** Paper.
  - **Header.** The headline has "21" in orange Doto. The portrait is 1-bit dithered and turns to colour on hover.
  - **Rows.** Each row has a 12×12 pixel icon, a number, a 40 px title, a paragraph and an underlined link. No tag pills.
  - **Walk link.** "Walk there instead ▸" sits under the intro.
- **`/life/music`.** Dark.
  - **Top.** The playlist of the day: 220 px art, the name at 40 px, and "Open in Spotify".
  - **Three ranked lists.** Ranks are in Doto, with the first in orange.
  - **My playlists.** A tab bar of moods, each with its count, in the same style as the Work tabs. Under it, one mood at a time as a 6-column grid of square cover cards, each with its name and a one-line sound ("Nighttime R&B"). Placeholder covers are tinted from the mood's colour.
- **`/life/cinema`.**
  - **Marquee.** A bulb-lit box with **DWASP** in glowing Doto and "(E + GP)" small beneath it.
  - **Posters.** Rank and score are in Doto, with a square decimal point.
  - **Awards.** Each award has a pixel cup.
  - **Search.** A search box, then a table.
  - **TMDB.** The notice sits at the foot of the page.
- **`/newspaper`.** Newsprint.
  - **Masthead.** "Aniruddha's Newspaper" in Newsreader, between ruled date and edition lines.
  - **Front page.** A lead story in columns, and "In brief" beside it.
  - **Below.** "Earlier this week" in four columns, then a one-line sources credit in 11 px muted text at the very bottom. No source boxes, thumbnails or timestamps.
  - **Credit.** The credit line closes every edition.

## 8. Cursor, sound, motion

- **Cursor.**
  - **Shape.** A 12×16 pixel arrow, set with CSS `cursor: url()` at 2×.
  - **Colours.** Off-white with a black outline, orange over links. On the street it's yellow, or teal over links.
  - **Click burst.** Clicks fire an 8-square burst.
- **Sound.** Synthesized with Web Audio. On the site, a soft tick on clicks and a fainter one on hovers. On the street, chiptune blips, footsteps, a door arpeggio and a whoosh on the transition. The toggle is remembered.
- **Motion.** Short and functional:
  - the name scrambles into place once on load;
  - a tab switch fades in over 0.35 s with a 6 px rise;
  - rows shift 8–10 px on hover;
  - sources stagger in at 140 ms;
  - the street opens with a pixel dissolve, mono to colour.

  Everything stops under `prefers-reduced-motion`.

## 9. Things we don't do

These read as generated, and the site avoids them:
- pill badges with a coloured status dot ("● Live", "● Online");
- rows of tag pills, on work or on life pages;
- grids of boxed metrics with non-numbers as values ("End to end / built");
- gradient text, glows behind cards, glossy blobs and purple-to-blue gradients;
- emoji as section icons;
- text placed straight on a busy background;
- nested bordered cards;
- placeholder years or invented numbers. When a fact is missing, the slot says so.

## 10. Accessibility and responsiveness

- **Focus and keyboard.** Every interactive element has a visible focus ring (2 px `--acc`, 2 px offset). The street has a text index and full keyboard control.
- **Small screens.** Under 860 px, every two-column layout stacks, the top nav collapses, and the Ask window grows to fit its content.
- **Readable text.** No text below 11 px. Body text stays at 15–16 px.
- **Reduced motion.** The background holds still, scrambles and bursts are skipped, and the street still works.
