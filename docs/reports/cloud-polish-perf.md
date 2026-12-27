# POLISH-PERF: memory and load-time follow-ups D12, D13 and D14 (cloud report)

READY FOR REVIEW 23959abb (the D13/D12/D14/R5 review-2 nits at ac64f139..23959abb; the review fixes passed at
d28d5765 and are merged on main-ipy06f)

Branch `polish-perf`, from `main-ipy06f` at f95ca19b. One fix per commit: D14, then D12, then D13. Base numbers are
from a production build of f95ca19b in a separate worktree; head numbers from the same commands on this branch.

## D14: switched-off code out of the boot bundle

### What changed

- **Drop 3's showcase beats** (Fuse, Dive, the hardlight wall's EMP scene, the Heal variants, the primed bait) moved
  unchanged from `src/render/showcase/signature.ts` to `src/render/showcase/signatureDrop3.ts`. `signature.ts` keeps
  the plan types and the family lists, calls the beats through an installed table, and exports `loadDrop3Beats()` (a
  dynamic import) and `needsDrop3Beats(content)` (a card with a drop-3 family, a Heal variant, a primed signature or a
  hardlight Cover). Until the beats are loaded a drop-3 card stages no beat, as on content without drop 3.
- **The founder screens** (`FounderCard`, `FounderWall`, `FounderSkinPick`, `FounderWelcome`, `founder.css`), their
  model (`model/founder.ts`) and the founder looks (`components/avatar/founderArt.ts`) load as one pack
  (`src/ui/screens/founder/pack.ts`) through `src/ui/screens/founder/lazy.ts`. The screens read the model through thin
  wrappers in `lazy.ts`: once the pack is in, each is the model's own function; before that, each gives the model's
  answer for a switch that is off. The places where the screens drew founder components draw slots
  (`founder/slots.tsx`) that render the pack's component once it is loaded. `ProfileArt.tsx` no longer imports
  `founderArt.ts`; the pack installs the Cornerstone frame, its stone colour, the Cave Wall banner and the Founder
  ribbon's hand with `installFounderArt` (and clears the frame URL cache).
- **The app loads what its content needs** (`src/app/lazyPacks.ts`), started in `boot` beside the save load and
  awaited before the first screen: nothing for the live content (founder `phase: 'off'`, `LIVE_SIGNATURE_DROP = 0`),
  the founder pack when the founder switch is on, the drop-3 beats for a drop-3 content (the dev `?sig=3` preview).
- **Dev pages:** `dev/screens` loads the packs for the content it previews; `dev/founder` installs the founder pack.
- **Tests:** the test files are unchanged. A Vitest setup file (`tests/setup/lazyPacks.ts`) loads both packs up front,
  so every unit test sees what the app sees with the switches on. New tests check the lazy path on a fresh module
  graph: `render/showcase/test/signatureLazy.test.ts`, `ui/screens/test/founderLazy.test.ts`,
  `app/test/lazyPacks.test.ts`.

### Decisions where the brief left a choice

1. **Meta, save, content and app founder code stay eager** (`meta/founder.ts` 3.8 kB, `save/founder.ts` 1.1 kB,
   `content/founder.ts`, `app/founder.ts` 0.2 kB; about 5 kB of the 16 kB). They run synchronously inside the
   deterministic pipeline on every save load (the founder repair in the save schema), every win (`addFounderWin`),
   every timer tick and every new save, and each returns at once with the switch off. Loading them lazily would mean a
   mutable registry inside `meta` and `save`, and a missed load would silently skip a Founder's reward or drop a
   founder field on load. Not worth 5 kB. The reviewer's own fix named the screens and model.
2. **`FounderStage` stays in `ResultScreen.tsx`** (it uses Result's own `RewardRow`, `FrameSwap` and timing); it now
   draws the wall and the skin pick through the slots. A founder step only exists with the switch on.
3. **A Vitest setup file rather than changed tests.** The beats and the founder model are synchronous, and the tests
   call them on switch-on content without booting the app. Preloading in the setup keeps every test file unchanged
   and matches the app with a switch on; the new tests cover the lazy path. Cost: the setup shows as 4-10 % of the
   summed test time.
4. **No top-level await anywhere in the build.** The first D14 build had *more* eager gzip than the base (+12 kB,
   95 files): `dev/screens/page.tsx` had a top-level `await` (pre-existing), and Rolldown disables its chunk merging
   for the whole build when any module has one. With the two new dynamic entries the boot bundle shattered into small
   shared chunks. Without the TLA the base build's eager JS is the same size to the byte (checked), and the D14 build gets the merging
   back. The page now renders after a `ready` promise. Recorded in `docs/decisions.md`.

### Measured (production build, `vite build`; `vite preview`)

| | base f95ca19b | D14 | change |
|---|---|---|---|
| Eager JS (entry + modulepreload), raw | 5,289.6 kB | 5,276.1 kB | -13.5 kB |
| Eager JS, gzip -9 | 1,554.0 kB | 1,551.7 kB | -2.3 kB |
| Eager JS files | 54 | 61 | +7 |
| Eager CSS, raw / gzip | 642.0 / 125.9 kB | 636.3 / 124.5 kB | -5.7 / -1.4 kB |
| JS decoded before Home (resource timing) | 5,563,212 B | 5,549,451 B | -13.8 kB |
| Time to Home, CPU 4x, median of 5 (round 1 / round 2) | 2,124 / 2,173 ms | 2,103 / 2,230 ms | within noise |
| Main-thread task time to Home, median | 2,452 / 2,520 ms | 2,532 / 2,531 ms | within noise |

Time to Home: a returning profile (past onboarding), a cold cache per run, 1280x720, Chromium with CPU throttling 4x,
`[data-screen="home"]` first in the DOM (MutationObserver), 5 runs per round. The lazy chunks: `pack-*.js` 12.1 kB
(+ `pack-*.css` 5.9 kB), `signatureDrop3-*.js` 8.8 kB; neither is requested with the switches off (checked on the
preview and on the dev server; `?dev=1&sig=3` requests `signatureDrop3.ts`). In the eager chunks `signature.ts` went
from 32.3 to 24.4 kB minified. The 7 extra eager files are shared chunks Rolldown keeps apart because the packs import
them too (ProfileArt, path, keys, release, ...); all are modulepreloaded in parallel.

Honest summary: the switches now keep about 19 kB raw (3.7 kB gzip) of JS and CSS out of the boot, and a player with
both switches off never downloads the founder or drop-3 code. Time to Home does not move measurably, as the review
predicted.

### Behaviour unchanged

- Showcase plans and scripts (normal and Reduce motion) for every unit of the live, drop-1, drop-2 and drop-3 test
  content: a JSON dump from the base worktree and from this branch is byte-identical (760,775 bytes).
- Founder screens: screenshots through `?dev=1&founder=1#screens/<variant>` at 844x390 and 1280x720 (welcome, Profile
  with two and three hands, Result hands 1-3, Customize, Settings, Home), plus plain Home, Profile and Settings, base
  against head: identical apart from the live Home island, the waving flag on Profile and a 1 px scroll offset of the
  Result rewards list (its smooth scroll), which differ between two runs of the same build too.
- Unit tests: `src/ui`, `src/render`, `src/app`, `src/dev` and `tests/integrity` pass (3,154 tests).

## D12: era ambience beds

### What changed

- **An era sheet is compacted once decoded** (`src/audio/files.ts` `compactSheet`, `src/audio/halfRate.ts`). The
  sheet's six one-shots (0.15-15.8 s) are copied out at the context's rate, sample for sample, from 0 s, so their
  offsets stay the manifest's. The bed (its 30.5 s variant) is filtered to half the rate with a half-band low-pass
  (Blackman-windowed sinc, flat to 0.2 of the input rate, 55 dB down past the new Nyquist) and kept as its own buffer;
  its loop window in seconds is unchanged, and the context resamples it as it plays. Then the decoded sheet is let go
  of (by the bank and by the service's file cache, which held it too). The filtering runs on the main thread in 4 ms
  slices with a macrotask between them, about 9 ms of work for a whole bed on this machine, written straight into the
  bed's own buffer. The sheet counts as
  loading until it is done; until then the old era's bed plays on, as it did while the new sheet decoded.
- **The old era's sheet goes the moment its faded bed stops** (`service.ts` `stopSilentAmbience` calls
  `releaseFinishedEras`). Audio pass A5 already let it go without the 60 s idle time, but only at the next 5 s idle
  check; now it goes with the bed, 3 s after the bed reached silence.
- **The memory gate sees decoded audio.** `decodedStats()` carries the context's sample rate; the dev hook's
  `memory()` adds `withAudio` (images plus audio). `tests/e2e/memory.spec.ts` presses F2 at the war's start (a gesture
  that unlocks the audio and does nothing in the game; Chromium must then report decoded audio), and checks two new
  limits, both scaled to a 48 kHz context: the war's decoded audio at most (240 MB) and the era sheets held at once
  (13 MB; 15.5 MB since the review fix). The war's line also prints the audio peak by source, the era sheets at most and images plus audio.
- **Tests:** `src/audio/test/halfRate.test.ts` (filter against a plain convolution, ends included; pass band and stop
  band; slicing, yielding and cancelling), and in `files.test.ts` a real-size era sheet through the service (the
  one-shots copied sample for sample at 48 kHz with the sync shift, the bed at 24 kHz with the same tone, the loop
  window, the bytes counted, the file cache let go of), the compaction's yields and cancel, and sheets it must leave
  whole. The A5 test now checks the release without an idle check.

### Decisions where the brief left a choice

1. **Half-rate beds in memory, not re-encoded files.** The brief offered trimming the sheets or encoding the beds at
   22.05 kHz. Encoding the files at 22.05 kHz would not have saved any memory: `decodeAudioData` always resamples to
   the context's rate (44.1 or 48 kHz). The saving has to happen after decoding. It also keeps the files as they are:
   the era masters are not in the repo (`tools/audio/eleven` has only the music takes), and re-encoding the lossy Ogg
   and AAC files would add a generation of loss.
2. **Trimming would change the sound.** The sheets hold three one-shots with two variants each, and the bed's loop
   window covers 29.75 of its 30.5 s (a bed starts at a random place in the window, A4). Cutting to "the loop window
   plus three one-shots" saves 0.75 s of bed and otherwise drops variants. Only the bed is halved.
3. **The one-shots stay at full rate.** A round trip through 24 kHz leaves the beds' residual at -48 to -65 dB but
   some one-shots' at -22 dB (the future flyby's high end), so they are copied, not filtered.
4. **Only sheets whose looped beds come after every one-shot compact** (the four era sheets). The battle sheet's bed
   (`ambience_battle`) sits among its other sounds and stays whole.

### Measured (production build, Chromium, `vite preview`)

| | before (f95ca19b) | D12 | change |
|---|---|---|---|
| One era sheet, decoded, 44.1 kHz (this Chromium's context) | 8.2 MB | 5.5 MB | -33 % |
| One era sheet, decoded, 48 kHz (computed) | 8.9 MB | 6.0 MB | -33 % |
| Era sheets held at once, at most (memory.spec G7 war) | 16.4 MB | 11.0 MB | -5.4 MB |
| Decoded audio at most in the G7 war (2 runs each) | 192 / 192 MB | 189 / 189 MB | -3 MB |
| Decoded audio at the end of the G7 war (Industrial) | 166 MB (17 buffers) | 163 MB (18 buffers) | -3 MB |
| An era sheet from `loadSheet` to ready, mid-battle (6 loads) | 239-295 ms | 297-302 ms | about +40 ms |

The war is the memory spec's G7 Standard War (mirror, DPR 2, 1280x720), fast-forwarded in 100-tick steps to tick
12,822 through Stone, Bronze, Medieval, Gunpowder and Industrial. A scripted Quick Battle with the dev hook read after
every step showed the same: two era sheets at 16.4 MB before, 11.0 MB after. In the running game the bed the service
plays is bit-identical to this code's filter run on a fresh full-rate decode, and the one-shots are bit-identical to
the full decode (checked in Chromium on `era_machine`). The new gate fails on the base build (era
sheets 16.4 MB against 13) and passes on this branch; all four memory.spec tests pass in Chromium.

**How it sounds.** The beds hold more than 99 % of their energy under 2 kHz, and their energy above 4 kHz is 32 to 51 dB
under the whole bed (Ancient's 4-8 kHz band sits at -34 to -35 dB). Played back by Chromium itself (an OfflineAudioContext at 48 and at 44.1 kHz playing the half-rate bed
made by this code, against the bed decoded at full rate), the difference is -40 to -42 dB for the ancient bed, -45 to
-46 for powder and -53 to -54.5 for machine and future, for both the Ogg and the AAC file. What moves, per the
review's Chromium measurement: about -1.0 to -1.6 dB at 4-8 kHz, -3 to -4 dB at 8-10 kHz, -5 to -8 dB at 10-12 kHz, and
what lies above 12 kHz. Most of it is the browser's linear interpolation of the half-rate buffer, not the filter.
That is why a bed is now halved only when it is dark (see "D12 review fix" below). Not heard by a person: no one here has listened to it on speakers.

**What the decoded audio really is.** The era sheets are a small part of the 190 MB: at the G7 peak the two music loops
of an evolve held 68 MB (34 MB each), the `match` sheet 30 MB, `battle` 12 MB, the `capsule` sheet 11 MB (held through
the battle) and each age's sheet 7-11 MB. That is outside this brief; see "Not done".

## D12 review fix: only dark beds are halved (7d5f9eb7)

The review's FIX: the half-rate path dulls a bed with a bright layer, and POLISH-ART's A2 gives the Gunpowder and
Future beds exactly that. Now merged on main-ipy06f, so this matters at once.

- **The rule** (`src/audio/halfRate.ts` `highShareDb`, `BRIGHT_LIMIT_DB`; `files.ts` `compactSheet`): before a bed is
  halved, its share of energy above 4 kHz is measured with an 8th-order Butterworth high-pass (48 dB per octave, so a
  loud body under 2 kHz cannot leak into the count), in the same 4 ms slices as the filter, per channel. Over -30 dB,
  the whole sheet stays as decoded. The measure takes about 15-25 ms of a desktop core per 30 s bed, sliced.
- **Why -30 dB**: it sits between the darkest bright bed and the brightest dark one, as measured below. The shipped
  Ancient AAC bed is the closest at -32.2 dB, 2.2 dB under the limit (Gunpowder AAC 2.5 dB over it). The measure is a
  filter, not a brick wall, so it counts part of the 3-4 kHz band (Machine reads -35.5 dB here, -44.6 dB above a hard
  4 kHz cut), which errs toward keeping a bed whole. If a re-master of Ancient or Machine crossed -30 dB, it would
  never sound different, but its sheet would stay whole, a war would hold two whole sheets at an era change (17.8 MB at
  48 kHz), and memory.spec's era limit (15.5 MB) would turn red. That red test means exactly this: lower the bed's top,
  or raise the limit knowingly.
- **Sheets decoded under 44.1 kHz are not compacted** (review nit 1).
- **The era limit in memory.spec becomes 15.5 MB at 48 kHz** (was 13): a compacted sheet (6.0) beside a whole one
  (8.9) fits, two whole sheets (17.8, as before D12) still do not.

**Measured in Chromium** (each era file decoded by an OfflineAudioContext at 48 and 44.1 kHz, the bed's span measured
by this code's own `highShareDbSync`; the two rates agree within 0.1 dB):

| bed | shipped before the merge (Ogg / AAC) | POLISH-ART 0b9cebe9 and 89dc0b67, now on main-ipy06f (Ogg / AAC) |
|---|---|---|
| ancient | -33.4 / -32.2 dB, halved | unchanged |
| powder | -42.8 / -40.6 dB, halved | -28.2 to -28.9 / -27.5 dB, **whole** (the crackle grains) |
| machine | -50.8 / -50.9 dB, halved | -35.5 / -35.0 dB, halved |
| future | -49.1 / -48.6 dB, halved | -17.4 / -17.1 dB, **whole** (the crackle layer) |

My numbers differ from the review's (Future -21.6 dB there, -17.4 here): this measure is a filter, not a brick wall at
4 kHz, so a little of the 2-4 kHz band counts too. The split is the same: the bright beds stay whole, the dark ones are
halved.

**The memory gate with the new beds.** memory.spec G7 on a build of this fix with POLISH-ART's era files (the same
files main-ipy06f now ships): passes, era sheets at most 13.7 MB at 44.1 kHz (14.9 at 48), the Gunpowder sheet held
whole (8.2 MB). Against the old 13 MB limit it would have failed.

**A2's Machine bed** (-35 dB, halved): the second review ran the Chromium sound comparison on it (level -0.025 to
-0.030 dB, residual -40 to -42 dB, 0.2 to 0.3 dB off its 2-4 kHz phone layer, seams no worse than the full path) and
judged it not audible. The optional nit 3 (not starting the fallback bed at a battle's start while the era sheet loads)
is not done: the window existed before D12 and is a fraction of a second.

## D14 review nits (2374a175)

- `boot.ts`: the pack promise gets a `catch` the moment it is made and is still awaited, so a failed import during the
  save load is no stray unhandled rejection.
- The two wrong comments in `signature.ts` are fixed (no "drop 3 shares" marks exist; `loadDrop3Beats` calls
  `installDrop3Beats`). The same claim in `signatureFeel.ts` and `signatureRecipes3.ts` is fixed too.
- `tests/integrity/topLevelAwait.test.ts`: no top-level `await` in any module the build bundles (test files aside,
  which Vitest runs and Rolldown never sees). It parses every file with TypeScript, so a comment or string cannot trip it.

## D13 review fix: a released strip is never drawn from a cached batch

- **FIX 1** (`backdropView.ts` `releaseCloudStrips`): when a strip is destroyed, the backdrop's render group is marked
  `structureDidChange`, so Pixi rebuilds its batches before the next draw. Without it, a cloud that moved to a strip
  already in the same batch was patched in place, the cached batch still listed the destroyed strip, and the next draw
  threw (`Cannot read properties of null (reading 'addressModeU')`).
  - A Node test (`cloudStrips.test.ts`) checks the mark on the release alone, without a wipe's other changes; with
    the line taken out it fails.
  - A browser test (`tests/e2e/cloudStrips.spec.ts`, on the new dev page `?dev=1#cloudprobe`) plays the review's
    minimal case in WebGL: halves Medieval | Industrial with sky themes, both strips in one batch, then the left half
    to Industrial with nothing else in the backdrop changed. With the fix no draw throws. With the mark undone (the
    old code) the same case throws the review's error, checked in Chromium. The test runs that control too and adds a
    note, not a failure, if a later Pixi stops throwing there.
- **Nit 1, when a strip goes:** a strip now stays while either half (or an evolve's incoming age) is in its family, and
  goes once no cloud shows it and no half is in the family. So a family is no longer baked again because its clouds
  happened to drift across the seam. The check still runs on every ambient rebuild, which is right: the halves only
  change there.
- **Nit 2, no strip for hidden clouds:** a cloud at alpha 0 (a scene sky with `clouds: 0`, which all 24 scenes have)
  shows an empty texture and asks for no strip, so a battle without a sky skin bakes no cloud strip while its halves'
  scene files are in before the halves change, as in normal play (0.5 to 1.2 MB each with the GPU copy). After a big
  jump a half can change before its scene arrives; its clouds show until then and its family's strip bakes, and since
  review 2's nit 1 the strip goes again once the scene arrives and hides every cloud. It takes its shape again when a skin shows it. The heap set is on the shared atlas
  and baked at the start either way, so it keeps its shape. Tested in `cloudStrips.test.ts`.
- **Nit 4, lookup by id:** each strip keeps its shapes in a map by part id, so a missing part could never shift the
  shapes after it.
- **Nit 3:** the note on edge pixels is in the D13 "Look" paragraph above.

## R5 review fix: the art gallery loads drop 3's effects

- **FIX 1** (`src/dev/gallery/stage.tsx`): the gallery's stage awaits `loadDrop3View()` before it builds a section, as
  the sigfx page does, so the effects section draws drop 3's effects again (checked at 1280x720 on the fuse charge,
  dive shadow and hardlight panel cells). `tests/e2e/gallery.spec.ts` gains a test that the effects section requests
  the drop-3 players' chunk before it is ready.
- **Nit 3, a dev warning:** in a dev build, a drop-3 effect played before its players load warns once per id
  (`signatureRecipes.ts`), and an overlay without drop 3's view warns once when drop-3 events reach it
  (`signatureFeel.ts`). Production builds say nothing. Both are tested in the lazy tests.
- **Nit 1:** the table's units are labelled KiB, with the kB numbers beside them. **Nit 2:** the `lazyPacks.ts` header
  names the lazy modules. **Nit 4:** the "Look" paragraph of the R5 follow-up says how the frames were held still.

## D12 review 2 nits

- The 32 kHz test now uses a dark bed at 32 kHz, the same layout that compacts at 44.1 kHz, so only the rate guard can
  keep it whole; with the guard taken out it fails.
- The comments in `halfRate.ts`, `files.ts` and the decisions entry describe the beds main-ipy06f ships (Ancient and
  Machine halved, Gunpowder and Future whole).
- The "Why -30 dB" note says what a crossing would cost: the memory test turns red.

## Review 2 nits (after the PASS at d28d5765)

- **Nit 1, a plain battle can still bake a strip** (0e6ca31f): fixed in code rather than in wording. A half whose
  scene sky hides its clouds (`clouds: 0`) no longer counts toward keeping its family's strip, so after a big jump the
  strip that baked before the scene arrived goes as soon as it does. A half whose scene has not loaded, or that shows a
  theme's clouds, still counts. The new `cloudStrips.test.ts` case (halves change with no scene, the scene then
  arrives at `clouds: 0`) fails without the change and passes with it. No look can change: a strip only goes when no
  cloud shows it, as before.
- **Nit 2** (ac64f139): `topLevelAwait.test.ts`'s scan of `src` has a 30 s timeout.
- **Nit 3** (d10b37bd): the 189-character comment line in `files.ts`, and one at 121 in `compactSheet`'s doc, are
  wrapped at 120.
- **Nit 4** (23959abb): the overlay's dev warning is guarded by `import.meta.env.DEV`, checked first, so the production
  build drops it: the warning's text is in no file under `dist/assets`.
- Checks: typecheck, lint, `src/visuals` and `src/render` (128 files, 5,378 tests), `files.test.ts`,
  `topLevelAwait.test.ts`, `signatureFeelLazy.test.ts`, `tests/e2e/cloudStrips.spec.ts` in Chromium, and the build:
  all pass.

## D13: per-family cloud sets

### What changed

- **`bakeStrip`** (`src/visuals/bake.ts`) bakes a few parts onto one canvas of their own, stacked, the canvas as wide as
  the widest part and as tall as the parts together. Each texture is drawn exactly as `PartBaker` draws a part's
  `main` (same transform, same 2 px padding, same palette), so it has the same size, origin and pixels. `destroy()`
  destroys the GPU texture and empties the canvas.
- **The battle backdrop** (`adapters/procedural/backdropView.ts`) gives the tower, bank and lens sets a strip each,
  baked the first time a drifting cloud shows the family, and destroys a strip as soon as no cloud shows its family
  (checked on every ambient rebuild: an evolve wipe's start and end, and each scene file that arrives), and all of
  them when the view goes. Since the review fix a strip also stays while a half is in its family (see "D13 review
  fix"). The heap set (Stone and Bronze) stays on the shared atlas, as before, so the start of a battle costs
  nothing new.
- **Tests:** `src/visuals/test/cloudStrips.test.ts`: the bank strip's canvas is 536 px wide and under 0.4 MB, each
  texture has the shared baker's origin, bounds and size, and `destroy` empties the canvas and destroys the source;
  empty textures without a DOM; and a view that moves Stone, Medieval, Gunpowder, Industrial, Future holds only the
  family on screen and lets go of the rest, and of all on destroy.

### Decisions where the brief left a choice

1. **Release, not "bake at the drawn size".** The clouds are drawn at 0.6 to 2 times their baked size (and stretched
   with the sky), so baking at the drawn size would cost more memory, not less. A strip per family that goes when the
   family leaves the screen bounds the cost to the families on screen (at most two, one per half).
2. **Own canvas, not the shared atlas.** Parts on the shared atlas pages can never be let go of one by one (the pages
   are shelf-packed). The strip also fits the shapes: the bank set's widest cloud is 536 px at DPR 2, which made the
   shared baker open a 1,024 px runtime page for it (4 MB plus its GPU copy).
3. **No silhouette texture** for the strip's clouds: the shared baker also baked a white silhouette for each cloud
   (for hit flashes), which a cloud never uses.

### Measured (production build, Chromium, DPR 2)

Baked memory (the dev hook's kind `bake`, CPU copy plus GPU) in a battle at 1280x720 whose halves are moved through
every age by the backdrop's own evolve wipe (`wipe(side, age)`), one side at a time:

| After | before (f95ca19b) | D13 |
|---|---|---|
| Start (Stone) | 35.65 MB | 35.65 MB |
| Bronze | 37.75 | 37.75 |
| Medieval / Gunpowder (tower) | 39.85 | 38.91 |
| Industrial / Modern (bank) | 48.23 | 38.46 |
| Future / Cosmic (lens) | 50.33 | 38.23 |

The strips cost 1.16 MB (tower), 0.71 MB (bank) and 0.48 MB (lens) with their GPU copies, and only while their family
is on screen. At the end of a war in Cosmic that is 12.1 MB less than before; at Industrial 9.8 MB less.

**Look.** The cloud textures read back from their canvases, before against after, in Stone, Medieval, Industrial and
Future at 1280x720 and 844x390: the same size, origin and anchor for all 12 shapes, and the same pixels for 11 of 12 at
each size; the twelfth differs in 5 pixels (1280: `bank.b`) and 1 pixel (844: `lens.c`) by 1/255, Chromium's canvas
rounding at another place on a canvas (two runs of the same build agree to the pixel). Screenshots of the sky in the
four ages at both sizes, before over after, show the same clouds. On screen the sampled pixels differ a little at the
clouds' edges (the review: at most 4/255 at 1280x720, 8/255 in Lite), most likely because the same texels sit at
another place on a texture of another size, so the GPU's filtering mixes them a hair differently. Not visible.

In the memory spec's G7 war (which ends in Industrial) the image peak comes before the bank set is baked, so `bake` at
the peak moves only from 40 to 39 MB; the table above is the case the fix is for.

## R5 follow-up: drop 3's view code out of the boot bundle

Asked in `docs/feedback/polish-perf.md` (orchestrator, 2026-12-26): the R5 review found that about 82% of R5's
first-load growth is drop 3's view code, switched off for every player. Done after D13 with D14's pattern. Before
starting I merged `main-ipy06f` (4869106c) into the branch (one conflict in `docs/decisions.md`, both sides kept).

### What changed

- **Effect players** (`src/visuals/effects/signatureRecipes3.ts`, new): the drop-3 section of `signatureRecipes.ts`
  (the custom players for the fuse, dive, strafe, hardlight, EMP and primed effects, their plain recipes and the
  colour-rule variants) moved here unchanged. `signatureRecipes.ts` keeps the drop's recipes as data (`DROP3_FX_HEADS`:
  id, duration, loops, in their old order), its parts (`fx.sig.p.charge` and the rest), `SIGNATURE_FX_IDS_3`,
  `SIGNATURE_PARTS_3`, `STRIP_Y_LU` and the glass limits, so `FX_RECIPES`, `FX_RECIPE_BY_ID` and the manifest are the
  same with or without the drop. Each recipe's `custom` plays the loaded player; before the load it plays nothing.
  `loadDrop3Fx`, `installDrop3Fx`, `drop3FxLoaded`; the helpers the players share are exported (the list `signatureRecipes3.ts` imports).
- **Tells on the lane** (`src/render/signatureFeel3.ts`, new): the overlay's drop-3 state and methods (charges, dive
  marks and pitch, hardlight walls and dead screens, boot-ups, primed glints) moved into a `Drop3Overlay` class, with
  the held-screen helpers and `hardlightScreens.ts` (14.9 kB of measured frames). `SignatureOverlay` makes one in its
  constructor when the view is loaded and calls it at the same point of its frame, for `gatherOf` (a diver's shift),
  `destroy` and `primedShown`. `screenFrameOf` stays exported from `signatureFeel.ts` and asks the loaded module.
  `loadDrop3Feel`, `installDrop3Feel`, `drop3FeelLoaded`.
- **Loading** (`src/app/lazyPacks.ts`): `needsDrop3View(content)` (the D14 predicate, plus a sandbag Cover:
  `drop3.sandCovers` with a Cover ability, which only drop 3 gives) and `loadDrop3View()` (beats, tells and players
  together). The app awaits it before the first screen as before; the test setup loads it up front; the sigfx dev page
  loads it at start (it always shows drop 3).
- **Tests:** `src/visuals/test/signatureFxLazy.test.ts` (fresh module graph: the drop-3 heads equal the players'
  recipes, `FX_RECIPES` order and the manifest's drop-3 entries are the same before and after the load, a drop-3
  recipe plays nothing before and its player after, the colour-rule variants gain the drop's 88 after the load);
  `src/render/test/signatureFeelLazy.test.ts` (an overlay made before the load has no drop-3 tells, after it a
  `Drop3Overlay`; `screenFrameOf` matches only once loaded); `src/app/test/lazyPacks.test.ts` (`needsDrop3View` false
  for live, drop 1 and drop 2, true for drop 3 and its showcase; the three parts load together).
- **One VIEW-3 test touched, assertions unchanged:** `src/render/test/signatures3.test.ts` reached into the overlay's
  private maps (`screens`, `boots`, `glints`, `charges`); its three accessor lines now read them from the overlay's
  `d3`. The sigfx page's dev probe `held()` reads the dead screens the same way.

### Measured (production build, Chromium)

| | before (d7ae3679) | after |
|---|---|---|
| Eager JS, raw (KiB) | 5,283.0 KiB | 5,231.4 KiB (-51.6 KiB, -52.8 kB) |
| Eager JS, gzip (KiB) | 1,554.1 KiB | 1,540.7 KiB (-13.4 KiB, about -14 kB) |
| Eager files | 61 | 63 |
| JS decoded before Home | 5,556,497 B | 5,503,687 B |
| Time to Home, CPU 4x, 21 runs interleaved: median / mean | 2,488 / 2,553 ms | 2,540 / 2,549 ms |

The two extra eager files are `signatureRecipes` and `signatureFeel`, which the bundler now emits as chunks of their
own because the lazy chunks import from them; their code was in the boot bundle before too. The lazy chunks:
`signatureRecipes3` 31.4 kB (9.9 kB gzip), `signatureFeel3` 25.1 kB (8.9 kB gzip). Time to Home shows no change
beyond the noise (as with D14). A Standard War on the live content with autopilot downloads none of the drop-3 chunks
and logs no error (checked from the network log).

**Look.** The sigfx dev page (drop 3 on) in the five drop-3 scenes (fuse, dive, hardlight, sandbag, primed), each
stepped frame-exact to 0.6, 1.4, 2.4 and 3.6 s, at 1280x720 and 844x390, before (a worktree at d7ae3679) against
after: all 40 screenshots identical to the pixel, and the page's `held()` probe reports the same frames. How: Chromium
with SwiftShader at DPR 1, each scene loaded twice (the second load after 1.5 s, once its sheets were in), then
advanced only with `__sigfx.step(50)` until `tick()` reached the time, so the battle clock never ran on wall time. The
review saw particles move between runs even on base: particles that run on wall time can differ when the machine is
busy, so a repeat should do the same and compare on a quiet machine.

## Checks before the final push

- On d28d5765 (after the merge of main-ipy06f 9298a254): `npm run typecheck`, `npm run lint`, the whole Vitest suite
  (595 files, 11,555 tests passed, 3 skipped, goldens included) and `npm run build`, all
  clean. None of my commits touches `src/sim`, `src/ai`, `src/meta`, `src/core`, `src/content` or `src/save`;
  `SIM_VERSION` and the goldens are untouched, so the sim and AI hashes cannot move.
- Playwright in Chromium on the production build: `tests/e2e/cloudStrips.spec.ts` and `tests/e2e/gallery.spec.ts`
  (its new drop-3 test and the two existing ones) pass. memory.spec G7 passed on the D12 fix with POLISH-ART's era
  files (see the D12 review fix); the D13 review fix changes only when a strip is baked and freed, not what is drawn.
- The merges carried ART-3's primed-anchor comment (d0ce3b76) and its dive timing (`impactAtMs`, 9298a254) into
  `signatureFeel3.ts`, where drop 3's dive and primed code now lives; the Overrun kick stays in `signatureFeel.ts`.
- Screenshots: the gallery's drop-3 effect cells at 1280x720 draw again. The D13 fix changes no visible cloud (a hidden
  cloud stays hidden; a shown one keeps its strip), so I took no new sky screenshots.

## Not done

- Decoded audio beyond the era beds (D12 measurements): the music loops are the largest part (34 MB a loop at 44.1 kHz,
  two at an evolve), then the `match` sheet (30 MB) and the `capsule` sheet, which stays decoded through a battle
  (11 MB). Not touched here.

## Questions for the reviewer

- None open. Both earlier questions were answered in the reviews (AUDIO_BUDGET_MB 240 is right; the Vitest setup file
  is acceptable).
