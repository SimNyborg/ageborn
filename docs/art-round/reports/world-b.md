# Track WORLD-B report: the world of Medieval and Gunpowder to the detail standard (world wave B)

- **Branch:** `world-b` in `S/wt-world-b`, from `main-ipy06f` df05a8f. **Look reference:** `AGEBORN_LOOK_REF=9183c2c`.
- **Brief:** `docs/art-round/world-b.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/world-b/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Milestone 1 is done** (this commit): the Keep, the Crossbow Nest, the Pitch Cauldron and the Shield Barricade pass
  every `look_world` check, are installed, captured before/after (`S/world-b/m1/`, below) and scored; it goes to the
  reviewer (REVIEW job 3, item 2) before the roll-out.
- **The rest** (milestones 2-5) is modelled, and the failures of the first renders are fixed in the scripts (8b1465e;
  see Notes for the causes). Re-rendered and passing, not installed: Trebuchet, Honk Ballista (`render/m2t_b`); from
  the first renders also passing: Springald (`m2t_a`), the Star Fort, Chainshot Cannon, Carronade (`m3w_a`), Gabion
  Wall (`m3f_a`), Rose Keep, Coral Fort, Windmill Redoubt (`m4s_a`) and the five scenes (`m5_a`). Rendering now
  (`S/world-b/tools/chain_b2.sh`, one Blender job per item, logs `render/m*_b.log`): the Grapple Crane, the five
  Medieval forts (`m2f_b`), four Gunpowder turrets (`m3w_b`), five Gunpowder forts (`m3f_b`) and three skins
  (`m4s_b`); then `chain_c.sh`: the collapse-kit proof and the six skin kits from a patched scratch copy
  (`tools/kit_proof.sh`, `render/kit_proof.log`).
- **Asked of the orchestrator** (2026-12-08 13:4x): the `base_collapse.py` diff for the six skins' kits
  (`S/world-b/requests/base_collapse_wb.diff`), and who rebuilds the shared skin thumbnail atlas.
- **Next:** check and install the chain's items, the tests, captures of milestones 2-3 (`capture.sh`; scenarios
  `md_rest_*`, `gp_*`), scores, commit; then the skins with their kits and thumbnails, then the scenes
  (`S/world-b/tools/install_scenes.py` copies them and updates only my entries of `scenes/checks.json`; their capture
  scenarios `md_scene_*`, `gp_scene_*` are in `wb-world.json`).
- **Tools (scratch, not committed):** `S/world-b/tools/one.sh` (one item rendered without install), `summ.py` (the
  look checks of a render folder in one line per sheet), `vi.py` (an item at game scale, before above after),
  `teamframes.py` (per-frame team share against the shipped sheet), `teamdiff.py` (where a frame's team pixels went),
  `rulepix.py` (which colours break the colour rule in a frame), `frame.py` (one frame enlarged), `bounds.py`,
  `install_world.py` (turrets, bases and skins), `install_fort.py`, `install_scenes.py`, `m1_cap.sh` (captures; `TAGS`
  picks a side), `chain_*.sh`.
- **Locks held:** none (Blender through `blender_run.sh WORLD-B`, captures through `capture.sh WORLD-B`).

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

## Milestone 1: the Keep, the Crossbow Nest, the Pitch Cauldron, the Shield Barricade

**The Keep** (`base_medieval.py`; `MEDIEVAL_BASE_KINDS`, finish highlight 2.0, a lit top and a dark core shadow):
- the keep's face in ashlar: uneven courses of 9-13 lu, blocks of 12-26 lu each dressed proud of the face in three
  tones at uneven odds (no regular alternation, the Stone pilot's S1), long and short quoins at both corners, chips off
  a few corners; inside the four turret boxes only faint course lines (a calm face behind each turret, wave A's rule);
- the top: machicolations (stepped corbels over dark slots) under a lit parapet band, a string course in two members;
- dressed window surrounds and sills, cross loops, the gate's plank seams, iron studs and ring, voussoirs in two tones
  with a keystone;
- the gate tower: a plain skin with faint course lines (every course above its foot stands in a turret box), its foot
  in three courses of blocks, a talus; the cone roofs with team-dark eaves; the banner with a team-dark head and
  point and a paw that reads as a paw (`kit_wb.paw`);
- props at the foot (two barrels, a crate, moss cushions); the breach's broken ashlar ends, the fresh breaks lighter;
- the string course a mid-grey ledge over a dark under-member, without the finish highlight (lit at 2.0, its thin
  top read as a white scratch across the face at desktop scale, the more so under the window glow).
- The grey stone and the team cloth take no material kind (at 1.025 px/lu drawn 1.79x a fine breakup turns to
  grain); the timber, iron, gold and cloth take theirs.

**The Crossbow Nest and the Pitch Cauldron** (`turrets_medieval.py`, the shared `castle_plinth_wb`): the plinth in a
warm limestone a clear step lighter than the Keep's grey (wave A's S3), on a dark oak sill, in two courses of dressed
blocks (5-6 lu at render) with joints that read as dark lines and chips; a lit coping in three stones; merlons at the
back; moss in the corners; the team banner in two tones with the paw. The limestone takes no kind (its breakup read as
dirt specks on the light stone).
- Crossbow Nest: iron collars on the post and an iron yoke holding the stock; the prod in pale steel with a recurve
  and a cord binding (it read as a brown smudge end on); a darker bolt channel; the butt in two tones; a rope drum on
  the windlass; the bolt box's iron corners.
- Pitch Cauldron: soot over the fire on the plinth's face, split firewood on the coping; the fire ring in blocks with
  charred logs; iron shoes on the frame's feet; lug ears on S-hooks; the pitch black with a wet gleam (it read grey
  under the top light); the team band in two tones; a ladle on the frame.

**The Shield Barricade** (`forts_medieval.py`, the Medieval starter wall): each pavise a little wider (they overlap),
its face divided in two tones as heraldry does (per bend, per pale, a team-dark chief over a parchment paw); iron
bosses; an arrow in two standing pavises from the first crumble stage and one pavise split across with its top in
front (the stages add breaks, not only falls); the frame lashed where the rails cross the posts; stones bedded in the
earth bank; the flag's hems. Finish highlight 1.4 and the rim's white at 0.08 (team-heavy). The banner 10.6 lu wide
(was 10) and the fallen pavises in the rubble 9.4 x 5.2 (were 9 x 5): outline v4's inner cover took a pixel off every
team edge, 0.7 points of the rubble frame's and the flag frames' team share.

**Checks** (all green; `look_world` against 9183c2c; sheet pixels against the shipped sheet; team: the worst frame's
drop and the composed item's visible share, new / shipped):

| Item | Sheet px | Worst team drop | Visible team % | Colour | Game-scale rest: flat / micro / edge / highlight (shipped) | Floors missed |
|---|---|---|---|---|---|---|
| Keep (base, 1x) | 0.922 | 0.10 | 13.3 / 13.0 | orange 0.13 / 1.74 (shipped 0.22 / 2.15) | 0.319 / 3.10 / 0.420 / 0.016 (0.308 / 3.57 / 0.344 / 0.004) | 4 of 4 |
| Crossbow Nest | 0.902 | 0.00 | 10.1 / 9.0 | rule 1.0% | 0.108 / 4.87 / 0.641 / 0.063 (0.214 / 4.24 / 0.460 / 0.017) | none |
| Pitch Cauldron | 0.951 | 0.00 | 12.5 / 8.6 | rule 6.0% | 0.131 / 4.67 / 0.609 / 0.074 (0.220 / 4.19 / 0.478 / 0.021) | none |
| Shield Barricade (HD) | 0.954 (1x 0.956) | 0.41 (1x 0.23) | 52.6 / 49.9 | no frame worse | 0.192 / 4.24 / 0.431 / 0.023 (0.392 / 3.02 / 0.373 / 0.011) | edge, highlight |

The Keep sits under the base floors as the Stone base did (wave A lesson 6): its ashlar reads in broad blocks and its
turret boxes are calm, so micro fell (3.57 to 3.10: the shipped pill stones were all small gradients) while edge and
highlight rose. The reviewer judges it by the rubric.

## Scores (rubric 1-5: SS, MAT, SHD, OUT, READ, MOT)

Before = 9183c2c, after = this branch; judged at game scale in battle on the phone (844 x 390) and the desktop (1280 x
720) at DPR 2 with x2-x3 crops, through the crumble stages, and on Customize's Bases page. MOT is unchanged where the
item's motion did not change.

| Group | Item | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | Note |
|---|---|---|---|---|
| Base | Keep | 3.2 2.6 2.8 3.4 3.4 3.2 (3.10) | 3.8 3.6 3.7 3.7 3.8 3.2 (3.63) | held to 3.8 in spirit: the gate tower is plain by the turret-box rule |
| Turret | Crossbow Nest | 3.0 2.8 3.0 3.4 3.2 3.4 (3.13) | 3.8 3.6 3.7 3.6 3.7 3.4 (3.63) | starter |
| Turret | Pitch Cauldron | 3.0 2.8 3.0 3.4 3.4 3.6 (3.20) | 3.8 3.7 3.7 3.6 3.7 3.6 (3.68) | starter |
| Fort | Shield Barricade | 2.6 2.4 2.6 3.2 3.2 3.0 (2.83) | 3.6 3.4 3.4 3.4 3.6 3.2 (3.43) | starter wall |

Milestone 1: mean 3.06 before, 3.59 after; no item under 3 in SS, MAT, SHD, OUT or READ. What holds the Keep and the
starter turrets under 3.8: the plain gate tower and the calm turret boxes (wave A's rule; a turret covers them in
battle, but Home, Customize and a battle's first seconds show them bare), the paw on the banners reads as a pale blob
at 1x, and the limestone plinths are busy with small joints next to the Keep's calm face.

**Evidence** (`S/world-b/m1/`): `boards/md_world_desktop_{full,x2}_0.png`, `boards/md_world_phone_{full,x2}_{0,30}.png`,
`boards/md_right_phone_*`, `boards/md_crumble_*` (crumble 1-2), `boards/md_crumble3_*` (crumble 3),
`boards/bases_medieval_phone.png` (Customize), `boards/turret_run_phone.png` (the turrets' idle and fire over 56 sim
steps), `strips/<item>_{before,after}.png` (every clip at game scale, the turrets on their mount); the raw captures in
`S/world-b/cap_m1/` and `scr_m1/` (`tools/art/scenarios/wb-world.json` and `wb-world-screens.json`, the same seeds).

## Milestones and commits

| Milestone | Commit | What |
|---|---|---|
| WIP backup | 89600d5 ... 71bfb7e | the scripts and the report (the earlier agent) |
| WIP backup | cb47a6b | the Keep, Crossbow Nest and Pitch Cauldron installed (by the orchestrator after the restart) |
| WIP backup | 1fb0f9b | the Shield Barricade passes its checks and is installed |
| WIP backup | 8b1465e | the fixes for the rest of the wave's failed checks (scripts only) |
| Milestone 1 | (this commit) | the Keep's string course; milestone 1's checks, captures and scores, for the review |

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
- **Outline v4 takes team off the edges.** Its inner cover (0.35 lu) eats a pixel off every team edge that meets the
  silhouette, so small team frames (a rubble heap, a flag, a pennant, a fallen rack) lose 0.5-1 point of team share
  against the shipped v3 sheet. Grow the team part 0.3-0.6 lu where the frame's bounds allow it (inside the silhouette
  or along an edge that is not the frame's bound), or move a cover (a wheel, a strap) off it.
- **The shipped v3 line was sometimes team.** The v3 line took the nearest fill's colour, so round a thin team ring
  (the Crossbow Keep's parapet, the Musket Redoubt's baskets) or across a gap next to a team cone (the Levy Camp's bare
  pole on its sagging roof) it was drawn in the team layer and counted as team share. Under v4 it is not: those frames
  need real team area (a taller band, a wider slumped roof).
- **Dark warm lines break the colour rule once encoded.** v4's line is the nearest fill x 0.46: a dark brown or gold
  fill gives a near-black line that the PNG8 palette stores as #202010 or #100000, saturated by the colour rule's
  measure. Flag poles (`common.flag`'s default #6B5440 is at 0.40 saturation), dark sacks and bronze undersides took a
  frame 3-10 points over the shipped one. Greyer fills (poles #6A6154, #3C3732; sacks #C2B9A2) or no core shadow on
  the item (the Swivel Gun; wave A's Gilded Ziggurat kit) keep them under.
- **Highlight 1.8 is over the team cut.** `TEAM_HIGHLIGHT_ALPHA` 0.3 x 1.8 = 0.54: a lit team pixel then stops
  counting as team. With the rim's white (0.3) and the edge highlight on the same pixel, even 1.6 can pass it, so
  team-heavy items take 1.4 with `team_white` 0.08 (the Shield Barricade, the Militia Muster, the Snowy Keep, the
  Galleon Bastion).
