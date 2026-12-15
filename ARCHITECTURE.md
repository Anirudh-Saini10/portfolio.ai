# Architecture: Portfolio.AI v2

Status: v4, 15 Dec 2026. The prototype is now the real Next.js 16 site (section 12). The look and feel is in `DESIGN.md`.

Content source: the technical resume of October 2026 (`Aniruddha_Saini_Resume (2).pdf`) replaces the old one everywhere: experience, projects, skills, certificates and the RAG notes. The business resume is not used on the site.

## 1. The idea in one paragraph

The site has two sides.

The **main site** is calm, monochrome and fast. A recruiter can read it in two minutes, ask the AI twin a question, and leave with the resume. From the main site you can also go to the **Off the clock** pages (what I love, music, cinema) and to my **newspaper**.

A **"Take a walk"** button flips the whole site to the **street**: a vibrant 2D pixel street you walk along with the keyboard. Since Dec 2026 (prototype `street.js`) it has parallax hills and a far city, neon signs with glow, trees, lamps with light pools, a wet road that mirrors the street, passing cars, people walking, birds, a cat on my roof, a minimap, Shift to run, and live data on the buildings: the Exam Hall camera tracks you, the record store scrolls the Spotify track, the cinema marquee shows what I'm watching. All street text uses the same 3×5 pixel font as Exam Hall, because Tiny5 never renders pixel-aligned on canvas. Its left half is work (the two games, the AI twin, Optimist, certifications, contact). Its right half is life (newsstand, my house, record store, cinema, stadium).

The street is another way to see the same content, not extra content. Everything on it is also on the main site.

The main site keeps the old portfolio's navigation flow. The street borrows Denel's "flip to another side of me" idea, but here the other side is playable.

## 2. Routes

| Route | What it is | Rendering |
|---|---|---|
| `/` | Main site, one long scroll | Static, with client islands only where needed |
| `/life` | Off the clock: football, music, cinema, tech, gym and other sports | Static |
| `/life/music` | Spotify page | Server component, revalidates every 6 h; now playing is a client island |
| `/life/cinema` | DWASP ratings, top fives, awards, search | Server component, revalidates hourly; search runs on the client |
| `/newspaper` | Aniruddha's Newspaper: mostly AI, plus the biggest phone and audio launches | Server component, revalidated when a new edition is written |
| `/street` | The street (pixel world) | Same static shell; `public/site/street.js` draws it |
| `/play/proctorvision` | ProctorVision game (webcam, over-the-shoulder view) | Client-only, loads models on demand |
| `/api/now-playing` | Spotify now playing | Route handler, Node runtime |
| `/api/cron/newspaper` | Writes a new edition when a new source video is out | Route handler, called by Vercel Cron |
| `/api/cron/cinema` | Fills in TMDB details for newly rated titles | Route handler, called by Vercel Cron |
| `/api/speak` | Kokoro TTS, unchanged | Existing route handler |
| `/api/guestbook` | The wall: GET recent notes, POST a note (filtered, rate-limited) | Route handler, Supabase via the service key |
| `/api/music` | Spotify top lists and playlists for `/life/music` | Route handler |

Windows on the street (Twin, Optimist, Certs, Contact) open as overlays on `/street` and set a hash such as `/street#optimist`. That makes them linkable, and the back button closes them.

Life buildings don't open full windows. They show a short preview with a button that leaves the street, with the transition, and goes to the matching `/life/*` or `/newspaper` page.

## 3. Navigation flow

```
              ┌──────────────────────────────── /  (main site) ─────────────────────────────────┐
 top bar:     │ name · Work · Ask · Off the clock · Newspaper · Contact · Sound · Resume · Take a walk │
 scroll:      │ Hero (name, role line, now playing, stats, Ask + Contact me)                     │
              │ Ask: the AI twin window, with visible sources (fits one screen)                  │
              │ Work: tabs  Startup · Experience · Projects · Certifications · Stack             │
              │ Off the clock: a doorway → Music · Cinema · The rest of me · walk there          │
              │ Contact, Footer                                                                  │
              └───────┬────────────────────────────────┬────────────────────────────────────────┘
                      │ doorway / nav                   │ "Take a walk" (button, or W)
                      ▼                                 ▼ pixel-dissolve, mono → colour
        /life ─┬─ /life/music             ┌──────────── /street ─────────────────────────────────┐
               └─ /life/cinema            │ WORK:  Exam Hall · Twin · Litify · Optimist · Certs · │
        /newspaper                        │        Post Office      ⟵ signpost ⟶                  │
                                          │ LIFE:  Newsstand · My House · Record Store · Cinema · │
                                          │        Stadium                                        │
                                          │ ← → walk · E enter · Esc close · I index · B back     │
                                          └──────────────────────────────────────────────────────┘
```

Rules:

- **One home per page, several doors.** Each page has exactly one home, and other places only link to it.
  - **The rule.** Off the clock lives at `/life`, which links on to `/life/music` and `/life/cinema`. Nothing else repeats its content.
  - **Main site.** A small doorway section links to Music, Cinema and `/life`, so visitors still find music and cinema from the home page.
  - **Street.** My House leads to `/life`. The Record Store and the Cinema next door lead to their pages.
  - **`/life` links back.** "Walk there instead" drops you on the street in front of My House.
- **Every street destination is also reachable from the main site.** "Play" links in Work go to `/play/*`. Nobody has to walk to see anything.
- **The top bar is the same everywhere outside the street.** On light pages (`/life`, `/newspaper`) it switches to dark ink.
- **The street never traps you.** A "Back to the normal site" button is always visible, and `B` does the same.
- **The street remembers.** Your x-position is kept in `sessionStorage`, so coming back from a page or a game drops you in front of its door. Links can also start you at a given building (`/street?at=house`).
- **The street has a text index** (`I`). It lists every destination as a plain link, for screen readers and for anyone who doesn't want to walk.
- **Mobile.** On-screen ◀ ▶ and E buttons, and tapping a building walks the character there.

### Buildings

| Building | Opens | Content source |
|---|---|---|
| Exam Hall | `/play/proctorvision` | Game (section 9) |
| Ask the Twin | `#twin` window, same chat core as the main site | Backend `/ask` |
| Litify Shop | `#litify` window: the store, its screenshot, what I did | `lib/content/experience.ts` |
| Optimist Depot | `#optimist` window: Pulse, its numbers, what I built | `lib/content/experience.ts` |
| Hall of Certs | `#certs` window, a wall of framed certificates with links | `lib/content/certifications.ts` |
| Post Office | `#contact` window, same form as the main site | EmailJS |
| Newsstand | Preview of the lead story, then `/newspaper` | Supabase `newspaper_editions` |
| My House | Off the clock preview, then `/life` | `lib/content/life.ts` |
| Record Store | Now playing and today's playlist, then `/life/music` | Spotify |
| Cinema | Best film and best series, then `/life/cinema` | Supabase `cinema_ratings` |
| Stadium | Football and other sports, then `/life` | `lib/content/life.ts` |

The street itself (map, art, windows, the house interior) is the next thing to design. This table only fixes what each building links to.

## 4. Main site sections

| Section | Kept from old site | Changed |
|---|---|---|
| Top bar | Name, Resume download | Adds Off the clock, Newspaper, the Sound toggle and Take a walk. No fake `SYS_READY` clock. Resume downloads the new technical resume. |
| Hero | Pixel-type name, one line, stats, CTAs, socials | A role line under the name: "Full-stack developer · AI automation engineer · Gurgaon". The description comes from the new resume's summary, with no company names: "I build production systems end to end, from real-time data pipelines to LLM-integrated interfaces. Along the way I've shipped AI products in computer vision, RAG and LLM apps." Stats on one line: 4 AI products live, Dean's List, B.Tech CSE (AI/ML) 2027. Rule: no company numbers (such as 7,700+ ACs) in the hero; they first appear in Work → Experience. Two buttons: **Ask my AI twin** and **Contact me**. Spotify now-playing card. |
| Ask | Chat console, suggested questions, "hear it", `portfolio:ask` events | One window that fits on one screen with its heading, sized `clamp(460px, 100vh − 230px, 640px)`. Thread on the left, which scrolls inside the window. The suggested questions are one scrolling row above the input. A **Sources rail** on the right shows each retrieved note with its similarity bar and excerpt. |
| Work | Five tabs, same order, with counts | A tab bar, then solid panels. Everything inside a tab is visible without clicking. Details below. |
| Off the clock | — (new) | A doorway, not a copy: one line, three links (Music, Cinema, The rest of me) and "walk there". |
| Contact, Footer | EmailJS form, copy email, socials | Restyled on a solid panel. Copy says full-time roles, from the resume. |

**Work, tab by tab.**
- **My startup (Litify).** The Litify logo, role and dates, the pitch, a description from the resume, the stack, then a browser-framed screenshot of the live store and a "What I did" list. Litify's yellow is the accent inside this panel.
- **Experience (Optimist, Pulse).** The role, dates and place, what Pulse is, and the stack. Beside it, an illustration of the fleet: one square per AC, with the ones in customer homes lit, clearly labelled as an illustration. Then four numbers (7,700+ ACs, 3.6M+ readings, about 11 s to score the fleet, 250+ tests) and "What I built" from the resume.
- **Projects.**
  - **ProctorVision, featured.** It uses its own identity: the shield mark, "ProctorVision v0.1" and its blue. It has the "what it sees" preview and a live telemetry strip like its own dashboard (gaze, head yaw, risk, fps, waveform).
  - **The grid.** Portfolio.AI, ATSense, SpamSentry and PetPal, two by two. **Cadence is removed.**
- **Certifications.** Grouped rows: machine learning, deep learning, generative AI and RAG, algorithms, and awards. Each row shows the title, the issuer and any distinction (Elite, Silver Medal), plus a **View** link to the real certificate. There are no completion dates, filter pills or status dots.
- **Tech stack.** The resume's groups: languages, frontend, backend, data and infra, testing, AI engineering, and ML and deep learning. Tools get logo tiles (Simple Icons); a tool without a logo gets a dot-matrix monogram. Concepts without logos (function calling, LoRA, CNNs) sit in a plain line under each group.

**No template tells.** No pill badges with status dots, no tag pills, and no grids of boxed metrics with fluff labels. Status and category are plain text separated by "·". Stacks are a plain line separated by "/". Real numbers are set in the dot-matrix font.

**The background runs behind the whole main site; content sits in solid windows.**
- **Behind everything.** The dithered background and its cursor glow run on every section, not just the hero. Below the hero they drop to about 60% intensity.
- **Solid windows.** Everything you read sits on solid panels (`#121211`): the Ask window, the Work tab bar and panels, the Off the clock doorway and the contact panel.
- **Quiet zones.** Text that sits directly on the background (section headings, the role line, the hero lead and stats, the footer) gets a quiet zone: the pattern fades to about 12% under it, with a soft 34 px edge. The pattern flows around the words instead of through them.
- **Performance.** About 30 fps, at quarter resolution, paused when the tab is hidden or a page is open.

Remove:
- `CursorSpotlight`, the marquee, the glow blobs and the grid background.
- The components nothing imports: `BuildingNow`, `CoreProjects`, `FeaturedProject`, `StartupSpotlight`, `Certifications`.
- `CustomCursor`, replaced by the CSS cursor in section 11.
- `SoundProvider`, replaced by `lib/sound.ts` in section 11.

## 5. Off the clock (`/life`)

- **Content.** Static content in `lib/content/life.ts`, written in a calm, humble voice: things he enjoys and keeps working at. There are no tag pills. The football, music, cinema and tech descriptions are Aniruddha's own text (Dec 2026), used as written, with only typos fixed. Five rows:
  1. **Football.** He loves playing it most of all. Messi and Eden Hazard are his favourite players, and he plays wanting to play a bit like them. He watches because he loves the game. No "idol" language.
  2. **Music.** He plays piano and listens to just about anything. One simple line: there's a playlist for most moods. No band, no explanation of how the playlists are sorted → `/life/music`
  3. **Cinema.** He's picky and only watches what's worth it. DWASP is a rating system he made that anyone can use, not "a system for myself". Breaking Bad and Interstellar → `/life/cinema`
  4. **Tech.** An avid tech enthusiast. AI gets most of his attention (new models, what they can suddenly do, where it's heading), and he loves the creative side of tech: new phones, earbuds, VR headsets → `/newspaper`
  5. **Gym, and other sports.** He lifts, and can hold his own in most sports: cricket, table tennis, badminton, squash, basketball, pool.
- **"Walk there instead."** It links to the street, in front of My House.
- **Photo.**
  - **The image.** One portrait, turned into a 1-bit dithered image at build time (a `sharp` script), so it matches the site.
  - **Hover.** Hovering swaps in the colour original.
  - **Status.** A photo is still needed.
- **The twin learns this too.** `life.ts`, the music moods and the cinema top fives are ingested into the RAG, so the AI twin can answer "what's his favourite series?"

## 6. Spotify (now playing, Music page, Record Store)

```
NowPlaying island ──poll 30 s, paused while the tab is hidden──▶ GET /api/now-playing
/life/music (server component, revalidate 6 h) ──────────────────▶ lib/spotify.ts
                                                                        │
          refresh token ─▶ accounts.spotify.com/api/token (access token cached ~55 min)
          now playing:   /v1/me/player/currently-playing   (204 → /v1/me/player/recently-played?limit=1)
          top artists:   /v1/me/top/artists?time_range=short_term&limit=5     (about the last 4 weeks)
          top tracks:    /v1/me/top/tracks?time_range=short_term&limit=5
          playlists:     /v1/playlists/{id} for each ID in the mood map (cover, track count, url)
          all-time five: artist IDs preset in lib/content/music.ts → /v1/artists?ids=… for images
```

- **Connected (14 Dec 2026).** App "Portfolio.AI" on the Personal tier, owned by the Premium account. Keys are in `frontend/.env.local` (ignored by git). **Not yet in Vercel**: add them when the new site deploys. Tested live: now playing, top artists and tracks, 39 playlists, playlist of the day.
- **Built (Dec 2026).** `lib/spotify.ts`, `lib/content/music.ts`, `GET /api/now-playing`, `GET /api/music`, and two one-time scripts in `frontend/scripts/`. Both routes return `offline: true` until the keys are set.
- **One-time setup.**
  - Create a Spotify developer app. New apps start on the **Personal tier** (formerly Development Mode): the owner needs **Spotify Premium**, and the app stops working if Premium lapses.
  - Redirect URI: exactly `http://127.0.0.1:8888/callback`. Spotify no longer accepts `localhost`.
  - Put `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in `frontend/.env.local`, then run `node scripts/spotify-token.mjs`. It does the Authorization Code flow with scopes `user-read-currently-playing user-read-recently-played user-top-read` and prints a refresh token.
  - Playlist IDs come from the links on the public profile (open.spotify.com/playlist/<id>). `GET /me/playlists` now needs `playlist-read-private`, which the site never asks for. `node scripts/spotify-playlists.mjs` checks every ID in `music.ts`: that it exists, is public, and still has the same name.
  - Store `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` and `SPOTIFY_REFRESH_TOKEN` in Vercel.
  - Secrets never reach the browser.
- **API changes to respect (Feb and Dec 2026 changelogs).** `GET /playlists/{id}` now calls its track container `items` instead of `tracks` (the code accepts either). `GET /users/{id}/playlists` is gone; use `GET /me/playlists`. Artist `followers` and `popularity` are gone, so the page doesn't show them.
- **Only public playlists, by mood.**
  - **No folder API.** Spotify's Web API doesn't expose playlist folders, so the mood folders live in `lib/content/music.ts`: each mood's name, colour and playlist IDs, in order.
  - **Two locks against leaks.** A playlist appears only if it is in that map **and** Spotify reports it as `public`.
  - **No private scope.** The token is created without `playlist-read-private`, so private playlists can't be read even by mistake.
  - **Excluded:**
    - every LateNights playlist;
    - the whole Extras and Tribute Archive folder;
    - everything marked "personal": FavArtists, PEAK PUNJABI, Shakespeare Music and Prarthana;
    - HeaveN (LN.0), which is the same playlist as LateNights 0.
  - **Not on the public profile, so left out until they are:** DanceRnBRap, GRP2.Preset, Dancehall, BRP.Preset, Hindi Peak, HindiHipHop. PEAK PUNJABI, Shakespeare Music and Prarthana are public on the profile but stay off the site as personal. "Current shit filtration" is public and not in the map.
  - **What's left.** 39 playlists shown, out of 45 in the map, in 9 moods: Emotion (Nostalgic Melancholy), hard/heat/rock, Groove N Dance, Midnight Drive, FeelGood / Chill, ABEKANI, Introspect/Luxe, Hindi, Heaven.
- **What the client receives.** Only normalized objects, never raw Spotify JSON.
  - Track: `{ isPlaying, title, artist, artUrl, trackUrl, progressMs, durationMs, playedAt }`
  - Artist: `{ name, imageUrl, url }`
  - Playlist: `{ name, sound, mood, imageUrl, url, trackCount }`, where `sound` is the short description from the map, such as "Nighttime R&B"
- **Playlist of the day.** Chosen with `hash(date in IST) % publicPlaylists.length`. Every visitor sees the same one that day, and it changes at midnight IST. No database needed.
- **Music page copy.** One line: "What I've been listening to lately, live from my Spotify, and a playlist for most moods." The playlists section is "My playlists": a row of mood tabs (name and count) plus an "All playlists" tab, and under it the selected playlists as cover cards. Covers are tinted from the mood's colour until real Spotify covers load.
- **Caching.** Now playing is sent with `s-maxage=15, stale-while-revalidate=30`. The Music page is static and rebuilt every 6 hours. Spotify sees only a handful of calls an hour, however many visitors come.
- **Failure.** Any Spotify error gives `offline: true`. Cards then show "Nothing playing right now", and the lists show the preset all-time five. The page never breaks.
- **Limits.**
  - **No audio previews.** Spotify no longer gives new apps 30-second preview URLs, so the page links out instead.
  - **Embedded player (optional).** An official Spotify embed can play today's playlist.
  - **Developer terms.** Spotify keeps tightening its developer-mode rules. Check them when you create the app. Only your own account authorizes, which is the simplest case.

## 7. Cinema (`/life/cinema`)

```
Supabase table cinema_ratings (public read via RLS, write only with the service key)
  id, title, kind ('film'|'series'), year, genre (his own label, e.g. 'Crime thriller'),
  score numeric(3,1), watched_on, top_rank (1–5 or null), note (optional one-liner),
  tmdb_id, poster_path, overview      ← filled in by /api/cron/cinema
```

- **The name.** It is **DWASP**. The full form, DWASP (E + GP), may appear small in brackets, and nowhere else.
- **How it's described.** DWASP is a rating system he made, meant for anyone to use, not a private habit. The page never explains the formula or its parts.
- **The formula stays private.** Only the final DWASP score is stored in this table. The sub-scores and the formula stay in your private note, or in a private column that isn't selected by public RLS.
- **Adding a rating.** Use the Supabase table editor, which works from a phone browser. The nightly cron fills in missing TMDB details (poster, year), and the page revalidates hourly.
- **First import (done, Dec 2026).** The note is now `frontend/lib/content/cinema.ts`: 91 watched titles, 86 of them rated (scores out of 10, kept exactly as written: 9.18 stays 9.18), his gold and silver medals, season notes ("Season 1"), three film quotes, and "Watching now". Titles he couldn't finish and his to-watch lists are left out. Unrated titles are listed as "Not rated yet" and never ranked. Arcane's score is the mean of its two seasons (8.8 and 6.4), with both shown. The Supabase table is optional until editing from a phone matters; the file can be the source until then.
- **Page sections.**
  - **Header.** The DWASP marquee, then:
    - a short description of the system;
    - titles rated;
    - average score.
  - **Top fives.** Top five films and top five series, by score. Ties keep the order of his notes. Each card is the real poster (rank and score on it, his quote over the bottom if there is one), with the title, year and genre, "Dir." or "Created by", and two leads underneath. Anime shows its creator only, no voice cast.
  - **Posters and people (Dec 2026).** Looked up once by title and year and saved as static data: `director`, `creator`, `cast` and `poster` in `cinema.ts`, and the image files in `public/cinema/posters/`. All of it comes from TMDB (`TMDB_READ_TOKEN`, local only, used at build time and never by the live site), with one poster source for films and series alike. Where TMDB leaves a director or creator empty, as it does for most anime, the earlier Wikipedia lookup fills it, and a short hand-fix list corrects billing order and blanks the cast of anthology shows. TMDB's terms require the credit "This site uses the TMDB API but is not endorsed or certified by TMDB" on the cinema page. A title with no poster falls back to the coloured gradient. Each table row has a small poster thumb and the director or creator line.
  - **The DWASP awards.** Hand-picked by him, in two columns, Films and Series, with joint winners where he named two or three. A single rated winner shows its score.
  - **Medals.** Gold and silver scores are coloured gold and silver in the table. No badges.
  - **Search.** The full list (a few hundred rows, about 30 KB) is sent once. Search by title, genre or year, filter by Films or Series, and sort by score.
- **Attribution.** TMDB requires its notice and logo on the page. Posters are shown alongside his own ratings, as a review site would.

## 8. Aniruddha's Newspaper (`/newspaper`)

Status: not built yet. `/newspaper` shows a "First edition, the presses are warming up" page and is out of the nav until the pipeline below exists.

```
Vercel Cron, daily 06:00 IST ──▶ GET /api/cron/newspaper  (header: Authorization: Bearer CRON_SECRET)
  1. Read the channel RSS feed: youtube.com/feeds/videos.xml?channel_id=<Matt Wolfe's ID>   (free, no key)
  2. YouTube Data API videos.list → drop Shorts (duration < 4 min)                          (YOUTUBE_API_KEY)
  3. Take the newest 2 long videos. For each one not already in the table:
       summarize with an LLM that can read the video directly (Gemini accepts a YouTube URL)
       → strict JSON { headline, dek, lead { body }, briefs [{ text }], stories [{ headline, body }] }
  4. Upsert into Supabase newspaper_editions (video_id, title, published_at, duration, thumbnail, content jsonb)
  5. Delete every row that isn't one of the 2 newest → always exactly two editions
  6. revalidatePath('/newspaper')
```

- **Editorial line.** The paper is mostly AI: new models, tools, agents and research. From the rest of tech it keeps only the major launches, mostly phones, earbuds and headphones (an "iPhone launched" story, not a minor update). The prompt orders stories AI first and caps non-AI items at two per edition.
- **Layout.** The newest video becomes the front page: lead story and "In brief". The previous video becomes "Earlier this week". The page reads as Aniruddha's own paper: no source boxes, thumbnails, timestamps or "written from" lines anywhere in the articles or the masthead.
- **Accuracy.** The prompt allows only claims made in the video. Anything the model isn't sure of is left out.
- **Credit.** One small line at the very bottom of the page (11 px, muted): "Sources: <this week's video> and <last week's>, Matt Wolfe on YouTube", each linking to its video. That is the only mention. The articles are short original summaries, never the transcript.
- **Fallback.** If direct video reading isn't available, get the transcript from a transcript API and summarize it with the DeepSeek model you already use through OpenRouter. YouTube's own captions API only works for the video's owner, and scraping captions from Vercel's IPs is unreliable.
- **Cost.** About two LLM calls a week. Check the provider's free-tier limits on video length before relying on them.

## 9. ProctorVision game (`/play/proctorvision`) — built Dec 2026

**Exam Hall.** You have 60 s and know 3 of the 10 answers. The topper sits on your right. Turning your head toward her copies answers, holding up a phone searches them, and a friend leaning into frame whispers one. ProctorVision watches through the webcam, and its live risk score is the teacher's suspicion: at 25 she lowers her newspaper and stares, at 50 she walks down the aisle (lowered from 70 in Dec 2026, so one phone plus almost anything else gets you caught) ("Caught", 0 marks). The round ends with a session report modelled on ProctorVision's PDF: verdict, marks, peak risk, the violation log, and a plain explanation of which rule caught you or which gap you slipped through (glances under 35°, or shorter than the 1.5 s dwell). Copying starts at 20°, below the 35° threshold on purpose, so the blind spot is there to be found.

Camera view **B, over the shoulder**: a 320×180 pixel-art canvas, scaled up crisp. Everything runs in the visitor's browser: no backend calls, and video never leaves the device.

```
getUserMedia (640×480)
  └─▶ main thread, each animation frame
        ├─ MediaPipe FaceLandmarker (tasks-vision 1.4.0, GPU delegate → CPU fallback, VIDEO mode, numFaces 2)
        │     facialTransformationMatrix (column-major) → yaw / pitch / roll → EMA α 0.3 → minus calibration baseline
        │     ├─ |yaw| > 35° or |pitch| > 30° held 1.5 s → head_pose        (ProctorVision's values)
        │     ├─ no face for 2 s → face_absence;  2 faces for 4 frames → multiple_faces
        │     └─ drives the student's head in the scene
        └─ every 330 ms: EfficientDet-Lite0 int8 (MediaPipe ObjectDetector, CPU, allowlist "cell phone")
              score ≥ 0.30 → phone_detected
                                    │
        lib/proctor/risk.ts — port of violation_logger.py: Σ weight · 0.5^(age / 12 s), clamp 0–100,
        3 s cooldown per type, 0.30 confidence floor; weights phone 45, multiple_faces 50, face_absence 35, head_pose 10
                                    │
        lib/proctor/game.ts — the rules above;  components/proctor/scene.ts — the drawing
```

- **Files.** `app/play/proctorvision/page.tsx`, `components/proctor/{ProctorGame.tsx,scene.ts}`, `lib/proctor/{pose,risk,game,vision}.ts`. Only the type of `@mediapipe/tasks-vision` is imported statically; the library loads when Play is pressed.
- **Models and runtime.** The WASM runtime comes from jsDelivr, pinned to the package version (`VERSION` in `vision.ts`, keep it in step with `package.json`). The two models come from Google's official `mediapipe-models` bucket: face 3.8 MB, phone 4.6 MB, both cached by the browser.
- **Licence decision: EfficientDet-Lite0 (Apache-2.0), not YOLOv8n.** YOLOv8's AGPL weights can't sensibly be shipped to every visitor's browser. The report says so plainly: the head-pose rules and the scoring are ProctorVision's; the phone detector is a browser-licensed stand-in.
- **Phone detector on the CPU.** On the same test frames the int8 model scored the phone 0.52 on the CPU delegate and 0.25 on the GPU delegate, under the 0.30 threshold. At three runs a second the CPU cost is small.
- **Calibration.** 3 s ("sit normally and look at your screen"), and it waits for at least 20 face frames instead of ProctorVision's silent fall-back to zero.
- **Camera only.** The mouse mode was removed in Dec 2026. Without a camera, or with permission denied, the intro shows why and how to fix it.
- **Graphics (Dec 2026).** Pixel-crisp ellipses instead of anti-aliased ones, outlines and window-side shading on people, ceiling strip lights, sun shafts with dust, perspective parquet, a poster and chalk tray, the teacher in glasses with a mug that steams, your arms and pencil on the desk, and ProctorVision's camera sweeping a visible view cone that turns red and locks onto you once the risk passes 25.
- **Checked** in headless Chrome with a fake webcam built from photos: head pose sign checked against faces turned a known way, the phone fires at 55% twice for a risk of 83 (ProctorVision's own comment says two flashes land "around 80"), and face absence fires on empty frames. A real webcam still needs one test by hand, especially the left/right direction.
- **Still to fix in ProctorVision itself** (not the game): gaze is never logged; the backup "more than one person" check can never fire; the resume and knowledge base say MAR 0.4 while the code uses 0.26.

## 10. Litify game (scrapped)

A 30-day ad-budget bandit game against a Thompson-sampling "ghost shopkeeper" was built and played in Dec 2026, then scrapped: it read as gambling and didn't land. The Litify Shop on the street opens the Litify panel instead. Section number kept so the references below stay stable.

## 11. Cursor and sound

**Cursor.**
- **How it's drawn.** A pixel arrow made with CSS `cursor: url(svg) 1 1, auto`, built from a 12×16 pixel grid at 2× scale.
- **Variants.** On the main site and pages it's off-white with a black outline, and orange over anything clickable. On the street it's yellow, or teal over anything clickable.
- **Why CSS.** Because it's CSS, not a JavaScript-follow element, it has zero lag and keeps the native cursor's speed and accessibility. Text inputs keep the normal I-beam, and touch devices are unaffected.
- **Click burst.** Clicking fires a tiny 8-pixel burst, a small DOM effect that is skipped under `prefers-reduced-motion`.

**Sound.** `lib/sound.ts` makes every sound with the Web Audio API, so there are no audio files to download.

| Event | Main site and pages | Street |
|---|---|---|
| Click on anything interactive | Soft mechanical tick (filtered noise and a falling sine, about 45 ms) | Square-wave blip |
| Hover over a row, nav, tab or poster | Barely audible 18 ms tick | — |
| Typing in the ask box | Faint key tick | — |
| Take a walk / back transition | Noise whoosh | Noise whoosh |
| Enter a building / close a window | — | Rising and falling four-note arpeggio |
| Walking | — | Soft footstep every 0.3 s |

- **On by default**, quiet, with a Sound toggle in the top bar that is remembered in `localStorage`.
- The audio context starts on the first click, as browsers require, so nothing ever plays on load.
- There is no background music.

## 12. Front-end structure

Since 15 Dec 2026 the prototype ships as-is inside Next.js 16 (Turbopack, React 19). The planned React component tree below was dropped: the vanilla prototype was already finished and fast, and rewriting it would have bought nothing a visitor can see.

```
frontend/
  app/
    layout.tsx                       root: metadata, <body suppressHydrationWarning>
    (site)/layout.tsx                site.css + Google Fonts
    (site)/page.tsx  life/  life/music/  life/cinema/  newspaper/  street/   each renders <Site/>, force-static
    play/layout.tsx  play/proctorvision/page.tsx      the game keeps Tailwind + globals.css
    api/guestbook  api/music  api/now-playing  api/speak
  components/
    site/Site.tsx          server: reads site/markup.html, inlines BOOT + config JSON
    site/SiteScripts.tsx   client: loads /site/street.js then /site/app.js once
    site/Ghosts.tsx        client: visitor ghosts over Supabase Realtime
    proctor/               the ProctorVision game
  site/markup.html  site/site.css    the whole site's markup and CSS (one copy for every route)
  public/site/street.js  public/site/app.js   street engine and site logic (routing, twin, music, wall, mail)
  public/me/portrait.jpg  public/me/portrait-dither.png   (made by scripts/dither-portrait.py)
  public/brand/litify-logo.webp  public/brand/litify-store.webp
  public/Aniruddha_Saini_Resume.pdf  the October 2026 technical resume
```

- **One shell, many routes.** Every route serves the same HTML. A tiny inline BOOT script shows the right page before first paint, so `/life` never flashes the home page. `app.js` then routes with `history.pushState` and intercepts same-site links.
- **Config.** `Site.tsx` writes `NEXT_PUBLIC_API_URL`, the EmailJS ids and the Supabase public keys into a JSON script tag that `app.js` and `Ghosts.tsx` read.
- **Twin.** The real backend first, with a "waking the twin up" note after 6 s; saved answers only if it is down.
- **Contact.** EmailJS REST when configured, otherwise a mailto link.

### The live street

- **Time of day.** The street follows the clock in India (IST). A palette is interpolated through dawn, day, golden hour, the synthwave dusk and night. Lit windows, lamps, neon and headlights are drawn in an unshaded pass, so they glow at night and switch off by day. Every shop has opening hours and shows a CLOSED plate outside them; the house sleeps from 1 to 7 am; the stadium only plays 5 to 11 pm. `?hour=2` forces a time for testing.
- **Visitor ghosts.** Each visitor on `/street` broadcasts position on the Supabase Realtime channel `street` (presence handles leaving). Others appear as translucent walkers with a marker on the minimap and an "N other visitors" line. Without Supabase it falls back to `BroadcastChannel`, which only links tabs in one browser.
- **The wall.** A guestbook in the post office window (and under the contact form). Notes are 2–140 characters with a name up to 24; links, a profanity list and a honeypot are rejected; each IP hash gets 2 notes per 10 minutes and 6 per day. Up to six notes are pinned on the post office corkboard. Table: `supabase/guestbook.sql` (RLS on, no policies, so only the server key can touch it).

## 13. Backend and data

- **FastAPI on HF Spaces.** Unchanged, apart from returning a ~160-character `content` excerpt with each source.
- **Supabase.** `guestbook` exists now (`supabase/guestbook.sql`). Two more tables are planned: `newspaper_editions` and `cinema_ratings`, both public-read through RLS. Writes go only through the service key, used by the cron routes and the import script.
- **New Vercel env vars:**
  - `SPOTIFY_*` (three)
  - `YOUTUBE_API_KEY`
  - `GEMINI_API_KEY`, or the transcript fallback's key
  - `TMDB_API_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (server only), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, optional `GUESTBOOK_SALT`
  - `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`, `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`
  - `CRON_SECRET`
- **Re-seed the RAG.**
  - **From the new resume.** Pulse at Optimist, Litify as a room-décor store, the projects without Cadence, the certificates with links, and the skills.
  - **Earlier fixes.** LinkedIn, MAR, Kokoro.
  - **New sources.** `life.ts`, the music moods and the cinema top fives.
  - **More documents (proposed, pending your pick).**
    - One deep-dive note per project: the problem, the architecture, the decisions and what broke.
    - A Pulse case study kept at resume-level detail and cleared with Optimist.
    - A Litify founder note.
    - A recruiter FAQ: roles wanted, location, availability, and how to reach you.
    - A "how I work" note.
    - Education and coursework.
    - Your GitHub READMEs.
    - Any posts or talks you've written.

## 14. Build order

1. **Design system and main site:** live background with quiet zones, cursor, sound, the Ask window with sources, and Work from the new resume.
2. **Spotify:** now playing, then the Music page with moods.
3. **Off the clock and Cinema:** the ratings import and the TMDB cron.
4. **Newspaper:** the cron pipeline and the page.
5. **Street:** built, with time of day, visitor ghosts and the wall (Dec 2026).
6. **ProctorVision game.** Built and play-tested (Dec 2026), linked from the Exam Hall shop on the street.
7. ~~Litify game~~ scrapped (section 10).
8. **Port to Next.js 16:** done (15 Dec 2026).

Each step ships on its own.

## 15. What I need from you

- Whether to make DanceRnBRap, GRP2.Preset, Dancehall, BRP.Preset, Hindi Peak and HindiHipHop public, so they show on the site.

## 16. Open decisions

- **Button name.** "Take a walk" is in the prototype. The alternatives are "Street view", "Walk the street" and "Go outside".
- **Phone detector.** YOLOv8 (AGPL) vs EfficientDet-Lite0 (Apache-2.0).
- **Newspaper summarizer.** Direct video reading (Gemini) vs transcript plus DeepSeek.
- **Art.** Sprites must be original. Draw them, commission them, or use a CC0 pack.
