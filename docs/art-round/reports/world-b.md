# Track WORLD-B report: the world of Medieval and Gunpowder to the detail standard (world wave B)

- **Branch:** `world-b` in `S/wt-world-b`, from `main-ipy06f` df05a8f. **Look reference:** `AGEBORN_LOOK_REF=9183c2c`.
- **Brief:** `docs/art-round/world-b.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/world-b/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

**Job 2** (`docs/art-round/world-b2.md`, the review's asks on wave B; section "Job 2" at the end of this report):
- **Done:** S1-a, S1-b, S2-1 with S2-2 and the nits are installed and committed (76a6755, c284bc5, 6b402b6, 913dcc7,
  all merged into `main-ipy06f`); the battle captures on the reviewer's scenarios and seeds, and my scores, are in
  "Job 2: evidence" and "Job 2: scores" below.
- **By my count, in the reviewer's scale:** the 12 forts 3.22 -> 3.38 (the target 3.45 is not met: the eight walls
  3.42, the four traps 3.29), the Star Fort 3.50 -> 3.57, the Swivel Gun 3.45 -> 3.52, the Grapeshot Gun 3.48 -> 3.50;
  the wave's 32 items 3.41 -> 3.47.
- **Next:** the reviewer's re-check (`scen-j4.json` `f_*`, `b_*`, `t_gp1_*`, the nit scenes; job 3's `m_base_*`).
- **Tools (scratch):** `S/world-b/j2/tools/rf.sh <tag> <age> <slugs>` (forts, one Blender job each, no install),
  `rw.sh <tag> <ids>` (turrets and bases), `fboard.py` (forts at game scale from the sheets, rows live / wave B / job
  2), `cap.sh` and `capchain.sh` (the battle captures with REVIEW's probe page and `rcap2.mjs`), `capboard.py` (crops
  of the same scenario frame, rows live / wave B / job 2), `S/world-b/j2/scores/scores.py`; the earlier agent's
  `S/world-b/tools/` (`summ.py`, `install_fort.py`, `install_world.py`, `frame.py`).
- **Locks held:** none (Blender only through `blender_run.sh WORLD-B`, captures through `capture.sh WORLD-B`).

**Job 1** (the wave):
- **All five milestones are installed, tested and captured** (the commits below). Milestone 1 was reviewed (REVIEW
  job 3, item 2: 3.09 -> 3.53, the approach passes); its two S2s and three nits are fixed (eeb77ba; "The review's
  asks" below). The roll-out took both S2 lessons from the start. Self-scored over the wave: 32 items 3.05 -> 3.46.
- **The skin kits:** the Snowy Keep's, Wyrm-Coil Keep's and Coral Fort's take the detail standard; the Rose Keep, the
  Windmill Redoubt and the Galleon Bastion keep their shipped kits (milestone 4 below; `render/kits_a.log`,
  `kits_b.log`). An optional one-line change to `base_collapse.py` would let the Galleon's join (offered to the
  orchestrator, not applied).
- **The thumbnail atlas** is rebuilt (f94d686: 65,692 B of 71,680).
- **Next:** the reviewer's pass over milestones 2-5 and the milestone 1 fixes.
- **Tools (scratch, not committed):** `S/world-b/tools/one.sh` (one item rendered without install), `summ.py` (the
  look checks of a render folder in one line per sheet), `rows.py` (this report's check rows from the look stats),
  `vi.py` (an item at game scale, before above after), `row.py` (sheets at game scale side by side), `scene.py` (a
  base with turrets on its mounts at game scale), `teamframes.py`, `teamdiff.py` (where a frame's team pixels went),
  `rulepix.py` (which colours break the colour rule in a frame), `frame.py` (one frame enlarged), `install_world.py`
  (turrets, bases and skins), `install_fort.py`, `install_scenes.py`, `m1_cap.sh` (captures; `TAGS` picks a side),
  `pairboard.py` (before/after boards), `chain_*.sh`.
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
| rose_keep | base skin | 896 x 672 | 0.275 / 3.66 / 0.406 / 0.007 | - | 19.6 | 4 of 4 |
| wyrm_coil_keep | base skin | 1024 x 672 | 0.253 / 3.94 / 0.403 / 0.005 | - | 10.8 | 4 of 4 |
| snowy_keep | base skin | 896 x 784 | 0.288 / 3.51 / 0.376 / 0.009 | - | 13.7 | 4 of 4 |
| coral_fort | base skin | 896 x 660 | 0.267 / 3.82 / 0.397 / 0.008 | - | 11.3 | 4 of 4 |
| windmill_redoubt | base skin | 896 x 880 | 0.276 / 3.37 / 0.330 / 0.010 | - | 12.3 | 4 of 4 |
| galleon_bastion | base skin | 768 x 892 | 0.310 / 3.27 / 0.329 / 0.013 | - | 14.7 | 4 of 4 |

Orange check (the blue side's orange-reading share, crumble 0 / 3): the Keep 0.22 / 2.15, the Star Fort 0.11 / 0.73.

## Milestone 1: the Keep, the Crossbow Nest, the Pitch Cauldron, the Shield Barricade

**The Keep** (`base_medieval.py`; `MEDIEVAL_BASE_KINDS`, finish highlight 2.0, a lit top and a dark core shadow):
- the keep's face in ashlar: uneven courses of 9-13 lu, blocks of 12-26 lu each dressed proud of the face, long and
  short quoins at both corners, chips off a few corners; the light split in three tone groups (review S2-2, below);
  inside the four turret boxes the same blocks at low contrast without joints;
- the top: machicolations (stepped corbels over dark slots) under a lit parapet band, a string course in two members
  (a mid-grey ledge without the finish highlight: lit, its thin top read as a white scratch across the face);
- dressed window surrounds and sills, cross loops, the gate's plank seams, iron studs and ring, voussoirs in two tones
  with a keystone;
- the gate tower: its foot in three courses of blocks over a talus, its shaft (every course in a turret box) in large
  curved blocks at low contrast (S2-2); the cone roofs with team-dark eaves; the banner with a team-dark head and
  point, a parchment chevron and the bold paw, drawn flat on the cloth (nit 1);
- props at the foot (two barrels, a crate, moss cushions); the breach's broken ashlar ends, the fresh breaks lighter;
  the crumble stages' rubble in angular broken ashlar (nit 2).
- The grey stone and the team cloth take no material kind (at 1.025 px/lu drawn 1.79x a fine breakup turns to
  grain); the timber, iron, gold and cloth take theirs.

**The Crossbow Nest and the Pitch Cauldron** (`turrets_medieval.py`, the shared `castle_plinth_wb`, S2-1 below): the
plinth in a warm limestone at about the value of the Keep's lit blocks on a dark oak sill, two courses of long blocks
with soft joints, one chip, the lit coping its one bright edge, merlons at the back, the team banner in two tones. The
limestone takes no kind (its breakup read as dirt specks on the light stone).
- Crossbow Nest: iron collars on the post and an iron yoke holding the stock; the prod in pale steel with a recurve
  and a cord binding (it read as a brown smudge end on); a darker bolt channel; the butt in two tones; a rope drum on
  the windlass; the bolt box's iron corners.
- Pitch Cauldron: soot over the fire on the plinth's face, split firewood on the coping; the fire ring in blocks with
  charred logs; iron shoes on the frame's feet; lug ears on S-hooks; the pitch black with a wet gleam (it read grey
  under the top light); the team band in two tones; a ladle on the frame.

**The Shield Barricade** (`forts_medieval.py`, the Medieval starter wall): each pavise a little wider (they overlap),
its face divided in two tones as heraldry does (per bend, per pale, a team-dark chief; the dark field at tone 0.5,
nit 3); an iron boss on every pavise; an arrow in two standing pavises from the first crumble stage and one pavise
split across with its top in front (the stages add breaks, not only falls); the frame lashed where the rails cross
the posts; stones bedded in the earth bank; the flag's hems. Finish highlight 1.4 and the rim's white at 0.08
(team-heavy). The banner 10.6 lu wide (was 10) and the fallen pavises in the rubble 9.4 x 5.2 (were 9 x 5): outline
v4's inner cover took a pixel off every team edge.

### The review's asks (REVIEW job 3, item 2) and what changed

- **S2-1, the shared plinth one value step down and calmer** (`castle_plinth_wb`): the limestone #AEA38B with
  #B7AD96 and #A39880 (within about 10 levels; it was a cream a step over the Keep's lightest), two courses of long
  blocks (12-19 lu at render; a low plinth one course) whose joints are soft value steps over a joint-coloured core
  (#938872) instead of dark lines, one chip, no moss; the coping #B2A790, its top and front edge the plinth's one lit
  edge. Measured on the game-scale item, the plinth's lower courses fell from luminance p90 181 to 150 (Crossbow Nest)
  and 198 to 157 (Pitch Cauldron), and on the phone composite the prod, the pot, the smoke and the banners carry the
  mounts (`S/world-b/m1fix/scene_at.png`, reviewed | fixed). The Gunpowder granite plinth (`fort_plinth_wb`) got the
  same check: long blocks in tones within about 10 levels (#7D7970, #87827A, #736F67), soft joints (#67635C), one
  chip, its deck in three pine planks.
- **S2-2, the Keep calm, not plain, with a light split**: the gate tower's shaft in four curved blocks a course round
  its near half (15-20 lu) in courses of 12 lu (`kit_wb.tower_blocks`), tones 8-12 levels apart (#A4A6A1, #9A9C98,
  the lit side #AEB0AA) over a skin a step darker, hairline gaps, no dark joints: an empty mount shows a stone tower,
  a built turret sits on a calm field. (The first try read as rings: the lathe's smooth normals turned from down to up
  across each course and the toon step split every course into a lit and a dark half; two extra rings by the bevels
  keep the faces level.) The face in three tone groups (lit #BABCB6/#B3B5AF, mid #A2A49F/#9C9E99, shadow
  #8B8D89/#868884), the upper and left courses lit and a core shadow toward the gate tower and down the lower courses
  (about two fifths lit, a quarter mid, a third in shadow); on the HD body frame the groups read 181 / 152 / 134.
  The Star Fort takes the same reading (milestone 3): its round bastion tower, which carries the third mount, gets the
  same calm curved blocks, and the joints inside its turret boxes are soft value steps. The six skins keep their own
  masonry at the mounts (ring blocks, ashlar), none of them plain.
- **Nit 1, the paw**: `kit_wb.paw`, a broad pad and three bold toes each clear of the pad and its neighbours (about
  6.4 x 6.6 times its scale), on the Keep's banner (16 lu) and the Longbow Tower's; the plinth banners and the
  pavises drop it. A second cause the review could not see: the emblems were decals in the camera's plane
  (`face.Face`), so on a flat banner under the world items' yaw (-12 for bases and turrets, -28 for forts) and the 16
  degree elevation their receding side and top sank behind the cloth: the Keep's paw kept one toe of four and its
  chevron one arm (live's too), the Longbow Tower's paw one toe. `kit_wb.flat_face` lays them flat on the cloth
  (also the Star Fort's anchor and the Rose Keep's rose and chevron).
- **Nit 2, the rubble**: the crumble stages' rubble in angular broken ashlar (`kit_wb.ashlar_rubble`: per point a big
  tilted block and a smaller one inside the old stones' footprint, so the frames keep their size). The Medieval age
  collapse kit is WORLD-A's and is not re-rendered in this wave, so it keeps its stones.
- **Nit 3, the barricade's dark field**: the pavises' team-dark division at tone 0.5 (the default 0.62), so the
  heraldry reads at 1x in battle.

**Checks** (all green; `look_world` against 9183c2c; sheet pixels against the shipped sheet; team: the worst frame's
drop and the composed item's visible share, new / shipped; forts on their HD sheet, 1x in brackets):

| Item | Sheet px | Worst team drop | Visible team % | Colour | Game-scale rest: flat / micro / edge / highlight (shipped) | Floors missed |
|---|---|---|---|---|---|---|
| Keep (base, 1x) | 0.916 | 0.10 | 13.2 / 13.0 | orange 0.15 / 1.79 (shipped 0.22 / 2.15) | 0.270 / 3.46 / 0.458 / 0.015 (0.308 / 3.57 / 0.344 / 0.004) | flat, micro, highlight |
| Crossbow Nest | 0.901 | 0.00 | 11.1 / 9.0 | rule 0.0% | 0.081 / 5.29 / 0.631 / 0.048 (0.214 / 4.24 / 0.460 / 0.017) | none |
| Pitch Cauldron | 0.951 | 0.00 | 13.2 / 8.6 | rule 5.6% | 0.125 / 4.81 / 0.600 / 0.060 (0.220 / 4.19 / 0.478 / 0.021) | none |
| Shield Barricade (HD) | 0.954 (1x 0.956) | 0.07 (1x 0.00) | 52.9 / 49.9 | no frame worse | 0.181 / 4.40 / 0.439 / 0.020 (0.392 / 3.02 / 0.373 / 0.011) | edge, highlight |

The Keep sits under the base floors as the Stone base did (wave A lesson 6): its ashlar reads in broad blocks and its
turret boxes are calm, so micro stays under 4.0 (the shipped pill stones were all small gradients), while edge (0.344
to 0.458) and highlight (0.004 to 0.015) rose; the light split and the calm tower moved flat from 0.319
(reviewed) to 0.270. The reviewer judges it by the rubric.

## Milestone 2: the rest of Medieval

All on the corrected plinth (S2-1) and with the review's lessons from the start; finish highlight 1.6 and wave A's
world shading (`KW.SHADE_WORLD`) unless noted.

- **Trebuchet:** the A-frames shod in iron at their feet and bound with rope where their legs cross under the axle;
  the arm's sling end wrapped; the counterweight box in planks with its front painted in two tones (a team panel
  under a team-dark saltire: the team was 3.5% of the turret, a strip on the box; now 5.3%).
- **Honk Ballista:** iron collars on the post; the stock's groove and iron bands, the butt in two tones; the arms
  capped in iron and bound at the centre; the goose's feathers in clumps, a team-dark girth strap over the team
  harness, a dark brim on its kettle hat (its beak stays desaturated: the colour rule's band).
- **Springald:** iron collars on the post; the frame in two tones (team-dark corner irons), the torsion bundles
  twisted in ridges, the trough's groove, a rope drum on the winch.
- **Grapple Crane:** the mast and boom banded in iron; the housing's iron corners and the rope coiled on the drum; the
  counterweight sack tied with a team-dark cord and patched; the hook's iron with a lit edge; the pennant in two tones.
- **Longbow Tower:** quoins at the near corners and chips on the courses; the banner in two tones (a team-dark head
  and point) with the bold paw drawn flat on the cloth (nit 1); the parapet's middle shield team-dark; the flag's hems.
- **Crossbow Keep:** the joints of the courses' blocks round the keep's near half, staggered course by course; a
  team-dark chief cut from the team shield's shape; the parapet's team band 2.6 lu tall (was 1.2: the shipped v3 line
  round the thin ring was team-coloured); the flag's hems 10.6 lu wide.
- **Levy Camp:** the valance in team-dark (the tent was one flat team cone), seams down the canvas wall, the slumped
  roof a little wider (v3's line across the bare pole's gap had counted as team), pegs at the guy ropes' feet, the
  flag's hems; the parchment stripes kept.
- **Wolf Pits:** fire-hardened stake points, withies woven across the hurdle, the rag in two tones.
- **Bear Snares:** the rag in two tones, an iron ring on the stake; the jaws and leaves keep their shapes and take the
  lifts. (The marker stake moved 1 lu inward: its highlight overlay widened the trap frame's bounds and the HD sheet's
  packer layout jumped to 1.13x.)

**Checks** (all green; as for milestone 1):

| Item | Sheet px | Worst team drop | Visible team % | Colour | Game-scale rest: flat / micro / edge / highlight (shipped) | Floors missed |
|---|---|---|---|---|---|---|
| Trebuchet | 0.910 | 0.00 | 5.3 / 3.5 | rule 0.0% | 0.078 / 5.34 / 0.600 / 0.039 (0.224 / 4.14 / 0.437 / 0.011) | none |
| Honk Ballista | 1.000 | 0.00 | 16.5 / 12.9 | rule 1.4% | 0.102 / 4.94 / 0.593 / 0.048 (0.238 / 3.92 / 0.443 / 0.015) | none |
| Springald | 0.959 | 0.00 | 14.8 / 11.6 | rule 0.0% | 0.109 / 4.79 / 0.575 / 0.042 (0.252 / 3.81 / 0.419 / 0.016) | none |
| Grapple Crane | 0.933 | 0.00 | 20.0 / 18.6 | rule 0.0% | 0.112 / 5.11 / 0.593 / 0.039 (0.293 / 3.90 / 0.421 / 0.010) | none |
| Longbow Tower (HD) | 0.855 (1x 0.909) | 0.00 (1x 0.00) | 24.5 / 22.6 | no frame worse | 0.137 / 4.73 / 0.572 / 0.069 (0.290 / 3.41 / 0.482 / 0.041) | none |
| Crossbow Keep (HD) | 0.894 (1x 0.878) | 0.00 (1x 0.00) | 15.7 / 14.3 | no frame worse | 0.150 / 4.88 / 0.573 / 0.055 (0.341 / 3.00 / 0.410 / 0.020) | highlight |
| Levy Camp (HD) | 0.850 (1x 0.887) | 0.00 (1x 0.00) | 45.1 / 43.7 | no frame worse | 0.285 / 3.53 / 0.455 / 0.076 (0.453 / 2.16 / 0.365 / 0.042) | none |
| Wolf Pits (HD) | 1.000 (1x 1.000) | 0.39 (1x 0.00) | 6.7 / 6.7 | no frame worse | 0.134 / 5.21 / 0.602 / 0.082 (0.306 / 3.69 / 0.462 / 0.018) | none |
| Bear Snares (HD) | 1.000 (1x 1.000) | 0.00 (1x 0.00) | 12.6 / 11.8 | no frame worse | 0.144 / 5.11 / 0.680 / 0.153 (0.311 / 3.05 / 0.492 / 0.046) | none |

**Evidence** (`S/world-b/m2/boards/`): `md_turrets_before_above_after.png` and `md_forts_before_above_after.png` (the
items at game scale, 9183c2c above this branch), `md_rest_phone_full.png` (the battle on the phone at frames 0, 30 and
59), `md_rest_desktop_full.png`, `md_rest_crumble_full.png`; the raw captures in `S/world-b/cap_m2/` (scenarios
`md_rest_*` in `wb-world.json`, the same seeds both sides).

## Milestone 3: Gunpowder

- **The Star Fort** (`base_gunpowder.py`; the sandstone takes no kind, the timber, iron, brass and cloth theirs; a
  gentle top light and a dark underside): the bastions laid in ashlar on their batter (uneven courses of 8-10 lu,
  blocks of 10-18 lu, staggered joints), quoins at the salient corners, a round cordon under each parapet (a lit roll
  over its shadow), splayed embrasures with a lintel, a sentry box on the lower bastion's salient, the gate's
  voussoirs in two tones with a big keystone, iron studs and strap hinges on the green leaves; the dome's team-dark
  ribs and the banner's team-dark head and band, the anchor flat on the cloth. Calm, not plain, where the mounts are
  (S2-2's rule): the joints inside the turret boxes are soft value steps (#A69A80 on the sandstone, #B8AA8E on the
  cavalier), and the round bastion tower that carries the third mount stands in large curved blocks at low contrast
  (`kit_wb.tower_blocks`, #C3B495 / #BAAB8D / the lit side #CDBE9F round its #CABB9C skin) where it was a plain
  cylinder.
- **The turrets** stand on the granite plinth (`fort_plinth_wb`, S2-1's check: long blocks within about 10 levels,
  soft joints, one chip, a pine deck in three planks, the team banner in two tones with its cream anchor):
  - Swivel Gun: the gun's team cloth and the tiller's tassel in two tones (a team-dark hem and cord), a brass ferrule
    on the tiller; the barrel in a greyer bronze with the iron finish and iron hoops, the post's collar in iron (the
    "bronze" kind is an accent, exempt from the saturation clamp, so the barrel's dark underside and line encoded as
    saturated dark yellow: 12.6%, then 10.6% of a head frame against the colour rule's 10%; now 3.8%); a wider banner
    to the plinth's foot with a shallow notch (the notched one lost 0.7 points of the small gun's team share).
  - Grapeshot Gun: the carriage's cheeks strapped in iron along their top edge, the team panel in two tones; the
    wheels with spokes, a felloe and an iron tyre (they were plain discs).
  - Congreve Rack: iron shoes on the tripod's feet; the trough with a plank seam and an iron end plate, the team
    panel in two tones; each rocket's case with a dark iron head (they read as one grey tube).
  - Chainshot Cannon: the cheeks strapped in iron, the team panel in two tones.
  - Carronade: the slide's end capped in iron, the team stripe in two tones.
  - Sea Mortar: the oak bed bound in iron at its ends, the team panel in two tones.
- **The forts:**
  - Gabion Wall (the Gunpowder starter wall): every gabion woven, its upright withies a dark step on the near side
    between the bands; stones bedded in the earth on top; the team boards in two tones with a bigger cream anchor;
    the flag's hems (finish highlight 1.8: no team frame lost share at it).
  - Musket Redoubt: the withy ties on the fascine bundles, the team board in two tones, earth in the parapet's
    baskets, the baskets' team bands taller (v3's line round them had been team), the flag's hems.
  - Militia Muster: the valance in team-dark (the stripes stay team), the drum's cords, the flag's hems (highlight
    1.4, the rim's white 0.08: team-heavy).
  - Powder Keg: the keg's stave joints, the rag in two tones; the straw and the earth take the lifts.
  - Cavalry Picket: team-dark stripes down the lean-to's canvas, the saddle-cloth's hem, the back wall's plank
    joints, an iron hoop on the bucket, the flag's hems.
  - Fougasse: the keg's stave joints, the rag in two tones; the cairn's stones and the earth take the lifts (the
    marker stake 1 lu inward, as the Bear Snares').

**Checks** (all green; as for milestone 1):

| Item | Sheet px | Worst team drop | Visible team % | Colour | Game-scale rest: flat / micro / edge / highlight (shipped) | Floors missed |
|---|---|---|---|---|---|---|
| Star Fort (base, 1x) | 0.863 | 0.26 | 6.9 / 7.0 | orange 0.10 / 0.59 (shipped 0.11 / 0.73) | 0.234 / 3.62 / 0.431 / 0.013 (0.474 / 2.48 / 0.297 / 0.004) | flat, micro, edge, highlight |
| Swivel Gun | 0.894 | 0.31 | 13.8 / 11.9 | rule 3.8% | 0.067 / 5.65 / 0.629 / 0.043 (0.233 / 4.13 / 0.462 / 0.015) | none |
| Grapeshot Gun | 0.870 | 0.22 | 5.9 / 5.1 | rule 5.0% | 0.181 / 4.06 / 0.502 / 0.047 (0.350 / 3.03 / 0.387 / 0.015) | none |
| Congreve Rack | 0.934 | 0.32 | 10.7 / 9.1 | rule 8.2% | 0.077 / 5.26 / 0.620 / 0.058 (0.202 / 4.33 / 0.495 / 0.024) | none |
| Chainshot Cannon | 0.856 | 0.16 | 8.7 / 8.3 | rule 4.2% | 0.160 / 4.48 / 0.543 / 0.038 (0.288 / 3.55 / 0.430 / 0.013) | none |
| Carronade | 0.995 | 0.44 | 20.0 / 20.1 | rule 4.2% | 0.117 / 4.80 / 0.559 / 0.053 (0.218 / 4.10 / 0.457 / 0.018) | none |
| Sea Mortar | 0.936 | 0.00 | 21.2 / 20.2 | rule 4.2% | 0.098 / 5.10 / 0.570 / 0.045 (0.254 / 3.88 / 0.441 / 0.013) | none |
| Gabion Wall (HD) | 0.805 (1x 0.857) | 0.04 (1x 0.06) | 14.8 / 14.5 | no frame worse | 0.140 / 4.89 / 0.598 / 0.064 (0.319 / 3.44 / 0.443 / 0.021) | none |
| Musket Redoubt (HD) | 0.919 (1x 0.942) | 0.00 (1x 0.00) | 19.0 / 17.7 | no frame worse | 0.123 / 5.04 / 0.638 / 0.092 (0.290 / 3.46 / 0.512 / 0.056) | none |
| Militia Muster (HD) | 0.879 (1x 0.918) | 0.00 (1x 0.00) | 29.9 / 29.1 | no frame worse | 0.201 / 4.61 / 0.515 / 0.047 (0.343 / 3.12 / 0.397 / 0.027) | highlight |
| Powder Keg (HD) | 1.000 (1x 1.000) | 0.00 (1x 0.00) | 14.5 / 14.3 | no frame worse | 0.165 / 5.13 / 0.566 / 0.106 (0.373 / 2.72 / 0.399 / 0.028) | none |
| Cavalry Picket (HD) | 0.840 (1x 0.856) | 0.07 (1x 0.43) | 22.7 / 22.4 | no frame worse | 0.153 / 5.07 / 0.525 / 0.049 (0.365 / 3.25 / 0.386 / 0.022) | highlight |
| Fougasse (HD) | 1.000 (1x 1.000) | 0.00 (1x 0.46) | 13.7 / 13.1 | no frame worse | 0.152 / 4.92 / 0.625 / 0.118 (0.308 / 3.40 / 0.465 / 0.046) | none |

**Evidence** (`S/world-b/m3/boards/`): `gp_turrets_before_above_after.png`, `gp_forts_before_above_after.png` (game
scale, 9183c2c above this branch), `star_fort_live_turrets_empty.png` (live with turrets | this branch with turrets |
this branch with empty mounts), `gp_world_phone_{full,x2}.png`, `gp_world_desktop_full.png`, `gp_crumble.png`,
`gp_crumble3.png`, `gp_rest_phone_full.png`, `gp_rest_desktop_full.png`, `bases_gunpowder_phone.png` (Customize); the
raw captures in `S/world-b/cap_m3/` and `scr_m3/`.

## Milestone 4: the six Medieval and Gunpowder base skins, their collapse kits and thumbnails

The skins take the detail standard through their opt-ins (`base_skins_medieval.py`, `base_skins_gunpowder.py`): their
large surfaces take no kind (the rose and slate ashlar, the snow, the dragon's scales, the sea stone, the plaster,
the brick, the hull, the sand and the team cloth: at 1.025 px/lu drawn 1.79x a fine breakup turns to grain), the
small parts take theirs (timber, iron, gold, rope, canvas, the climbing roses' leaves as clumps and their blooms as
folds, the rose window and the ice as glass, the corals and barnacles as porous bone, the dragon's horns as bone);
the Keep's light structure on the Medieval skins, the Star Fort's gentle top light on the Gunpowder ones. Each keeps
its masonry at the mounts (none was plain), so S2-2's rule holds as they stand.

- **Wyrm-Coil Keep:** the silhouette breaker the audit asked for: the wyrm's neck rises from the back of its head in a
  high arch beside the corner turret, its crown at 317 lu, 51 lu over the merlons' tops (266 lu); the banner 25.6 lu
  wide (the arch's silhouette cost 0.3 points of visible team); the hoard's sacks in a greyer cream (a dark warm sack
  broke the colour rule on the treasury frame once encoded).
- **Rose Keep:** the banner's rose and chevron drawn flat on the cloth (`kit_wb.flat_face`; the chevron had one arm).
- **Snowy Keep:** greyer flag poles (#6A6154: the default #6B5440 sits at the colour rule's 40% saturation); the sled's
  team slab larger (outline v4's inner cover took 2.1 points of the treasury frame's team); finish highlight 1.4 and
  the rim's white at 0.08 (team-heavy).
- **Galleon Bastion:** greyer flag poles (#5C564E); finish highlight 1.0 and no white rim on team (the billowing sails'
  many small lit facets took the lit team over the 0.5 cut); the set fore course's box 53 lu wide.
- **Coral Fort, Windmill Redoubt:** the opt-in alone (kinds and shading).

**Checks** (all green; base class rules: no frame worse than the shipped one in the colour rule, the orange check for
both sides, the team share; each sheet within its 100 KB budget):

| Item | Sheet px | Worst team drop | Visible team % | Colour | Game-scale rest: flat / micro / edge / highlight (shipped) | Floors missed |
|---|---|---|---|---|---|---|
| Rose Keep | 0.929 | 0.14 | 19.4 / 19.6 | orange 0.29 / 1.70 (shipped 0.38 / 1.98) | 0.190 / 4.11 / 0.516 / 0.021 (0.275 / 3.66 / 0.406 / 0.007) | highlight |
| Wyrm-Coil Keep | 0.911 | 0.10 | 10.7 / 10.8 | orange 0.56 / 1.65 (shipped 0.74 / 2.03) | 0.170 / 4.35 / 0.520 / 0.019 (0.253 / 3.94 / 0.403 / 0.005) | highlight |
| Snowy Keep | 0.934 | 0.02 | 13.6 / 13.7 | orange 0.63 / 2.23 (shipped 0.72 / 2.27) | 0.247 / 3.68 / 0.463 / 0.020 (0.288 / 3.51 / 0.376 / 0.009) | flat, micro, highlight |
| Coral Fort | 0.909 | 0.17 | 11.3 / 11.3 | orange 0.34 / 1.53 (shipped 1.83 / 2.95) | 0.188 / 4.06 / 0.499 / 0.020 (0.267 / 3.82 / 0.397 / 0.008) | highlight |
| Windmill Redoubt | 0.842 | 0.08 | 12.2 / 12.3 | orange 0.02 / 0.91 (shipped 0.08 / 0.93) | 0.268 / 3.38 / 0.384 / 0.023 (0.276 / 3.37 / 0.330 / 0.010) | flat, micro, edge |
| Galleon Bastion | 0.871 | 0.32 | 14.6 / 14.7 | orange 1.06 / 1.86 (shipped 1.16 / 2.16) | 0.226 / 3.72 / 0.409 / 0.021 (0.310 / 3.27 / 0.329 / 0.013) | flat, micro, edge, highlight |

**The collapse kits** (`base_collapse.py`: `WB_KIT_KINDS` and the opt-in condition, the orchestrator's approved diff,
98907b3, with the proof that WORLD-A's kits re-render byte for byte): the Snowy Keep's, the Wyrm-Coil Keep's and the
Coral Fort's kits take the detail standard (kinds, wave A's world shading, the kits' own lighter line), each 0.89 of
its shipped sheet's pixels, every check green. The Rose Keep, the Windmill Redoubt and the Galleon Bastion keep their
shipped kits: with the kits' shared finish the Rose Keep's bloom piece and the Galleon's gilded chest broke the colour
rule once encoded (8.3 points over the shipped frame) and the Windmill's sail piece lost 7.9 points of team share; a
per-skin finish (no core shadow; highlight 1.4 with less white on team) fixed only the Galleon's
(`render/kits_b.log`), so they stay out of `WB_KIT_KINDS` rather than widen the shared tool.

**The thumbnail atlas** (`public/art/bases/skins/thumbs.webp`, `base_thumbs.py`, after the scenes and a merge of
`main-ipy06f`): all 24 cells at one quality (80) in 65,692 B (was 64,476 B; the budget 71,680 B), my six cells drawn
from the new sheets over the new classic scenes (`S/world-b/m4/thumbs_preview/thumbs-2x.png`).

**Evidence** (`S/world-b/m4/boards/`): `md_skins_before_above_after.png` and `gp_skins_live_beside_wb.png` (the skins
at game scale), `skin_<skin>_desktop.png` and `skin_{wyrm_coil_keep,coral_fort}_phone.png` (Customize's skin pages,
before | after); `S/world-b/m4/thumbs_preview/thumbs-2x.png` (the atlas at 2x); the raw captures in
`S/world-b/scr_m45/`.

## Milestone 5: the scene notes (the audit's W2 list)

- **Gunpowder classic** ("Star Fort Coast", `scenes/gunpowder.py`): cloud banks in two layers over the upper sky (half
  the sky was empty, the audit's F9), a distant headland with a pale cliff on the horizon, gulls; the star fort larger
  (walls 30 lu from 26, bastions 122 from 100) with more contrast (a darker plinth and slate under a firmer outline
  round the pale walls).
- **Castle Hills under Winterfall** (`scenes/medieval.py`): the keep's corner turrets and the outer wall's towers under
  22 lu cones (were 13): under Winterfall's snow rim (11 lu deep on the far strip) a 13 lu cone turned all white and
  read as a pale cone; the taller one keeps a slate core under a snowy tip and snowy eaves.
- **The birds:** WORLD-A's gull-wing scene bird (`fauna.bird_v`, an M with dark tips over five wingbeat poses) in my
  scenes: the crows over Castle Hills and Misty Moor, the gulls over Harbour Town and the Star Fort Coast, the parrots
  over Treasure Cove.

**Checks** (`scenes/sizes.py`: every scene within its 110 KB; the colour rule per strip; `scenes/checks.json` holds
only my five entries changed):

| Scene | Total KB (of 110) | Colour rule back / far / mid % |
|---|---|---|
| Gunpowder classic (Star Fort Coast) | 72.3 (shipped 64.4) | 0.00 / 0.00 / 0.00 |
| Medieval classic (Castle Hills) | 96.9 (shipped 96.7) | 0.00 / 0.00 / 0.00 |
| Misty Moor | 67.8 (shipped 68.0) | 0.00 / 0.00 / 0.00 |
| Harbour Town | 82.4 (shipped 82.4) | 0.00 / 0.00 / 0.00 |
| Treasure Cove | 93.0 (shipped 93.4) | 0.00 / 0.00 / 0.00 |

**Evidence** (`S/world-b/m5/boards/`): `gunpowder_classic_live_above_wb.png` (the strips composed at 1 px per lane lu,
live above this branch), `gp_scene_classic_desktop.png`, `md_scene_classic_winterfall_desktop.png`,
`md_scene_classic_desktop.png`, `md_scene_misty_moor_desktop.png`, `md_scene_harbour_town_desktop.png` (in battle,
before | after); the raw captures in `S/world-b/cap_m45/` (scenarios `md_scene_*`, `gp_scene_*`, phone and desktop).

## Scores (rubric 1-5: SS, MAT, SHD, OUT, READ, MOT)

Before = 9183c2c, after = this branch; judged at game scale in battle on the phone (844 x 390) and the desktop (1280 x
720) at DPR 2 with x2-x3 crops, through the crumble stages, and on Customize's Bases page. MOT is unchanged where the
item's motion did not change. Milestone 1's reviewed column is REVIEW's (job 3, item 2); its after column is the
fixed version.

| Group | Item | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | Note |
|---|---|---|---|---|
| Base | Keep | 3.2 2.6 2.8 3.4 3.4 3.2 (3.10) | 3.8 3.7 3.8 3.7 3.8 3.2 (3.67) | reviewed 3.52; the calm tower, the light split, the paw whole |
| Turret | Crossbow Nest | 3.0 2.8 3.0 3.4 3.2 3.4 (3.13) | 3.8 3.7 3.7 3.6 3.8 3.4 (3.67) | reviewed 3.60; the plinth a step down, the head the read |
| Turret | Pitch Cauldron | 3.0 2.8 3.0 3.4 3.4 3.6 (3.20) | 3.8 3.7 3.7 3.6 3.8 3.6 (3.70) | reviewed 3.68 |
| Fort | Shield Barricade | 2.6 2.4 2.6 3.2 3.2 3.0 (2.83) | 3.6 3.4 3.5 3.4 3.6 3.2 (3.45) | reviewed 3.32; the darker field, no pale blobs |
| Turret | Trebuchet | 3.0 2.8 3.0 3.4 3.2 3.4 (3.13) | 3.7 3.6 3.6 3.6 3.6 3.4 (3.58) | the team panel and saltire read on the box |
| Turret | Honk Ballista | 3.2 2.8 3.0 3.4 3.4 3.6 (3.23) | 3.7 3.6 3.6 3.6 3.7 3.6 (3.63) | |
| Turret | Springald | 3.0 2.6 2.8 3.2 3.2 3.4 (3.03) | 3.6 3.5 3.6 3.6 3.6 3.4 (3.55) | |
| Turret | Grapple Crane | 3.0 2.6 2.8 3.2 3.2 3.4 (3.03) | 3.6 3.5 3.6 3.5 3.6 3.4 (3.53) | |
| Fort | Longbow Tower | 3.0 2.8 3.0 3.4 3.4 3.0 (3.10) | 3.6 3.5 3.6 3.5 3.6 3.0 (3.47) | the paw whole and flat on the cloth |
| Fort | Crossbow Keep | 2.8 2.6 2.8 3.2 3.2 3.0 (2.93) | 3.6 3.5 3.5 3.5 3.6 3.0 (3.45) | |
| Fort | Levy Camp | 2.8 2.4 2.6 3.2 3.4 3.0 (2.90) | 3.5 3.3 3.4 3.4 3.6 3.0 (3.37) | |
| Fort | Wolf Pits | 2.8 2.6 2.8 3.2 3.0 3.0 (2.90) | 3.3 3.3 3.4 3.4 3.3 3.0 (3.28) | a small trap: the stakes and the rag carry it |
| Fort | Bear Snares | 2.8 2.6 2.8 3.2 3.0 3.0 (2.90) | 3.3 3.3 3.4 3.4 3.3 3.0 (3.28) | |
| Base | Star Fort | 3.0 2.4 2.6 3.2 3.2 3.2 (2.93) | 3.7 3.5 3.6 3.6 3.7 3.2 (3.55) | calm, not plain, at its mounts |
| Turret | Swivel Gun | 3.0 2.8 3.0 3.4 3.2 3.4 (3.13) | 3.6 3.5 3.6 3.6 3.6 3.4 (3.55) | starter |
| Turret | Grapeshot Gun | 2.8 2.6 2.8 3.2 3.2 3.4 (3.00) | 3.6 3.5 3.6 3.5 3.6 3.4 (3.53) | starter |
| Turret | Congreve Rack | 3.0 2.8 3.0 3.4 3.2 3.4 (3.13) | 3.6 3.5 3.6 3.6 3.6 3.4 (3.55) | |
| Turret | Chainshot Cannon | 2.8 2.6 2.8 3.2 3.2 3.4 (3.00) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | |
| Turret | Carronade | 3.0 2.8 3.0 3.4 3.4 3.4 (3.17) | 3.6 3.5 3.6 3.6 3.6 3.4 (3.55) | |
| Turret | Sea Mortar | 3.0 2.8 3.0 3.4 3.4 3.4 (3.17) | 3.6 3.5 3.6 3.6 3.6 3.4 (3.55) | |
| Fort | Gabion Wall | 2.8 2.6 2.8 3.2 3.2 3.0 (2.93) | 3.4 3.4 3.4 3.4 3.4 3.0 (3.33) | starter wall |
| Fort | Musket Redoubt | 3.0 2.8 3.0 3.4 3.2 3.0 (3.07) | 3.4 3.3 3.4 3.4 3.4 3.0 (3.32) | |
| Fort | Militia Muster | 2.8 2.6 2.6 3.2 3.2 3.0 (2.90) | 3.3 3.2 3.3 3.3 3.4 3.0 (3.25) | |
| Fort | Powder Keg | 2.8 2.6 2.8 3.2 3.0 3.0 (2.90) | 3.2 3.2 3.3 3.3 3.2 3.0 (3.20) | a small trap |
| Fort | Cavalry Picket | 2.8 2.6 2.8 3.2 3.2 3.0 (2.93) | 3.3 3.2 3.3 3.3 3.4 3.0 (3.25) | |
| Fort | Fougasse | 2.8 2.6 2.8 3.2 3.0 3.0 (2.90) | 3.2 3.2 3.3 3.3 3.2 3.0 (3.20) | a small trap |
| Skin | Rose Keep | 3.2 2.8 2.8 3.4 3.4 3.2 (3.13) | 3.6 3.5 3.6 3.6 3.6 3.2 (3.52) | the rose and chevron whole |
| Skin | Wyrm-Coil Keep | 3.2 3.0 3.0 3.4 3.4 3.4 (3.23) | 3.8 3.6 3.6 3.6 3.8 3.4 (3.63) | the arched neck breaks the keep's outline |
| Skin | Snowy Keep | 3.2 2.8 2.8 3.4 3.4 3.2 (3.13) | 3.5 3.4 3.5 3.5 3.6 3.2 (3.45) | |
| Skin | Coral Fort | 3.2 3.0 3.0 3.4 3.4 3.2 (3.20) | 3.5 3.4 3.5 3.5 3.5 3.2 (3.43) | |
| Skin | Windmill Redoubt | 3.2 2.8 2.8 3.4 3.4 3.6 (3.20) | 3.3 3.1 3.2 3.4 3.4 3.6 (3.33) | the opt-in alone: a small step |
| Skin | Galleon Bastion | 3.2 2.8 2.8 3.4 3.4 3.4 (3.17) | 3.4 3.2 3.3 3.4 3.4 3.4 (3.32) | the opt-in and the team fixes: a small step |
| Scene | Star Fort Coast (Gunpowder classic) | 3.0 3.0 3.0 3.2 3.2 3.0 (3.07) | 3.5 3.3 3.4 3.3 3.5 3.2 (3.37) | the cloud banks, the headland, the larger fort |
| Scene | Castle Hills under Winterfall | 3.0 3.0 3.0 3.2 3.0 3.0 (3.03) | 3.3 3.2 3.3 3.3 3.4 3.0 (3.25) | the taller cones keep a slate core under the snow |
| Scene | the birds (my five scenes) | 3.0 3.0 3.0 3.2 2.8 3.2 (3.03) | 3.3 3.1 3.2 3.3 3.5 3.4 (3.30) | a gull-wing M reads as a bird, not a fish |

Milestone 1: mean 3.06 before, 3.62 after the fixes (reviewed 3.53); no item under 3 in SS, MAT, SHD, OUT or READ.
Milestone 2: mean 3.02 before, 3.46 after over 9 items; no item under 3 after.
Milestone 3: mean 3.01 before, 3.41 after over 13 items; no item under 3 after.
Milestone 4: mean 3.18 before, 3.45 after over the 6 skins.
Milestone 5: mean 3.04 before, 3.31 after over the three scene notes.

**The wave:** 32 items, mean 3.05 before, 3.46 after (with the three scene notes, 3.05 -> 3.44); the most-seen (the
two bases and the four starter turrets) at 3.53-3.70. Self-scored; the reviewer's count decides.

**Evidence** (`S/world-b/m1/`): `boards/md_world_desktop_{full,x2}_0.png`, `boards/md_world_phone_{full,x2}_{0,30}.png`,
`boards/md_right_phone_*`, `boards/md_crumble_*` (crumble 1-2), `boards/md_crumble3_*` (crumble 3),
`boards/bases_medieval_phone.png` (Customize), `boards/turret_run_phone.png` (the turrets' idle and fire over 56 sim
steps), `strips/<item>_{before,after}.png` (every clip at game scale, the turrets on their mount); the raw captures in
`S/world-b/cap_m1/` and `scr_m1/` (`tools/art/scenarios/wb-world.json` and `wb-world-screens.json`, the same seeds).
The review fixes against the reviewed version: `S/world-b/m1fix/` (`scene_at.png` the Keep with its turrets at game
scale, reviewed | fixed; `keep_final_game.png` live | reviewed | fixed; `keep_u_banner.png` the paw and chevron whole;
`crossbow_nest.png`, `pitch_cauldron.png`, `barricade.png`, reviewed above fixed; `S/world-b/m1/strips/*_review_fix.png`
every clip at game scale). The after side again (16:05, the fixed items):
`S/world-b/m1/boards/md_world_phone_fix_{full,x2}.png`, `md_world_desktop_fix_full.png`, `md_crumble_fix.png`,
`md_crumble3_fix.png`, `bases_medieval_phone_fix.png`.

## Milestones and commits

| Milestone | Commit | What |
|---|---|---|
| WIP backup | 89600d5 ... 71bfb7e | the scripts and the report (the earlier agent) |
| WIP backup | cb47a6b | the Keep, Crossbow Nest and Pitch Cauldron installed (by the orchestrator after the restart) |
| WIP backup | 1fb0f9b | the Shield Barricade passes its checks and is installed |
| WIP backup | 8b1465e | the fixes for the rest of the wave's failed checks (scripts only) |
| Milestone 1 | 71b6250 | the Keep's string course; milestone 1's checks, captures and scores, for the review |
| WIP backup | 9ea182d, 98907b3 | the review's fixes in the scripts; the skin kits' opt-in (`base_collapse.py`, approved) |
| Milestone 1, reviewed | eeb77ba, 970743d | S2-1, S2-2 and the three nits: the four items re-rendered and installed; merge of main-ipy06f |
| Milestone 2 | 83b37dc | the rest of Medieval: four turrets and five forts installed |
| Milestone 3 | c2c2ac9 | Gunpowder: the Star Fort, six turrets and six forts installed |
| Milestones 4 and 5 | 990b8f4 | the six skins, three skin kits and the five scenes installed |
| Milestone 4, thumbnails | f94d686 | the shared skin thumbnail atlas rebuilt (65,692 B of 71,680) |
| The wave's evidence | (this commit) | the captures of milestones 1-5, the boards and the full scores table |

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
- **Smooth normals across a tall lathe band split it in two.** A lathe ring whose profile has only its bevel points
  takes vertex normals averaged with the bevels, so across a 12 lu course the normal turns from down to up and the
  toon step lights the top half and darkens the bottom half: the gate tower's courses read as rings. Two more profile
  rings just inside the bevels keep the face's normals level (`kit_wb.tower_blocks`).
- **Decals on flat cloth go flat.** `face.Face` decals lie in the camera's plane: on a flat banner under a yaw and the
  16 degree elevation, an emblem's receding side and top sink behind the cloth (the Keep's paw showed one toe of four
  and its chevron one arm, the Longbow Tower's paw one toe, for a whole milestone). `kit_wb.flat_face` gives the face
  the plane's own basis; keep `face.Face` for round heads and faces.
- **Measure what the eye compares.** The luminance p90 of a turret's plinth band against its head's at game scale told
  whether the plinth was still the brightest shape at a mount, and the face's block tones on the HD frame whether the
  three tone groups were really apart (they were, 181 / 152 / 134; at phone scale the joints and the blocks' own edge
  light still hid the split until its lit and shadow groups covered more of the face).
- **Accent kinds skip the saturation clamp.** `look`'s clamp holds non-accent colours in the team hue bands at 0.38
  saturation; the "bronze" and "gold" kinds are accents, so a bronze barrel's shadowed underside and its line stay
  saturated dark yellow and break a turret's colour rule once encoded (the Swivel Gun: 10.6%). A bronze that only has
  to read as metal takes the "iron" finish (3.8%).

## Job 2: the forts at game scale, the Star Fort's light split, the Gunpowder starters (the review's asks)

Brief: `docs/art-round/world-b2.md`. The review (`reports/review.md`, "Job 4") scored wave B 3.10 -> 3.41 over 32 items
against the gate's 3.5: the bases (3.56) and turrets (3.54) at the standard, the 12 forts at 3.22 holding the wave,
their gap in the art columns (fine-grain lifts that vanish at 40-130 device px). Order: S1-a (the eight walls, towers
and camps), S1-b (the four traps), S2-1 (the Star Fort's light split) with S2-2 (the Swivel Gun's bronze, the
Grapeshot Gun's cheeks), then the nits. Look reference 9183c2c as before; checks and budgets unchanged.

### How I judged, and what the HD frames taught

Judged on the composed items at game scale before the battle captures (`S/world-b/j2/tools/fboard.py`: the HD sheet
composed as the game draws it, body, crew front and flag or the trap frame, bilinear to 1.83 device px per lu, x3-x5;
rows live 9183c2c / wave B / job 2). Four lessons, worth knowing for any stone fort:

- **Thin rounded parts draw a line pair every course.** The Longbow Tower's course stones (superellipse boxes, p 6)
  and the Crossbow Keep's lathe rings (bevels with smooth normals) each turned their upper edge to the light and their
  lower edge into the cavity crease: a lit line over a dark crease every 8 lu, the "fine lines" that evened the faces
  out. Flat faces fix it: flat blocks over the course stones, two extra profile rings inside each ring's bevels (the
  Keep's gate tower lesson).
- **Joints render dark whatever their fill.** Thin, sideways-facing and in the cavity crease, a mortar capsule came
  out at 60-110 against blocks at 150-210 even in a joint tone 0.85 of its block. So the joints became the gaps
  between blocks over a course stone in the joint tone, with fewer vertical joints.
- **Rounded blocks read as pillows.** The Star Fort's first pass (blocks p 4.5, proud of the face) read as a stack of
  pale pills with dark lower edges at phone scale (`S/world-b/j2/boards/sf_tw1_x3.png`). Flat, sharp-edged panels
  whose edges hide under the existing joints, and on the cavalier broad tone bands cut at its course lines, read as
  the split.
- **Every new silhouette costs team share.** Six of the new shapes first failed the team check (a barrel, the posts'
  caps, the taller stake points, the cairn, a beam over the team roof, leaves that widened a trap frame and jumped the
  HD packing to 1.13x). Each was paid back with team area where the frame allows it (a painted band on the barrel, the
  Muster's stripes 5.4 lu, the rag 0.8 lu deeper, the saddle-cloth 0.5 lu larger) or pulled inside the shipped frame.

### S1-a: the eight walls, towers and camps

Each takes the Keep's light split (tone groups 18-30 levels apart: lit up and on the lit side, a core shadow toward
the foot) and one or two new shapes of 6 lu or more with a value step against what is behind:

- **Shield Barricade** (the Medieval starter wall): the pavises' rims in a lit oak (a light frame round each dark-blue
  face, so the six read apart and their tops read lit); the bank's stones larger and pale (6-7 lu, light on the dark
  earth).
- **Longbow Tower:** the six courses in three groups (the upper two lit, about 207; the middle 184; the lower two in
  the core shadow, about 150), faced with flat blocks on the front and the shadowed side, the lit corner's quoins a
  step over their course, no lines on quoins and chips; new: the hoarding's dark timber skirt under the platform (a 5
  lu dark band across the tower's top with two shooting slots) under the platform's lit front plank.
- **Crossbow Keep:** each course ring cut at its own joints into three sectors (left lit, front a step down, right in
  the core shadow, about 20 levels apart), the courses in three groups bottom up, level normals, four joints a course;
  new: machicolations under the platform's lip (stepped lit corbels over dark slots: a dark band under the lit rim).
  The top course stops 0.2 lu under the platform's top (its cap was coplanar with the platform's, and the sector seams
  showed through).
- **Levy Camp:** the canvas wall in three sectors (lit left 225, front 190, shadow 152 toward the fire and the door),
  the seams in each sector's shade; new: a dark water barrel with pale hoops before the lit canvas (7 lu, dark on
  light), with a band painted in the side's colour.
- **Gabion Wall** (the Gunpowder starter wall): the tiers a step apart (top lit, bottom in the core shadow), every
  basket a darker lower third, a lit wicker rim and pale earth mounded in its top under a grey stone (the pale tops
  read as rows of light lenses along the tiers: the review's "pale earth tops under a lit rim, a darker lower band");
  the withies soft steps on the lit upper part. The top tier's two baskets that fall at stage 1 now take their detail
  on frame 0 too (live and wave B drew them plain: the wall's most seen baskets).
- **Musket Redoubt:** the courses from a dark foot to a lit top (earth, fascines and ties); new: pale earth caps under
  lit rims in the parapet's three baskets, the platform's front plank lit (one lit plank course over the mound).
- **Militia Muster:** new: pale turned caps on the frame's posts (5.6 lu), the drum's hoops bold (1.3 lu, pale on the
  team shell); the canvas lit above with its lower third in shadow; the team stripes 5.4 lu (were 5) to pay for the
  caps' silhouette.
- **Cavalry Picket:** new: a bale of pale straw stacked inside the lean-to against its back wall (light on the dark
  wall, 12 lu) and a lit front beam on the front posts over the cream scallops; the back wall lit above, its lower
  third in shadow; the saddle-cloth 0.5 lu larger (team). Its 1x visible team share, under live in wave B (23.36
  against 23.51), is level again.

### S1-b: the four traps, one bold sign each

On the armed frame (the one a battle shows; frame 0 shows while the trap builds), each a value step at 1x, so the four
read apart (`S/world-b/j2/boards/final_traps_armed_x4.png`):
- **Wolf Pits:** seven pale stake points (3.2 lu, 6 lu tall) through a darker hurdle; the points pale on every frame.
- **Bear Snares:** the open jaws' toothed rings in a lit steel among the leaves (three rings, 10 lu), the leaves round
  and behind them.
- **Powder Keg:** the keg dark with a pale painted band (3 lu), standing 7.5 lu out of the straw (which lies round its
  foot, not over its front), cut at the ground: its foot had shown as a dark lens under the earth disc since live.
- **Fougasse:** a cairn of pale stones in two courses and a capstone (9 lu) on a dark mound; the sprung frame's flung
  stones and the unarmed pile in the same pale stone.

**Checks, S1** (all green; `look_world.py` on the 24 installed sheets against 9183c2c,
`S/world-b/j2/metrics/look_world_forts.json`; the HD sheet, the 1x sheet in brackets):

| Fort | Sheet px HD (1x) | Worst team drop HD (1x) | Visible team % HD, job 2 / live (1x) | Colour rule worst % HD (1x) | HD rest flat / micro / edge / highlight (live) |
|---|---|---|---|---|---|
| Shield Barricade | 0.954 (0.956) | 0.44 (0.25) | 52.9 / 49.9 (53.9 / 52.5) | 0.0 (0.0) | 0.184 / 4.38 / 0.447 / 0.030 (0.392 / 3.02 / 0.373 / 0.011) |
| Longbow Tower | 0.855 (0.909) | 0.00 (0.00) | 24.8 / 22.6 (25.6 / 23.6) | 0.0 (0.0) | 0.142 / 4.75 / 0.566 / 0.073 (0.290 / 3.41 / 0.482 / 0.041) |
| Crossbow Keep | 0.894 (0.878) | 0.00 (0.00) | 15.6 / 14.3 (16.3 / 15.3) | 0.0 (0.0) | 0.160 / 4.84 / 0.580 / 0.063 (0.341 / 3.00 / 0.410 / 0.020) |
| Levy Camp | 0.859 (0.900) | 0.00 (0.00) | 45.5 / 43.7 (46.8 / 45.0) | 0.5 (0.4) | 0.268 / 3.61 / 0.463 / 0.077 (0.453 / 2.16 / 0.365 / 0.042) |
| Gabion Wall | 0.805 (0.857) | 0.04 (0.06) | 14.8 / 14.5 (15.3 / 15.2) | 0.0 (0.0) | 0.123 / 5.17 / 0.619 / 0.073 (0.319 / 3.44 / 0.443 / 0.021) |
| Musket Redoubt | 0.919 (0.942) | 0.00 (0.00) | 19.0 / 17.7 (20.3 / 18.9) | 0.0 (0.0) | 0.126 / 5.04 / 0.634 / 0.099 (0.290 / 3.46 / 0.512 / 0.056) |
| Militia Muster | 0.886 (0.931) | 0.08 (0.46) | 29.3 / 29.1 (30.3 / 30.2) | 0.0 (0.0) | 0.179 / 4.85 / 0.536 / 0.048 (0.343 / 3.12 / 0.397 / 0.027) |
| Cavalry Picket | 0.860 (0.868) | 0.34 (0.43) | 22.9 / 22.4 (23.5 / 23.5) | 0.0 (1.7) | 0.144 / 5.06 / 0.552 / 0.059 (0.365 / 3.25 / 0.386 / 0.022) |
| Wolf Pits | 1.000 (1.000) | 0.00 (0.00) | 7.3 / 6.7 (7.7 / 7.0) | 0.0 (0.0) | 0.130 / 5.25 / 0.613 / 0.084 (0.306 / 3.69 / 0.462 / 0.018) |
| Bear Snares | 1.000 (1.000) | 0.00 (0.00) | 12.6 / 11.8 (13.2 / 12.4) | 0.5 (0.1) | 0.142 / 5.17 / 0.683 / 0.152 (0.311 / 3.05 / 0.492 / 0.046) |
| Powder Keg | 0.963 (0.966) | 0.00 (0.00) | 14.5 / 14.3 (15.0 / 14.6) | 0.0 (0.0) | 0.157 / 5.09 / 0.604 / 0.125 (0.373 / 2.72 / 0.399 / 0.028) |
| Fougasse | 1.000 (1.000) | 0.00 (0.46) | 13.7 / 13.1 (14.1 / 13.5) | 0.0 (0.0) | 0.147 / 4.97 / 0.628 / 0.120 (0.308 / 3.40 / 0.465 / 0.046) |

Contracts unchanged (clips, canvas, feet, crew, muzzle, lights, smoke, the door and flag keys); every sheet within 1.000
of its shipped pixels (0.805-1.000); the visible team share at or above live on all 24 sheets; the forts' floors met
but the Barricade's edge (0.447) and highlight, the Muster's and the Picket's highlight (soft floors). The final
render of all twelve from the committed scripts matched the reviewed renders byte for byte but the Barricade's HD sheet
(2 pixels, render noise).

### S2-1: the Star Fort's light split

- **The bastions:** the blocks between the ashlar joints are flat, sharp-edged panels in three tone groups about 20
  levels apart (lit 188/182, mid 167/161, shadow 148/143): lit toward the salient (left) and up the courses, a core
  shadow toward the gate and down the batter (about two fifths lit, a quarter mid, a third in shadow, as the Keep's
  face). Their edges hide under the shipped joints, which keep their layout (the panels draw from their own seeded
  generator). Inside the turret boxes the same panels set close over soft joints a step under their own group
  (calm, not plain). The panels lie on the batter (tilted back with the face: tilted the other way, as the shipped
  joint boxes are, their faces turned down into the shadow band and read as dark stripes).
- **The cavalier** (almost wholly inside the turret boxes): three broad bands of its stone cut at its own course lines
  (which hide the cuts), the upper courses lit (190), a step down through the windows (171), the lower courses in the
  core shadow toward the bastions (152); blocks on it read as a stack of rounded pillows at phone scale.
- **Checks** (`look_world.py`, `S/world-b/j2/metrics/look_world_starfort.json`): sheet pixels 0.863 (as wave B), worst
  team drop 0.26, visible team 6.88 against live 7.03 (as wave B, inside the 0.3 tolerance), orange 0.11 / 0.61 against
  live 0.11 / 0.73, no frame worse in the colour rule; game-scale rest flat 0.223 / micro 3.66 / edge 0.448 / highlight
  0.015 (live 0.474 / 2.48 / 0.297 / 0.004). The sheet's bytes 56,985 -> 58,302 (+2.3%; live 41,197).
- Boards: `S/world-b/j2/boards/sf4_x3.png` (wave B beside job 2, x3), `sf_tw1_x3.png` and `sf3_x3.png` (the two
  failed passes: pillows, then dark stripes).
- **The Keep:** the review noted its face would gain from the same push. A wider lit and shadow group (thresholds
  0.47 / 0.55 for 0.44 / 0.58) changed too little to be worth a new base sheet (`boards/keep1_x3.png`); the Keep
  stays as reviewed.

### S2-2: the Gunpowder starter turrets

- **Swivel Gun:** the barrel's lit side a warm bronze of low saturation (#B59E78, 0.34) under the polished bronze
  finish, whose shadow band is desaturated, so the underside and the dark line beside it are a grey brown; the brass
  hoops back as live's gold accent (1.2 lu), each the front arc of a ring that stops short of the barrel's silhouette
  (where the hoops reached it, their dark encoded line was a saturated dark yellow, the colour rule's real trouble),
  their interior line grey, the rear hoop moved forward of the team cloth that hid it; the tiller's ferrule iron.
  Colour rule 7.5% on the encoded sheet (wave B 3.8%, the brass first back at full rings 9.0%), visible team 13.8
  against live 11.9.
- **Grapeshot Gun:** the near cheek's upper edge a lit green band (3.5 lu, #578B79 over #2E5E4E) under the iron strap:
  a lit top over the dark body, so the carriage is not one flat green at 1x. Colour rule 5.1%, visible team 5.9
  against live 5.1.
- Boards: `S/world-b/j2/boards/final_starters_x4.png` (live, wave B, job 2).

### The review's nits

1. **Castle Hills under Winterfall** (`scenes/medieval.py`): the keep's four corner cones in a deeper slate
   (#4C5662; the castle's roofs #6B7682), so their shadow sides stay a step darker under Winterfall's grade and snow
   rim (`S/world-b/j2/boards/sc_md_far.png`, the far strip before and after).
2. **The Star Fort Coast's cloud banks** (`scenes/gunpowder.py`): each puff cut at its own height (the outer ones
   higher) over a cool lobe under each puff, so the underside steps and scallops and thins toward the bank's ends
   instead of one flat cut over one straight grey belly (`boards/sc2_gp_back.png`). The puffs keep their places.
3. **The base crumble's round debris:** not in WORLD-B's files. The ovals are code-drawn particles
   (`src/visuals/adapters/world/atlasBaseView.ts`, `debrisOf`, the shared `fx.p.rock` sprites tinted per age), so the
   fix belongs to that path's owner (render or visuals, a later wave, as the review says).
4. **The Treasure Cove parrots** (`scenes/gunpowder.py`): a deep green with near-black hands (#2C5E39, the far layer's
   haze lifts them a step), a clear dark step on the beige wall; green is outside the colour rule's bands
   (`boards/sc2_tc_props.png`). `fauna.bird_v` is WORLD-A's, so no pale belly part.

Checks: `scenes/sizes.py` OK (Medieval classic 99,291 B, the Star Fort Coast 73,990 B, Treasure Cove 95,217 B of
112,640; the colour rule at most 0.02% on any strip); only these three entries of `scenes/checks.json` changed; the
scene test passes. The skin thumbnail atlas draws each age's classic thumb behind its skins; the change there is a
few pixels of cloud and cone at 128 px, so the shared atlas is not rebuilt.

### Job 2: evidence (the reviewer's scenarios and seeds, in battle)

Captured 20:17-20:25 UTC in two `capture.sh WORLD-B` batches (`S/world-b/j2/tools/capchain.sh`): this worktree at
913dcc7 on a dev server on 8164 (started with exec, stopped by its PID), REVIEW's job 4 probe page (`#reviewprobe`,
copied in uncommitted for the run and removed after) and capture script (`rcap2.mjs`), the scenarios and seeds of
`scen-j4.json` (`f_medieval_*`, `f_gunpowder_*`, `b_star_fort_*`, `t_gp1_*` and the three nit scenes' `s_*`) and job
3's `m_base_*`, on the phone (844 x 390) and the desktop (1280 x 720) at DPR 2 (`S/world-b/j2/scen-j2.json`; frames
in `S/world-b/j2/frames/<run>_job2/`). Each board crops the same frame of the same run in three rows: live and wave B
are REVIEW's own frames (`S/review/j4/frames/<run>_{before,after}`), job 2 mine (`tools/capboard.py`). All in
`S/world-b/j2/boards/`:

- `ev_md_phone_f30.png`, `ev_md_phone_f40.png`, `ev_md_desktop_f30.png`: the six Medieval forts (x2);
- `ev_gp_phone_f30.png`, `ev_gp_phone_f40.png`, `ev_gp_desktop_f30.png`: the six Gunpowder forts (x2);
- `ev_md_phone_crumble.png`: the Shield Barricade's fall (f150), the Longbow Tower's crumble and fall (f230-f300);
- `ev_sf_phone.png` (f30, and f130 at crumble 2), `ev_sf_desktop.png`: the Star Fort with its mounts (x1);
- `ev_starters_phone.png`: the Swivel Gun and the Grapeshot Gun on the Star Fort, idle and firing (x2);
- `ev_keep_phone.png`: the Keep's `m_base` run, wave B above job 2 (x1);
- `ev_winterfall_phone.png`, `ev_gp_clouds_phone.png` (and `_x3`), `ev_tc_parrots_phone.png`: the three nit scenes.

What they show at game scale:
- **The walls.** The Gabion Wall changed most: the pale earth tops under their lit rims read as rows of light lenses
  along the three tiers over a darker lower band, a wall of filled baskets rather than brown on brown. The Crossbow
  Keep's machicolations read as a lit corbel ring over dark slots under the platform, its drum lit on the left and
  shadowed on the right (its block joints stay, finer than live's smooth rings). The Longbow Tower is lit above and on
  its front over a darker foot and a shadowed side; the hoarding's dark band is mostly behind the archer. The Musket
  Redoubt's three pale-capped baskets read beside the musketeer, the Militia Muster's pale post caps as two knobs at
  the frame's top corners, the Cavalry Picket's straw bale as a pale block in the lean-to, the Levy Camp's barrel with
  its team band at the door. Smaller at phone scale: the Shield Barricade's lit rims and pale bank stones, the Levy
  Camp's lit and shadowed canvas, the Redoubt's course gradient, the Picket's lit beam.
- **The traps read apart now:** the Wolf Pits' pale stake points (the strongest), the Bear Snares' pale steel rings in
  the leaves, the Fougasse's pale cairn on its dark mound, the Powder Keg's dark keg with its pale band (the weakest:
  dark grey on the grey disc on the phone, clear on the desktop).
- **The Star Fort:** the bastions' tiers are lit toward the salient and up the courses and darker toward the gate and
  down the batter, and the cavalier is banded light to dark; it shows on both sizes, modest under the mounts.
- **The starters:** the Swivel Gun reads as bronze again (a warm barrel with two gold hoops; wave B read as steel). The
  Grapeshot Gun's lit cheek band is a faint lighter green under the strap at phone scale.
- **The nits:** Winterfall's corner cones are a darker slate under the snow (a small step at the far strip's size);
  the parrots are a clear dark green with near-black tips on the beige wall. The Star Fort Coast's cloud bellies only
  show a slightly scalloped lower edge in battle, and the grey belly still reads as a band: a small step, not the
  broken underside the nit asked for.
- **The contracts in battle:** every row shows the same moment of the same battle (the units, the hits, the
  Barricade's fall at f150, the Longbow Tower's crumble stages at f230-f300 on the same frames). The Keep's `m_base`
  frames match REVIEW's wave B capture (`m_base_*_now`) but for the Shield Barricade's box (about 1,650 px on each of
  f30-f130): the Keep is unchanged in job 2.

### Job 2: scores

Mine, wave B (the reviewer's job 4 column) -> job 2, in the reviewer's scale: battle on the phone and the desktop with
x2 crops, the boards above (`S/world-b/j2/scores/scores.py`). OUT and MOT keep his values: the line and the motion did
not change.

| Group | Item | Wave B (reviewer): SS MAT SHD OUT READ MOT (mean) | Job 2 (mean) | What moved, what holds it |
|---|---|---|---|---|
| Fort | Shield Barricade | 3.5 3.4 3.4 3.3 3.6 3.2 (3.40) | 3.6 3.5 3.5 3.3 3.6 3.2 (3.45) | starter wall; the lit rims part the pavises, the pale bank stones; small at phone scale |
| Fort | Longbow Tower | 3.4 3.4 3.4 3.4 3.6 3.2 (3.40) | 3.6 3.5 3.6 3.4 3.6 3.2 (3.48) | a lit top and front over a darker foot; the hoarding mostly behind the crew |
| Fort | Crossbow Keep | 3.5 3.4 3.4 3.4 3.5 3.2 (3.40) | 3.7 3.5 3.6 3.4 3.6 3.2 (3.50) | the machicolation crown, the lit and shadowed drum; still block joints |
| Fort | Levy Camp | 3.3 3.2 3.3 3.3 3.5 3.2 (3.30) | 3.5 3.4 3.5 3.3 3.6 3.2 (3.42) | the barrel at the door; the canvas split is soft |
| Fort | Gabion Wall | 3.4 3.3 3.3 3.3 3.4 3.0 (3.28) | 3.7 3.6 3.6 3.3 3.7 3.0 (3.48) | starter wall; pale earth tops under lit rims: the clearest step |
| Fort | Musket Redoubt | 3.3 3.2 3.2 3.4 3.4 3.2 (3.28) | 3.5 3.4 3.4 3.4 3.6 3.2 (3.42) | the pale-capped baskets; the mound much as wave B |
| Fort | Militia Muster | 3.1 3.0 3.0 3.2 3.3 3.2 (3.13) | 3.4 3.3 3.3 3.2 3.5 3.2 (3.32) | the pale post caps and the hoops; the canvas and frame as wave B |
| Fort | Cavalry Picket | 3.1 3.0 3.1 3.2 3.3 3.2 (3.15) | 3.4 3.3 3.3 3.2 3.5 3.2 (3.32) | the pale bale; the lit beam is thin |
| Fort | Wolf Pits | 3.1 3.1 3.1 3.2 3.1 3.0 (3.10) | 3.5 3.3 3.4 3.2 3.6 3.0 (3.33) | the pale stake points: the boldest of the four signs |
| Fort | Bear Snares | 3.1 3.1 3.1 3.2 3.1 3.0 (3.10) | 3.4 3.4 3.3 3.2 3.5 3.0 (3.30) | the steel rings, pale in the leaves |
| Fort | Powder Keg | 3.0 3.0 3.0 3.2 3.1 3.0 (3.05) | 3.4 3.3 3.2 3.2 3.5 3.0 (3.27) | the dark keg and its pale band; dark grey on grey on the phone |
| Fort | Fougasse | 3.0 3.0 3.0 3.2 3.1 3.0 (3.05) | 3.4 3.2 3.3 3.2 3.5 3.0 (3.27) | the pale cairn; it no longer reads like the keg |
| Base | Star Fort | 3.7 3.5 3.5 3.5 3.6 3.2 (3.50) | 3.7 3.6 3.7 3.5 3.7 3.2 (3.57) | the lit and shadowed bastions and cavalier, modest under the mounts; MOT |
| Turret | Swivel Gun | 3.5 3.3 3.5 3.5 3.5 3.4 (3.45) | 3.6 3.5 3.5 3.5 3.6 3.4 (3.52) | starter; bronze with gold hoops again |
| Turret | Grapeshot Gun | 3.5 3.4 3.5 3.5 3.6 3.4 (3.48) | 3.5 3.4 3.6 3.5 3.6 3.4 (3.50) | starter; the cheek's lit band is faint at 1x |
| Scene | Star Fort Coast (Gunpowder classic) | 3.5 3.3 3.3 3.3 3.5 3.2 (3.35) | 3.5 3.3 3.4 3.3 3.5 3.2 (3.37) | the bellies scallop a little; still a grey band |
| Scene | Castle Hills under Winterfall | 3.1 3.0 3.1 3.2 3.2 3.0 (3.10) | 3.2 3.1 3.2 3.2 3.3 3.0 (3.17) | the cones' slate apart from the snow; small |
| Scene | The birds (five scenes) | 3.5 3.2 3.2 3.3 3.6 3.6 (3.40) | 3.5 3.2 3.2 3.3 3.7 3.6 (3.42) | the parrots a clear dark green on the wall |

**Means.**
- The 12 forts: **3.22 -> 3.38** (the eight walls 3.29 -> 3.42, the four traps 3.08 -> 3.29); their four art columns
  (SS, MAT, SHD, READ) 3.23 -> 3.47. Every fort is at least 3.2 (the lowest: the Powder Keg and the Fougasse, 3.27).
- The wave's 32 items: **3.41 -> 3.47**; with the three scene notes, 35 items 3.39 -> 3.46. The bases and turrets
  3.54 -> 3.55.

**The target is not met by my count:** the forts at 3.38 against 3.45, and the wave 1.0 item-point short of 3.5. Where
the rest is:
- **The traps (3.29) carry most of it.** Each new sign reads, but a trap is a disc 40-60 device px wide whose MOT (3.0:
  the flag and the four trap frames) and OUT (3.2) are held by contract, so 3.45 needs its four art columns at about
  3.63; the clearest sign here (the Wolf Pits) gives 3.45 in them.
- **The Gunpowder camps (the Muster and the Picket, 3.32)** gained their new shapes, not a new mass: the canvas, the
  frame and the lean-to read as in wave B. A further pass would give them the Gabion Wall's kind of change, one large
  regular light shape over the whole fort (a pale canvas roof with a lit side; a pale thatch on the lean-to).
- **The other walls (3.42-3.50)** are near what the art columns give under the current OUT and MOT, as for wave A's
  decorations (the review's job 3).

The reviewer's re-check decides; my count was 0.10 above his on the forts in wave B, and I scored this pass against his
wave B column to keep that out.

### Job 2: milestones and commits

| Milestone | Commit | What |
|---|---|---|
| WIP backup | ff70a00 | the forts' light split and new shapes, the traps' signs, the Star Fort's split and the starters (scripts) |
| WIP backup | 965f6eb | the second pass: flat faces and blocks, the Star Fort's flat panels and banded cavalier, the nits (scripts) |
| S1-a | 76a6755 | the eight walls, towers and camps installed (HD and 1x sheets, portraits) |
| S1-b | c284bc5 | the four traps installed |
| S2-1 and S2-2 | 6b402b6 | the Star Fort, the Swivel Gun and the Grapeshot Gun installed |
| The nits | 913dcc7 | Winterfall's cones, the Star Fort Coast's clouds, the Treasure Cove parrots (three scenes installed) |
| The evidence and scores | (this commit) | the battle captures on the reviewer's scenarios and seeds, the scores, this report |
