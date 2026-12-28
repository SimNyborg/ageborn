# MINT-ART report: the eight Mints in Blender

Branch `mint-art`. Brief `docs/briefs/mint-art.md` (main-ipy06f).

## What was done

All eight Mints now have Blender sheets and card stills in the fort toon look. The code stand-ins are retired
(`MINT_VISUALS`: every Mint is `placeholder: false, sheet: true`), and `mintRelease.test.ts` passes with `LIVE_MINT`
flipped locally (not committed).

| Mint | Age | Building | Strikes on a payout | Idle loop | Heap |
|---|---|---|---|---|---|
| gold_sluice | Stone | split-log flume on trestles off a mossy spring rock, hide awning | the rocker cradle rocks | water and riffles down the flume, the pour and splash | nuggets in a bark tray |
| coin_press | Bronze | whitewashed mud-brick workshop, cedar roof, linen awning | the screw press platen drops on the blank | the bronze brazier burns | struck coins in a painted krater |
| penny_forge | Medieval | timber-framed forge hall on a stone floor, gable to the lane, stone chimney | the trip hammer falls on the anvil | the water wheel turns | pennies in an iron-bound strongbox |
| assay_house | Gunpowder | brick assay office, slate hip roof, dormer, cupel furnace | the great balance tips (pans hang level) | the furnace fire in its arch | ingots stacked crosswise on a counting table |
| stamp_mill | Industrial | corrugated shed under a timber headframe, brick smokestack | the three stamps drop on the mortar box | the steam engine's flywheel turns | ore in a mine tub on a stub of rail |
| bank_vault | Modern | concrete bank, round columns, pediment, round vault door | the vault wheel spins | a security camera pans (plus the roof flag) | bullion on a steel vault trolley |
| gold_printer | Future | white printer pod with a team band, a print bay | the nozzle crosses the bed, the tray shoots out with a gold chip | a scan ring rides the pod | printed hex chips in a dispenser rack |
| ore_crane | Cosmic | a comet chunk in star-white clamps on a void dais, under a gantry | the drill plunges and spins | the gold veins pulse | ore floating in a gravity cradle |

Files:

- `art/blender/world/mints.py` (new): one builder for all eight, `--only`, `--install`, card stills.
- `public/art/forts/<age>/<id>.{png,json,hd.png,hd.json,portrait.png,portrait_team.png}` for the eight.
- `src/visuals/forts.ts`: `MINT_VISUALS.sheet`, `mintSheetOf`, sheet Mints get the fort atlas def.
- `src/visuals/fortViews/mintFortView.ts`: plays the sheet layers (flag, back idle/work, body, front work/idle, heap,
  shutter, flash, scaffold; rubble behind), with the same states as before: scaffold reveal, wind-up and strike from
  `nextPayoutInMs`, heap stages from the purse, crumble frames from HP, hit flash and decay tint, shutter on close,
  rubble on collapse, idle stopped under reduce motion. The code drawing stays as the fallback while a sheet loads.
- `src/visuals/test/mint.test.ts` (updated) and `mintSheets.test.ts` (new, 8 tests): installed sheets and stills,
  clips and meta, manifest routing, the view on a registered sheet, and the provider passing the sheet.
- `src/visuals/portraitPreviews.gen.ts` and the preview webps, regenerated.
- **Outside my paths:** `src/visuals/provider.ts` (about ten lines, its own commit `df4aac85`), see
  `docs/requests/mint-art-provider.md`. Without it the view cannot reach the fort atlas. Accept it or drop it and apply
  your own version.

## Decisions

In `docs/decisions.md` ("MINT-ART: the eight Mints in Blender"). In short: one sheet contract for all eight, the sim
keeps all timing, sheet Mints use atlas defs, gold stays a yellow accent in an age-specific container, team zones face
the camera, and the Ore Crane draws its comet in the idle layer so the outline runs round the rock.

## Measurements

- Render: 25-45 s per Mint (`bpy` 5.0.1, CPU). Sheet sizes: HD 56-84 KB, 1x 16-27 KB per Mint (all eight: 581 KB HD,
  182 KB 1x, plus stills). Width 82-94 lu (the widthLu in the meta), drawn height up to about 75 lu with the outline,
  under the 88 lu def height.
- Portrait preview sheet: 355 cells, 462 KB base webp.
- `mintRelease.test.ts` with `LIVE_MINT = true` (local, reverted): 3/3 pass.
- Tests: mint, mintSheets, mintRelease, forts, manifest, atlasHd, worldHd, lazyArt, portraitPreviews (both): pass.
- Full vitest suite: 621 files passed, 1 skipped; 11961 tests passed. The only red was
  `tests/integrity/portraitPreviews.test.ts`, because I re-packed the previews while the suite was running; alone
  afterwards it passes (and again after merging main-ipy06f). `npm run build`: passes.
- typecheck clean; eslint clean on `src/visuals`.

## Screenshots

`docs/reports/cloud-mint-art/`:

- `dev-mint-1280.jpg`: `?dev=1#mint`, all eight through scaffold, full, paying, half, last, hit, crumble, collapse and
  close, with the card stills (the close column is caught in its fade).
- `battle-844x390-modern.jpg`: `?dev=1&game=1&mint=1`, the Bank Vault between the pillbox and the sandbag bunker.
- `battle-zoom-medieval.jpg`: the Penny Forge at game scale between the longbow tower and the shield barricade.

Every Mint was checked in a real battle (`?dev=1&game=1&mint=1`, the age's tower, Mint and wall placed with
`devPlaceFort`) at 1280x720 and 844x390, and on a lane board with its wall and tower and the mirrored orange Mint.

## AI-tells pass (ai-tells.md Part 8)

1. Specific, not average: each Mint is a money-making machine of its own age (sluice, screw press, trip hammer, assay
   balance, stamp battery, vault door, printer, comet drill). None is a gold-coin icon, and each heap sits in a
   different container.
2. Seen in its set: every Mint was checked beside its age's wall and tower in a battle and on the dev sheet.
3. No residue: all eight `placeholder` flags are false only because a sheet replaced the stand-in, and the release test
   passes with the switch on.
4. One measured look: the fort toon pipeline, outline v4, the world shade, the age palettes from `forts_<age>.py`.
5. Detail with a purpose: the detail sits on the moving machine and the heap; walls stay quiet.
6. Things work: the frames are joined, the balance pans hang level, the hammer and stamps strike their anvils. No
   baked text or invented glyphs; the signs carry an ingot or nugget device. Glow only marks fire, furnaces, lamps,
   the scan ring and the ore.

## Not done and risks

- The Mint's hit flash uses the body texture only, so the moving machine in the work layer does not flash.
- The dev battle places three forts on adjacent pads, which is tighter than real play. Real spacing was not checked
  in a played match with `LIVE_MINT` on.
- `teamCoverage` in the pipeline report flags every frame; that unit metric does not apply to forts.
- No Samurai Mint, as the brief says.

## Questions

1. Is the provider change (`docs/requests/mint-art-provider.md`) acceptable as is?

## Summary

The eight Mints are Blender buildings of their own ages, each with a machine that strikes on a payout, a small idle loop
the sim does not time, an age-specific gold heap, crumble stages, scaffold, shutter and rubble, and card stills. The
view plays the sheets with the same states as before, and nothing in the sim, content or saves changed. One small
change outside my paths (the provider) is waiting for its owner's decision.

READY FOR REVIEW 4c736f3d
