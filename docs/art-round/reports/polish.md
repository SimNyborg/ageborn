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
- **Job 4** (2026-12-21, from REVIEW job 7: 1 S2, 6 nits): the fixes on 3007024, then a merge of `main-ipy06f`
  d91bc16 (no newer hash had come); before tree `S/polish/before4-tree` (d91bc16) on 8206, the worktree on 8207, the two
  production builds (`S/polish/dist4-before`, `dist4-after`) on 8206 and 8208; ui-budget 280/280 (section 8). Done
  16:12 UTC; servers stopped by PID.
- **Job 5** (2026-12-22, item 55's Q4, calmer screens: T-U5 to T-U8): `main-ipy06f` 35372c9 merged first (cbe070b);
  before tree `S/polish/before5-tree` (cbe070b) on 8206, the worktree on 8207, the production build `S/polish/dist5`
  on 8208 for ui-budget (section 9). Done 16:40 UTC; servers stopped by PID.
- **Job 6** (2026-12-22, from 17:20 UTC; `main-ipy06f` 78bec98 merged first, 5ed8188): the tray's names all or none,
  `fit.ts` without condensing, and item 55's Q1 copy pass (section 10). The worktree on 8207, the production build
  `S/polish/dist6` on 8208 for ui-budget; the Kokoro voice in `S/polish/kokoro` (models from the kokoro-onnx release,
  SHA-256 as the recipe), deleted after the render.
- **Job 7** (2026-12-22, from 20:22 UTC; `main-ipy06f` 85e8ae7, round 6, a fast-forward): the last seven stock level
  names, age-tied Commanders and item 55's B4 on the UI side (section 11). The before tree `S/polish/before7`
  (12d0cc1) on 8207, the worktree on 8206, the production build `S/polish/dist7` on 8208 for ui-budget. ui-budget ran
  through `heavy.sh`: a quiet or e2e run waits for every Blender slot, and FACES held one for about 4.5 hours that
  night (my quiet waiter held the queue for 3.5 minutes before I stopped it). The final recordings: the worktree's
  server restarted on c5bbf0c at 22:16 (`S/polish/logs/final.start`), two capture batches (`S/polish/tools/after7x.sh`,
  `left7.sh`), the before as stills at the boards' moments (`cap7.mjs stills`). **Job 7 done 23:40 UTC**; servers
  stopped by PID.
- **Job 8** (2026-12-23, from 13:05 UTC after the container's restart; `main-ipy06f` 7e94cd0 merged first, a573489):
  REVIEW job 8's two S2s and its plain nits (section 12). The before tree `S/polish/before8` on 8207, the worktree on
  8206, the production build `S/polish/dist8` on 8208 for ui-budget and, from this job on, hud.spec (the before
  tree's build `S/polish/dist8-before` on 8207 for the U10 A/B). **Job 8 done 16:15 UTC**; servers stopped by PID.
- **Job 9** (2026-12-23, from 22:26 UTC; `orch-check` 113930a, round 8, a fast-forward): REVIEW job 10's S2,
  the tray's names in every deck at 844 x 390 (section 13). The worktree on 8206 for the trays, the production build
  `S/polish/dist9` on 8208 for ui-budget and hud.spec; scratch `S/polish/j9/`, shots `S/polish/shots9/`. **Job 9
  done 00:15 UTC (2026-12-24)**; servers stopped by PID. Open: the lead's choice for notched iPhones (section 13).
- **Job 10** (2026-12-24, from 08:13 UTC after the machine's restart; `orch-check` 459fd75, a fast-forward): card
  portraits at their shown size (FACES) and the tray's names on notched iPhones (the lead's choice from job 9), section
  14. The before tree `S/polish/before10` on 8207, the worktree on 8206, the production builds `S/polish/dist10` (on
  8208: ui-budget, memory.spec) and `dist10b` (the final tree: hud.spec); scratch `S/polish/j10/`, shots
  `S/polish/shots10/`, boards `S/polish/boards10/`. `main-ipy06f` c42faf0 merged before the last runs (da7ca65).
  **Job 10 done 12:12 UTC**; servers stopped by PID.
- **Job 11** (2026-12-24, from 12:15 UTC; `orch-check` a4d632b merged, 060d4f0): four follow-ups for the release after
  R2, section 15. The before tree `S/polish/before11` and its build `S/polish/dist11-before` (on 8208), the worktree on
  8206; scratch `S/polish/j11/`, boards `S/polish/boards11/`. Light probes only while R2 was being verified; the
  e2e runs and the scroll proof once the machine was quiet (load 1-2). The production builds `S/polish/dist11d` (the
  tree, on 8207) and `dist11-before` (on 8208). **Job 11 done 14:30 UTC**; servers stopped by PID.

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

## 8. Job 4: violet only where it means something (REVIEW job 7: 1 S2, 6 nits)

On `polish` 3007024 (`main-ipy06f` ec1f521 with job 3). No newer hash had reached me by 15:29 UTC, so I merged the
then tip of `main-ipy06f`, d91bc16 (ed3d1c6, clean), and took every before/after on that tree: the before tree is a
`git archive` of d91bc16 (`S/polish/before4-tree`, its own `public/splash`, the rest of `public/` linked), the after
tree this worktree. Captures `S/polish/cap3.mjs`, shots `S/polish/shots3/{before,after}/`, boards `S/polish/boards4/`.

| REVIEW's item | Change | Where |
|---|---|---|
| S2: a Victory or Draw over its battle on the old violet scrim | the win's and draw's scrims are `result.css`'s slate at the same opacity; the win keeps its gold glow, the draw takes `result.css`'s stone glow, the loss keeps its navy; a palette test keeps violet out of `meta.css`, `result.css` and `lobby.css` | `src/app/ui/meta.css`, `tests/integrity/palette.test.ts` |
| 1 Friend mode's tile, tag and room box | the tile is the lobby's slate ringed in the Player chip's green; the "Vs a friend" tag wears the green of the online and Ladder tags; the room code box is a slate well with the lobby's slate hairline | `src/ui/screens/home/lobby.css` |
| 2 the Profile icon's torso (`#8b5cf6`) | the player's team blue; the Friends icon's second shirt, the same violet, is mustard | `src/ui/components/icons.tsx` |
| 3 the Wardrobe Crate's seal and the foil pill | the seal is gold (the crate shows no rarity colour); the foil count is a neutral pill, and so are the AI tier pills (VS, Conquest) and the tester chips (Profile, Settings), the same leftover | `icons.tsx`; SIG-UI's `CollectionScreen.tsx` (one line, its own commit); `ConquestScreen.tsx`, `VsScreen.tsx`, `ProfileScreen.tsx`, `SettingsScreen.tsx` |
| 4 the Aeon drum's rim under 3:1 | a lit rim in a lighter tone of the tier's highlight (`#D4CCFF`), 0.8 of the outline's width inside it, on every drum size; the tier's colours stay; the capsule notice's indigo corner glow is gone | `icons.tsx`, `src/ui/components/capsuleLadder.css` |
| 5 the Power class 7° from Epic | mint `#5FE0B4`, dark `#1F7A5C` | `src/core/cardClass.ts`, `src/ui/components/classIcon.css` |
| 6 three contact shadows without troops on a slow first visit | the shadows are drawn into the troops' atlas; the march holds only the road and the troops (a test checks it) | `tools/splash/build_troops.py`, `public/splash/troops.webp`, `index.html`, `tests/integrity/fonts.test.ts` |
| found on the way | an unearned star's socket (`#3b3760`, a dark indigo on every War Path node and Result) is slate `#3b4456` | `icons.tsx` |

**The Result over a real Ladder win** (`cap3.mjs ladder`): a veteran save with a fixed creation time (the Ladder's
opponent and match seed come from it and the match count), the dev autopilot on the player's side, matches 31, 32
and 33 in one page (each result carries into the next: the loss streak, the first-match flag). Both trees, both
sizes: 31 lost, 32 lost, 33 **won** (vs Kelen Flintshield, AI), so the same battle sits behind the same Victory.
The Result's computed background over it:
- before: `radial-gradient(.. rgba(255, 207, 58, 0.42) ..), linear-gradient(rgba(40, 28, 72, 0.8), rgba(18, 14, 40, 0.9))`;
- after: `radial-gradient(.. rgba(255, 207, 58, 0.42) ..), linear-gradient(rgba(29, 31, 36, 0.8), rgba(15, 18, 24, 0.9))`.

The same page with the draw's class set by hand (a real draw is rare; marked "draw-by-hand" on the board):
`rgba(36, 32, 60) -> rgba(16, 14, 32)` under a lavender-grey glow before, `rgba(26, 29, 36) -> rgba(14, 17, 23)`
under the stone glow after. (The player's portrait and the quest chips differ between the two shots because each
load makes a fresh profile; the battle and the rewards are the same.)

**The Aeon rim, measured.** As drawn on the Capsules stage at 844 x 390 the drum sits in its own indigo glow, which
lightens the slate behind it to about `#635589`: the tier's highlight `#B8AAFF` as a rim read 2.9:1 there, so the
rim is the lighter `#D4CCFF` (rendered about 3.3:1 against the glow, 7.7-11:1 against the slate surfaces 1-3, as
computed). The flat small icon (under 32 px) gets the same rim.

**The Power colour.** A search over hue (3° steps), lightness and saturation for the colour farthest from every
class colour and Epic's amethyst, in normal vision and under the three colour-blind simulations (Viénot), puts the
best region at mint (hue 155-170°). `#5FE0B4` from it: CIEDE2000 at least 18.4 (normal, against Support), 16.7
(deuteranopia, Turret), 17.9 (protanopia, Support), 9.5 (tritanopia, Ranged); the old `#B16CF0` was 3.9, 3.5, 3.6 and
5.2, each against Epic. 10.07 / 8.55 / 6.97:1 on surfaces 1-3. The search's top pick `#71F4CD` scores a little
higher but reads neon next to the other class colours. (b7eeb5c's message calls `#5FE0B4` the search's best; it is
the best of the moderately saturated mints.)

**The splash.** The pulse trooper's cell widens 99 -> 103 px to hold its shadow's left half, the atlas 792 -> 824 px;
bytes: `troops.webp` 55,442 -> 56,164 (+722), `index.html` 16,382 -> 15,967 (gzip 4,884 -> 4,812, -72). A slow first
visit (`cap3.mjs slow`: 1.6 Mbit/s, 150 ms, the two production builds from my scratch static server, which does not
compress, so everything lands later than in REVIEW's run): at 0.9, 3 and 5 s the before shows the lockup over the
warm light with three dark smudges, the after the lockup over the warm light alone; the atlas arrived at 13.9 s
(before) and 14.0 s (after), with the road, and the troops walk in with their shadows (`boards4/slow-phone-1.png`).

**Boards** (`S/polish/boards4/`, before left, after right):
- `ladder-phone-1.png`, `ladder-desktop-1.png`: the real Ladder Victory over its battle, and the draw by hand;
- `crops-phone.png`, `crops-desktop.png`: every changed element at game scale (the Aeon stage and tile, the crate,
  the foil pill, Friend Duel's tile, tag and room box, For parents, the Power badge and chip, Record, the Result's
  stars, the capsule notice, VS's tier pill);
- `aeon-rim-x4.png`: the stage drum at 4x;
- `gallery-phone-1..4.png`, `gallery-desktop-1..4.png`: the 15 gallery pages they sit on;
- `slow-phone-1.png`: the slow first visit.

**Left as is.** Epic, Cosmic, Dust and the Aeon tier (its drum, its stage and Home glows). The violet hexes still in
`src/app/ui/app.css` and `src/app/screens/replay/replay.css` are `var()` fallbacks behind theme tokens that
`theme.css` defines (slate), so they never draw.

## 9. Job 5: calmer screens (item 55 Q4: T-U5 to T-U8)

On `polish` cbe070b (`main-ipy06f` 35372c9 merged; the one conflict, `docs/decisions.md`, had both sides appending).
Before tree `S/polish/before5-tree` (a `git archive` of cbe070b) on 8206, the worktree on 8207. Captures
`S/polish/cap5.mjs` (jobs `gallery` with `--open` for "More stats" opened, `sig` for card details in the game on
drop-1 content (`?dev=1&sig=1`) or live content (`--live`), `battle` for the onboarding battle on the dev autopilot
with a probe of the fitted names, `modes` for Mode select), shots `S/polish/shots5/`, boards `S/polish/boards5/`.

**T-U8, squeezed and covered text** (HUD's files: db03e8c, 4b10ed7).
- **Tray names keep their letters** (`src/ui/hud/nameFit.ts`, with its test). A name is set at the HUD's size (12 px,
  11 px on short screens) and measured in its own face on a canvas (refit when the fonts arrive). Too wide, it first
  shrinks evenly in half pixels down to the 11 px floor, then breaks its longest word with a hyphen at the best-ranked
  syllable boundary (after a hyphen, between two consonants that are not a digraph or an onset, before an onset;
  three letters a side), two lines at most. A name that fits none of these at 11 px is hidden, the portrait and cost
  staying, instead of being squeezed sideways. In the onboarding battle (probe in `cap5.mjs battle`): at 1280 x 720
  every name whole at 12 px; at 844 x 390 every name at 11 px, "Long-/bowman" hyphenated; at 667 x 375 (35 px cards)
  "Bon-/ker", "Peb-/bler", "Foot-/man", "Cor-/sair", "Fusi-/lier" hyphenated and Longbowman, Photon Knight and Pulse
  Trooper hidden (they were condensed to about 60% before).
- **The "level badge" over Pulse Trooper was the queue count.** It now rests above the card's top-left corner; the
  card's counter tab and a refused-tap reason step up over it while it shows.
- **"Evolving..." sits beside the Evolve button** (its arrow pointing left), off the gold counter.
- **The wait pill on 35 px cards** sits low in the name's place (the name hides while the wait counts), clear of the
  cost pill. db03e8c's rule lost to the base rule further down the file (same weight); 4b10ed7 fixes that.
- The same probe found no label condensed by the HUD's other fitter (`fit.ts`: the Council and Stance labels, the
  foe's name, the slot tags) at the three sizes. It still condenses them (down to 62%) when they do not fit; left to
  HUD (named in "Open" below).

**T-U6, caps, chips and badges** (6362357 HUD's files; 35d6fbe SIG-UI's `collection.css`, one rule; 01270b8).
- **Caps only for short tags.** 64 rules lose `text-transform: uppercase` (tracking 0.03em or more becomes 0.01em):
  8 in the HUD, the Album's filter label, and 55 across the screens (section titles and kickers: In battle,
  Available, Locked, Strong vs, Weak vs, place names, legends). 33 stay, all of the kinds ui-plan 3.3 allows: tags
  (LIVE, VS, AI, NEW, the rarity word, key badges), short button labels and peak words (Victory, Level up).
- **One class mark and one state mark per tile** (`CardTile.tsx`). A named tile shows its class once, the glyph with
  its word under the name in sentence case; the corner glyph stays only on unnamed tiles (the battle tray, xs
  tiles). One state mark, by priority: locked, NEW, upgrade ready, equipped. A power in the In battle row drops its
  reach glyph (the slot's own tag says Home or Field).
- **The "New: 3 decks" tip covers no label** (`Decks.tsx`, `WarPlanScreen.tsx`). On Army it lies over the In battle
  label row as a band, its pointer up at the deck switch, the labels fading under it and no card covered; on Home
  it takes the length line's place on the plate, its pointer down at the switch. It shows for 5 s, then never again.

**T-U7, the numbers that decide** (f0fb097; 1b89c1c and 6cd98e0 in the card detail).
- **`KeyStats`** (`src/ui/components/KeyStats.tsx`): up to three figures, each with its own icon, the value in the
  display face (26 px, 22 px on phones) and the next level's gain in green; **More stats** is a quiet full-width row
  button (44 px, slate ring), its chevron turning, the body fading and sliding in (a fade only under Reduce motion).
- **New icons** in the kit's style: a heart (HP), the Support cross (healing), a blade, the blade with a swing arc (per
  second), an arrow in a straw target (range), a marching boot (speed), a burst (splash).
- **Three per class** (`keyStatIds` in `model/cards.ts`): infantry, heavy and air: HP, damage per second, speed; ranged:
  damage per second, range, HP; anti-heavy: damage per second, HP, range; siege: base damage, range, splash (else
  damage per second); support: healing per second, HP, range; turrets: damage per second, range, splash. A healer's
  healing per second is a new stat row read from its heal ability and scaled by level like HP, as the sim scales the
  heal pool (in-battle research not shown). Powers: cost, reload and targets (or the warning time). Forts, per kind:
  a wall HP, cost and army size; a tower damage, range and HP; a camp levy time, levy size and cost; a trap charges,
  damage and splash. Everything else (the other rows, the size and tag pills, the damage modifiers, a power's
  targeting sentence, a fort's traits and level note) sits behind More stats.
- **Order:** the class counters stay first (the owner's request, ui-plan 4.4; a test holds it), then the figures, then
  the card text and More stats. On drop-1 cards the signature block leads as before, so on a phone their figures sit
  under the fold of the right column, where the stat table was.
- The armed upgrade lights the figures' gains as it lit the rows, and the level-up ticks them.
- **Profile:** Best trophies, the record and Collection large; the other eight behind More stats as quiet rows (label,
  then figure), not eleven equal tiles.
- Checked in the gallery (11 cards and the Profile, closed and opened) and in the game on drop-1 content (Bonker,
  Atlatl Thrower, War Elephant, Scorpion, Herbalist, Hydra, Longbowman, the Legion) and on live content (the four
  Stone forts, the Friar, Meteor Shower, Horse Artillery), at 844 x 390 and 1280 x 720. That run found a fort with two
  More stats buttons (a field tower's hit pills had their own); 6cd98e0 puts them with its traits.

**T-U5, Mode select** (c974e6f, 445c917).
- **One stage for every card:** a dusk sky over a strip of lane, the same on each; no card has a colour of its own (the
  rainbow headers and the hill silhouettes, `ModeScene.tsx`, are gone).
- **Each mode's own picture from the game's art** (`ModeArt.tsx`): the Ladder your base and the foe's in the war's
  last age (blue banners you, the foe's colour them; it follows the length picker); Quick Battle the General its
  difficulty sends (it changes with the difficulty); the Daily Challenge the Age Capsule its first win banks, on the
  capsule pedestal (Amber once won); Skirmish three Generals to choose from (the first, the Echo, the last); Conquest
  the next General on the board in front of their stronghold. On phones the picture is a small window beside the title.
- **One primary:** the selected card's button is gold and the screen's one `data-primary`; the others are slate. A tap
  on a card (or focus inside it) selects it with the toggle sound; the card rises 3 px in a gold ring and its title
  turns gold; every button still starts its mode at once. Home's mode is selected on arrival (Skirmish when the
  screen opens on its setup). The Ladder leads, then the AI modes in the Modes panel's order.
- Titles in sentence case in the display face; on short phones (844 x 340, 800 x 360) the header slims so the
  pickers keep their room.

**Boards** (`S/polish/boards5/`, before left, after right; 844 x 390 and 1280 x 720 unless named):
- `modes-{phone,desktop}-1.png`: Mode select;
- `gallery-{phone,desktop}-1..4.png`: Army, Home, the Profile, the Album, Mode select and 11 card details (the Album
  after has a hover tooltip open, left over from the capture's last click; it is not part of the change);
- `drop1-{phone,desktop}-1..2.png`: eight drop-1 card details in the game;
- `forts-powers-{phone,desktop}-1..2.png`: the Stone forts, the Friar, two powers;
- `more-open-{phone,desktop}-1..7.png`: every card detail and the Profile with More stats closed (left) and open
  (right), after only;
- `hud-{small,phone,desktop}-*.png`: the onboarding battle at 667 x 375, 844 x 390 and 1280 x 720 (the same seed and
  autopilot, so the frames match closely; small and phone taken after 4b10ed7); `hud-small-tray-zoom.png`: the
  667 x 375 tray close up, five frames.

**The AI-tells pass** (ai-tells Part 8). UI-6 (identical cards): Mode select's cards keep one size (a selected card that
grew would shift the row on every tap), and the hierarchy now comes from the ring, the lift, the gold title and the one
gold button. UI-10 (rotating colours): gone; colour on the screen is gold for the choice, the art's own team colours,
and the gold-tinted notes the screen had before (the length note, Gold Rush). UI-4 and UI-8 (chips and caps): one
class and one state mark per tile, caps on tags only. UI-9 (spreadsheet stats): three figures with icons, the rest on
request. Copy: four new strings ("More stats", "Less", "Healing per second", "Your units"), plain and in sentence
case; no exclamation marks, no em dashes.

**Open, for other tracks or later:**
- HUD: `fit.ts` still condenses the Council, Stance, slot-tag and foe-name labels sideways when they do not fit (none
  did in this job's frames); the same even-shrink-then-shorter-name rule as the tray would finish T-U8 there.
- Three tray names hide on 35 px cards (667 x 375): a third line, or wider cards there, would show them.
- Mode select's gold-tinted length note and the Gold Rush box predate this job; a neutral note would leave gold to
  the choice alone.

## 10. Job 6: the tray's names, the HUD's labels and the copy pass (item 55 Q1)

On `polish` 5ed8188 (`main-ipy06f` 78bec98 merged; `docs/decisions.md` had both sides appending). Captures
`S/polish/cap5.mjs battle` (the onboarding battle on the dev autopilot at 667 x 375, 800 x 360, 844 x 390 and
1280 x 720, with a probe of every fitted label and name), `S/polish/j5/names_probe.mjs` (every troop name through
`nameFit.ts` at a given width, in the name's own face) and `S/polish/j5/card_width.mjs` (the tray cards' widths).

### The tray: all names or none (the orchestrator's decision)

- **Measured.** A tray card is 52 px inside at 844 x 390 (48 px for its name, which has 2 px side padding), 50 at
  800 x 360, 31 at 667 x 375 and 84 at 1280 x 720 (11 px names below 500 px of height, 12 px above).
- **The rule** (`Tray.tsx` `trayNamesOff`): at a width where any troop a tray can hold would lose its name (two lines
  at 11 px, one hyphen), no card shows a name; the portrait and the cost carry the card. It is decided over the whole
  roster of the match's content (summons, levies and hidden cards left out), cached per width and face, so a tray
  never changes between named and nameless within a match.
- **844 x 390 keeps its names.** At 48 px six names of the roster needed a third line; they get a short tray name
  (`hud.trayName`, the HUD's strings): Greatsword Knight -> Greatsword, Warhammer Sergeant -> Sergeant, Land
  Dreadnought -> Dreadnought, Mammoth Matriarch -> Matriarch, Clockwork Tinker -> Tinker, Behemoth Tank -> Behemoth.
  The seventh, Star Legionnaire, is renamed below (Deckhand).
- **Result** (probe): 1280 x 720 every name at 12 px; 844 x 390 every name at 11 px ("Long-bowman" hyphenated);
  800 x 360 and 667 x 375 no names. 800 x 360 falls under the rule too: Battering Ram, Rifle Grenadier and Overclock
  Engineer need a third line in 46 px.

### The HUD's other labels (`fit.ts`)

No label is condensed sideways any more. A label wider than its room shrinks evenly in half pixels to the 11 px floor;
below it the Council, Evolve and Stance labels give way to their icons (the label keeps its box, unseen, so the fit can
measure it again when the room grows) and the foe's name ends in an ellipsis (it no longer drops to the first word).
The Council, Evolve and Stance labels are 11 px already, so they never shrink: they fit or show the icon. In this job's
frames at the four sizes no label needed either.

### The copy pass (Q1)

**T-C1, the Cosmic and Future rosters by method** (ids unchanged; every name below was searched on the web for games,
brands and films that use it):

| Cosmic, old | new | id | kind |
|---|---|---|---|
| Star Legionnaire | Deckhand | `star_legionnaire` | troop |
| Ion Ranger | Lens Ranger | `ion_ranger` | troop |
| Graviton Halberdier | Can Opener | `graviton_halberdier` | troop |
| Starwarden | Beacon Keeper | `starwarden` | troop |
| Warp Stalker | Queue Jumper | `warp_stalker` | troop |
| Void Skimmer | Board Bandit | `void_skimmer` | troop |
| Nova Thrower | Sunball Thrower | `nova_thrower` | troop |
| Antimatter Rifler | Tank Popper | `antimatter_rifler` | troop |
| Bio-Weaver | Tendril Nurse | `bio_weaver` | troop |
| Void Whisperer | Hush Monk | `void_whisperer` | troop |
| Star Fighter | Strafer | `star_fighter` | troop |
| Gravity Sage | Sky Hermit | `gravity_sage` | troop |
| Star Leviathan | Moon Whale | `star_leviathan` | troop |
| Star Recruit | Space Cadet | `star_recruit` | the camp's levy |
| Ion Turret | Ray Gun | `ion_turret` | turret |
| Starburst Gun | Sparkler | `starburst_gun` | turret |
| Starfall Battery | Shard Launcher | `starfall_battery` | turret |
| Tachyon Lance | Skewer Beam | `tachyon_lance` | turret |
| Event Horizon | Plughole | `event_horizon` | turret |
| Starfall | Glass Rain | `starfall` | power |
| Singularity | Black Hole | `singularity` | power |
| Pulsar Pulse | Lighthouse Sweep | `pulsar_pulse` | power |
| Warp Strike | Drop Pods | `warp_strike` | power |
| Ion Strike | Pinpoint | `ion_cannon` | power |
| Void Rampart | Bulkhead | `void_rampart` | fort (wall) |
| Ion Spire | Bolt Buoy | `ion_spire` | fort (tower) |
| Warp Barracks | Shuttle Pad | `warp_barracks` | fort (camp) |
| Star Bulwark | Crater Bunker | `star_bulwark` | fort (wall) |
| Stardust Snare | Glitter Trap | `stardust_snare` | fort (trap) |

| Future, old | new | id | kind |
|---|---|---|---|
| Photon Knight | White Knight | `photon_knight` | troop |
| Pulse Trooper | Long Shot | `pulse_trooper` | troop |
| Chrono Titan | Clock Titan | `chrono_titan` | troop |
| Plasma Lancer | Lance Corporal | `plasma_lancer` | troop |
| Holo Projector | Projectionist | `holo_projector` | troop |
| Particle Cannon | Dish Crawler | `particle_cannon` | troop |
| Holo Decoy | Stand-In | `holo_decoy` | the Projectionist's summon |
| Pulse Laser | Laser Pointer | `pulse_laser` | turret |
| Plasma Mortar | Goo Mortar | `plasma_mortar` | turret |
| Gravity Well | Huddle Gun | `gravity_well` | turret |
| Stasis Field | Freeze Frame | `stasis_field` | power |

- Kept because they already follow the method: Hover Tank, Mothership, Crystal Guard, Moonlings, Asteroid Golem,
  Swarm Matron, Swarmling, Shard Spitter, Comet Run, Solar Flare, Meteor Drizzle; Walker Mech, Rail Gunner, Repair
  Drone, EMP Saboteur, Android Pair, Barrier Trooper, Hover Biker, Needle Gunner, Crab Mech, Arc Lobber, Overclock
  Engineer, Jetpack Trooper, Overload Android, Drone Carrier, Attack Drone, Clone Cadet, Mini Mech, Arc Coil, Cryo
  Pod, Tractor Beam, Orbital Lance, Drone Swarm, Point Defense Grid, Nano Mesh, Nanite Surge, Target Painter, EMP
  Blackout and the Future forts. The Cosmic Age keeps one "Star" (Star Mortar: it lobs a tiny star) and one "Void"
  (Void Mine).
- **Dropped on the way:** Laser Wasp (a Robocraft weapon, found by search), Riot Knight (no game uses it, but it reads
  as Riot Games), Zapper (Nintendo's NES Zapper) and Lamplighter (a character in The Boys). **Searched, no clash
  found:** Queue Jumper, Board Bandit, Hush Monk, Sky Hermit, Moon Whale (a "Moon Whalers" title exists), Clock Titan,
  Strafer, Glitter Trap, Huddle Gun, Goo Mortar, Dish Crawler, Bolt Buoy, Skewer Beam, Tank Popper, Tendril Nurse, Lens
  Ranger. Space Cadet is an old idiom (also the name of Microsoft's pinball table); the rest are plain words or real
  objects (Deckhand, Can Opener, Ray Gun, Sparkler, Plughole, Black Hole, Pinpoint, Drop Pods, Bulkhead, Laser
  Pointer, Freeze Frame, Lance Corporal, Projectionist, Stand-In, White Knight, Long Shot).
- **What follows the names:** the texts that named a renamed card (Drop Pods: "Four Deckhands drop in"; the Shuttle
  Pad's Space Cadet; the Projectionist's Stand-Ins; Glass Rain's shards; the Black Hole; Boomsworth's signature line);
  the skin Starlight Legionnaire -> Night Shift Deckhand; three Cosmic War Path levels named after a renamed card or a
  franchise: Star Gate -> The Launch Pad, Pulsar Night -> Lighthouse Night, Event Horizon -> The Plughole, The Star
  Bulwark -> The Crater Bunker. Three cards whose text now matched another age's card say what is their own (Can
  Opener's gravity halberd, the Sparkler's sparks, the Destrier Knight's lance).
- **Not changed:** `docs/DESIGN.md` still uses the old names (the ids are the same); it can take the list once the
  owner has looked at it. The other Cosmic level names (Orbital Ring, Ion Fields, Warp Rift, Tempest Eclipse, Starlight
  Parade, Graviton Well, Void Puzzle) carry the old stems and are the next candidates.

**T-C3, one term per concept.** The age names follow one pattern: Bronze Age: Hellas -> Bronze Age, Age of Muskets ->
Gunpowder Age, Industrial Age: Great War -> Industrial Age (the themes stay in the flavour lines). One wording per
keyword: "Blunt against armor" -> "Blunt: deals less damage to armored targets" (7 cards), "Lance charge" -> "Charge",
"Hits air" and "Hits air too" -> "Hits ground and air" (19 cards and powers; each hits both), the heal as "Heals the
two most hurt allies nearby" (the content tests check the number word). The copy guide has the glossary, a template
per keyword, the age-name pattern and the naming method.

**T-C4, the voiced lines** (the narrator is a local voice, Kokoro v1.0 int8 with the item 39 recipe, so the changed
lines are re-rendered with it; the text never disagrees with what is heard):

| key | old | new |
|---|---|---|
| `narrator.firstEvolve` | A new age dawns! | New age! The old spears go to the museum. |
| `narrator.firstVictory` | Victory! The first of many. | Victory! Somebody tell their General. |
| `narrator.firstLegendary` | A Legendary joins your army! | A Legendary! Try not to look too smug. |
| `cosmetic.quote.epic_battle.text` (chat, not voiced) | What an epic battle! | What a battle! |
| `card.kennel_master.desc`, `.sig.desc` | unleashes a War Hound | whistles up a War Hound |

Re-rendered with them: the Anti-heavy hint for the three renamed Anti-heavies ("Heavies! Send Lance Corporal.", "...
Can Opener.", "... Tank Popper."), `tutorial.m1.charge`, `tutorial.hint.crumbling` and `capsule.tapStarter` (their "!"
went). 9 rendered, 46 kept (`src/audio/voice.gen.ts`).

**T-C5, "!" only at peaks.** Kept on Victory, Fight, a new arena, Codex Level up, the age-up and phase banners, NEW,
the capsule strikes and foils, the hit words, chat, emotes and quotes, the Generals' lines, the narrator and the
War Path's "cleared". Taken off: Reward claimed (2), Crafted (2), Skin crafted, Copied, Save imported, Complete, New
title, Clay Capsule earned, War Chest full, Good session, Opponent found, Unlocked, New units, Forts, {region}
complete, Drag onto the battlefield, Tap on the beat, Tap to crack it open, the two "New!" pointers (now "New: ..."),
two tutorial lines, the online tip, and the three signature hints ("Tortoise: arrows glance off; melee breaks it.").

**T-C6, the premium cosmetics:** Sun-Emperor Crown -> Sunday Crown, Chrono Hourglass Helm -> Egg-Timer Helm, Starborn
Halo -> Gold Star Halo, Phoenix Mantle -> Bonfire Mantle, Dragonscale Armour -> Lizard Mail, Nebula Cape ->
Planetarium Cape, Aeon Armour -> Overtime Armour, Aeon Collection -> Hourglass Collection, Aeon Hourglass -> Garden
Hourglass, Eternal Dawn -> Early Riser (the Aeon capsule tier keeps its name).

**T-C7, one-line notices:** the Sundial ("Finish any battle to claim a Sundial Capsule: one every {h} hours, up to
{max}. Your charges became capsules, ..."), the capsule ladder ("Gold and Platinum now sit above Jade; your unopened
Aeon Capsules became Gold, with 100 Dust more."), its legacy lines ("{n} Aeon Capsules you had already earned are on
your shelf.") and the Supply rule ("Your leftover Supply allowance still turns into a Supply Capsule every {n}
matches.").

**The tests** (`tests/integrity/copyLint.test.ts`): no em dash; none of the copy guide's banned words ("epic" and
"legendary" only as the rarities, one chat pun allowed); no residue, placeholders or raw keys; no model sentence
shapes; "!" only on the peak keys; at most one "Star" and one "Void" card name per age; no description shared by cards
of different ages beyond an allowlist that may only shrink. Today's allowlist: Friar = Field Surgeon (Pikeman = the
old Graviton Halberdier and Grapeshot Gun = the old Starburst Gun left it with the renames).

**Boards** (`S/polish/boards6/`): `hud-{small,android,phone,desktop}`: the tray and labels at the four sizes (job 5's
frames left, job 6's right where job 5 has them); `cards-{phone,desktop}`: renamed cards' details.

## 11. Job 7: the last stock level names, age-tied Commanders and one art family (item 55: T-C1, T-C8, B4)

On `polish` 85e8ae7 (`main-ipy06f` round 6, a fast-forward). The before tree `S/polish/before7` (a `git archive` of
12d0cc1, the job's first two commits, with `public` and `node_modules` linked) on 8207, the worktree on 8206. Captures
`S/polish/cap7.mjs`: the screens gallery, and the capsule bench stepped frame by frame in virtual time
(`__capsuleBench.advance`, a stage screenshot per frame, then ffmpeg), so every recording has exact timing whatever the
machine's load. Scratch previews of every power card: `S/polish/j7/`.

### The seven Cosmic War Path levels (T-C1)

| Level | General, role | Old | New | Why |
|---|---|---|---|---|
| l02 | Rook, practice | Orbital Ring | Moon Customs | Rook's "I see what you brought"; the Apollo 11 crew filled in a customs form for their moon rocks |
| l03 | Ada & Ivo, mix (the Can Opener unlocks here) | Ion Fields | Tin Can Alley | the fairground game of knocking tins down, the period's "tin can" for a small craft, and a lane |
| l04 | Boomsworth, feature | Warp Rift | Sea of Showers | the real lunar plain (Mare Imbrium) under his shells; the Cosmic scene is the Basalt Moon |
| l05 | Tempest, Lieutenant | Tempest Eclipse | Tempest's Countdown | her "Wait for it..." and a launch countdown; the Lieutenant's "<General>'s ..." pattern |
| l06 | Ledger, relief (Gold Rush) | Starlight Parade | Ticker-Tape Parade | Ledger's money, the gold rush and New York's parades for the astronauts |
| l07 | Rook, ramp (Sudden Siege) | Graviton Well | Early Bird | the siege comes 1:15 early; a rook is a bird; Early Bird was the first commercial satellite (1965) |
| l08 | Ada & Ivo, puzzle (no economy) | Void Puzzle | Square Peg | the engineers' Apollo 13 fix: square filters in round sockets with only what was on board |

The web check (games, brands, films) dropped The Cannery (a 2025 horror game on PC and PlayStation, and Edith Finch's
"Cannery" chapter), Moon Golf (several indie games), Moonquake (a 1992 Acorn game), Wake-Up Call (a sci-fi shooter
announced in 2014) and Splashdown (a 2001 PlayStation 2 game). Kept, with what the search found: Tin Can Alley is the
generic name of the fairground throwing game (garden sets and an electronic toy carry it; no video game); Square Peg is
the idiom (small jam games are called "Square Peg, Round Hole"); Early Bird is the idiom and the satellite (an Apple II
game of that name is listed on MobyGames); Ticker-Tape Parade is a quest reward in Kingdom of Loathing. Nothing found
for Moon Customs, Sea of Showers and Tempest's Countdown. No test or e2e spec names a level.

### AI Commanders belong to an age (T-C8)

- `src/content/names.ts`: the syllable tables ("Brak/Vel/Kel + ka/mir/wyn" and "Storm/Ember/Frost + fang/heart/crest",
  "AI · Velwyn Stormfang") become whole names per age: ten given names of the time and ten surnames that are jobs of the
  age's world, by the cards' method. Stone "Burr Flintknapper", "Nettle Tarwader"; Bronze "Thea Olivepresser"; Medieval
  "Hob Moatdigger"; Gunpowder "Hester Powdermonkey"; Industrial "Ethel Boilerstoker"; Modern "Reg Spudpeeler"; Future
  "Wren Dronewrangler"; Cosmic "Gus Moonduster".
- The age is one of the war's own ages (matchmaking passes the format's), so a Short War's Commander comes from Stone
  to Gunpowder.
- Still four draws: the age, the given name, the surname and one spent draw, so the rest of a seed's opponent (its
  level roll and favourite card) is drawn exactly as before. A test compares the RNG's state with four plain draws.
- Checked by tests: no General's name, none of the copy guide's stock names or stems, no name in two ages, at most 21
  letters with the space (the old longest). The surnames are jobs, not family names, so no real person is likely to
  carry a full name; famous single names were left out (no Pebbles beside a Flintknapper, no Percy on the railway).
- Stored names load as they were: saves and replays keep the label as a plain string, and a replay test keeps
  "AI · Velwyn Stormfang". The screens' fixtures still use "Brakka Stonejaw" and show it unchanged.
- The online preview's player tags are a separate system and stay as they are.

### One art family (B4: T-R4 and T-R5)

**The rule.** The troops are rendered sheets (`art/blender/README.md`, the detail standard): an outline in the fill's
own dark (outline v4, fill x 0.46 with HSV value at most 0.42, never black), a shadow band (x 0.74, warm fills nudged
toward red) and a top rim, the band just inside the silhouette that faces up, in the part's own colour with its value
raised. The code-drawn families now use the same rule:
- `src/ui/components/tone.ts`, the ramps of the menus' code-drawn art (Home, the War Path map, the icons): the outline
  moves from x 0.40 / 0.38 to v4, and the matte highlight raises the fill's value in its own hue instead of mixing 32%
  toward white;
- `src/visuals/iconLook.ts`, new, for card art drawn on a canvas: the same outline, band and rim, in canvas pixels so a
  card's line weighs the same at every size;
- `troopRamp` in the avatar's `color.ts` for the emotes' props; the faces keep the avatar sheet's rule until FACES
  renders them from its head kit.

**Age Power cards (T-R4).** The Army row set the first-pass medallions (a symbol on a dark disc with a brass rim)
beside the rendered troop portraits. Each of the 64 content powers now shows its own in-battle effect at the moment it
lands (`src/visuals/parts/powerVignettes.ts`), on the same age plate a troop's portrait stands on, built from the
sprites the battle plays (`effects/powerSprites.ts`, `effects/sprites.ts`, the projectiles): the meteors falling on
fire trails, the aurochs mid-charge in the dust, the tar pool bubbling, Zeus's bolt from its cloud, the zeppelin over
its bombs, the portal with its drop pod. Five props the battle draws only as glyphs are new (the bell, the decree, the
lance's satellite, the drop pod, the cauldron). The ground line sits above the card's reload chip, and the subject
stays inside the HUD's round power button. A power without a vignette falls back to its medallion.

**The Home island (T-R4, T-R5).** The island loses its soft gradient top (a flat fill; its shadow band and lit lip
stay), the glow under it, the glow behind the clash mark and the three glowing sparks; its outlines and rims follow the
rule through `tone.ts`. The Home sky loses the glow behind the diorama and the sun's rays and outer haze; the sun keeps
its halo.

**The emotes (T-R4).** The glove, the trophy, the tears, the flush, the steam and the sparkles take the troops' outline
and rim; the faces are FACES' and untouched.

**The capsule stage (T-R5).** Light only where it signals:
- gone: the rays behind the drum through the climb, the big rays at the burst, the fan, the flips, the volley and the
  crate, the Gold sunlight shafts, the cards' pre-signal rays, the walkouts' hero rays and the glow sphere behind the
  hero, the Epic lightning (at the pop, the flip and the mini-walkout), the star flares and star sparkles, the cards'
  sparkle trails, the Platinum prismatic glints, the Aeon starfield, nebula and star dust; no four-point twinkle is
  left on the stage (the hammer head's gleam, the cue on the last count-in tick, is round, and so is the hit's flash);
- calmer: the capsule's burst flash is smaller and tinted with the tier (0.5 instead of a 0.95 white), its streaks
  fewer and in the tier colour, the hit's flash smaller and round (the tap's feedback, never a rival), the embers
  after the burst sparse and in the tier colour, the halo behind the drum lower through the climb; the drum's crack
  light spills short from each crack tip instead of beaming past the drum (about 40% of the old reach at the peak), and
  the face-down card's light-leak cracks run straight with a slight kink, where five jagged steps read as purple
  lightning on the card back;
- the tier's own material carries the climb and the burst: the drum and its cracks, gold leaf, ice and indigo crystal
  splinters, the frost ring, the eight age glyphs round the Aeon;
- kept and stronger by contrast (owner item 11): the Epic and Legendary rarity burst, its anticipation (the card's glow,
  the tremble, the leaks and cracks, the riser, the darkened room), the flash, the shockwave rings (an Epic now also
  gets the slow second wave), the shake, the hit-stop, the blast and slam, the debris and embers in the rarity colour;
  its light is a wider glow in the rarity colour with a white-hot core where the rays and the star flare were.

### Before and after

Boards in `S/polish/boards7/`, before left and after right, at 844 x 390 and 1280 x 720:
- `power-cards-84px.png`: all 64 power cards at the Army tile's size, cover-cropped under the reload chip as the tile
  shows them (the medallions, then the vignettes);
- `gallery-{phone,desktop}-1.png`: the Army row (the power row and the deck's power slots beside the troops),
  Customize's emotes and Home (the island and its sky);
- `cards-{phone,desktop}-1..2.png`: six power cards' detail pages (Arrow Storm, Meteor Shower, Paratroopers,
  Rockslide, Stampede, Sticky Tar);
- `battle-{phone,desktop}-1.png`: the onboarding battle on the autopilot (the HUD's round power button is charging in
  every frame, so it is greyed); `battle-power-button-phone.png`: that button close up at 2x, before and after, in
  the Medieval and the Gunpowder age (the power's own effect where the medallion was, readable even greyed);
- `capsule-<tier>-{phone,desktop}.png`: every tier's opening at up to ten moments (the charge, the first strike,
  the capsule's burst, the fan, the rarity burst, the mini-walkout and the walkout), the before found by its distance
  from its own charge step (a run's start depends on the load; everything after it is virtual time and the same in
  both trees).

The motion, for REVIEW: `S/polish/shots7/after/capsule/<tier>-<phone|desktop>.mp4` for Clay, Bronze, Silver, Jade,
Gold, Platinum and Aeon (the bench's `climb-clay-<tier>` case with perfect taps, stepped frame by frame in virtual time
at 20 fps, so the timing is the game's whatever the machine's load); the before on the phone:
`S/polish/shots7/before/capsule/<tier>-phone.mp4` (Clay to Platinum, cut at 32 s; Aeon only as stills).

### The AI-tells pass (`docs/research/ai-tells.md` Part 8)

The twelve rules as yes or no for the job's six items: the seven level names, the Commanders' names, the power cards,
the Home island and sky, the emotes' props and the capsule stage.
- **1. Specific, not average: yes.** Each level name ties to its General's line, its unlock or its modifier; each
  Commander is a name of an age and a job of its world; each power card shows its own effect; the tier's own material
  carries each climb.
- **2. Seen in its set: yes.** The 64 power cards on one sheet at the Army tile's size with the reload chip, and in
  the Army row, the card details and the HUD's power button at both sizes; the eight Commander pools side by side
  (here and in the test); every tier's opening recorded at both sizes.
- **3. No residue: yes.** The copy lint passes on the new names; the medallion fallback is unused (a test fails if a
  content power has no vignette).
- **4. One measured look: mostly.** The outline, the band and the rim use the sheets' numbers. The vignettes are
  drawn, not rendered, so they have no cavity shading or material response; beside the rendered troops that shows
  most on the card detail at 1280 x 720 (ART-6).
- **5. Detail with a purpose, reads in greyscale: mostly.** In greyscale every card reads by its outline except four
  that are light by nature: the two crosshairs (Sharpshooter, Sniper Team) and the two clouds (Smoke Screen,
  Sandstorm), which read by shape but weakly (ART-5, X-2).
- **6. Things work; glow only as a signal: yes.** The capsule's rays, lightning, star flares, sparkles and starfield
  and the island's glows are gone; the light left is a signal: the charge halo, the hit's round flash, the climb's
  flash, the capsule's burst in its tier colour, the rarity burst.
- **7. No web defaults: yes.** No new violet surface; the Future and Cosmic plates are those ages' skies, the same
  plates the troop portraits stand on.
- **8. Hierarchy, every animation has a job: yes.** The rarity burst is now the one big light of an opening, and the
  phases before it are calmer.
- **9. Plain copy: yes.** Seven names in the level-name pattern, no "!", no em dash.
- **10. Names by method: yes.** The levels web-checked (five candidates dropped); the Commanders checked by test
  against the stock names and stems and the Generals.
- **11. Distinct: yes.** 64 different scenes (a test fails on a repeat); each age's Commanders come from its own pool.
- **12. Audio:** not touched.

One drift across the set (X-3): 18 of the 64 cards land with the same impact kit (the flash, three chunks and the
dust), the battle's own landing; it reads as one family, but a second landing per age would vary the row.

### Left for others

- **DESIGN (the lead):** A7.4's example Commander name and A10's rows 3 to 5a still describe the old show (the back
  rays, the Gold shafts, the Platinum glints, the Aeon starfield and star dust, the Epic lightning, the glints in the
  burst); they wait for the owner's view of this job (decisions entry).
- **FACES:** the emotes' faces keep the avatar sheet's rule until FACES renders them from its head kit; their props
  already follow the troops' rule.
- **A rendered pass of the power cards (optional, ART or WORLD):** cavity shading and material response would close
  the last gap to the troop sheets (rule 4). `powerVignette()` is the one switch in `drawPortrait`, so rendered art
  replaces it without touching the UI.
- **The impact kit (X-3):** a second landing per age for the 18 cards that share it.
- **Fixtures:** the screens' fixtures still show "Brakka Stonejaw", a stored name that loads as it was; the next
  fixture refresh can use the new pools.

## 12. Job 8: REVIEW job 8's two S2s and its plain nits

REVIEW job 8, item 1 (`docs/art-round/reports/review.md` on `review`): jobs 4-6 can ship once two S2s are fixed; seven
nits. On `polish` a573489 (`main-ipy06f` 7e94cd0 merged, the HUD's `data-tag` on the foe's fitted name). The before
tree `S/polish/before8` (a573489) on 8207, the worktree on 8206, the production build `S/polish/dist8` on 8208.

- **S2-1, the Gunpowder age's two names (d62712e).** The short form follows the copy guide's one pattern:
  "Gunpowder" in the Army's age tabs, the card detail's age chip ("Horse Artillery · Gunpowder") and the War Path's
  spans and power sources ("War Path · Gunpowder 7"). The copy lint now checks every age: "<Name> Age" in full, the
  same name without "Age" in both short forms. At 1280 x 720 the longer name ran into the Army age strip's end fade
  (measured: its label ended at 504 px of the 527 px strip, the fade starting at 483; "Muskets" ended at 482), so the
  age tabs take 8 px each side (was 12 on the right) and the end fade 32 px (was 44): the label now ends at 492, clear
  of the fade at 495, its mark under the arrow as Muskets' was (9a9273c). DESIGN still says "Age of Muskets"
  (A18.8.2 and its tables), as it waits for the owner's view of the renames.
- **S2-2, no class mark on the Army's In battle tiles on phones (06fb1ac).** A named tile drops its corner glyph for
  the glyph and word under its name (T-U6); on phones the slots' container query then hid the word, so the tile had
  no class. A named tile now carries a spare corner glyph, hidden by default and shown where a screen hides the word:
  the Army's slots and the Result's MVP on phones, and the drag ghost. One class mark per tile at every size; desktop
  unchanged. Measured on the Result's MVP (`S/polish/j8mvp.mjs`): at 844 x 390 the name and the corner glyph show
  (before: the name alone), at 1280 x 720 the name and the class word (the spare stays hidden), on the win, the loss
  and the no-capsule Result. A unit test holds the tile's anatomy.
- **The nits.**
  1. The four stock names (Black Hole, Drop Pods, Ray Gun, Shard Launcher): the owner's call, not changed.
  2. "Crater Bunker: A starlit wall." is now "A bunker dug into a crater's rim." (d62712e).
  3. One spelling of the armor family, the game's "Armored" tag's (d62712e): Armored Car, Armored Train, Overtime
     Armor, Steamplate Armor, the War Path's Armor Column, the rules' "armor" (Shatter, Sunder, three signatures, three
     skins). The copy lint holds it. The strings' other regional spellings (colour, favourite, centre, harbour) are
     British; one locale for all of them is a wider choice for the lead.
  4. The old card names in comments (18ce7e7): the five content files REVIEW names and my vignettes now use the new
     names. Comments in other packages' files (visuals parts and effects, sim, render, ai and their tests) keep the
     old names; they are comments only.
  5. "Jave-lineer" (ae35b8b, HUD's files): the tray breaks a word before "-eer" after a stem of seven letters or more
     ("Javelin-eer"); short stems keep the syllable rule ("Engi-neer", "Volun-teer"). Only the break changes, so no
     tray gains or loses its names.
  6. Names at 800 x 360: three more tray names would bring them back, but that revisits the orchestrator's
     all-or-none decision of job 7 ("no tray names there is consistent"), and "Grenadier" for Rifle Grenadier would
     repeat another card's name. Left to the orchestrator.
  7. Mode select (77e31f5): the war's note under the pickers and the Daily's modifier box sit on slate; gold is the
     selected card's alone.

**Boards** (`S/polish/boards8/`, before left, after right): `gallery-{phone,desktop}-1..2.png` (the Army with its
age tabs and slots, Horse Artillery's card, Mode select, the Result, the War Plan); `army-slots-phone-zoom.png` (the
In battle band at 844 x 390, before over after); `result-mvp.png` (the MVP at 844 x 390 and 1280 x 720, before and
after); `army-ages-desktop-zoom.png` (the Army's header at 1280 x 720, before over after).

## 13. Job 9: the tray's names in every deck at 844 x 390 (REVIEW job 10, S2, blocking R2)

REVIEW job 10: at 844 x 390 the battle tray often showed no names at all. The tray shows all names or none (job 6), and
the check walks every troop a tray can hold: in the tightest tray (seven troops, both powers and the Fort button) a
name has a 43 px box at the 11 px floor, seven names could not fit it even in two lines with one hyphen, so every
deck lost its names there. With FACES' head-and-shoulders stills the cards became a row of near-identical heads. On
`polish` 113930a (`orch-check`, round 8, a fast-forward).

**Measured** (`S/polish/j9/probe.mjs`, the tightest tray in Chromium, every troop's name through the tray's own fitter
with the page's canvas): 844 x 390 and 844 x 340: card 50.6 px, name box 43 px, 11 px; 1280 x 720: card 80.6 px, box
73 px, 12 px; 800 x 360: box 40 px (24 names cannot fit, so none show, as decided); 667 x 375: box 21 px. Of the 160
troops a tray can hold, 7 could not fit at 844 x 390: Mammoth Matriarch (its tray name "Matriarch" could not either),
Elk Chieftain, Standard Bearer, Battering Ram, Rifle Grenadier, EMP Saboteur, Overclock Engineer. In one line at the
11 px floor, 138 of the 160 full names would not fit the 43 px box; the copy guide's two lines with one hyphen stay
the rule, and every short name is checked against it.

**The short tray names** (4125cc5; `hud.trayName`, the card's own words with one dropped or cut to a shorter word it
begins with, as job 6's six): Mammoth Matriarch -> Mammoth, Elk Chieftain -> Elk Chief, Standard Bearer -> Standard,
Battering Ram -> Ram, Rifle Grenadier -> Grenadier, EMP Saboteur -> Saboteur, Overclock Engineer -> Engineer. In the
tightest tray at 844 x 390, Mammoth, Standard, Grenadier and Saboteur break once with a hyphen ("Mam-moth",
"Sabo-teur"), Elk Chief takes two lines, Ram and Engineer one; at 1280 x 720 the full names show.

**The test** (089a2f6, HUD's files): the tray's name rules move from `Tray.tsx` into `nameFit.ts` unchanged, and
`src/ui/hud/test/trayNames.test.ts` walks every troop of every age and size class through them in the tightest tray's
boxes (43 px from 11 px, 73 px from 12 px) with the shipped text face's real widths:
`fixtures/ageborn-text-700.metrics.json`, written by `tools/fonts/face_metrics.py` from the face (advances and GPOS
kerning; within 0.3 px of Chrome's canvas on all 160 names, erring wide) and checked against the face's SHA-256. It
also fails on a short name the tray would never draw and on one not made of the card's own words. hud.spec's tightest
tray now checks the boxes are at least that wide and every name shows from 844 px, and none at 800 x 360 and
667 x 375.

**The AI-tells pass on the seven.** Specific (rule 1): each is made of the card's own words, none a stock name. No residue (3): no abbreviations or dots; the test rejects dead or foreign short names. Plain (9): plain nouns in
the names' title case. By method (10): the tray's one method (job 6's names too); checked for clashes within each age, since a deck
is one age: "Grenadier" repeats the Gunpowder card's name but never shares a tray with it; "Standard" stands on a card
with its banner; "Mammoth" is the roster's only mammoth; "Engineer" and "Saboteur" are the Future age's only ones.
Seen in the set (2): the trays below.

**The trays** (`S/polish/j9/trays.mjs` on the worktree's server: a Full War on the autopilot, the tightest tray, each
age's seven widest-named troops, the cards' names read from the page): every name shows at 844 x 390 and 1280 x 720,
in High and in Lite, in all eight ages (the Future and Cosmic decks ride in the first two ages' slots, since the
autopilot's war ends by Modern), and in REVIEW's two decks; at 800 x 360 none shows, as decided. In the tightest tray
at 844 x 390, 24 of the 160 names take one line, 100 two lines between words and 36 break once with a hyphen
("Cuiras-sier", "Car-bineer", "Dread-nought"); at 1280 x 720, 107 one line and 53 two, none broken.

**Boards** (`S/polish/boards9/`): `review-decks-844x390.png` (REVIEW's evidence, live over round 8 twice, above this
job's trays for the same two decks at 844 x 390 High); `review-decks-1280x720.png`; `trays-844x390-high.png`,
`trays-844x390-lite.png`, `trays-1280x720-high.png`, `trays-1280x720-lite.png` (Stone to Modern);
`trays-late-ages.png` (Future and Cosmic, both sizes and presets); `trays-800x360-high.png` (no names, every age).

**A finding for the lead: notched iPhones get no names** (`S/polish/j9/probe_inset.mjs`: the tightest tray in
Chromium with a phone's safe-area insets set through CDP's `Emulation.setSafeAreaInsetsOverride`; log
`S/polish/logs/j9-insets.log`). The tray pads each side to `env(safe-area-inset-left/right)`, which a notched iPhone
reports in landscape (44-59 px a side); Playwright's 844 x 390 has none, so the tray keeps 8 px there. With the
insets the name box is 31 px at 844 x 390 (insets 47, iPhone 12 to 14) and at 812 x 375 (44), 29 px at 852 x 393 (59,
iPhone 14 Pro to 16), 39 px at 896 x 414 (48), 40 px at 926 x 428 (47) and 37 px at 932 x 430 (59): under 43 px on
every one, so no deck shows names there (at 31 px, 101 of the 160 names cannot fit). Neither the specs nor REVIEW's
runs set insets. In landscape the tray sits below the notch, so its sides need to clear only the display's rounded
corners: with 16 px side padding the box is 40 px at 844 x 390 (17 names miss), 41 px at 852 x 393 (12 miss) and
49 px at 926 x 428 and 932 x 430 (all show). The wider notch of the iPhone X to 12 reaches about 20 px into the
tray's top corners, so a smaller padding needs a look on such a phone. Not changed in this job: the tray's padding
is HUD's, and the choice is the lead's: nameless trays on notched iPhones (the class mark and FACES' re-framed stills
carry the card), corner-only padding with about 17 more short names (the test would then walk a 40 px box), or more
room for the cards on such trays.

## 14. Job 10: card portraits at their shown size, and the tray's names on notched iPhones (blocking R2)

Two parts in one series on `polish` (459fd75, `orch-check` round 8, a fast-forward): FACES found every card in the
tray upscaled about 2x and soft on 2x screens; and REVIEW confirmed job 9's finding that a notched iPhone's tray showed
no names, so the lead chose the narrower sides and more short names; then CI's last red row (below). The before tree `S/polish/before10` (459fd75) on
8207, the worktree on 8206, the production build `S/polish/dist10` on 8208; scratch `S/polish/j10/`.

**The portraits.** The art provider draws a portrait at the pixel size it is asked for, and each place asked for one
size on every screen: the tray's cards 72 or 88 px, the power rings 72, the Fort button 140, every card tile
(`CardArt`) twice its nominal size, the card detail's figure 320. Now a portrait is asked for at its box's side (the
larger for `cover`, the smaller for `contain`) times the device pixel ratio (1 to 3), rounded up to 16 px and capped at
512 (`src/ui/components/portraitPx.ts`, ad6f4e1; the HUD's three in 5a0b87f, the card detail's in e4f28b7). A box is
measured when it appears (a callback ref, so a tray slot that gets its card later is measured then); nothing is asked
for before that, and both portrait hooks show the same picture at another size while a size loads, so a remounted or
resized card never flashes its glyph. A box that grows asks again once it has settled (200 ms); one that shrinks keeps
its picture. Nothing in it reads the stills, so FACES' re-framed stills, at any resolution, are drawn at the box's size.

Image pixels per device pixel where each portrait is drawn (`S/polish/j10/inv.mjs`: every portrait `<img>` on screen,
its natural size against the device pixels its box covers; under 1 is upscaled, soft):

| Where (CSS px shown) | 844 x 390, 1x | 844 x 390, 2x | 844 x 390, 3x | 1280 x 720, 1x | 1280 x 720, 2x |
|---|---|---|---|---|---|
| Tray cards (65 / 102) | 1.11 -> 1.23 | **0.55 -> 1.11** | **0.37 -> 1.07** | 0.86 -> 1.10 | **0.43 -> 1.02** |
| Power rings (44 / 75) | 1.64 -> 1.09 | 0.82 -> 1.09 | 0.55 -> 1.09 | 0.96 -> 1.07 | 0.48 -> 1.07 |
| Fort button (41 / 74) | 3.41 -> 1.17 | 1.71 -> 1.17 | 1.14 -> 1.17 | 1.89 -> 1.30 | 0.95 -> 1.19 |
| Army tiles (32-79 / 105-119) | 2.13-2.75 -> 1.00-1.19 | 1.06-1.38 -> 1.00-1.07 | 0.71-0.92 -> 1.00-1.03 | 1.41-1.60 -> 1.07-1.08 | 0.71-0.80 -> 1.01-1.07 |
| Collection tiles (81 / 113) | 2.77 -> 1.19 | 1.38 -> 1.09 | 0.92 -> 1.05 | 1.98 -> 1.13 | 0.99 -> 1.06 |
| Card detail figure (197 / 320) | 1.62 -> 1.06 | 0.81 -> 1.02 | 0.54 -> 0.87 | 1.00 -> 1.00 | 0.50 -> 0.80 |

Only the card detail's figure stays under 1, where it reaches the 512 cap (1280 x 720 at 2x, 844 x 390 at 3x); it is
seen until the live showcase cross-fades in. The stage's backdrop (a scene, not a card portrait) is not part of this.

**What it costs** (the same runs; the bytes are exact, the times were taken at the other tracks' load and only show
the direction). The Collection draws all 272 card portraits when it opens, as before; their data URLs stay cached for
the session: 24.4 MB at every screen before (224 px each); now 5.9 MB at 844 x 390 1x, 9.6 MB at 1280 x 720 1x, 16.3 MB
at 844 x 390 2x, 27.3 MB at 1280 x 720 2x and 30.5 MB at 844 x 390 3x (an iPhone: +6.1 MB). The encode work scales with
the pixels: from 18 % (844 x 390 1x) and 62 % (2x) to 115 % (1280 x 720 2x) and 131 % (844 x 390 3x) of before. The tray's seven cards at 3x hold 0.73 MB of data URLs
and 1.2 MB decoded (0.12 and 0.14 before). None of this is in the memory governor's plan (WebKit's 200 MB is the unit
sheets' budget, on the GPU) or in the memory hook's total (`textureMemory.ts` counts textures and the art caches'
decoded copies, not the DOM's own images or data URL strings); against WebKit's peak of 345-395 MB in a war the
iPhone's extra 6-7 MB is small, and the war itself is unchanged: memory.spec below. A further saving is open: the
Collection could ask only for the tiles near the screen (about 20 to 40 of 272), which would cut its encode work and
cached data URLs by about 85 % at every size.

**Boards** (`S/polish/boards10/`, before left, after right, device pixels): `crops-tray-cards.png` (x2),
`crops-tray-powers.png` (x2), `crops-army.png`, `crops-collection.png`, `crops-card.png` (the live showcase covers the
figure there; the lg card's tile shows).

**The notched tray.** The tray's sides keep 14 px where the safe area is larger (a75e871 set 16, 4f4f29e 14; HUD's
`hud.css`): in landscape the sensor housing sits at mid-height, above the tray, and at the tray's lowest controls
(above the 21 px home indicator) the rounded corners cut 3-14 px. Measured with each phone's insets
(`S/polish/j10/notch.mjs`, CDP; logs `S/polish/logs/j10-notch.log` for 16 px, `j10-notch14.log` for 14 px), the
tightest tray's name box:

| Screen (phones) | Insets | Box, 16 px sides | Box, 14 px sides | Names that missed, before short names |
|---|---|---|---|---|
| 812 x 375 (iPhone X, XS, 11 Pro, 12 and 13 mini) | 44 / 50 | 39 px | 40 px | 29 at 39 px |
| 844 x 390 (iPhone 12 to 14) | 47 | 40 px | 41 px | 17 at 40 px |
| 852 x 393 (iPhone 14 Pro to 16) | 59 | 41 px | 42 px | 12 at 41 px |
| 874 x 402 (iPhone 16 Pro) | 62 | 45 px | 45 px | 0 |
| 896 x 414 (iPhone XR, 11, XS Max, 11 Pro Max) | 48 / 44 | 48 px | 48 px | 0 |
| 926-956 x 428-440 (the Plus and Max models) | 47-62 | 49-53 px | 49-50 px (956: 53) | 0 |

The smallest box with 16 px sides was 39 px, not the 40 of the brief, so the short names are fitted to 39: 29 more
(9516288), the card's own words as before. Stone: Bolas, Atlatl, Rockfall. Bronze: Colossus, Raider, Sling, Discus,
Elephant, Belly Bow. Medieval: Longbow, Knight (Destrier Knight), Crossbow. Gunpowder: Surgeon, Coehorn, Drummer,
Marshal. Industrial: Harpoon, Rider, Scientist, Train. Modern: Trooper (Bazooka Trooper), Radio, Sandbag, Sergeant
(Bulldog Sergeant), Fortress. Future: Lance (Lance Corporal), Overload (Overload Android). Cosmic: Sunball, Golem.
"Elephant" had no break the tray allows, so the fitter may now break after a vowel before ch, sh, th, ph or wh
("Ele-phant", 9aa5a62); of every troop's name and tray name at boxes of 21 to 73 px only "Elephant" changes. A short
name shows only where the full name cannot fit: on a notched 844 x 390, "Rockfall Shaman" and "Atlatl Thrower" keep
their full names.

**A pixel of margin** (the lead, after CI's red row below). Every tray name fits from 38.96 px (Mothership's
"Mother-" is the last), so a 39 px box had none. More short names cannot buy it: at 38 px eight more names miss, two
of them with no fair short form (Android Pair would be "Pair", Mothership "Mother"), and at 37 px Blunderbuss and
Mesmerist have none at all. So the margin comes from the layout: 14 px sides (still clear of every model's corners)
give 40-42 px on the notched phones, and with 800 x 360's 40 px every tray that shows names has at least a pixel over
the 39 px the names are fitted to; 844 x 390 has four.

`trayNames.test.ts` walks 39 px (the floor), 40, 41, 42, 43 and 73, and now also fails on a tray name another card of
the same age goes by. hud.spec reads the tray's own fit, in that browser's font: every tray that shows names keeps
boxes of 39 px or more and shows every name, and a hidden name's `data-name-misses` (its box and the troops that did
not fit) goes into the failure message; a Chromium test sets each of the three smallest phones' insets and checks the
14 px sides too. The tightest tray shows its names at 800 x 360, as the lead agreed (it was nameless only because the
names did not fit), and 667 x 375's box (21 px) shows none. The copy guide's tray rule says 39 px.

**CI's red row** (`main-ipy06f` c42faf0: hud.spec's tightest tray at 844 x 390 and 844 x 340, every name hidden while
the box check before it passed). Not the metrics: the tray cached its all-or-none answer per font family, width and
size, and a cold page that measured before "Ageborn Text" had arrived (the fallback face's widths) kept every name
hidden for good, even after the face loaded. Reproduced here with the face's files held back 5 s
(`S/polish/j10/fontdelay2.mjs`): on job 10's first build the names stayed hidden before and after the face loaded; with
ca1053c (the cache key counts finished font loads) they show. The same would have hit a phone on a slow link. The
headless shell CI uses (`chromium-headless-shell`, tried here too) measures the same boxes and names as Chrome.

**The notch, for the lead.** The tray's controls start 265-323 px down. The iPhone 13's and 14's notch ends at about
276 px (the 13 mini's at about 269) and the Dynamic Island at about 259, so those phones are clear. The wider notch of
the iPhone X to 12 (2017-2020) reaches about 292-319 px and 30 px in, so on those phones, held with the notch on the
left, it covers the gold counter's coin and the first letter of "Army" (x 14-30, y 265-292 at 812 x 375; 278-300 at
844 x 390; a few pixels at the pill's top on the XR, 11 and the Max models); the digits stay clear
(`S/polish/boards10/notch-x-gold.png`, taken with 16 px sides). The pill has about 8 px to spare in later ages
("142 +9.5/s"), so moving its text clear needs HUD's layout (a cluster 16 px wider would take the cards' boxes back
under 39). Seen on the way (not this job's): at 812 x 375, as at 800 x 360, the Council button's label does not fit
and hides while Evolve keeps its label.

**The trays** (`S/polish/j10/trays.mjs`, job 9's with a phone's insets set through CDP: a Full War on the autopilot,
the tightest tray, each age's seven widest-named troops): every name shows on the notched 812 x 375 (High and Lite),
844 x 390 (High) and 852 x 393 (Lite) in every age, with the Future and Cosmic decks and the shortened names the long
decks miss (Elephant, Belly Bow, Longbow, Crossbow, Drummer, Train, Fortress), and at 800 x 360; without a notch,
844 x 390 and 1280 x 720 in High and Lite show every name as in job 9, in full wherever it fits. (Taken with 16 px
sides; 14 px only widens the notched boxes by a pixel, `trays-812x375-notch44-high-14.png`.) Boards
(`S/polish/boards10/`): `trays-812x375-notch44-{high,lite}.png`, `trays-844x390-notch47-high.png`,
`trays-852x393-notch59-lite.png`, `trays-812x375-notch44-rest-late.png`, `trays-844x390-{high,lite}.png`,
`trays-1280x720-{high,lite}.png`, `trays-800x360-high.png` and `trays-812x375-notch44-high-final.png` (after the tag
fix below), `infield-tag-812.png` (the tag before over after), `notch-x-gold.png`.

**A tag over a name** (354cf04, HUD's files): with names on the short cards of 812 x 375 and 800 x 360, the In field
tag at 36 % covered a two-line name's first line ("Mar-" of Grand Marshal, seen in the notched trays). A state tag now
sits 36 % down or just above the name's text, whichever is higher (`--name-top`, set where a name shows); on the taller
cards of 844 x 390 and 1280 x 720 nothing moves.

**The AI-tells pass on the 29.** Specific (rule 1): each is made of the card's own words; the role words ("Knight",
"Trooper", "Rider", "Raider", "Sergeant", "Golem", "Train") are each the only one in their age, which the test now
holds, and the portrait carries the rest. No residue (3): no abbreviations or dots (tested). Plain (9): plain nouns in
the names' title case. By method (10): one method, a word dropped or cut to the word it begins with; a card named for
its weapon goes by the weapon (Sling, Belly Bow, Longbow, Crossbow, Harpoon, Lance), as players call such units.
"Sergeant" now stands for a Medieval and a Modern card, as "Grenadier" does for a Gunpowder and a Modern one (job 9):
a deck is one age, so they never share a tray. Seen in the set (2): the trays below.

## 15. Job 11: a long list's portraits, the left cluster on notched iPhones, T-R4, the tray's tap

The orchestrator's job 11: four follow-ups for the release after R2, in order.

### Item 1: the Collection asks only for the portraits near its screen (3340669)

A 3x iPhone held about 30 MB of portraits in the Collection, because every tile asked for its full measured size as
soon as it mounted. Now a tile in a scrolled list (`usePortraitPx(..., near)`, used by `CardArt`) watches its
scroller (the nearest scrolling ancestor, `.ui-screen__body` here) with two IntersectionObservers: within two screens
(a 200 % margin) it asks for a 48 px preview, within half a screen (50 %) for its measured size. The tiles further away
got their previews one or two at a time while the page was idle (`requestIdleCallback`, or a 60 ms timer in Safari);
REVIEW's R3 check replaced that: every tile now asks for its preview as it mounts (below). A tile shows the same
picture at another size while a size loads, so a preview is replaced in place.

Settled memory at 844 x 390 on 3x (`S/polish/j11/settle.mjs`, the encodes counted at the canvas): before (a4d632b)
272 portraits at full size, 29,137 KB; after, 2 s after opening 16 at full size (2,100 KB) and 57 previews, at 20 s
16 at full size and 265 previews (1,662 KB): about 3.8 MB in all, 87 % less.

**The scroll proof** (c087362; production builds, `S/polish/j11/coll.mjs` through `quiet.sh` at load 0.6-1.5, a fresh
page per run, scrolling from 2 s after opening, the hardest moment for lazy portraits; logs
`S/polish/logs/j11-scroll{,-b,-c}.log`). The first run showed a cost: a 3000 px/s fling drew a portrait for every tile
it passed and fell to 12.8 fps. A long list's starts now share a per-frame budget (`PORTRAIT_FRAME_BUDGET`: at most 2
a frame, a preview a quarter), and a tile flung past before its turn starts nothing. With it, on the Collection's 272
cards ("glyph" frames: a tile on screen without its portrait yet, its frame, cost, name and class glyph showing):

| 844 x 390, 3x | before (a4d632b) | after |
|---|---|---|
| on opening | 272 portraits, 29,137 KB | 96-100, about 2.6 MB |
| 300 px/s | 59.3 fps, no glyph frame | 59.4 fps, no glyph frame |
| 600 px/s | 58.1 fps, none | 58.6 fps, none |
| 1500 px/s | 55.8 fps, none | 54.4 fps, none (previews in 4 of 172 frames) |
| 3000 px/s (a hard fling) | 53.2 fps, none | 36.8 fps, glyphs in 18 of 60 frames (at most 17 tiles), previews in 53 |
| a jump to the end | none | glyphs for 18 of 120 frames (about 0.3 s), all drawn within 2 s |
| settled 20 s, then 300 px/s | (as opening) | 3.75 MB, every tile drawn; 59 fps, none |

At 1280 x 720 on 2x: 1500 px/s 51.7 fps (before 55.7), no glyph frame; a jump to the end shows glyph tiles for 33
of 120 frames (about 0.55 s), none after 2 s. So scrolling at reading and flick speeds never shows a tile without
its art; a hard fling or a jump in the first seconds after opening shows previews and, for a moment, glyph tiles,
and none once the idle previews have run (about 20 s). One more cost, for the visuals' owner: a scroll through the
whole list draws every tile's full size, and the provider's portrait cache keeps each (about 22.9 MB after a scroll
to the end), so the saving holds for the screens a player has not scrolled to. A bound on that cache is requested
(`docs/requests/polish-portrait-cache-bound.md`).

### REVIEW's R3 check of item 1 (S2), and the UI side of the cache bound

REVIEW's early R3 verdict asked three things of item 1:
- every tile's 48 px preview within about a second of opening, so a hard fling meets previews and never bare tiles;
- no full size started while the list moves faster than about 2000 px/s;
- with SIG-ART's byte-bounded provider cache (e48d388, merged as 9128ec4), the UI side bounded too.

The scroll proof above started its scrolls 0.6 s after its wait, so "from 2 s" there means 2.6 s after the first
portrait showed. Below, every time says what it counts from.

**What changed** (all in `src/ui/components/portraitPx.ts` and `kit.ts` unless named):
- **Every tile asks for its preview as it mounts** (8a50c0e). The tiles within two screens of the view jump the line,
  and a near-line start is skipped once its tile has left the zone (4a6b7b0): a fling's passed tiles wait in list
  order. The idle-time previews are gone.
- **No full size while flung** (8a50c0e). A full size waits while the scroller moves faster than 2000 px/s. The speed
  is smoothed over the scroller's own scroll events and reads 0 after 120 ms without one, so the tiles where a fling
  comes to rest start at once.
- **The frame ration** (4a6b7b0): the full sizes about to show go first, 2 a frame, then up to 8 previews. Two other
  ways were measured and dropped:
  - a separate allowance of 12 previews beside the full sizes (8a50c0e) finished the previews no sooner (2.01 against
    2.05 s from the list's mount). It drew the view later (533 against 338 ms), with more frames over 100 ms in the
    first 3 s (10 against 4);
  - at most 6 previews in flight ran the opening at 53 fps, but the previews took 2.3 s and early flings outran them.
- **The UI's caches within byte bounds** (8fa0b90): full sizes 8 MB, previews 4 MB apart, so a run of full sizes
  never pushes the previews out, and the latest of each picture 4 MB.
- **A far tile goes back to its preview** (8fa0b90, 244aab5). Two screens away, a tile on its full size goes back to
  its 48 px preview. `usePortrait`'s `release` lets go of the replaced size in the kit, and in the provider through
  `dropPortrait`. That is duck-typed and passed through the screens' environment (`context.tsx`, `ScreenHost.tsx`),
  `MetaHost.tsx` and the dev screens page. The tile asks for its full size again once it is about to show.
- **One observer per scroller, one zone per tile** (e834bf4). Every tile kept watching both zones and cost the
  300 px/s scroll 40 fps against 53. Now each scroller and margin has one IntersectionObserver, and a tile is watched
  only for what it waits for:
  - until its preview, whether it is near;
  - on its preview, whether it is about to show;
  - on its full size, whether it is two screens away.
- **Never bare while a size loads** (e834bf4). The meanwhile picture is the latest shown, else the preview, else what
  the tile shows now. The latest-of-each-picture cache could have let a preview go: one back pass showed a tile
  without its art for a frame.

**Why not "within a second" from the UI side.** A Chromium trace of the Collection's first 2.5 s at 844 x 390 on 3x
(`S/polish/j11/trace.mjs`): the main thread was busy for 1,768 ms, and 648 ms of it went to "Decode Image" (736
slices). Every portrait, preview or full size, decoded its card's two 320 px stills on the main thread. So a preview
costs nearly what a full size costs, and the previews were in about 2.0 s after the list mounted at desktop speed,
however they were paced. The fix is the visuals' (`docs/requests/polish-portrait-still-decode.md`). SIG-ART's first
answer, decoding the stills off the main thread, was tried below and does not ship: at 4x CPU it made REVIEW's case
worse. SIG-ART builds the request's second option instead: a 48 px preview sheet, `portrait({ ..., preview: true })`,
2 decodes in place of about 320. Switching the list's tiles to it is POLISH's follow-up.

**The UI side's bound, before SIG-ART's decode** (e834bf4 against 9128ec4, the provider's bound alone). The game's
Collection, 300 px/s to the end and back to the top (SIG-ART's script with the memory read after a forced collection,
`S/polish/j11/scroll2.mjs`; `quiet.sh`; log `S/polish/logs/j11-scroll2-k.log`). "Blank" counts the frames with a tile
on screen without its art. "Strings" is CDP's `backingStorageSize`. A portrait's data URL is an external string:
holding 510,448 bytes of data URLs leaves `usedSize` flat and raises `backingStorageSize` by exactly that much. So the
heap of about 44 MB read before (`usedSize`) never saw the portraits.

| | e834bf4 (the UI's bound) | 9128ec4 (the provider's bound alone) |
|---|---|---|
| 844 x 390, 3x: blank frames, down / back | 0 / 0 | 0 / 0 |
| fps, down / back | 51.0 / 52.4 | 51.8 / 55.3 |
| the provider's portraits after the round trip | 5.06 MB (476 dropped) | 23.99 MB (195 evicted) |
| strings after the round trip (opening: 73.9 MB) | 78.62 MB | 97.34 MB |
| 1280 x 720, 2x: blank frames, down / back | 0 / 0 | 0 / 0 |
| fps, down / back | 30.7 / 31.6 | 31.8 / 37.4 |
| the provider's portraits after the round trip | 7.56 MB (408 dropped) | 23.97 MB (3 evicted) |
| strings after the round trip (opening: 75.0 MB) | 80.88 MB | 94.55 MB |

The way back draws again the full sizes the bound let go of, which costs some frames at 1280 x 720.

**What ships: d36710d, without the decode, at CPU x1** (`quiet.sh`; logs `S/polish/logs/j11-final-r3-d6fd.log`
for the opening, `j11-ship-x1.log` for the flings, `j11-scroll2-k.log` for the round trip above). The opening, from
the Collection list's mount (`open2.mjs`, 844 x 390 on 3x, medians of 3 runs, load 0.3): first portrait 163 ms, every
tile in view 214 ms, all 272 drawn 1,437 ms (171 at 1 s), 46 fps over the first 3 s, 10 frames over 50 ms. Flings and
jumps (`coll.mjs`, the dev Collection; "glyph" frames show a tile without its art):

| starting after the first portrait | 844 x 390, 3x | 1280 x 720, 2x |
|---|---|---|
| 0.3 s, 3000 px/s | no glyph frame, 27.2 fps | 9 frames with at most 4 tiles, 16.7 fps |
| 0.3 s, a jump to the end | the view bare for 13 of 120 frames, all drawn within 2 s | 25 of 120 frames, all drawn within 2 s |
| 1.6 s, 3000 px/s and a jump | none; 50.8 fps | none; 51.4 fps |
| 2.6 s, 3000 px/s and a jump | none; 51.4 fps | none; 51.2 fps |
| 2.6 s, 300 / 600 / 1500 px/s | none; 59.1 / 56.4 / 49.0 fps | 1500 px/s: none, 51.9 fps |

The round trip at 300 px/s is the table above (e834bf4, the same code): no blank frame either way at either size.

**A slow phone: REVIEW's case at 4x CPU** (the game's Collection at 844 x 390 on 3x under CDP's 4x CPU slowdown, 300
px/s down from the moment the first portrait shows, then back; `scroll2.mjs` with `CPU_RATE=4 WAIT_MS=0`; log
`S/polish/logs/j11-slow4b.log`, one run each, d36710d's first run in `j11-slow4.log`):

| | R2 (a4d632b) | job 11 without the UI's bound (9128ec4) | d36710d (ships) |
|---|---|---|---|
| first portrait after the album tap | 4,289 ms (all 272 drawn by then) | 1,905 ms (16 drawn) | 1,845 ms (17 drawn) |
| down: frame rate | 12.7 fps | 1.3 fps | 1.2 fps (first run 1.5) |
| down: frames with a bare tile | 0 | 39 of 40, up to 24 tiles | 39 of 41, up to 24 tiles (first run 45 of 48) |
| bare tiles left in the list at the end | 0 | 111 | 39 |
| back: frame rate, bare frames | 12.9 fps, 0 | 8.3 fps, 0 | 7.0 fps, 0 |
| strings after the round trip | 95.8 MB | 97.0 MB | 79.6 MB |

So the UI's bound does not make a slow phone worse: the way down is the same as job 11 without it. The way back is
1.3 fps slower, because it draws again the full sizes it let go of, and it holds 17 MB less. Job 11 as a whole does
make this case worse than R2:
- R2 drew every portrait before it showed the first, a 4.3 s wait, and then scrolled at about 13 fps with every tile
  drawn;
- job 11 shows the Collection 2.4 s sooner, but a scroll started at once meets about 1.3 fps and bare tiles for most
  of the way down, while the previews are still being drawn.

The preview sheet removes nearly all of that drawing, so the follow-up that switches the tiles to it is the fix.
Without it, the list could start no far previews while it scrolls. That was not tried here.

**Behind one switch, off** (b7effa3). REVIEW's R3 verdict: the lazy path is an S1 on slow phones until the preview
sheet ships, and everything else in job 11 ships. `LIST_PORTRAITS_LAZY` in `portraitPx.ts` now holds the whole lazy
path: CardArt's near-the-view asks, its release of far full sizes, and the UI caches' byte bounds. It is off, so every
card tile asks for its full size as it mounts and the UI keeps every portrait, as in R2. The off state was checked
against R2 on the game's Collection, 844 x 390 on 3x, 300 px/s down from the first portrait and back (one run each,
`S/polish/logs/j11-off.log`):

| | x4: b7effa3 | x4: R2 (a4d632b) | x1: b7effa3 | x1: R2 |
|---|---|---|---|---|
| first portrait after the album tap (all 272 drawn by then) | 13.3 s | 14.9 s | 1.70 s | 1.43 s |
| down: fps, bare frames | 22.7, 0 | 15.8, 0 | 55.2, 0 | 55.0, 0 |
| back: fps, bare frames | 17.3, 0 | 17.7, 0 | 55.6, 0 | 55.5, 0 |
| strings after the round trip | 95.8 MB | 95.8 MB | 95.6 MB | 95.6 MB |

The x4 opening took 13-15 s in this run, where R2's took 4.3 s in the slow-phone run above; in this run the two builds
match each other.

**The ship gate for the lazy path** (REVIEW), with the tiles on the preview sheet and the switch on:
- at 4x CPU and 844 x 390 on 3x, a 300 px/s scroll started as the list appears shows no bare tile (previews count) at
  about 10 fps or more;
- the list appears no later than R2's (4.3 s);
- the CPU x1 numbers hold.
The evidence is one `quiet.sh` run of `S/polish/tools/slow4b_r3.sh` (three builds) and `S/polish/tools/ship_x1.sh`.

**On again, on the preview sheets** (6890a10 merges SIG-ART's `portrait-sheet` b1eb2d1; 11a9a6b):
- a list tile's 48 px preview asks for `preview: true`, so the provider draws it from two WebP sheets, two decodes
  for the whole list;
- `LIST_PORTRAITS_LAZY` is on;
- `PORTRAIT_FLING_PX_S` is 100 px/s, so the full sizes wait through a steady reading scroll and the tiles sharpen
  where it slows. With 2000 px/s, SIG-ART measured the 4x case at 3.2 fps with 45 of 100 frames bare.

REVIEW's ship gate, one `quiet.sh` run, 22:48-23:00 UTC at load 3-5 (`S/polish/tools/gate_r3.sh`, log
`S/polish/logs/j11-gate.log`). The slow phone first: the game's Collection at 844 x 390 on 3x, CPU x4, 300 px/s down
from the first portrait and back:

| | 11a9a6b (lazy, the sheets) | b7effa3 (switch off) | R2 (a4d632b) |
|---|---|---|---|
| first portrait after the album tap | 1.50 s (12 drawn) | 17.6 s (all drawn) | 15.3 s (all drawn) |
| down: fps, frames with a bare tile | 12.6, 0 | 16.9, 0 | 20.6, 0 |
| bare tiles left at the end | 0 | 0 | 0 |
| back: fps, bare frames | 13.9, 0 | 16.3, 0 | 21.0, 0 |
| strings after the round trip | 74.8 MB | 95.8 MB | 95.8 MB |

R2's opening took 4.3 s in the earlier slow-phone run and 15.3 s here, so the gate's "no later than R2" holds either
way.

At CPU x1, the opening from the list's mount (`open2.mjs`, medians of 3): first portrait 248 ms, every tile in view
318 ms, all 272 drawn 1,030 ms (256 at 1 s), 53 fps over the first 3 s, 4 frames over 50 ms. With the switch off: 889
ms, 2,755 ms, 3,175 ms, 7.7 fps and 19 frames.

Flings and jumps (`coll.mjs`, the dev Collection; "glyph" frames show a tile without its art):

| starting after the first portrait | 844 x 390, 3x | 1280 x 720, 2x |
|---|---|---|
| 0.3 s, 3000 px/s | no glyph frame, 35.5 fps | 5 frames with at most 6 tiles, 38.1 fps |
| 0.3 s, a jump to the end | the view bare for 13 of 120 frames, all drawn within 2 s | 26 of 120 frames, all drawn within 2 s |
| 1.6 s, 3000 px/s and a jump | none; 48.9 fps | none; 50.6 fps |
| 2.6 s, 3000 px/s and a jump | none; 50.5 fps | none; 52.9 fps |
| 2.6 s, 300 / 600 / 1500 px/s | none; 59.4 / 58.1 / 54.6 fps | 1500 px/s: none, 53.6 fps |

The game's Collection at 300 px/s down and back, at CPU x1:

| | 844 x 390, 3x: 11a9a6b | 844 x 390, 3x: switch off | 1280 x 720, 2x: 11a9a6b | 1280 x 720, 2x: switch off |
|---|---|---|---|---|
| blank frames, down / back | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| fps, down / back | 54.9 / 55.3 | 54.8 / 55.4 | 38.4 / 40.2 | 40.2 / 39.9 |
| strings after the round trip | 74.0 MB | 95.8 MB | 75.2 MB | 93.1 MB |

Holding the full sizes at 100 px/s means a steady reading scroll shows previews for the rows coming in: in the 300
px/s scroll, 891 of 937 frames had a preview in view. The tiles sharpen once the scroll slows or stops. On a loaded
machine after a 300 px/s scroll, the 6 previews left in view at 844 x 390 sharpened within 0.9 s, and 22 at 1280 x
720 within 2.2 s.

How a scroll in progress reads (REVIEW's condition; `S/polish/shots12/`):
- `preview-vs-full-844x390.png` is the worst case: the 48 px previews at 3x, enlarged 4.7 times. They are soft but
  read as their cards, with the same shapes, colours and framing (the cauldron, the trebuchet, the arrows), and the
  cost, level and class marks stay sharp, as the tile draws them.
- At 1280 x 720 on 2x (`scroll-moving-1280x720.png`) a preview is enlarged 3.6 times. The incoming rows there were
  mostly unowned silhouettes, which read the same at any size.
- When a preview sharpens, the detail steps in (arrowheads, a rim) without a change of colour or place. REVIEW's 120 ms
  cross-fade would soften that step; it is left for a later pass, with the jump target's previews asked for first.

**SIG-ART's decode, tried and not shipping** (`portrait-decode` d6fd8c7, merged in scratch onto 020ce88; `quiet.sh`
at load 0.3-1.8; `S/polish/tools/final_r3.sh`, log `S/polish/logs/j11-final-r3-d6fd.log`). At CPU x1 it brought every
preview in about a second after the first portrait. At 4x CPU, SIG-ART measured REVIEW's case going from 22 frames with
bare tiles to 98, up to 24 tiles, with 32 tiles still bare at the end of the list: each still needed three async steps.

The opening, from the Collection list's mount (`S/polish/j11/open2.mjs`, 844 x 390 on 3x, CPU x1, medians of 3 runs;
the earlier builds from the runs above, at a busier load):

| | before job 11 (a4d632b) | job 11's report (c087362) | R3, what ships (e834bf4) | with the decode |
|---|---|---|---|---|
| first portrait | 846 ms | 233 ms | 163 ms | 149 ms |
| every tile in view drawn | 2,988 ms | 609 ms | 214 ms | 208 ms |
| all 272 drawn | 3,314 ms | not within 3 s (74 at 2 s) | 1,437 ms | 1,193 ms |
| drawn at 1 s | 71 | 44 | 171 | 221 |
| frame rate over the first 3 s | 7.3 fps (longest frame 846 ms) | 51 fps | 46 fps | 56.7 fps |
| frames over 50 ms | 20 | 6 | 10 | 1 |

Flings and jumps with the decode (`coll.mjs`, the dev Collection):

| starting after the first portrait | 844 x 390, 3x | 1280 x 720, 2x |
|---|---|---|
| 0.3 s, 3000 px/s | no glyph frame, 49.7 fps | 3 frames with at most 3 tiles, 45 fps |
| 0.3 s, a jump to the end | the view bare for 15 of 120 frames, all drawn within 2 s | 25 of 120 frames, all drawn within 2 s |
| 1.6 s, 3000 px/s and a jump | none; 54.4 fps | none; 54.1 fps |
| 2.6 s, 3000 px/s and a jump | none; 54.1 fps | none; 55.3 fps |
| 2.6 s, 300 / 600 / 1500 px/s | none; 59.5 / 59.1 / 55.8 fps | 1500 px/s: none, 56.4 fps |

The game's Collection, 300 px/s to the end and back, with the decode (`scroll2.mjs`):

| | 844 x 390, 3x: with the decode | 844 x 390, 3x: the provider's bound alone | 1280 x 720, 2x: with the decode | 1280 x 720, 2x: the provider's bound alone |
|---|---|---|---|---|
| blank frames, down / back | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| fps, down / back | 55.3 / 55.5 | 54.6 / 55.6 | 47.1 / 49.0 | 47.9 / 49.9 |
| the provider's portraits after the round trip | 5.10 MB (476 dropped) | 23.99 MB (195 evicted) | 7.60 MB (408 dropped) | 23.97 MB (3 evicted) |
| strings after the round trip (opening: 73.7 / 74.8 MB) | 78.49 MB | 97.16 MB | 80.76 MB | 94.37 MB |

With the decode at CPU x1, every tile's preview was in about 1.2 s after the list mounted. Flings from 1.6 s and every
reading speed met art in every frame. A hard fling in the first half second met previews at 844 x 390, and 3 bare tiles
for 3 frames at 1280 x 720. The round trip held 18.7 MB (844) and 13.6 MB (1280) less than the provider's bound alone,
at the same frame rate.

### Item 2: the left cluster on notched iPhones, and one rule for the round labels (260b9bd)

**The housing.** In landscape the iPhone X to 12 (insets 44-50 a side) has its housing at mid-height, about
`inset - 14` px deep and 210-226 px long, so it reaches 6-40 px down into the tray's top corners: at 812 x 375 it covered
the gold counter's coin (x 19-32) and the "A" of "Army" (job 10's finding). Moving the text clear needed about 13-19 px
that the gold row did not have: it held the coin, the gold, the income and, under them, the army counter, and four
digits with the top income ("1240 +15.5/s", Overdrive with both income picks) already ran past the pill at 812 and 844
without any notch. Taking the room from the cards would have pushed their name box under the 39 px every name is
fitted to.

**The change** (Tray.tsx, Stance.tsx, hud.css):
- The gold counter holds the gold and, under its digits, the income (18 px and 12 px on phones; 22 px and 13 px on
  desktops, where the pill had room to spare). Four digits fit inside the pill's padding on every phone (3-21 px to
  spare); on the 12 mini, whose housing is the deepest (insets 50), they reach 3 px into the pill's right padding.
- On a notched iPhone the gold starts 2 px past the housing (`--hud-notch`: `inset - 14` for insets 40-55, else 0;
  the pill's face still runs under the housing). Safari reports the same inset on both sides whichever way the phone
  is held, so the rule holds either way; the Dynamic Island (59-62) ends above the tray. At the right end, the outer
  power ring's top-right arc meets the rounded housing only at its edge (`S/polish/j11/notch0/*-R.png`).
- The army counter ("Army 44/60") is a badge set into the top of the stance's frame, like a legend: DESIGN A9.2 lists
  it with the stance (item 3), and A16.1 names this very move ("the Army counter becomes a badge on the stance flag").
  It arrives with the stance (the same tutorial beat), sits inside the tray, and turns red at the cap.

**The round labels.** At 812 x 375, 800 x 360 and 667 x 375 the round buttons are 44 px and "Council" (37 px at the
11 px floor) needed a pixel more than its button gave, so it gave way to its icon while Evolve kept its label. One rule
now: a rim label may reach a pixel past its button (`rimLabelAvail`, with 2 px tags on phones, which keeps 2 px between
two such labels on buttons 4 px apart), and the pair shows or hides together (`:has` in hud.css), never one bare beside
one labelled. Both now show at every size; with a label made too wide on purpose both give way
(`S/polish/j11/notch5/`).

**Boards** (`S/polish/boards11/`; the widest state: four digits, the top income, a full army):
- `cluster-wide.png`: the left cluster before and after at 1280 x 720, 800 x 360, 812 x 375 (insets 44) and
  844 x 390 (insets 47), the housing drawn in red.
- `stance-wide.png`: the stance and the army badge, the same sizes.

### Item 3: the General's avatar to the troops' rule (REVIEW's T-R4; e3cb40d, b351f2c, 573e324)

REVIEW's recommendation was to keep the vector route (it reads at chip size, composes at runtime and acts in
expressions) and close the style gap inside it, with FACES' three renders (`S/faces/tr4/`) as the reference sheet.
Its five points, as done:
1. **The troops' line.** The General and everything drawn with it (the Result's props) take `troopRamp`: the outline
   in the fill's own dark (x 0.46, value at most 0.42), never the fixed near-black "ink", which is now the skin's own
   outline. Its weight follows the size shown (`avatarLine`): about 1.1 px at 26 px, 1.6 at 64 and 2.5 at 150, where
   the fixed 3.5-unit line was 4.4 px at 150 px; the Result's stage draws at 0.65. The profile frames and banners
   keep the art sheet's rule (their tone test caps the line's value at 0.385).
2. **The troops' shading.** The shadow band and the top rim in the fill's own hue, lit from the upper left, on the
   face, the hat and the top (the parts' own bands and slivers, now through the troops' ramp).
3. **The head kit's features** (`heads.py`): big eye whites (7 x 7.8 units, about twice the old eye) with
   near-black pupils, the eye tint only warming the pupil as the troops show no iris; skin lids over the sleepy,
   sharp, almond and tired eyes (a polygon along the white's own top arc, so the lid's outline follows the eye);
   the happy closed arc; dark rounded brows (the hair a step darker, each a bar with its own outline); bulbous noses
   with the rim and band; the kit's dark mouth, its teeth and a rose tongue. The eye pieces (glasses, monocles, the
   patch, goggles, shades) grow with the eyes; the Result's peeking and dizzy eyes take the kit's white and pupil.
4. **The skin tones** stay the creator's own eight (#F7D7B5 to #4E2C1C), drawn with the troops' rule: the line, the
   shadow band and the rim in each tone's own hue. Job 11 first took the head kit's eight complexions, lit as the
   renders show them; REVIEW's early R3 check called that an S1: the kit's range is compressed toward ash, so every
   player's chosen tone changed (the ranger's tan to pale pink, the deepest to a medium brown). The creator's tones are
   back, and FACES adds deeper, warmer complexions to the troops' kit separately. Board
   `S/polish/boards11/tr4-tones.png`: all eight tones at 150, 64 and 26 px, before (a4d632b) and after.
5. **Hats and tops from the troops' kits**, as FACES mapped its samples: Ranger Hat is the Carbineer's grey felt
   slouch hat (the very wide brim dipping at the front, the pinched crown, the leather band, the stitched binding);
   Olive Helmet the Trench Raider's Brodie (the "soup bowl" brim with its rivets, the band, khaki netting, worn paint,
   the chin strap); Red Headband the Javelineer's, with its verdigris laurel sprig and trailing ties. The Leather Vest
   takes the Carbineer's cream neckerchief and leather bandolier with brass cartridge tips, the Padded Jacket the
   Trench Raider's khaki webbing and breast pocket, the Tunic the Javelineer's verdigris brooches. The names stay
   true, so none changes. No troop wears a horned helm or a crown, so Horned Helm and Tin Crown stay costume pieces
   in the new rule (a question for the lead). The 96 earned wearables take the rule and keep their own drawings;
   matching each to a troop is the next step if wanted.

A dev page, `?dev=1#avatarstyle`, shows FACES' three looks at 150, 96, 64, 32 and 26 px, every skin, every part and
wearable, the emotes and the moods. Boards (`S/polish/boards11/`):
- `tr4-samples.png`: FACES' three looks, before and after at 150, 64, 32 and 26 px, beside the renders;
- `tr4-parts.png`: the skins, eyes, brows, noses, mouths, starter hats and tops and the emotes, before over after;
- `tr4-result.png`: the Result's mallet moment, before and after.

### Item 4: tap or hold from the events' own timestamps (REVIEW's HUD nit; d37472d)

A tray card trains on a release within 450 ms and opens its tip at 450 ms, from a timer started at the press. Under
load one long frame can hold back a quick release until after the timer has run, and the tap then opened the tip
instead of training (hud.spec's tap test flaked this way). `heldByEvents` (model.ts) now decides from the press's and
the release's own `timeStamp`s, which keep the times the events happened at:
- a release within 450 ms of its press is a tap: it trains, and a tip the late timer opened closes again;
- a release at 450 ms or later is a hold: it opens the tip even when the timer has not run yet, and never spends;
- without usable timestamps (a synthetic event at 0, a clock that went back) the timer decides, as before.

The Fort button and the power buttons follow the same rule (a tap aims or picks up, a hold shows the tip).
`src/ui/hud/test/trayPress.test.tsx` drives a card through a late frame with fake timers and event timestamps: the
old code opened the tip and trained nothing; the new code trains and closes the tip.

## 16. Job 12: the backdrop's skylines clear the war bar, and the Cosmic sky's "kites"

The orchestrator's job 12, from REVIEW's item 56 notes. Boards in `S/polish/boards12/` (S = the session scratchpad).

### The war bar's clearance

REVIEW, after worker C's request (`docs/requests/world56-c-hud-clearance.md`): City Skyline's needle ended 1.5-3 CSS px
under the war bar at phone L and M, Desert Airbase's mesa about 5 px. Measured in the live battle on eded276
(`S/polish/j12/measure.mjs`):

| | top row | minimap strip (box) | base medallions | HUD top inset | backdrop's HUD height |
|---|---|---|---|---|---|
| phone 844 x 390 | 0-44 | 47-69 | 43-73 (+1.5 ring) | 69 | 77.0 lu |
| desktop 1280 x 720 | 0-56 | 68-96 | 64-100 (+1.5 ring) | 96 | 105.0 lu |

The HUD's top inset already reached the strip's box, so the backdrop was not measured to the top row. The bar draws past
the box: its 1.5 px ink ring, and the medallions at its ends, which stand 4 px below the strip. A strip fitted 6 lu
(5.4 px) under the box ended 0.6 px behind a medallion's ring.

The fix (e467d23):
- the HUD reports the bar's drawn bottom as `HudInsets.bar` (75 px on a phone, 102 on a desktop);
- the layout carries it as `hudEdge`, the battle view tells the backdrop;
- `HUD_CLEAR_LU` is 10.
Unit framing keeps the top inset. Live after the fix: phone `topBarH` 69, ground 284, scale 0.8958, the same as before;
the backdrop's HUD height 83.7 lu (77.0 before); desktop 111.6 lu (105.0).

The tallest far or mid skyline's distance from the bar's drawn bottom, by the fit (`boards12/clearance-numbers.json`):

| | before | after |
|---|---|---|
| phone, all 24 scenes (each fitted), L/M/R | -0.7 lu (-0.6 px) | +10.0 lu (+9.0 px) |
| desktop, Glacier Valley and Skyway Metropolis | -0.6 lu | +9.9 lu |
| desktop, the other 22 | +12 to +132 lu (fit alone) | unchanged |

A phone's fitted strips shrink about 4% more (the Stone classic's k from 0.66 to 0.62), toward the lane's back edge as
before. `backdropFit.test.ts` now fails a skyline within 8 lu of the bar (REVIEW's floor) at either phone size and any
zoom.

The board, for REVIEW: every scene, before (eded276) against after (e467d23). The live HUD is composited over the
capture page at the battle's real framing: phone at the left base, mid lane and right base, desktop mid lane, no units.
- `clearance-overview-1..4.png`: the four views, top of the screen;
- `clearance-close-{p844L,p844M,p844R,deskM}-{1,2}.png`: the bar's region at device pixels. A dashed line marks 8 lu
  under the bar's drawn bottom; each row gives the clearance before and after.

`tools/art/scene/real.mjs` frames proofs with an older phone tray (`69,88`) and no desktop insets. The request
`docs/requests/polish-proof-framing.md` asks to change it between rounds, so a round's before and after stay comparable.

### The Cosmic sky's "kites"

REVIEW-2 (verdicts on worker C) saw pale V shapes over Ringed Giant and Nebula Shipyard, as REVIEW had over Basalt Moon.
They are `extraAmbient`'s star-manta flocks (a diamond with a trailing line). Main removed them for the whole Cosmic
age in 89f6c92 (WORLD-D's R3 batch), and eded276 has no flocks over the three scenes. REVIEW-2 judged C's branch
3727cce, which forks from the freeze before that commit. C's branch does not touch `lighting.ts`, so merging it keeps
them out.
- The board `kites-1.png` (frame 3) and `kites-2.png` (8 s later) compares the same tree with the flocks put back
  (a scratch build) against eded276: the three scenes, phone L/M/R and desktop, the sky under the HUD.
- `skyFlocks.test.ts` (2d9e0ea): no flocks over an age whose scenes are all in space, and flocks still over the ages
  with air. With the flocks restored it fails.
- The mist banks (alpha 0.10-0.12, near the horizon) still drift in the Cosmic age. They read as dust haze and REVIEW
  has not raised them.

### REVIEW's two Collection nits (item 3)

- **Nit 1, a jump's previews first** (b877506): a tile about to show without a preview queues it ahead of the full
  sizes, the tiles on screen first. Measured inside the quiet lock (`S/polish/tools/j12_jump.sh`), A = e467d23,
  B = b877506:

| | A | B |
|---|---|---|
| jump to the end in the first 0.3 s, 1280 x 720 2x, bare frames (3 rounds) | 24, 25, 25 | 8, 7, 8 |
| the same, 844 x 390 3x | 4, 13, 13 | 5, 5, 5 |
| fling 3000 px/s in the first 0.3 s, 1280 x 720, fps / bare frames | 46.3 / 0, 45.2 / 1, 40.4 / 5 | 40.3 / 0, 40.7 / 3, 41.6 / 2 |
| slow phone, CPU x4, 844 x 390 3x: first portrait, fps down / back, bare frames | 1.78 s, 9.7 / 13.7, 0 | 1.23 s, 10.8 / 15.7, 0 |
| 300 px/s round trip, 1280 x 720, fps down / back, strings after GC | 40.3 / 40.0, 75.2 MB | 39.3 / 39.6, 75.2 MB |

- **Nit 2, the 120 ms cross-fade: the first form did not ship; a cheaper one does (5f03c2f, below).** In the first
  form every sharpening tile faded: the preview stayed under the sharper picture until it had loaded and faded in, cut
  at once on the way back, and held no full size longer (memory equal). On the slow phone it cut the scroll to 6.6-6.9
  fps down and 3.2 back. Without it, the same runs gave 9.7-11.8 / 11.3-16.6 (A), and the jump change alone 11-16 /
  14.4-18.5. That was two rounds each (`j12_slow.sh`); the patch is kept as `S/polish/j12/sharpen-fade.patch`.

- **The cheaper cross-fade** (5f03c2f, on the orchestrator's go): only tiles on screen fade (those sharpening in the
  list's margin cut), and at most 4 at once. REVIEW's slow-phone gate, two rounds, B = b877506, C = the fade
  (`S/polish/tools/j12_fade.sh`):

| | B | C |
|---|---|---|
| slow phone, CPU x4, fps down / back (round 1, round 2), bare frames | 11.4 / 14.3, 12.2 / 15.7, 0 | 11.4 / 12.1, 13.8 / 14.1, 0 |
| 300 px/s round trip, CPU x1, 844 x 390 3x: fps down / back, strings after GC | 55.1 / 55.2, 74.0 MB | 54.3 / 54.6, 74.0 MB |
| the same, 1280 x 720 2x | 37.6 / 38.9, 75.2 MB | 36.7 / 40.1, 75.2 MB |

  A jump in the dev Collection (`j12/fade_check.mjs`) shows up to 4 tiles with a picture under at once, over about 25
  frames, at 1280 x 720 and 844 x 390.

### The Cosmic age's mist banks

REVIEW's round 1 (review dcbb158): drifting mist in a vacuum is a logic tell. The code mist banks (`extraAmbient`, alpha
0.10-0.12 near the horizon) no longer drift in the Cosmic age (a2a7974). That covers Basalt Moon, Ringed Giant, and
Nebula Shipyard too: its code mist was a grey bank, not glowing gas, and the scene's back strip holds its nebula.
`skyFlocks.test.ts` guards it (4 cases). Board: `boards12/mist.png`, the three scenes at phone M and L, before
(b877506) | after (a2a7974) | the difference x8, which shows the banks' lens shapes along the horizon.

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
- **Job 4** (through `heavy.sh`, on the merged tree ed3d1c6 plus the job's commits): `tsc --noEmit` passes; eslint
  passes on every changed script (`cardClass.ts`, `icons.tsx`, the five screens, `palette.test.ts`, `fonts.test.ts`);
  `tests/integrity`, `src/core`, `src/capsule/test`, `src/ui/hud/test`, `src/ui/screens/test`, `src/ui/components/test`
  and `src/app/test`: 113 files, 1,469 passed, 1 skipped. **ui-budget** (the whole spec, every page at 844 x 390,
  844 x 340, 800 x 360 and 1280 x 720, Chromium, against the merged tree's production build served under
  `/ageborn/`, inside `quiet.sh` with the e2e lock taken inside, 15:52-16:04 UTC): **280 passed** in 11.0 min, no clip;
  the one note is the backlog page's 11 px "A win pays" on Mode select at 1280 x 720, as in job 3, not this job's.

- **Job 5** (through `heavy.sh`, on the job's tree at 445c917): `tsc --noEmit` passes; eslint passes on every changed
  script (the HUD's `Tray.tsx`, `Reason.tsx`, `nameFit.ts` and its test, `CardTile.tsx`, `KeyStats.tsx`, `icons.tsx`,
  `Decks.tsx`, `WarPlanScreen.tsx`, the card detail, `ProfileScreen.tsx`, `model/cards.ts`, Mode select);
  `tests/integrity`, `src/ui` and `src/app/test`: 105 files, 1,369 passed, 1 skipped. **ui-budget** (the whole spec,
  every page at 844 x 390, 844 x 340, 800 x 360 and 1280 x 720, Chromium, against 445c917's production build served
  under `/ageborn/`, inside `quiet.sh` with the e2e lock taken inside, 16:16-16:26 UTC): **280 passed** in 9.5 min, no
  clip, no flaky test. Its one backlog note was the old 11 px "A win pays" on Mode select at 1280 x 720; 00f84e5 sets
  it at 12 px, and the spec's Mode select tests (the page at the four sizes and UA-01's picker hit test) pass again on
  the dev server after it: 8 passed. 4b10ed7 (one HUD rule) came after the build; the spec draws no battle tray.

- **Job 6** (through `heavy.sh`): `tsc --noEmit` passes; eslint passes on every changed script (`fit.ts`, `Tray.tsx`,
  `Council.tsx`, `Stance.tsx`, `TopBar.tsx`, `nameFit.ts` and the two HUD tests); `tests/integrity` (with the new copy
  lint), `src/content`, `src/ui`, `src/app`, `src/tutorial`, `src/audio`, `src/meta`, `src/i18n`, `src/capsule` and
  `src/save`: 213 files pass; under a machine load of 21-27 on 4 cores five files (`meta` roll, matchmaking,
  onlinePlayer and capsuleLadder, `tests/integrity/damageBundles`, the two replay tests of `src/app`) hit vitest's
  5 s timeout and pass with a 120 s timeout, untouched by this job; `src/ui/hud/test` again after the last tray
  change: 15 files, 124 passed. The render reported 9 lines rendered and 46 kept, and `src/app/test/narration.test.ts`, which fails while any voiced line's text differs from its string, passes (55 lines).
  **ui-budget** (the whole spec, every page at the four sizes, Chromium, against d016476's tree built and served under
  `/ageborn/`, inside `quiet.sh` with the e2e lock inside, 18:37-18:48 UTC): **280 passed** in 10.9 min, no clip, no
  flaky test and no backlog note (the renamed cards and the new strings fit everywhere it looks).

- **Job 7** (through `heavy.sh`, on c5bbf0c): `npm run typecheck` and `npm run lint` (the whole tree) pass;
  `tests/integrity`, `src/visuals/test`, `src/capsule`, `src/dev/capsuleBench`, `src/content`, `src/meta`, `src/save`,
  `src/i18n`, `src/ui/components`, `src/ui/screens/test` and `src/app/test` with `--testTimeout=120000`: 224 files,
  6,919 passed, 2 skipped (22:35-22:41 UTC). **ui-budget** (the whole spec, every page at 844 x 390, 844 x 340,
  800 x 360 and 1280 x 720, Chromium, against a4123b4's production build served under `/ageborn/`, through
  `heavy.sh` as the State note says, 21:56-22:31 UTC at a machine load of 25-31 on 4 cores): 279 passed and one hit
  the 30 s test timeout (the Bonker's card page at 844 x 390, at load 30); that page alone passes at all four sizes
  (4 passed in 34.4 s), so **280/280**, no clip and no backlog note. c5bbf0c came after the build and changes only
  the capsule stage's canvas, which the spec does not measure.

- **Job 8** (through `heavy.sh`, at a machine load of 25-68 on 4 cores from the other tracks): `npm run typecheck`
  and `npm run lint` (the whole tree) pass on 9a9273c; `tests/integrity`, `src/visuals/test`, `src/content`,
  `src/i18n`, `src/ui/components`, `src/ui/hud`, `src/ui/screens/test` and `src/app/test` with
  `--testTimeout=120000`: 171 files, 6,094 passed and 1 skipped; four files hit their own 30 s and 60 s timeouts
  (`hard-rules`, `fallbackBot`, `liveMoments`, `replayPlayer`; none touched by this job) and pass alone, each file
  on its own. **ui-budget** (the whole spec, Chromium, 2 workers, against 18ce7e7's tree built and served under
  `/ageborn/`, 13:24-14:12 UTC): 265 passed and 15 hit the 30 s test timeout at a load of 25-32, none on a budget;
  those 15 and every Army page and the War Plan again on the final build (9a9273c, with the age strip's padding), one
  worker and a 120 s test timeout as the load rose to 30-50 (the spec checks layout, not time; its own 30 s waits
  stay): **68 passed**, so 280/280, no clip, no backlog note. **hud.spec** (from this job on, as the orchestrator asks;
  Chromium, one worker, the same build): 18 of 21 passed in the first run, among them every type budget, the
  seven-troop trays and the names-and-icons checks at the five sizes; the three interaction tests timed out at a load
  of 40-68 (the battle not loaded in 30 s, a 120 s test timeout, a tap's train not seen in 20 s). Alone at a load of
  25: the denied press and the stance tap pass; the tap-and-hold test (U10) failed once more, then passed twice on
  this build and twice on the before build (a573489) in turns at a load of 19-23 (clicked in 1.4-3.8 s at frames of
  30-167 ms): a load flake, not this job's. So 21/21.

- **Job 9** (through `heavy.sh`, at a machine load of 30-50 on 4 cores from the other tracks): `npm run typecheck`
  and `npm run lint` (the whole tree) pass on 36bfe60; `tests/integrity`, `src/visuals/test`, `src/ui/hud`,
  `src/ui/components`, `src/i18n` and `src/content` with `--testTimeout=120000`: 120 files, 5,241 passed and 1 skipped
  (23:28-23:43 UTC). **ui-budget** (the whole spec, Chromium, 2 workers and a 120 s test timeout, against job 9's
  production build `S/polish/dist9` served under `/ageborn/`, 23:12-00:00 UTC): 276 passed; 4 hit the spec's own 30 s
  wait for the app's root at a load of 40-50 (Room joined and the Album at 844 x 390 and 844 x 340, while the kernel
  killed a process for memory), and those two pages pass at all four sizes alone (one worker, 8 passed), so
  **280/280**, no clip, no backlog note. **hud.spec** (Chromium, one worker, the same build, 00:00-00:06 UTC): **21
  passed**, among them the tightest tray's new name checks at 667 x 375, 800 x 360, 844 x 340, 844 x 390 and
  1280 x 720.

- **Job 10** (through `heavy.sh`, at a machine load of 20-50 on 4 cores from the other tracks). On the merged tree
  (da7ca65, `main-ipy06f` c42faf0 in): `npm run typecheck` and `npm run lint` (the whole tree) pass; `tests/integrity`,
  `src/ui`, `src/i18n`, `src/content`, `src/app/test` and the provider's test with `--testTimeout=120000`: 135 files,
  2,549 passed and 1 skipped; two files hit their own fixed timeouts at that load (`modes.test.ts`, 30 s;
  `replayPlayer.test.ts`, 60 s), none touched by this job: `modes.test.ts` passes alone and `replayPlayer.test.ts` too
  at a load of 18 (6 passed). The levy roster test (`signatures.drop1.test.ts`, red on 459fd75 as on `orch-check`)
  passes after the merge (6bd5136). **ui-budget** (the whole spec, Chromium, 2 workers, a 120 s test timeout, against
  9516288's production build `S/polish/dist10`, 09:14-09:59 UTC): **280 passed**, no clip, no backlog note, no flaky
  test; the commits after it change the HUD, the tests and the docs, which the spec does not draw. **hud.spec**
  (Chromium, one worker): 24 passed on 9516288's build (09:01-09:14); on the merged tree's build (`dist10d`,
  10:59-11:12) **24 passed**: the three smallest notched iPhones with their insets, 800 x 360's names, 667 x 375's
  nameless box and U10, which on an earlier build hit its 20 s wait once at a load of 30, as in job 8. **memory.spec**
  (Chromium, one worker, DPR 2; no WebKit here: CI's runs it): on the merged tree's build (`dist10d`, 11:12-11:36 UTC) 3
  passed: the long Standard War peaked at 435 MB and Customize-then-a-war at 462 MB, under the 600 MB budget (437 MB on
  9516288's build); round 3 (the test profile's war) failed its opening check, Hunting Wolves drawn by their stand-in
  because the art was not in within the battle's 15 s wait at a machine load of 20-30. `main-ipy06f` c42faf0's own build
  fails it the same way at the same load: round 3 alone, the two builds in turn at a load of 22-25, c42faf0 failed twice
  and passed once (at 18), job 10's build failed three times and passed once (peak 449 MB), so it is the machine, not
  this job. The portraits' data URLs and the DOM's images are not in the hook's count ("What it costs" above).
- **Job 11** (through `heavy.sh`; the scroll proof through `quiet.sh`; the machine quiet, load 1-2, from 13:40 UTC).
  `npm run typecheck` and `npm run lint` (the whole tree) pass. The whole unit suite: 430 files, **9,686 passed** and 2
  skipped (new: `trayPress.test.tsx`, the late-frame tap; `heldByEvents` in `model.test.ts`; the frame budget and the
  near tile in `portraitPx.test.tsx`; the rim labels' room in `fit.test.ts`). **hud.spec** (Chromium, one worker, the
  dev server): 24 passed after item 2 and **24 passed** after items 3 and 4 (with the new checks: both round labels at
  every budget size, the pair rule at every size, the coin past the housing on the notched 812 and 844, the army badge
  on the stance inside the tray). **power.spec, forts.spec, customize.spec** (the dev server): **20 passed**.
  **boot, ux, onboarding** (the production build `dist11d`): **9 passed**. **ui-budget** (the whole spec, Chromium, 2
  workers, a 120 s test timeout, `dist11d`, 14:13-14:24 UTC): **280 passed**. memory.spec was not run: the job changes
  the Collection's portraits (less held) and the avatar's drawing, neither on the battles it measures. The scroll proof
  and its numbers are in section 15 (item 1).

- **Job 12** (through `heavy.sh`, on eded276 plus the job's commits): `tsc --noEmit` passes; eslint passes on the
  changed scripts; `src/render`, `src/ui/hud`, `src/visuals`, `src/dev`: 5,327 passed; `skyFlocks.test.ts` 2/2. e2e
  `hud`, `camera`, `showcase` (Chromium, against e467d23's production build): 34 passed in 2.8 min. Item 3: `src/ui`
  991 passed (with the fade's test, since set aside); `portraitPx.test.tsx` 18/18 on b877506; tsc and eslint pass;
  e2e `boot`, `ux`, `onboarding`, `flows`, `customize`, `ui-budget` against b877506's production build: 308 passed.
  The cheaper fade (5f03c2f, with a2a7974): `sharpen.test` 6/6, `skyFlocks.test` 4/4; `src/ui` plus `src/visuals` 5,007
  passed with two timeouts at load 20-31 (the Card Album test, `skinSheetGen`), both passing alone (141/141); e2e on
  its build: `boot`, `flows`, `onboarding` passed in a first run that was stopped at its time limit at load 20+ (its one
  failure, customize's every-scene-on-VS test, timed out at 480 s), then `customize`, `ui-budget`, `ux`: 294 passed.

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
- (job 3, on `main-ipy06f` ec1f521, fast-forwarded) 9dd7992 the profile name's line of 1.25; 3007024 the decisions
  entry and the report.
- (job 4, on 3007024) 8a8afcf the Result's scrims over its battle on slate and the palette test; 15812f2 Friend mode;
  6458ed0 the icons (Profile, Friends, the crate's seal), the Aeon drum's lit rim and the notice's glow; b7eeb5c the
  Power class in mint; 7aac7f5 the Album's foil pill (SIG-UI's `CollectionScreen.tsx`, one line); 2fd78fa the AI tier
  pills and the tester chips; 5ea1e0a the splash troops' own shadows; ec05527 the Aeon rim a lighter tone; 0160d96 the
  unearned star's socket; ed3d1c6 the merge of `main-ipy06f` d91bc16; the commit carrying this version of the report:
  the decisions entry and the report.
- (job 5, on `main-ipy06f` 35372c9) cbe070b the merge; db03e8c the tray's fitted names, the queue count above the
  card, the Evolve reason beside its button (HUD's files); 6362357 the HUD's caps (HUD's files); 35d6fbe the Album's
  filter label (SIG-UI's `collection.css`, one rule); 01270b8 the caps pass, one class and one state mark per tile,
  the deck tip off the labels; f0fb097 `KeyStats`, the stat icons and the Profile; 1b89c1c the card detail's figures
  (SIG-UI's card detail); 6cd98e0 one More stats on a fort; c974e6f and 445c917 Mode select; 4b10ed7 the tiny cards'
  wait pill (HUD's `hud.css`, one rule); d9f65dd the decisions entry and the report; 00f84e5 Mode select's reward
  label at 12 px; the commit carrying this version of the report: the checks.
- (job 6, on `main-ipy06f` 78bec98) 5ed8188 the merge; b3b535a no HUD label condensed, a tray all names or none
  (HUD's files); f23ef9b the copy pass (the renames, "!", the notices, the cosmetics, the narrator re-voiced); f9f7471
  the copy lint and the copy guide; 2525c10 the tray's measured name box and three more tray names (HUD's files);
  2f522f9 the guide's tray rule; d016476 the decisions entry and the report; the commit carrying this version of the
  report: the checks.
- (job 7, on `main-ipy06f` 85e8ae7, a fast-forward) be9543b the seven Cosmic level names; 12d0cc1 the age Commanders
  (`names.ts`, the schema, matchmaking's one line, the tests); 4efe897 the power cards (`iconLook.ts`,
  `powerVignettes.ts`, `portraits.ts`); 2131249 the capsule stage's light; 2be7544 the Home island and `tone.ts`;
  09b94ec the emotes' props (the avatar module's `color.ts`, `render.ts`, `types.ts`, `emotes.ts`; the faces
  untouched); 065ee0a the cards' ground line; 4a847fc the embers; bdee6e3 the cracks and the crack light; a4123b4 the
  power cards' and the look's tests; c5bbf0c no twinkles; the commit carrying this version of the report: the
  decisions entry, the report and the checks.
- (job 8, on `main-ipy06f` 7e94cd0) a573489 the merge; d62712e one Gunpowder name, one armor spelling, the Crater
  Bunker's line and the copy lint's two rules; 06fb1ac one class mark per tile where phones hide the name (CardTile,
  the Army's slots, the Result's MVP); ae35b8b the tray's "Javelin-eer" (HUD's files); 77e31f5 Mode select's notes on
  slate; 18ce7e7 the new names in the content's comments; 9a9273c the age strip keeps "Gunpowder" whole; f968ee2,
  a8d94e9 and 445b11c the decisions entry and the report; the commit carrying this version of the report: the e2e
  results.
- (job 9, on `orch-check` 113930a, a fast-forward) 4125cc5 the seven short tray names, the copy guide's tray rule and
  `tools/fonts/face_metrics.py`; 089a2f6 the tray-name test, its face metrics and hud.spec's name checks (HUD's
  files); 36bfe60 the decisions entry and the report; 0ae77cb the trays, the boards and the notched-iPhone finding;
  abfda24 the short-name rule's wording; the commit carrying this version of the report: the checks.
- (job 10, on `orch-check` 459fd75, a fast-forward; `main-ipy06f` c42faf0 merged before the last runs) ad6f4e1 card
  portraits at their shown size (`portraitPx.ts`, `CardArt`, the kit's hook, the test); 5a0b87f the tray's cards, power
  rings and Fort button (HUD's files); e4f28b7 the card detail's figure (SIG-UI's card detail); a75e871 the notched
  tray's 16 px sides (HUD's `hud.css`); 9aa5a62 the "Ele-phant" break (HUD's `nameFit.ts`); 9516288 the 29 short tray
  names, the test's notched boxes, hud.spec's notched test and the copy guide; 5854a3b hud.spec on 800 x 360 and
  667 x 375, the decisions entry; 354cf04 a state tag clear of a shown name (HUD's files); cb3e38d the report section;
  ca1053c the re-measure once the text face has loaded and `data-name-misses` (HUD's `Tray.tsx`); 4f4f29e the 14 px
  sides (HUD's `hud.css`); bd07b38 the 39 px floor in the tests and hud.spec reading the tray's own fit; 0b3a4a0 the
  decisions and the report; da7ca65 the merge of `main-ipy06f` c42faf0; the commit carrying this version of the report:
  the checks.
- (job 11, on `orch-check` a4d632b merged, 060d4f0) 3340669 a long list asks only for the portraits near its screen
  (`portraitPx.ts`, `CardTile`, the test); 260b9bd the gold counter clear of a notched iPhone's housing, the army counter
  a badge on the stance, the round labels as a pair (HUD's `Tray.tsx`, `Stance.tsx`, `Council.tsx`, `fit.ts`,
  `hud.css`; hud.spec, fit.test); c43851c ui-plan 4.7, the decisions entry, this section's first part; e3cb40d the
  General's avatar to the troops' rule and head kit (the renderer, the features, the complexions, the line weight, the
  style page); b351f2c the starter hats and tops of the Carbineer, the Trench Raider and the Javelineer; 573e324 the
  eye pieces and the Result's stage (the victory art and scenes: the line, the peeking and dizzy eyes); 92318a0 T-R4's
  docs; d37472d tap or hold from the events' timestamps (HUD's `model.ts`, `Tray.tsx`, `FortButton.tsx`,
  `PowerButton.tsx`, the tests); 1babb69 item 4's report; c087362 the per-frame budget for a list's portrait starts;
  92edd38 the scroll proof's report and the cache request; the commit carrying this version of the report: the checks.
- (job 12, on `main-ipy06f` eded276) e467d23 the backdrop's far and mid strips fit 10 lu under the war bar's drawn
  bottom (`layout.ts`, `camera.ts`, `battleView.ts`, HUD's `Hud.tsx` and `bridge.ts`, the capture page, `backdropView.ts`,
  the fit and framing tests); d4b003b the decision and the proof-framing request; 2d9e0ea the sky-flocks guard and its
  decision; the commit carrying this version of the report: section 16 and the checks.
- (job 12, item 3) b877506 a jump's target gets its previews before any full size (`portraitPx.ts` and its test); the
  commit carrying this version of the report: item 3's decision and numbers.
- (job 12, round 1 follow-ups) a2a7974 no mist banks in the Cosmic age (`lighting.ts`, `skyFlocks.test.ts`); 5f03c2f
  the cheaper sharpen cross-fade (`CardTile.tsx`, `theme.css`, `sharpen.test.tsx`); the commit carrying this version
  of the report: the decisions and numbers.
