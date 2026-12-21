# Track HD report: the world HD tier (owner approved 2026-12-08)

- **Branch:** `hd` in `S/wt-hd`, from `main-ipy06f` b74a86e. **Look reference:** `AGEBORN_LOOK_REF=b74a86e`.
- **Brief:** `docs/art-round/hd-1.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/hd/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Done, on `hd` and merged into main-ipy06f behind the release switch:** the pipeline (`render_hd.py`,
  `look_world.check_hd`, `render_world.install` installs the HD pair with every new render); the HD sheets of all
  104 world items (8 bases, 24 base skins, 48 turrets, 24 decorations), proven and installed; the runtime and its
  provider wiring (section 4); the tests (`src/visuals/test/worldHd.test.ts`, 42); the measurements (sections 1
  and 5).
- **Off in the game until REVIEW passes it:** `WORLD_HD_LIVE = false` (`src/visuals/worldHd.ts`); `?dev=1&worldhd=1`
  turns the tier on for a page (dev server, serveTree pages and builds alike). Releasing it is one commit: flip the
  constant and its test (`worldHd.test.ts`, "is off by default").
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

- **The release switch** (`worldHd.ts`): `WORLD_HD_LIVE` (false) or the page's `?dev=1&worldhd=1` (`worldHdEnabled`,
  read from `location.search`) let the provider turn the tier on; off, no world HD sheet loads anywhere, the
  decorations keep their 1x sheets and the governor plans with its whole budget, as before.
- **Selection:** `wantsWorldHd`: a dense screen by the unit sheets' rule, outside Lite, not on a device that reports
  under 4 GB (`navigator.deviceMemory`); `worldHdSource` / `worldHdBytes` from the generated size table, so a sheet
  without an HD sheet never asks for one.
- **Holds** (`WorldAtlas.hdFor` / `hdLink`): a view takes a hold only with a frame or a motion change outside Lite;
  the first hold of a sheet loads it once `hdGate` lets it (the atlas tier's `unitLoadsSettled`: no unit sheet in
  flight, at most `WORLD_HD_WAIT_MS` 8 s), hands it to the releaser and makes it drawable once uploaded (its decoded
  copy closed then, as the unit sheets'); the last hold to go disposes of it; a load that lands after its last hold
  went is disposed of at once; the battle's release of passed ages never takes an HD sheet from under a view; a
  failed load is asked for again after `WORLD_RETRY_MS`.
- **Graphics Auto's verdict (RUNTIME job 4):** a battle that starts at Lite never takes a hold, so it loads no HD
  sheet (bases, turrets and decorations alike). **A drop to Lite mid-battle:** the bases and turrets switch back to
  their 1x sheets on that frame and let go of their holds; an HD sheet's texture is destroyed 6 s after its last hold
  goes (`WORLD_HD_LINGER_MS`, so a Restart takes it back; the memory comes back then), one still loading is thrown
  away when it lands, and a base keeps its hold only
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

**Unit tests** (`src/visuals/test/worldHd.test.ts`, 42): the release switch (off by default: no hold, no HD loader
for the decorations, the plan's whole budget; the override, both keys, from the page's query); each rule of
`wantsWorldHd` and the device memory read, and the provider's switch per rule; the menu stage; `sheetPlan().worldHd`;
the opening's load order with the tier on; the holds (one load per sheet after the gate, drawable once uploaded,
released by the last hold, a late landing disposed of, retries, the battle's release never takes a held sheet); the
views (cross-fade, unseen switch, a battle that starts at Lite takes no hold, a drop to Lite goes back to 1x and
starts no hold, through an evolve too, the drop-back, a skin model's own HD sheet, the collapse on the 1x outline);
the decoration props (asked with the first frame outside Lite, faded in, none at Lite); the governor
(`unitSheetBudget`, one total, the room's sizing, no room on WebKit, the WebKit agent rule). They import modules
that do not exist at b74a86e, so they fail there.

## Findings

- **Net Caster and Polybolos are never drawn from their sheets.** `WORLD_TURRET_SHEETS.bronze` in
  `src/visuals/manifest.world.ts` lists four slugs; the two installed sheets `art/turrets/bronze/net_caster` and
  `polybolos` (both reworked in wave A) are missing, so the game draws their puppets. Both now have HD sheets too.
- **Menus stay 1x.** The Customize diorama shows a base bigger than the battle does, but it draws on its own WebGL
  context; giving it HD would mean keeping the HD sheets' decoded copies (twice the memory) or an upload per context.
- **A battle base made while a menu stage's lease still lives** stays on its 1x sheet for that battle (the stage
  check happens when the view is made). No flow does that today.

## Tools (scratch)

- `S/hd/bin/build.sh <tree> <dist>`, `serve.sh start NAME:PORT | stop NAME` (ports 8182-8184, stopped by PID),
  `e2e_lock.sh` (as RUNTIME's: waits for no capture, quiet or e2e lock), `run-mem.sh NAME PORT` (the memory spec,
  Chromium, DPR 2), `inventory.py` (world sheets and earlier renders whose 1x equals the installed one).
- `S/hd/tools/*.py`: probes behind the HD check's design (team and colour at native density, game scale, halved).
