# Track WORLD-B report: the world of Medieval and Gunpowder to the detail standard (world wave B)

- **Branch:** `world-b` in `S/wt-world-b`, from `main-ipy06f` df05a8f. **Look reference:** `AGEBORN_LOOK_REF=9183c2c`.
- **Brief:** `docs/art-round/world-b.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/world-b/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **2026-12-08 12:51, after the second container restart** (a new agent took over; the earlier agent's chains had all
  run by 11:29, see `S/world-b/render/*.log`):
  - **Milestone 1:** the Keep, the Crossbow Nest and the Pitch Cauldron pass every `look_world` check and are installed
    (cb47a6b). The Shield Barricade now passes too (`render/m1f_e`): outline v4's inner cover took a pixel off every
    team edge, so the rubble frame lost 0.7 points and the flag frames up to 0.7 (the earlier highlight 1.4 and rim
    `team_white` 0.08 changed nothing there); fixed with the banner 10.6 lu wide (was 10) and the fallen rubble
    pavises 9.4 x 5.2 (were 9 x 5). Installed with its card stills (`S/world-b/tools/install_fort.py`). Tests
    (`tests/integrity`, `src/visuals/test`: 3925 passed) and typecheck green; lint and the captures wait for the quiet
    lock (REVIEW until about 13:37).
  - **The rest, rendered once by the earlier chains (`render/m2t_a`, `m2f_a`, `m3w_a`, `m3f_a`, `m4s_a`, `m5_a`), not
    installed.** Passed their checks: Springald; the Star Fort (Gunpowder base), Chainshot Cannon, Carronade, Gabion
    Wall; Rose Keep, Coral Fort, Windmill Redoubt; all five scenes (in budget). Failed: Trebuchet (team -0.6), Honk
    Ballista (-0.9), Grapple Crane (-0.5), Longbow Tower (front -2.6), Crossbow Keep (front -8.8: the shipped v3 line
    was team-coloured round the parapet ring), Levy Camp (body 2 -3.9: the shipped v3 line tinted the bare tent pole
    team), Wolf Pits (-0.7), Bear Snares (-1.5, and its HD sheet +13%: the rim's white on the rag widened the base
    frame by 3 px), Swivel Gun (colour rule 12.6%), Grapeshot Gun (-0.8), Congreve Rack (-1.3), Sea Mortar (-0.7),
    Musket Redoubt (-1.3), Militia Muster (-1.6), Powder Keg / Cavalry Picket / Fougasse (a script error:
    `FortBuilder.add()` takes no `highlight`), Wyrm-Coil Keep, Snowy Keep and Galleon Bastion (colour rule and team).
  - Causes found so far: outline v4's inner cover on team edges; highlight 1.8 (team overlay 0.54, over the 0.5 cut)
    and the rim's white together on lit team tops; the shipped v3 line counted as team where it was team-coloured. The
    Crossbow Keep's team-dark chief also stuck out past its shield (a model bug, to fix).
- **Next:** lint, the milestone 1 captures (`S/world-b/tools/m1_cap.sh` inside `quiet.sh`), the scores, the milestone 1
  commit and the message for the review; then fix and re-render the failures above, one Blender job per item.
- **Tools (scratch, not committed):** `S/world-b/tools/wpreview.py` (a few frames of a world item at game scale, the
  pipeline's own look), `view_item.py` and `vi.py` (a sheet's composed item at game scale, before beside after),
  `teamframes.py` (per-frame team share against the shipped sheet), `teamdiff.py` (where a frame's team pixels went),
  `frame.py` (one frame enlarged), `bounds.py` (frame bounds per clip, to keep the +2% budget), `install_world.py`,
  `install_fort.py`, `scene.py`, `m*_*.sh`, `chain_*.sh`.
- **Locks held:** none (Blender runs go through `blender_run.sh WORLD-B`).

## Scope and order

1. Milestone 1 (to the reviewer before the roll-out): Medieval base (the Keep), Crossbow Nest, Pitch Cauldron, Shield
   Barricade (the Medieval starter wall: `wall('medieval', 'shield_barricade')` in `src/content/raw/medieval.ts`).
2. The rest of Medieval: Trebuchet, Honk Ballista, Springald, Grapple Crane; Longbow Tower, Crossbow Keep, Levy Camp,
   Wolf Pits, Bear Snares.
3. Gunpowder: the base (the Star Fort), Swivel Gun, Grapeshot Gun, Gabion Wall (the starter wall); then Carronade,
   Congreve Rack, Chainshot Cannon, Sea Mortar; Musket Redoubt, Militia Muster, Powder Keg, Cavalry Picket, Fougasse.
4. The six Medieval and Gunpowder base skins with their collapse kits and thumbnails (Wyrm-Coil Keep's coiled wyrm,
   15 lu above the roofline).
5. The scene notes: Gunpowder classic's sky, Castle Hills' Winterfall roofs, the birds (after WORLD-A's `bird_v`).

## Before: the shipped sheets at game scale (9183c2c)

`look2d.game_metrics` of the composed item (a turret's mount with its idle head, a base's body with its flags and props,
a fort's body with its crew front and flag), at the sheet's own density; forts on their HD sheet (the class's sheet).
Class floors (`look_world.FLOORS`): turrets flat <= 0.25, micro >= 3.85, edge >= 0.44, highlight >= 0.026; bases 0.22 /
4.0 / 0.44 / 0.022; forts (HD) 0.30 / 3.4 / 0.45 / 0.06.

| Item | Class | Sheet (px) | Rest flat / micro / edge / highlight | Mean over steps | Visible team % | Floors missed |
|---|---|---|---|---|---|---|
| medieval (Keep) | base | 896 x 668 | 0.308 / 3.57 / 0.344 / 0.004 | 0.304 / 3.61 / 0.353 / 0.005 | 13.0 | 4 of 4 |
| crossbow_nest | turret | 384 x 440 | 0.214 / 4.24 / 0.460 / 0.017 | 0.215 / 4.23 / 0.460 / 0.018 | 9.0 | 1 of 4 |
| pitch_cauldron | turret | 384 x 520 | 0.220 / 4.19 / 0.478 / 0.021 | 0.235 / 4.06 / 0.464 / 0.020 | 8.6 | 1 of 4 |
| shield_barricade (HD) | fort | 640 x 872 | 0.392 / 3.02 / 0.373 / 0.011 | 0.332 / 3.54 / 0.431 / 0.014 | 49.9 | 4 of 4 |
| trebuchet | turret | 512 x 588 | 0.224 / 4.14 / 0.437 / 0.011 | 0.223 / 4.13 / 0.438 / 0.012 | 3.5 | 2 of 4 |
| honk_ballista | turret | 384 x 560 | 0.238 / 3.92 / 0.443 / 0.015 | 0.240 / 3.90 / 0.442 / 0.015 | 12.9 | 1 of 4 |
| springald | turret | 384 x 612 | 0.252 / 3.81 / 0.419 / 0.016 | 0.250 / 3.86 / 0.422 / 0.016 | 11.6 | 4 of 4 |
| grapple_crane | turret | 448 x 600 | 0.293 / 3.90 / 0.421 / 0.010 | 0.292 / 3.90 / 0.419 / 0.010 | 18.6 | 3 of 4 |
| longbow_tower (HD) | fort | 384 x 584 | 0.290 / 3.41 / 0.482 / 0.041 | 0.300 / 3.36 / 0.468 / 0.032 | 22.6 | 1 of 4 |
| crossbow_keep (HD) | fort | 512 x 436 | 0.341 / 3.00 / 0.410 / 0.020 | 0.355 / 2.95 / 0.392 / 0.015 | 14.3 | 4 of 4 |
| levy_camp (HD) | fort | 640 x 708 | 0.453 / 2.16 / 0.365 / 0.042 | 0.460 / 2.17 / 0.336 / 0.034 | 43.7 | 4 of 4 |
| wolf_pits (HD) | fort | 320 x 216 | 0.306 / 3.69 / 0.462 / 0.018 | 0.273 / 3.82 / 0.493 / 0.028 | 6.7 | 2 of 4 |
| bear_snares (HD) | fort | 256 x 212 | 0.311 / 3.05 / 0.492 / 0.046 | 0.323 / 3.00 / 0.481 / 0.048 | 11.8 | 3 of 4 |
| gunpowder (Star Fort) | base | 640 x 732 | 0.474 / 2.48 / 0.297 / 0.004 | 0.456 / 2.57 / 0.309 / 0.005 | 7.0 | 4 of 4 |
| swivel_gun | turret | 384 x 480 | 0.233 / 4.13 / 0.462 / 0.015 | 0.232 / 4.10 / 0.459 / 0.015 | 11.9 | 1 of 4 |
| grapeshot_gun | turret | 512 x 432 | 0.350 / 3.03 / 0.387 / 0.015 | 0.350 / 3.02 / 0.389 / 0.014 | 5.1 | 4 of 4 |
| gabion_wall (HD) | fort | 640 x 644 | 0.319 / 3.44 / 0.443 / 0.021 | 0.315 / 3.55 / 0.452 / 0.020 | 14.5 | 3 of 4 |
| carronade | turret | 512 x 412 | 0.218 / 4.10 / 0.457 / 0.018 | 0.227 / 4.05 / 0.453 / 0.018 | 20.1 | 1 of 4 |
| congreve_rack | turret | 384 x 488 | 0.202 / 4.33 / 0.495 / 0.024 | 0.202 / 4.31 / 0.498 / 0.024 | 9.1 | 1 of 4 |
| chainshot_cannon | turret | 384 x 556 | 0.288 / 3.55 / 0.430 / 0.013 | 0.285 / 3.54 / 0.432 / 0.014 | 8.3 | 4 of 4 |
| sea_mortar | turret | 384 x 588 | 0.254 / 3.88 / 0.441 / 0.013 | 0.248 / 3.89 / 0.443 / 0.013 | 20.2 | 2 of 4 |
| musket_redoubt (HD) | fort | 448 x 428 | 0.290 / 3.46 / 0.512 / 0.056 | 0.305 / 3.44 / 0.493 / 0.046 | 17.7 | 1 of 4 |
| militia_muster (HD) | fort | 640 x 560 | 0.343 / 3.12 / 0.397 / 0.027 | 0.376 / 2.95 / 0.368 / 0.024 | 29.1 | 4 of 4 |
| powder_keg (HD) | fort | 256 x 216 | 0.373 / 2.72 / 0.399 / 0.028 | 0.331 / 3.08 / 0.446 / 0.038 | 14.3 | 4 of 4 |
| cavalry_picket (HD) | fort | 768 x 428 | 0.365 / 3.25 / 0.386 / 0.022 | 0.386 / 3.23 / 0.376 / 0.018 | 22.4 | 4 of 4 |
| fougasse (HD) | fort | 256 x 212 | 0.308 / 3.40 / 0.465 / 0.046 | 0.294 / 3.51 / 0.484 / 0.048 | 13.1 | 2 of 4 |

Orange check (the blue side's orange-reading share, crumble 0 / 3): the Keep 0.22 / 2.15, the Star Fort 0.11 / 0.73.

## Scores (rubric 1-5: SS, MAT, SHD, OUT, READ, MOT)

To come with each milestone (before = 9183c2c, after = this branch, judged at game scale on the phone and desktop at
DPR 2 and x3).

## Milestones and commits

| Milestone | Commit | What |
|---|---|---|
| WIP backup | 89600d5 ... 71bfb7e | the scripts and the report (the earlier agent) |
| WIP backup | cb47a6b | the Keep, Crossbow Nest and Pitch Cauldron installed (by the orchestrator after the restart) |
| WIP backup | (this commit) | the Shield Barricade passes its checks and is installed |

## Notes

- **Frames must not grow.** The +2% pixel budget is per sheet, and the packer's layout jumps: the Crossbow Nest's head
  frames grew 3 lu (10%) and the sheet went from 384 x 440 to 768 x 244 (+10.9%). Every new part stays inside the
  shipped frame's bounds on screen (a turret's head clips below the butt or beyond the nose, a fort's stones beyond
  the bank's outline, a base's props lower than the gate tower's foot all grow frames).
- **`.gitignore`**: fixed upstream in 6c3b0ff (the report is added with a plain `git add` since).
- **A team part on a frame grows that frame's team bounds.** The Crossbow Nest's first fix put a team band on the
  stock: the head frames' team layers spanned the stock as well as the pennant, and the sheet grew 5.5%. Team parts
  stay where the shipped item already had team.
- **The team overlay limit.** A pixel stops counting as team when the base layer drawn over it (highlight, rim and
  edge, plus L3's white `team_white`) reaches 0.5 alpha. On the barricade's broken rubble, many small lit faces did
  that: keep `highlight` at 1.4-1.6 and lower `team_white` where team covers whole shields.
