# Track HD report: the world HD tier (owner approved 2026-12-08)

- **Branch:** `hd` in `S/wt-hd`, from `main-ipy06f` b74a86e. **Look reference:** `AGEBORN_LOOK_REF=b74a86e`.
- **Brief:** `docs/art-round/hd-1.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/hd/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Done, on `hd` and merged into main-ipy06f:** the pipeline (`render_hd.py`, `look_world.check_hd`,
  `render_world.install` installs the HD pair with every new render); the HD sheets of all 104 world items (8 bases,
  24 base skins, 48 turrets, 24 decorations), proven and installed; the runtime and its provider wiring (section 4);
  the tests (`src/visuals/test/worldHd.test.ts`, 45); the measurements (sections 1, 5 and 6).
- **Released (job 2, 2026-12-15; section 6):** `WORLD_HD_LIVE = true` (`src/visuals/worldHd.ts`) since REVIEW passed
  the tier (job 6 item 3: 0 S1, 0 S2, four nits). Set back to false, the tier is off everywhere and
  `?dev=1&worldhd=1` still turns it on for a page. REVIEW's nits 1, 2 and 4 are fixed; nit 3 is left (section 6).
  main-ipy06f ec1f521 holds the release with nit 4's first cut (every HD sheet lingered 6 s); 45e506d narrows it to
  a base in its opening age (2026-12-21, section 6). REVIEW job 7 checks the release (its item 3).
- **After a world install** (WORLD-D and later): regenerate `src/visuals/worldHdSheets.gen.ts`
  (`UPDATE_WORLD_HD=1 npx vitest run src/visuals/test/worldHd.test.ts`); `worldHd.test.ts` fails when an installed 1x
  sheet and its HD sheet (`meta.hdOf`) or the size table disagree.

## 1. Measured first (b74a86e, before the tier)

The memory spec's four tests at DPR 2 in Chromium (`tests/e2e/memory.spec.ts`; Track HD's copy
`S/hd/e2e/memory.hd.spec.ts` adds a log line per step: the preset, the decoded bytes by kind, the world HD sheets
held). Headless Chromium (SwiftShader) drops Graphics Auto to Lite from the start (every step logs `preset lite`), and
Lite keeps the 1x world sheets, so each war also ran with High forced (the save's graphics setting), as an iPhone that
holds High plays it. All 8 runs passed.

| War (DPR 2) | Auto: peak | High: peak | Unit sheets (HD + 1x) | World sheets (1x) | Rest (bake, backdrop, other) |
|---|---|---|---|---|---|
| G7 mirror war (your side skinned) | 439 MB | 431 MB | 322 / 305 MB | 25 / 33 MB | 93 / 92 MB |
| Test profile, Standard War | 456 MB | 438 MB | 325 / 319 MB | 29 / 26 MB | 102 / 93 MB |
| Customize, then a Standard War | 452 MB | 452 MB | 308 / 308 MB | 41 / 41 MB | 103 / 103 MB |
| Onboarding's two battles, then the upgrade stage | passed | passed | | | |

Logs: `S/hd/logs/memhd-before-h0-2140.log` (Auto), `memhd-before-h1-2148.log` (High), `mem-before-2115.log` (the
unchanged spec, test 1: 442 MB).

**The cost of each piece** (decoded RGBA of the installed sheets; on the GPU only once uploaded, as the unit HD
sheets):

| Class | Items | HD sheet | 1x sheet |
|---|---|---|---|
| Bases | 8 | 5.9-9.0 MB (median 8.4) | 1.5-2.2 MB |
| Base skins | 24 | 6.8-13.5 MB (median 9.6) | 1.7-3.6 MB |
| Turrets | 48 | 2.0-5.9 MB (median 3.5) | 0.5-1.6 MB |
| Decorations | 24 | 0.06-0.29 MB | 0.03-0.08 MB |

A starter battle (two Stone bases, a Rock Tosser each) adds about 16 MB; a full battle in one age (both bases skinned,
six median turrets) about 40 MB; the worst case (the two biggest skins, all eight mounts with the biggest turrets, and
both next bases loading at an evolve) about 100 MB, of which the governor gives the world HD sheets 48 MB of room and
takes the rest from the unit sheets (section 4). The audit's +8 / +20 MB estimate was low, but every war had more
than 140 MB of room under 600 MB.

## 2. The pipeline

- **One render, two densities.** `pipeline.run_unit` already wrote `<slug>.hd.json` at the render density (bases and
  skins 2.05 px/lu, turrets and decorations 2.46) and `<slug>.json` box-filtered 2:1 from it; only the 1x sheet was
  installed. `art/blender/world/render_hd.py` (`render`, `from`, `status`) gets an item's HD sheet without touching its
  1x sheet: it renders the item as `render_world.py` does (or finds an earlier render's output, `from`), proves that the
  render's 1x sheet is the installed one byte for byte (PNG bytes; JSON content, where a later pipeline only adds meta
  keys the installed meta ships), checks the HD sheet against its own 1x sheet and installs the HD pair only
  (`meta.hdOf` = the installed 1x PNG's md5, which `worldHd.test.ts` holds equal). `render_world.py install` installs
  both sheets of every new render from now on.
- **The checks** (`look_world.check_hd`, `look_world.py --hd`; README "The world HD tier"): the same contract (frames,
  clips, anchors, canvas, meta; density, feet and `meta.scale` twice); the same picture (each HD frame halved by the
  pipeline's own filter is its 1x frame up to the two 256-colour palettes: mean difference at most 6 levels, scaled up
  for frames under 256 px; at most 2 pixels whose opacity moves by more than half); colour (turrets: the A11 rule on
  every HD frame; turrets and decorations: no halved frame above its 1x frame), team (no halved frame's share more than
  0.5 points under its 1x frame's; the composed item's visible share and team mass kept) and orange (bases and skins:
  the composed base at crumble 0 and 3 and with its full Treasury) no worse than the 1x sheet's. Compared at their own
  densities the 1x box filter moves the threshold shares by 2-6 points either way (thin team trims spread, small gold
  and flame accents blend), which says nothing about the HD sheet, so those numbers and the game-scale ones are
  reported, not gated. The floors per class are reported as for the 1x sheets (the review's guide): the HD sheets miss
  the HD row where their 1x sheets miss their row, plus a few near the line (copper_foundry and two turrets'
  highlight, regiment_colors' micro).
- **Proof that the 1x sheets did not change:** `git diff --name-status b74a86e -- public/art` lists only added
  `*.hd.png` and `*.hd.json` files.

## 3. Rendered and installed

- **From earlier renders** (`render_hd.py from`, no Blender): every render folder of WORLD-A, B and C whose 1x sheet is
  byte for byte the installed one gave its HD sheet: the 24 decorations, the bases of Stone, Medieval, Gunpowder,
  Industrial and Modern, the 12 Medieval, Gunpowder, Industrial and Modern skins, and the 24 Medieval, Gunpowder,
  Industrial and Modern turrets (`S/hd/from/*.json`, `*.log`).
- **Rendered by Track HD** (`render_hd.py render` through `blender_run.sh HD`, one slot, 2 threads; 30-70 s a turret,
  70-120 s a base): the bases of Bronze, Future and Cosmic, the Stone, Bronze, Future and Cosmic turrets, and the Stone,
  Bronze, Future and Cosmic skins (`S/hd/render/b1/<item>/`, log `S/hd/logs/render-b1.log`). Every render reproduced
  the installed 1x sheet byte for byte (Arc Coil's JSON adds later-pipeline meta keys; its installed meta ships), but
  one: the Gilded Ziggurat's Treasury has changed in the shared scripts since its sheet was installed (16 levels on
  treasury_01), so it was rendered again with the scripts of its install commit 7602333 (extracted with `git archive`,
  `S/hd/bin/render-old.sh`), which reproduce the installed sheet to one pixel per frame (`render_hd.NEAR_1X_PX`).
- **Two checks loosened for tiny frames after a look:** the same-picture limit runs from 16 levels at 256 px or fewer
  to 6 at 1,024 px or more (Rail Depot's 32 px signal lamp, Solar Sail Ark's 154 px blink: one palette entry of each
  sheet, mint in the HD palette and grey-white in the 1x one); the composed base's orange check includes the full
  Treasury, and each frame's orange share is reported (a coin pile's gold moves a few tenths with the palettes).
- **Every turret,** not only the starters: memory allows it (section 1). `net_caster` and `polybolos` have HD sheets
  but the game does not draw their sheets yet (see "Findings").

## 4. The runtime

- **The release switch** (`worldHd.ts`): `WORLD_HD_LIVE` (true since the release) or the page's `?dev=1&worldhd=1`
  (`worldHdEnabled`, read from `location.search`) let the provider turn the tier on; off, no world HD sheet loads
  anywhere, the decorations keep their 1x sheets and the governor plans with its whole budget, as before.
- **Selection:** `wantsWorldHd`: a dense screen by the unit sheets' rule, outside Lite, not on a device that reports
  under 4 GB (`navigator.deviceMemory`); `worldHdSource` / `worldHdBytes` from the generated size table, so a sheet
  without an HD sheet never asks for one.
- **Holds** (`WorldAtlas.hdFor` / `hdLink`): a view takes a hold only with a frame or a motion change outside Lite;
  the first hold of a sheet loads it once `hdGate` lets it (the atlas tier's `unitLoadsSettled`: no unit sheet in
  flight, at most `WORLD_HD_WAIT_MS` 8 s), hands it to the releaser and makes it drawable once uploaded (its decoded
  copy closed then, as the unit sheets'); the last hold to go disposes of it, except a base's that goes before its
  side left the opening age: that one lingers `WORLD_HD_LINGER_MS` (6 s) for a Restart's new base (section 6); a load
  that lands after its last hold went is disposed of at once; the battle's release of passed ages never takes an HD
  sheet from under a view or out of its linger; a failed load is asked for again after `WORLD_RETRY_MS`.
- **Graphics Auto's verdict (RUNTIME job 4):** a battle that starts at Lite never takes a hold, so it loads no HD
  sheet (bases, turrets and decorations alike). **A drop to Lite mid-battle:** the bases and turrets switch back to
  their 1x sheets on that frame and let go of their holds; an HD sheet's texture is destroyed when its last hold goes
  (the memory comes back then), one still loading is thrown away when it lands, and a base keeps its hold only
  while an evolve, a skin's bloom or the collapse still draws from it (then lets go); no new hold starts while Lite
  lasts. A decoration prop already in HD keeps it (its sheet stays in the world atlas's prop cache: at most six props,
  under 1.7 MB); a dressing made at Lite asks for none.
- **Turrets** (`AtlasTurretView`): the 1x sheet until the HD one can be drawn, then at once on the view's first frame,
  in the air of the build drop or before a Modernise's light opens, else a 360 ms cross-fade (the 1x frames fade out
  over the HD ones in step); destroy releases.
- **Bases** (`AtlasBaseView`): the same with a 420 ms cross-fade, never in the middle of an evolve, a skin's bloom or
  the collapse; the build-up of an evolve asks for the next age's HD sheet so the new body assembles in HD; the passed
  age's HD hold goes once its shards are gone (the drop-back); a skin model that lands takes its own HD sheet; the
  collapse cuts its pieces along the 1x sheet's outline (which keeps its decoded copy) and draws them from the HD sheet.
- **Decorations** (`dressing.ts`): a prop is built from its 1x sheet; outside Lite it asks for its HD sheet with the
  dressing's first frame and swaps its body and loop frames to it once in (at once before the first draw, else its 1x
  frames fade out over the HD ones, `PROP_FADE_MS`).
- **Memory:** the memory hook counts the HD sheets as their own kind (`worldHd`); the governor plans the unit sheets
  with `unitSheetBudget(320 MB, world HD held, room)`: 48 MB of room (`WORLD_HD_ROOM_BYTES`), anything above it comes
  out of the unit sheets' budget. **WebKit gets no room** (`isWebKitAgent`: Safari, every iOS browser, Playwright's
  WebKit): there the HD sheets take their bytes from the unit sheets' budget, so a war's decoded total stays where it
  was before the tier, after CI's software WebKit lost the page once in the test profile's war at 422-434 MB
  (2026-12-08). The governor then keeps the lane's and the queue's units in HD and steps the deck's or the next age's
  copies down to 1x first.
- **Menus keep 1x:** the card showcase and the Customize diorama draw on WebGL contexts of their own, which can only
  upload a sheet from its decoded copy; their views (and the capsule show's, whose lease is the same) take no HD hold
  while a `showcaseLease` lives (`WorldAtlas.openStage`).
- **The opening's load order is unchanged:** the opening bases load first and hold the rest back as before; an HD
  sheet asked for meanwhile waits for the gate and then for the decks' unit sheets (a unit test records the order).

## 5. The proof

Measured on the merged tree with the switch (`hd` 19a56fd, one build `S/hd/dist-after`), the tier on through the dev
override, against the same build with the switch as shipped (off) and against b74a86e (section 1). Memory under the
`e2e` and `quiet` locks; Chromium, DPR 2; every run green.

**Memory, High forced** (logs `S/hd/logs/memhd2-after-h1-*.log`):

| War | b74a86e | Off (switch as shipped) | On | On, Safari's agent (WebKit: no room) | World HD held at the on peak |
|---|---|---|---|---|---|
| G7 mirror war (your side skinned) | 431 MB | | 455 MB | | 5 sheets, 39 MB (30 MB drawn) |
| Test profile, Standard War | 438 MB | 438 MB | 461 MB | 447 MB | 5 sheets, 35 MB (27 MB drawn) |
| Customize, then a Standard War | 452 MB | | 460 MB | | 1 MB (the peak is in Customize) |
| Onboarding's two battles, then the upgrade stage | passed | | passed | | |

- **The test profile's war, the one CI's WebKit lost once at 422-434 MB:** 438 MB with the tier off, 461 MB on
  (+23 MB), 447 MB on with Safari's agent: there the governor planned the unit sheets at 297 MB instead of 320, so the
  world HD sheets (22 MB held at the peak) came out of the units' budget; what is left of the +9 MB is what else was
  loaded at the moment of the peak (the world 1x and backdrop sheets move by 10-15 MB between runs).
- The tier adds 21-24 MB at a war's peak in Chromium, inside the 48 MB room; the highest peak is 461 MB, 139 MB under
  the 600 MB budget.
- The stage test (the forced upgrade's card stage on its own WebGL app after two battles) passes with the tier on:
  no upload from a closed image.

**Memory, Graphics Auto** (logs `S/hd/logs/memhd2-after-h0-on-*.log`, `S/hd/logs/mem-after-1131.log`): headless
Chromium drops to Lite at once, so with the tier on no base or turret took a hold (world HD 0 held at every peak):
452 / 452 / 478 MB; the unchanged spec with the switch as shipped: 451 / 455 / 512 MB (the Customize war's peak is
in Customize, with the tier off: world 1x 58 MB and backdrops 65 MB at that moment). On that build the decorations
still loaded their HD props at Lite (1 MB); since 121ae43 a dressing at Lite asks for none.

**Frame time, under `quiet.sh`** (`S/hd/e2e/ft2.mjs`: a Standard War played by the autopilot from a fresh profile,
phone 844 x 390 at DPR 2, Graphics High, 30 s warm-up so the HD sheets are in, then CPU 4x and 20 s of frames; one
build, f6a3aeb, the tier off and on alternating, five pairs; log `S/hd/logs/ft2-switch2.json`):

| | Mean frame (ms), five runs | Mean | Medians | p95 |
|---|---|---|---|---|
| Off (the switch as shipped) | 172.2, 154.6, 159.4, 170.6, 164.9 | 164.3 | 150-167 | 217-267 |
| On (`?dev=1&worldhd=1`; every run drew the Stone base's HD sheet and four HD decoration props) | 159.3, 155.5, 163.6, 158.7, 161.0 | 159.6 | 150 | 217-250 |

  No cost beyond the noise. (A capture batch of another track that started before the lock ran alongside, so both
  sides are slower than the morning's 130 ms; the alternation keeps them comparable. An earlier three-pair run on
  19a56fd, 127.3 against 131.2 ms, is discarded: its first pair overlapped a test run of mine.)

- Earlier, b74a86e against the tier on (2918cb9 with the wiring, three pairs): 130.1 against 130.3 ms. WORLD-A's
  sandbox method runs at Graphics Auto (Lite in SwiftShader) and never draws an HD sheet; its numbers did not move
  (means Stone 62.1 against 57.7 ms, Industrial 63.1 against 60.5 ms).

**Captures, 844 x 390 and 1280 x 720 at DPR 2, every age** (`tools/art/scenarios/hd-world.json`, 16 scenarios, the
same seed and turrets on both builds, through `capture.sh`): before (b74a86e) `S/hd/captures/<scenario>_before/`,
after (the tier on, 2918cb9 with the wiring) `S/hd/captures/<scenario>_after/`, side by side (the base region of
frame 1) in `S/hd/captures/cmp/<age>_<vp>.png`. The bases and the four turrets on their mounts are visibly sharper in
every age: brick courses, rivets, ladder rungs, outlines. At game scale, every base, skin and turret, 1x against HD:
`S/hd/boards/<age>_bases.png` and `S/hd/boards/<age>_turrets.png`.

**Unit tests** (`src/visuals/test/worldHd.test.ts`, 42 at job 1; 45 since the release, section 6): the release switch
(off by default at job 1: no hold, no HD loader
for the decorations, the plan's whole budget; the override, both keys, from the page's query); each rule of
`wantsWorldHd` and the device memory read, and the provider's switch per rule; the menu stage; `sheetPlan().worldHd`;
the opening's load order with the tier on; the holds (one load per sheet after the gate, drawable once uploaded,
released by the last hold, a late landing disposed of, retries, the battle's release never takes a held sheet); the
views (cross-fade, unseen switch, a battle that starts at Lite takes no hold, a drop to Lite goes back to 1x and
starts no hold, through an evolve too, the drop-back, a skin model's own HD sheet, the collapse on the 1x outline);
the decoration props (asked with the first frame outside Lite, faded in, none at Lite); the governor
(`unitSheetBudget`, one total, the room's sizing, no room on WebKit, the WebKit agent rule). They import modules
that do not exist at b74a86e, so they fail there.

## 6. The release (job 2, 2026-12-15)

REVIEW passed the tier (job 6 item 3, on fa94bbf: 0 S1, 0 S2, four nits). The release commit is 650a82b, merged with
main-ipy06f 98481c4 in 77924a3 (no conflicts); main-ipy06f ec1f521 holds it. After the machine's reboot (2026-12-21)
the linger was narrowed in one commit on top of ec1f521 (below). The checks below ran on 77924a3, and again on
ec1f521 with the narrowed linger where stated.

- **The flip:** `WORLD_HD_LIVE = true` with its doc comment. The provider's switch is as before:
  `(o.worldHd ?? worldHdEnabled(pageSearch())) && wantsWorldHd(...)`.
- **The tests, reworked** (`worldHd.test.ts`, 45): the released default (`WORLD_HD_LIVE` true, `worldHdEnabled('')`
  true, a dense provider at High turns the tier on and Lite does not); the off behaviour with an explicit
  `worldHd: false` (no hold, no HD loader for the decorations, the governor's whole budget); the override through
  `worldHdEnabled(search, false)` (both keys, read from the page's query); the linger (a lingering last hold keeps the
  sheet 6 s and a new hold takes it back without a load, any other last hold lets it go at once; a base's destroy
  lingers only in its opening age, the drop-back, Lite and a turret never do); no HD decoration loader while a menu
  stage lives. **No other test assumed the tier off by default:** the suites of `src/visuals`, `src/render`, `src/app`
  and `tests/integrity` pass (77924a3: 141 files, 5185 tests, 1 skipped: the Danish strings check; ec1f521 with the
  narrowed linger: 141 files, 5186 tests, 1 skipped), and no e2e spec refers to the world HD sheets. Typecheck and
  eslint (`src/visuals`) are green on both, and so is the production build of each (77924a3, 45e506d; all through
  `heavy.sh`).
- **Nit 1, Rail Depot's signal lamp (orange at 1x, coral in HD): fixed, the HD sheet's palette only.**
  `rail_depot.hd.png` is an 8-bit palette PNG; its entry 243 is used by the lamp's 55 pixels in
  `rail_depot_signal_00` and nothing else, and now holds the 1x lamp's (230,151,108) instead of (253,139,121). The 1x
  PNG is byte for byte as it was (md5 31c832e2...); `look_world --hd` still passes the sheet (worst same-picture 2.63).
- **Nit 2, the Customize diorama's props loaded HD: fixed.** The provider hands the dressing no HD loader while a menu
  stage lives (`decorationProps().hd` is null then), so the diorama's props stay on their 1x sheets, as its base and
  turrets do; a battle's dressing made after the stage closed gets the loader.
- **Nit 4, a Restart reloaded its bases' HD sheets inside the countdown: fixed by keeping them.** A base that goes
  before its side left the opening age lets its HD sheet linger `WORLD_HD_LINGER_MS` (6 s), so a Restart's new base
  takes it back in the countdown with no second load or upload (REVIEW's case: three Restarts, each 5 s into the
  battle). A lingering sheet still counts in the governor's bytes, and the battle's release of passed ages leaves it
  alone. Every other last hold lets the texture go at once: a passed age's base at the drop-back, a turret (a Restart's
  battle opens with none), a drop to Lite. **Not covered:** a Restart after a side evolved still loads the opening
  age's HD sheets in its countdown, as before the release (they went at the evolve's drop-back). Holding a match's HD
  loads until "Fight!" would cover that too, but it would move every battle's HD swap out of the countdown, and the
  countdown lives in the app.
- **The linger, narrowed** (2026-12-21): the first cut (in 650a82b) let every HD sheet linger 6 s after its last hold.
  Only a Restart in the opening age can use a lingering sheet, but on WebKit, where the HD sheets have no room, every
  lingering byte comes out of the unit sheets' budget, so after each evolve and each replaced turret the governor would
  step unit copies down for 6 s and up again. The memory run with Graphics High forced on 77924a3 pointed the same way
  (`S/hd/logs/memhd2-after-h1-off-2121.log`, 4 of 4 green): the test profile's war had 41 MB of world HD at its peak
  with 4 sheets held (the count leaves lingering sheets out, the bytes do not), against 22-35 MB at job 1 and in
  REVIEW's run, and peaked at 469 MB against 459-461 MB; the G7 war (453 MB) and the Customize war (461 MB) were as
  before. Now only the opening age's base lingers, at a battle's end.
- **Memory with Graphics High forced, the narrowed linger** (Track HD's spec variant `S/hd/e2e/memory.hd.spec.ts`, the
  tier on by its released default with no query; Chromium, DPR 2; build of 45e506d; `quiet.sh` and the `e2e` lock;
  log `S/hd/logs/memhd2-after-h1-off-1203.log`): **4 of 4 green.**

  | War | 45e506d (narrowed) | 77924a3 (first cut) | REVIEW (fa94bbf) | Job 1 (19a56fd) | World HD at the peak, 45e506d |
  |---|---|---|---|---|---|
  | G7 mirror war (your side skinned) | 452 MB | 453 MB | 450 MB | 455 MB | 3 sheets, 22 MB |
  | Test profile, Standard War | 459 MB | 469 MB | 459 MB | 461 MB | 3 sheets, 22 MB (41 MB with the first cut) |
  | Customize, then a Standard War | 461 MB | 461 MB | 461 MB | 460 MB | 1 sheet, 3 MB |
  | Onboarding's two battles, then the upgrade stage | passed | passed | passed | passed | |

  The test profile's war is back where REVIEW measured it (459 MB, 22 MB of world HD at the peak); the highest peak is
  461 MB, 139 MB under the 600 MB budget.
- **Nit 3 left as it is:** a battle built while Home's showcase stage still lives keeps 1x bases and turrets; only the
  dev Quick Battle from Home does that. A fix would close Home's stage before that battle is built, or move the stage
  check from a view's creation to its frames. Both touch the provider and the opening order, near RUNTIME's work, and
  it is a dev path.
- **WORLD-D's new sheets:** WORLD-D re-rendered the Future and Cosmic bases, six skins and twelve turrets (1x and HD)
  after REVIEW's look and regenerated the size table. `look_world --hd` on all 104 HD sheets of the merged tree: no
  failure. The worst same-picture difference is 3.63 levels among WORLD-D's 20 sheets (Event Horizon) and 3.87 among
  all 104 (Wyrm Coil Keep), against a limit of 6 at their size; log `S/hd/logs/release-lookhd.json`.
- **Memory at its defaults** (the unchanged `tests/e2e/memory.spec.ts`, Graphics Auto, the tier on by default now;
  Chromium, DPR 2; build of 77924a3; log `S/hd/logs/mem-after-2113.log`): 4 of 4 green; peaks 452 MB (G7 mirror war),
  463 MB (test profile's war), 476 MB (Customize, then a war); the stage test passes. Headless Chromium drops to Lite
  at once, so no base or turret took a hold (world HD 0 at every peak), as at job 1 (452 / 452 / 478 MB with the tier
  on through the override; 451 / 455 / 512 MB with it off). The 1x world and backdrop sheets move by 10-15 MB between
  runs. The narrowed linger cannot change this run: at Lite no view takes a hold, so nothing lingers.

## Findings

- **Net Caster and Polybolos are never drawn from their sheets.** `WORLD_TURRET_SHEETS.bronze` in
  `src/visuals/manifest.world.ts` lists four slugs; the two installed sheets `art/turrets/bronze/net_caster` and
  `polybolos` (both reworked in wave A) are missing, so the game draws their puppets. Both now have HD sheets too.
  Fixed on main-ipy06f by the coordinator (f4ac56b, with a test that ties the table to the installed sheets).
- **Menus stay 1x.** The Customize diorama shows a base bigger than the battle does, but it draws on its own WebGL
  context; giving it HD would mean keeping the HD sheets' decoded copies (twice the memory) or an upload per context.
- **A battle base made while a menu stage's lease still lives** stays on its 1x sheet for that battle (the stage
  check happens when the view is made). REVIEW found one flow that does (nit 3): the dev Quick Battle from Home,
  while Home's showcase stage still lives. Left as it is (section 6).

## Tools (scratch)

- `S/hd/bin/build.sh <tree> <dist>`, `serve.sh start NAME:PORT | stop NAME` (ports 8182-8184, stopped by PID),
  `e2e_lock.sh` (as RUNTIME's: waits for no capture, quiet or e2e lock), `run-mem.sh NAME PORT` (the memory spec,
  Chromium, DPR 2), `inventory.py` (world sheets and earlier renders whose 1x equals the installed one).
- `S/hd/tools/*.py`: probes behind the HD check's design (team and colour at native density, game scale, halved).
