# Track POLISH report, job 1: the game's own fonts, one palette and the splash (queue item 55, Q2 and Q3)

Brief: `docs/art-round/polish-1.md`; shared rules: `docs/art-round/COMMON.md`. The audit behind it:
`docs/design-history/item55-ai-tells-audit.md` (T-U1, T-U2, T-U3, T-U4).

## State (kept current; read this first after a restart)

- Started 2026-12-15 09:22 UTC on `polish` = `main-ipy06f` c05a3fd, worktree `S/wt-polish`, ports 8206-8208, scratch
  `S/polish/` (not committed). `S` = `/tmp/claude-0/s/448263306536/scratchpad`.
- Servers (stop by PID only): the worktree on 8206 (`tools/art/serveTree.mjs`), the before tree
  (`S/polish/before-tree`, a `git archive` of c05a3fd with `public` and `node_modules` linked) on 8207, later the final
  build (`S/polish/tools/static.mjs`) on 8207 for the e2e specs, and the side-by-side builds for the first-paint runs
  (`S/polish/tools/static2.mjs`) on 8208.
- Tools in scratch: `S/polish/venv` (fonttools, brotli, uharfbuzz, pillow; a scratch venv, nothing installed in the
  project), `S/polish/cap.mjs` (before/after captures), `S/polish/tools/boot.mjs` (first paint A/B),
  `boot-multi.mjs` (the variant diagnosis), `build.mjs` and `static.mjs` (production builds served without copying `public/`).
- The orchestrator chose pair A (Lilita One + Signika) at 09:41 UTC: Lilita only for titles, buttons, numbers and
  banners; body, labels and long card text in Signika.
- **Job 1 done 12:45 UTC.** The orchestrator accepted "no font preload" and kept the logo's drop shadows.
- **Job 2** (from 19:50 UTC, on `main-ipy06f` 98481c4, fast-forwarded): the orchestrator approved both requests (the
  last violet surfaces, the narrator's subtitles in the text face); a stroked-text bug from job 1 was found and fixed
  on the way (section 6). Before/after: the before tree (`S/polish/before2-tree`, a `git archive` of 98481c4 with its
  own `public/fonts`) on 8206, the worktree on 8207; captures `S/polish/cap2.mjs`, shots in `S/polish/shots2/`.
  **Job 2 done 21:10 UTC**; servers stopped by PID.
- **Job 3** (2026-12-21, after the machine's reboot; on `main-ipy06f` ec1f521, fast-forwarded): CI's ui-budget clip
  of the Home header's profile name, fixed in 9dd7992; the whole spec passes (section 7). Done 11:25 UTC.

## 1. Fonts (T-U1)

**Faces.** Board: `S/polish/board/font-pairs.png` (three pairs in the game's own context). Chosen: pair A.

- **Ageborn Display** = Lilita One 1.002 (Juan Montoreano, OFL): chunky and rounded like the toon renders, warm, and
  compact, so "Longbowman" and the button labels fit the 844 x 390 tiles without wrapping or squeezing (B and C wrapped
  them). Titles, buttons, numbers, banners, the evolve banner, the battle's floating numbers, the capsule show's words,
  and the logo (as paths).
- **Ageborn Text** = Signika 2.003 (Anna Giedryś, OFL), weights 400-700: a wayfinding face with a large x-height and open
  shapes, readable at 11-16 px on dark slate; its figures are tabular by default, so counters never jiggle. Body,
  labels, captions, long card text and counters.

**Shipping.** `public/fonts/ageborn-display.woff2` (10,248 bytes) and `ageborn-text.woff2` (40,996 bytes): subset to
Basic Latin, Latin-1 (æ ø å) and the punctuation the strings use, hinting dropped, WOFF2; Signika keeps its weight axis
(400-700) with the grade axis at 0, and Lilita's digits get one width (610 units, each centred) so counters in the
display face never jiggle. Lilita One carries a Reserved Font Name, so both subsets are renamed inside
("Ageborn Display", "Ageborn Text"); copyright and licence records kept, `OFL-LilitaOne.txt`, `OFL-Signika.txt` and
`SOURCES.txt` next to them. Rebuild: `tools/fonts/make_fonts.py` (sources in its docstring), byte for byte.

**Wiring.** `src/ui/theme.css`: two `@font-face` rules (`font-display: swap`; the static display face declares
`font-weight: 100 900` so no weight is ever faked), `--ui-font-display` and `--ui-font-text` point at them, buttons and
panel, modal and sheet titles use the display face. `src/core/fonts.ts` holds the same table for canvas text.

**No preload (a deliberate break from the brief).** The brief asked for a preload of the display face. Measured, any
font preload costs the splash its first paint: Chrome holds the first paint while a preloaded font is in flight, and
the display face alone costs as much as both (section 4). The splash is art and paths, so the first screen needs no
font; the faces are fetched at boot by the canvas font loader (it sits in the boot chunk), about 1.2 s before the first
screen draws at CPU 4x, so the title still opens in our faces.

**Canvas.** The battle numbers (a bitmap font, glyphs drawn once), the mount label, the power targeting words and the
capsule show's labels name the display face. `src/render/canvasFonts.ts` loads the faces through the CSS Font Loading
API as soon as the boot code loads (the same files `theme.css` declares, so the menus share the download) and redraws
any text made before they were in; the numbers' warm-up waits for the face, so the battle never bakes a system font
into the number glyphs. The capsule package (which may not import `render`) does the same in `src/capsule/fx.ts`.

**Logo.** `tools/fonts/wordmark.py` shapes "AGEBORN" in Lilita One with its kerning, a little tracking and a gentle arch
over the middle letters, and writes one path (`src/ui/components/wordmarkPaths.ts`). `Wordmark.tsx` draws it (outline,
cast shadow, ramp, top band, shine), so the logo is the same on every device and before any font loads.

**Test.** `tests/integrity/fonts.test.ts`: every `--ui-font-*` token names a face declared in `theme.css`; every
`@font-face` loads a WOFF2 that exists in `public/` with `font-display: swap` and matches `src/core/fonts.ts`; `index.html`
preloads only what the table marks (nothing) and the boot loader fetches the faces; the OFL texts are there; canvas
code names no font stack of its own; the logo is paths (and, with the splash, the same path in `index.html`).

## 2. One palette (T-U3, T-U2)

**Epic** is our own amethyst `#B066D9` (text `#D08CE0`), replacing Tailwind's purple-500 `#A855F7`: 4.52:1 on surface-1,
3.84 on surface-2, 3.13 on surface-3 (graphics, 3:1); the text variant 6.69 / 5.68 / 4.63 (it now passes 4.5 on
surface-3 too, where the old one failed). ΔE2000 18.3 from the Aeon tier (13.2 before), 12.5 from the Aeon drum's
highlight (the capsule palette test's floor is 12), 24.2 from team blue, 25.2 from Common. Updated in `theme.css`, the
icons, the capsule palette and its test, the confetti, `docs/ui-plan.md` 3.2 and DESIGN A10.

**Slate.** Collection and Customize (`.col-panel` and its cards, now opaque slate), Customize's own panels, wheels,
stage plates, toggles and tabs, the War Council sheet, its picks, buttons and notes, the class-icon tip and legend, the
avatar discs, the locked art silhouettes, the rotate-device screen, the capsule room (backdrop, panels, badges, the
honesty line, the first-tier banner), the card backs and the neutral card windows. Violet stays only on Epic (plates,
gems, glows), the Dust currency, the Aeon tier and the Cosmic age's art.

## 3. The splash (T-U4, owner item 3)

`index.html`: on the game's slate, the logo lockup (the emblem and the lettering as paths, the same path as the
Wordmark), the emblem's hourglass running and turning over as the loading sign (2.8 s: the sand drains, then the glass
swings over with anticipation and overshoot; the loop is seamless because a full bulb looks the same either way up),
and three of the game's own troops (Stone Bonker, Medieval Footman, Future Pulse Trooper) in the player's blue,
marching on a strip of the game's own ground under a warm pool of light, each with a contact shadow. Their walk cycles
come from one WebP atlas (`public/splash/troops.webp`, 54.1 KB) and the strip from the tar pits ground
(`public/splash/road.webp`, 4.4 KB), both built by `tools/splash/build_troops.py` from the HD sheets; every cycle is
retimed from the sheets' own stride data to one ground speed (86.7 world units/s) and the strip scrolls at that speed,
so no foot slides. Three sizes by viewport height (phone landscape, desktop, tall). Static HTML and CSS, no script
before first paint, no words to translate; the troops' image is fetched at low priority, so the app's own requests go
first. The exit lifts the lockup a little and fades in 320 ms. Reduce motion shows it still (half-run sand, mid-stride
troops). `tests/integrity/fonts.test.ts` guards it: no script ahead of the splash, no text in it, small images that
exist, the logo path identical to the Wordmark's, and `animation: none` under Reduce motion.

## 4. Bytes and first paint

**Boot download** (production builds; gzip for HTML, JS and CSS, WOFF2 and WebP as served), the merge base
`main-ipy06f` b6f4d52 against this branch:

| | base | polish | change |
|---|---|---|---|
| index.html (gzip) | 2.4 KB | 5.3 KB | +2.9 KB (the splash's inline art and CSS) |
| initial JS (gzip) | 1,333.1 KB | 1,334.9 KB | +1.8 KB |
| CSS (gzip) | 112.4 KB | 112.5 KB | +0.1 KB |
| fonts (fetched at boot, not preloaded) | 0 | 50.0 KB | +50.0 KB (10.0 + 40.0) |
| splash images (troops at low priority, road) | 0 | 58.6 KB | +58.6 KB (54.1 + 4.4) |
| total | 1,447.9 KB | 1,561.4 KB | +113.5 KB (+7.8%) |

The JS and CSS barely move (+1.9 KB); the cost is the two faces and the splash art, neither of which holds the first
paint (the faces load once the boot code runs, the troops' image behind the app's requests).

**First paint** (production builds served side by side, a fresh page per load with warm caches, alternating order,
844 x 390, DPR 2, CPU 4x; medians; `S/polish/tools/boot.mjs`, `boot-multi.mjs`, raw numbers in `S/polish/out/`):

1. *First A/B, with both font preloads* (8 rounds, a busy machine): first paint 156 → 288 ms (+132, worse), first
   contentful paint 2,816 → 292 ms, splash out (the first screen drawn) 2,905 → 2,888 ms. Outside the brief's limit.
2. *Diagnosis* (7 variants of the polish build, 6 rounds each, a quiet machine):

   | variant | first paint | first contentful paint | faces in | first screen |
   |---|---|---|---|---|
   | base (the old splash) | 204 | 2,580 | - | 2,813 |
   | polish, both faces preloaded | 252 | 332 | 41 | 2,596 |
   | display face preloaded only | 252 | 344 | 358 | 2,665 |
   | no preload | **180** | 376 | 1,498 | 2,701 |
   | both preloaded, no drop shadows or mask | 264 | 416 | 57 | 2,693 |
   | no preload, no drop shadows or mask | 164 | 336 | 1,488 | 2,705 |
   | no preload, no splash art (bare slate) | 140 | 2,536 | 1,489 | 2,604 |

   The preloads are the cost (either one: +72 ms here); the splash's art costs about 40 ms over a bare slate (16 of
   it the drop shadows) and still paints before the old splash. Without a preload the faces arrive at 1.5 s, 1.2 s
   before the first screen draws. So the preloads went and the drop shadows stayed.
3. *Final A/B, no preload* (commit 5a9d69d's build, 8 rounds, a quiet machine): first paint 168 → 200 ms, first
   contentful paint 2,448 → 452 ms, first screen 2,549 → 2,800 ms, DCL 1,463 → 1,544 ms. The runs scatter by about
   ±50 ms in first paint and ±400 ms in the first screen (the same code size gave DCL outliers of 2.1 s in this run), so
   pooled over the two no-preload runs (14 rounds each): **first paint 168 → 184 ms** (on a par: −24 ms in one run,
   +32 in the other), **first contentful paint 2,448 → 380 ms** (the lockup is on screen about 2.1 s sooner, where the
   old splash showed no content until the title), first screen 2,659 → 2,706 ms, the faces in at 1,496 ms and the
   troops' image at 378 ms. If the orchestrator wants first paint strictly under the old one, the next lever is the
   two drop shadows (−16 ms in the diagnosis, inside the noise).

## 5. Before and after

Boards (before left, after right; 844 x 390 and 1280 x 720), all in `S/polish/`:

- `board/font-pairs.png`: the three font pairs in the game's own context (the board the orchestrator chose from).
- `boards/splash.png`: the old splash, the new one at five moments of its loop, under Reduce motion and at its exit.
- `boards/flow-phone-1.png`, `boards/flow-desktop-1.png`: the first launch (150, 400, 900, 1600, 2600 ms, then the
  title screen).
- `boards/screens-phone-1..4.png`, `boards/screens-desktop-1..4.png`: 21 screens (Home, first Home, War Path, Army,
  the Card Album and its skins, Customize's four tabs, Capsules, Progress, Choose a battle, VS, Pause, Victory, a card,
  Trophy Road, Profile, Settings); `boards/customize-phone-1.png` the four Customize tabs on one page.
- `boards/hud-phone-1.png`, `boards/hud-desktop-1.png`: the War Council (bar, sheet, picks).
- `boards/evolve-phone-1.png`, `boards/evolve-desktop-1.png`: a battle and the evolve banner.
- `boards/capsule-phone-1..2.png`, `boards/capsule-desktop-1..2.png`: the capsule show, nine moments.

**Against the twelve rules (ai-tells Part 8) and `docs/ui-principles-short.md`:**

- *No web defaults (7).* The display face is our own Lilita subset, the text face Signika; no Inter, Roboto or system
  stack is named anywhere a player reads. The splash, the album, Customize, the Council and the capsule room no longer
  sit on indigo; no violet button is left on the screens this job owns.
- *Colour only by meaning (8).* Violet now marks Epic (our amethyst), Dust, the Aeon tier, the Friend mode and the
  Cosmic age, nothing else on these screens. Gold stays the one primary action colour.
- *Specific, not average (1), no residue (3).* The rejected placeholder splash is gone; the new one is made of the
  game's own emblem, lettering, troops and ground. The logo no longer depends on a font.
- *Plain and specific (9).* Screen titles are in sentence case, as their strings are written ("Card Album", "Choose a
  battle"), set in the display face.
- *Readability and fit.* Signika's narrower, open shapes fix wraps the old stack had ("Medusa's Gaze" and "Apollo's
  Arrow" now fit one line in the Army tray). Lilita on buttons reads at every size on the boards. Epic's contrast is
  checked (section 2). The battle HUD's small deck labels ("Longbowman") are squeezed in both builds; that is the
  HUD's tile width, not the face.
- *Motion with a job (8).* The splash's motion is the loading sign (the hourglass) and the game's promise (troops of
  three ages marching); both stop under Reduce motion.

**Left for other tracks (outside this job's paths; noted, not changed):**

- The last violet-indigo surfaces (Trophy Road, the VS strip, Profile's stat tiles, Conquest, Progress's "Next reward"
  row, the replay bar, a few app chips): `docs/requests/polish-violet-pockets.md`, with the mapping used here.
- The narration caption is set in the display face; long captions read better in Signika:
  `docs/requests/polish-narration-caption-face.md`.
- Uppercase micro labels ("TRAINING MATCH", "READY TO OPEN", "GUARANTEES", "REWARDS"): the audit's T-U6, not in this
  job.
- Home: the "New: 3 decks" tip now lets "3 ages" show beside it (the narrower face exposes an overlap that was already
  there); the HUD's "Evolving..." tag covers "Army 33/60" in both builds.

## 6. Job 2: the last violet surfaces, the narrator's subtitles, clean stroked text

**Violet surfaces to slate** (`docs/requests/polish-violet-pockets.md`, approved): the mapping of job 1
(`S/polish/tools/reslate2.py`, `reslate2b.py`), on Trophy Road (the screen's sky, reward cards, node discs, the gate's
opening in `GateArch.tsx`), the VS screen and its strip, Profile (stat tiles, match rows, chip button; Draw's result is
neutral grey beside Win's green and Loss's red), Conquest (screen, General cards, star wells), `home.css` (Home,
Progress's "Next reward" row, War Path: plates, panels, wells, drum shadows, the locked nav button), the capsule drums'
shadows, the replay bar, close button and end card, the pause overlay's inner shade, and `app.css`'s own surfaces
(title vignette and cards, the soft chip, scrim, pause hint, result and countdown shades, the rotate screen, the tester
dialog: edge, emblem and badge in steel). Never `.ab-bubble` or `hud.css` (SIG-UI's this week). A second scan, which
also reads 8-digit hex (`#RRGGBBAA`), found those app surfaces and three more, moved as well: the skin picker's cards
(`shared.css`), the hub's tier pill (`hub.css`) and the Flag Atlas reward strip and reveal card (`flagAtlas.css`; the
strip was Tailwind's purple-500). Left: near-black violet inks and shadows (`#1b1330`, `rgba(27, 19, 48, a)` and kin
in a dozen component files), which read as black. Violet that means something stays: Epic, the Cosmic age,
Aether/Dust, the Aeon tier (its own electric indigo, `--ui-tier-aeon: #5d3dff`) and the Friend mode.

**The narrator's subtitles** (`docs/requests/polish-narration-caption-face.md`, approved): `.nar-caption` in the text
face; size and weight unchanged.

**Clean stroked text (a job 1 bug, fixed).** Outlined text in the text face showed lines inside its letters (the app's
"Paused" title in onboarding battles was the plainest): Signika shipped as a variable font, which keeps overlapping
outlines, and Chrome's `-webkit-text-stroke` strokes every outline. The text face now ships as three static instances
with their overlaps merged (`tools/fonts/make_fonts.py`, skia-pathops): 400 for weights 100-500, 600 for 600-650, 700 for
700-900, so no weight is faked (500 draws as 400, 650 as 600; most UI text is 700-900). Bytes: 23.4 + 23.5 + 23.0 KB
against 41.0 KB for the variable file; the boot loader fetches the display face, 400 and 700 (55.3 KB against 50.0,
+5.2 KB), and the 600 file loads when a semibold text first shows. Lilita One has no overlapping outlines.
`tests/integrity/fonts.test.ts` now reads every shipped file's WOFF2 table directory and fails on a variation table.

**Boards** (before = `main-ipy06f` 98481c4, after = this branch; 844 x 390 and 1280 x 720), in `S/polish/boards2/`:
`screens-phone-1..3.png`, `screens-desktop-1..3.png` (Capsules, Conquest, Home, its quick and searching plates, a
card's skins, Profile, Progress, a Conquest Victory, Trophy Road, both VS screens, War Path), `app-phone-1..2.png`,
`app-desktop-1..2.png` (the Flag Atlas and a flag's reward strip, the narrator's subtitle, the app's pause card, the
replay bar and end card, the title, the test profile dialog), `rotate-1.png` (the rotate screen, portrait) and
`strokes.png` (stroked text before and after the static faces, zoomed). The subtitle is drawn as the director builds
it (`domCaption`, with the first evolve's line), because this headless browser plays no voice, and the moment shows
its line only while the voice plays.

## 7. Job 3: the CI clip from the new text face

**The failure.** CI's e2e on `main-ipy06f` 98481c4 failed 23 times in `tests/e2e/ui-budget.spec.ts`, all at 1280 x 720,
all on the Home header's profile name (`.wp-profile__name`: "Warlord-0457" 104 x 18 in 104 x 16). The pill sets
`font: 800 var(--ui-fs-label) / 1 var(--ui-font-text)`; Signika's glyph box (ascent plus descent) is 1.23 em, so with a
line of 1 the text box overflows its 16 px line by about 2 px, and the name's `overflow: hidden` cut it (a name's
descenders would have been cut too). Before job 1 the pill drew the device's system face, whose smaller glyph box
stayed within the check's 1 px tolerance. At the phone sizes the label is 14 px and its overflow (1 px) stays within
that tolerance too; at 1280 x 720 (16 px, a 20 px glyph box in a 16 px line) it is 2 px.

**The fix** (`src/ui/screens/warPath/warPath.css`, 9dd7992): `.wp-profile__name` gets a line of 1.25 (20 px at 1280 x
720). The type keeps its size, the text and its descenders fit, and the 44 px pill, so the header, keeps its height;
the name's baseline does not move (a centred line box puts the baseline at the same place whatever its height).

**The whole spec**, every page at 844 x 390, 844 x 340, 800 x 360 and 1280 x 720 (280 tests), Chromium, against a
production build served under `/ageborn/`:
- preliminary, on the job 2 build (f577df2, through `heavy.sh`): 257 passed, 23 failed, all the same element; the
  only other note is a backlog page's small text (Mode select's 11 px "A win pays"), not a clip;
- final, on `main-ipy06f` ec1f521 with the fix (9dd7992), inside `quiet.sh` with the e2e lock taken inside (11:09-11:20
  UTC): **280 passed** in 10.6 min, no clip on any page, strict or backlog. The one note left is the backlog page's
  small text above (Mode select, 1280 x 720), which is not a clip and not this job's.

## Checks

- `npm run typecheck`: passes (the tree of 5a9d69d).
- `npm run lint`: passes (10:56 UTC, the whole tree); the files changed after it (`tests/integrity/fonts.test.ts`,
  `src/core/fonts.ts`, `src/render/canvasFonts.ts`) pass eslint on their own.
- Unit tests of what this job touched plus `tests/integrity`: `tests/integrity`, `src/render/test`, `src/capsule/test`,
  `src/ui/components/test`, `src/ui/screens/test`, `src/ui/hud/test`: 105 files, 1,818 passed, 1 skipped (earlier
  also `src/visuals/test`: 5,120 passed with them).
- e2e `boot`, `ux`, `onboarding` (Chromium, against 5a9d69d's production build served under `/ageborn/`, inside the
  e2e lock, 12:40 UTC): 9 passed in 49.8 s. (A first attempt at 12:24 failed all 9 on a 404 from my scratch static
  server, which compared a relative build path; fixed in `S/polish/tools/static.mjs`, not a game fault.)
- **Job 2** (through `heavy.sh`): `npm run typecheck` passes; eslint passes on every changed script
  (`src/core/fonts.ts`, `src/render/canvasFonts.ts`, `src/capsule/fx.ts`, `GateArch.tsx`, `tests/integrity/fonts.test.ts`;
  the rest of the job is CSS, which the lint does not read); `tests/integrity`, `src/render/test`, `src/capsule/test`,
  `src/ui/screens/test` and `src/app/test`: 122 files, 1,954 passed, 1 skipped, 1 failed: the licence check counted one
  licence per file instead of per family, fixed in 516c595 (rerun: `tests/integrity/fonts.test.ts` 8/8, eslint
  clean). No e2e run this time (the brief did not ask for one).

## Commits

- cc4b847 battle numbers in the display face, drawn once the face is in (SIG-VIEW's `numbers.ts`: the font line and a
  one-line wait; with `src/core/fonts.ts` and `src/render/canvasFonts.ts`).
- 918488e the fonts ship (public/fonts, theme.css, index.html preloads, the logo as paths, canvas words, the test).
- 46b97c6 one palette (slate surfaces, Epic's amethyst).
- 758b576 the album and Customize panels on slate (SIG-UI's `collection.css`: surfaces only).
- 48233f1 merge of `main-ipy06f` (b6f4d52).
- e2aca9e Customize's "found" count on a neutral pill.
- 934afc4 the splash, its checks, the decisions entry, this report's first draft and the two requests.
- 5a9d69d no font preload (the first-paint fix): `index.html`, `src/core/fonts.ts`, the loader's and theme's notes, the
  integrity test, ui-plan 3.3, the decisions entry.
- 6f8d069 this report with the final numbers; the commit after it adds the e2e result.
- 9781831 the report: e2e result, job 1 done.
- (job 2, on `main-ipy06f` 98481c4, fast-forwarded) 1da3711 the last violet surfaces onto the slate; cc369b4 the
  narrator's subtitles in the text face; 516c595 the text face as three static weights with merged outlines (clean
  stroked text); f577df2 the decisions entry and the report.
- (job 3, on `main-ipy06f` ec1f521, fast-forwarded) 9dd7992 the profile name's line of 1.25; the commit carrying this
  version of the report: the decisions entry and the report.
