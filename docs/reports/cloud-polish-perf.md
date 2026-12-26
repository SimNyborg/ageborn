# POLISH-PERF: memory and load-time follow-ups D12, D13 and D14 (cloud report)

READY FOR REVIEW 1bacbad8 (the R5 follow-up, drop 3's view code; D13 at 7cf93113, D12 at 0c7074e2, D14 at 23f4b20e)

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
  (13 MB). The war's line also prints the audio peak by source, the era sheets at most and images plus audio.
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

**How it sounds.** The beds hold more than 99 % of their energy under 2 kHz, and everything above 4 kHz is at least
36 dB down. Played back by Chromium itself (an OfflineAudioContext at 48 and at 44.1 kHz playing the half-rate bed
made by this code, against the bed decoded at full rate), the difference is -40 to -42 dB for the ancient bed, -45 to
-46 for powder and -53 to -54.5 for machine and future, for both the Ogg and the AAC file. What differs lies in bands
that are already 36 dB or more below the bed. Not heard by a person: no one here has listened to it on speakers.

**What the decoded audio really is.** The era sheets are a small part of the 190 MB: at the G7 peak the two music loops
of an evolve held 68 MB (34 MB each), the `match` sheet 30 MB, `battle` 12 MB, the `capsule` sheet 11 MB (held through
the battle) and each age's sheet 7-11 MB. That is outside this brief; see "Not done".

## D13: per-family cloud sets

### What changed

- **`bakeStrip`** (`src/visuals/bake.ts`) bakes a few parts onto one canvas of their own, stacked, the canvas as wide as
  the widest part and as tall as the parts together. Each texture is drawn exactly as `PartBaker` draws a part's
  `main` (same transform, same 2 px padding, same palette), so it has the same size, origin and pixels. `destroy()`
  destroys the GPU texture and empties the canvas.
- **The battle backdrop** (`adapters/procedural/backdropView.ts`) gives the tower, bank and lens sets a strip each,
  baked the first time a drifting cloud shows the family, and destroys a strip as soon as no cloud shows its family
  (checked each time the clouds take their halves' sets, which is when the halves change), and all of them when the
  view goes. The heap set (Stone and Bronze) stays on the shared atlas, as before, so the start of a battle costs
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
four ages at both sizes, before over after, show the same clouds.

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
  `loadDrop3Fx`, `installDrop3Fx`, `drop3FxLoaded`; the helpers the players share are exported and marked.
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
| Eager JS, raw | 5,283.0 kB | 5,231.4 kB (-51.6) |
| Eager JS, gzip | 1,554.1 kB | 1,540.7 kB (-13.4) |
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
after: all 40 screenshots identical to the pixel, and the page's `held()` probe reports the same frames.

## Checks before the final push

- `npm run typecheck`, `npm run lint`, `npm run build`: clean (on the R5 follow-up, after the merge of 4869106c).
- The whole Vitest suite: 583 files, 11,445 tests passed (3 skipped), goldens included. No file under `src/sim`,
  `src/ai`, `src/meta`, `src/core`, `src/content` or `src/save` changed in D12, D13 or the R5 follow-up; `SIM_VERSION`
  and the goldens are untouched, so the sim and AI hashes cannot move.
- `tests/e2e/memory.spec.ts` in Chromium: all four tests pass (D12), and G7 again on the D13 build.

## Not done

- Decoded audio beyond the era beds (D12 measurements): the music loops are the largest part (34 MB a loop at 44.1 kHz,
  two at an evolve), then the `match` sheet (30 MB) and the `capsule` sheet, which stays decoded through a battle
  (11 MB). Not touched here.

## Questions for the reviewer

- D12: is the AUDIO_BUDGET_MB headroom (240 MB at 48 kHz against 206 measured) right for CI's slower machines, where an
  evolve's two music loops may overlap longer? The era limit (13 MB) is the one that guards this fix.
- Is the Vitest setup file acceptable as the way the unchanged tests meet the lazily loaded code (decision 3)?
