# Track HD report: the world HD tier (owner approved 2026-12-08)

- **Branch:** `hd` in `S/wt-hd`, from `main-ipy06f` b74a86e. **Look reference:** `AGEBORN_LOOK_REF=b74a86e`.
- **Brief:** `docs/art-round/hd-1.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/hd/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Done:** the pipeline (`render_hd.py`, `look_world.check_hd`, `render_world.install` installs the HD pair with every
  new render); the HD sheets of all 104 world items (8 bases, 24 base skins, 48 turrets, 24 decorations), proven and
  installed; the runtime (world atlas holds and landing, turret and base views with the cross-fade and the
  drop-back, the collapse's mask sheet, the atlas wiring, the memory kind `worldHd`, the governor's room
  `WORLD_HD_ROOM_BYTES` and `unitSheetBudget`); the tests (`src/visuals/test/worldHd.test.ts`); the before measurements.
- **Off until the provider opts in:** `AtlasOptions.worldHd` defaults to off. The provider.ts change (pass `worldHd`,
  plan the unit sheets with `unitSheetBudget`, `sheetPlan().worldHd`, decorations' HD sheets, `openStage` in
  `showcaseLease`) waits for the orchestrator's yes (asked 21:08, 21:45 and 21:59 UTC); the script is
  `S/hd/tools/apply_provider.py`, its tests `S/hd/tools/provider-tests.ts.txt`.
- **Next:** the provider change once approved; the "after" build (`S/hd/bin/build.sh`), memory runs
  (`S/hd/bin/after-mem.sh` under `e2e_lock.sh`), frame time (`S/hd/bin/ft-run.sh` under `quiet.sh`), captures
  (`S/hd/bin/captures.sh` under `capture.sh`).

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

- **Selection** (`src/visuals/worldHd.ts`): `wantsWorldHd` (a dense screen by the unit sheets' rule, outside Lite, not
  on a device that reports under 4 GB); `worldHdSource` / `worldHdBytes` from the generated size table
  (`worldHdSheets.gen.ts`), so a sheet without an HD sheet never asks for one.
- **Holds** (`WorldAtlas.hdLink`): one hold per view; the first loads the HD sheet once `hdGate` lets it (the atlas
  tier's `unitLoadsSettled`: no unit sheet in flight, at most `WORLD_HD_WAIT_MS` 8 s), hands it to the releaser, and
  makes it drawable once uploaded (its decoded copy closed then, as the unit sheets'); the last hold to go disposes of
  it; a load that lands after its last hold went is disposed of at once; the battle's release of passed ages never
  takes an HD sheet from under a view; a failed load is asked for again after `WORLD_RETRY_MS`.
- **Turrets** (`AtlasTurretView`): the 1x sheet until the HD one can be drawn, then at once in the air of the build
  drop or before a Modernise's light opens, else a 360 ms cross-fade (the 1x frames fade out over the HD ones in step);
  Lite goes back to the 1x sheet and lets go; destroy releases.
- **Bases** (`AtlasBaseView`): the same with a 420 ms cross-fade, never in the middle of an evolve, a skin's bloom or
  the collapse; the build-up of an evolve asks for the next age's HD sheet so the new body assembles in HD; the passed
  age's HD hold goes once its shards are gone (the drop-back); a skin model that lands takes its own HD sheet; the
  collapse cuts its pieces along the 1x sheet's outline (which keeps its decoded copy) and draws them from the HD sheet.
- **Memory:** the memory hook counts the HD sheets as their own kind (`worldHd`); the governor plans the unit sheets
  with `unitSheetBudget(320 MB, world HD held)`: 48 MB of room (`WORLD_HD_ROOM_BYTES`), anything above it comes out of
  the unit sheets' budget.
- **Menus keep 1x:** the card showcase and the Customize diorama draw on WebGL contexts of their own, which can only
  upload a sheet from its decoded copy; their views (and the capsule show's, whose lease is the same) take no HD hold
  while a `showcaseLease` lives (`WorldAtlas.openStage`).

## Tools (scratch)

- `S/hd/bin/build.sh <tree> <dist>`, `serve.sh start NAME:PORT | stop NAME` (ports 8182-8184, stopped by PID),
  `e2e_lock.sh` (as RUNTIME's: waits for no capture, quiet or e2e lock), `run-mem.sh NAME PORT` (the memory spec,
  Chromium, DPR 2), `inventory.py` (world sheets and earlier renders whose 1x equals the installed one).
- `S/hd/tools/*.py`: probes behind the HD check's design (team and colour at native density, game scale, halved).
