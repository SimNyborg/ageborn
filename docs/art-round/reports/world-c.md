# Track WORLD-C report: the world of Industrial and Modern to the detail standard (world wave C)

- **Branch:** `world-c` in `S/wt-world-c`, from `main-ipy06f` 6cc3d56. **Look reference:** `AGEBORN_LOOK_REF=9183c2c`
  (renders check against `S/world-c/before`, a `git archive` export of 9183c2c).
- **Brief:** `docs/art-round/world-c.md`; rules in `docs/art-round/COMMON.md`.
- **Evidence** (not committed): `S/world-c/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Milestone 1** (the Industrial base, the Gatling Gun, the Mortar Pit, the Trench Parapet): installed, checks green,
  merged with `main-ipy06f` 3ebbf1e; for the reviewer. Its before/after captures run from `S/world-c/after_m1` (a copy
  of the tree at the milestone, so work can go on in the worktree).
- **The roll-out** is in the scripts: the rest of Industrial (`t5`: Boiler Mortar, Tesla Tower, Rivet Spitter, Steam
  Hammer; `f5`: the five forts), Modern (`mo1`: the Bunker, MG Nest, Flak Gun, Sandbag Bunker; `mo2`: the other four
  turrets and five forts), the six skins (`sk1`, with targeted fixes: the Copper Foundry's pill ashlar, the Rail Depot's
  and Clocktower Works' course stripes and quoins, the jungle and arctic formwork seams, the desert tower's render
  patches), the scenes (`sc1`). Queued in order through `S/world-c/tools/chain1.sh`-`chain3.sh`; none installed yet.
- **Shared files:** the skins' kits need `WC_KIT_KINDS` in `base_collapse.py` (the exact diff:
  `S/world-c/wc_kit_kinds.diff`, sent to the orchestrator for approval; renders test it from a snapshot overlay,
  `BC_NEW=... run.sh`, never in the worktree).
- **Tools (scratch, not committed):** `S/world-c/tools/run.sh <name> ITEM...` snapshots `art/blender` to
  `S/world-c/snap/<name>` and renders the items through `S/bin/blender_run.sh WORLD-C` with `wcb.py` (a copy of
  WORLD-A's `wbatch.py` with forts and kits: look checks against the live export, a failure per item recorded in
  `batch.json`, never installs); `wci.py` installs an item that passed (turret, base, skin, kit, fort with its card
  stills); `before.py` (the game-scale metrics of shipped sheets), `scene.py` (a base at game scale with turrets on
  its mounts), `vi.py` (an item before above after, x3), `teamframes.py`, `teammask.py` (where a frame's team went),
  `rulepix.py`, `gview.py`, `unitview.py`.
- **Locks held:** none between runs (Blender through `blender_run.sh WORLD-C`, one slot).

## Scope and order

1. Milestone 1 (to the reviewer before the roll-out): the Industrial base (the Foundry), the Gatling Gun, the Mortar
   Pit, the Trench Parapet (the Industrial starter wall: `wall('industrial', 'trench_parapet')` in
   `src/content/raw/industrial.ts`).
2. The rest of Industrial: Boiler Mortar, Tesla Tower, Rivet Spitter, Steam Hammer; Sniper Nest, Recruiting Depot,
   Tripwire Charge, Rail Barricade, Tesla Pylon.
3. Modern: the base (the Bunker), MG Nest, Flak Gun, Sandbag Bunker (the starter wall); then Howitzer, Searchlight
   Sniper, Anti-Tank Gun, Rocket Battery; Pillbox, Forward Base, Minefield, Rifle Depot, Wire Snare.
4. The six base skins (Copper Foundry, Rail Depot, Clocktower Works; Desert Bunker, Jungle Outpost, Arctic Radar
   Station) with their collapse kits and thumbnails.
5. The scene notes: the Modern skyline's depth bands, Desert Airbase's mesas, the gull-wing bird in Viaduct Gorge,
   Zeppelin Docks, Modern's classic, Desert Airbase and Monsoon River.

## Before: the shipped sheets at game scale (9183c2c)

`look2d.game_metrics` of the composed item (`S/world-c/tools/before.py`, `S/world-c/meas/before.json`): a turret's
mount with its idle head, a base's body with its flags, a fort's body with its crew front and flag (forts on their HD
sheet). Class floors (`look_world.FLOORS`): turrets flat <= 0.25, micro >= 3.85, edge >= 0.44, highlight >= 0.026;
bases 0.22 / 4.0 / 0.44 / 0.022; forts (HD) 0.30 / 3.4 / 0.45 / 0.06.

| Item | Class | Sheet (px) | Rest flat / micro / edge / highlight | Visible team % | Floors missed |
|---|---|---|---|---|---|
| industrial (Foundry) | base | 896 x 660 | 0.325 / 3.31 / 0.341 / 0.007 | 6.7 | 4 (orange 0.97 / 2.48) |
| gatling_gun | turret | 896 x 344 | 0.236 / 4.10 / 0.519 / 0.038 | 42.5 | 0 |
| mortar_pit | turret | 640 x 516 | 0.272 / 3.79 / 0.416 / 0.007 | 30.7 | 4 |
| boiler_mortar | turret | 512 x 672 | 0.260 / 3.75 / 0.433 / 0.027 | 36.6 | 3 |
| tesla_tower | turret | 448 x 428 | 0.200 / 4.63 / 0.541 / 0.035 | 42.1 | 0 |
| rivet_spitter | turret | 512 x 488 | 0.275 / 3.72 / 0.429 / 0.023 | 29.5 | 4 |
| steam_hammer | turret | 640 x 312 | 0.233 / 3.96 / 0.444 / 0.029 | 25.8 | 0 |
| trench_parapet (HD) | fort | 640 x 576 | 0.279 / 3.91 / 0.460 / 0.024 | 11.8 | 1 |
| sniper_nest (HD) | fort | 448 x 540 | 0.358 / 3.14 / 0.431 / 0.024 | 24.1 | 4 |
| recruiting_depot (HD) | fort | 384 x 704 | 0.231 / 4.32 / 0.548 / 0.050 | 12.7 | 1 |
| tripwire_charge (HD) | fort | 256 x 224 | 0.349 / 3.08 / 0.443 / 0.031 | 13.3 | 4 |
| rail_barricade (HD) | fort | 640 x 556 | 0.237 / 4.02 / 0.534 / 0.058 | 8.2 | 1 |
| tesla_pylon (HD) | fort | 384 x 532 | 0.258 / 3.62 / 0.538 / 0.063 | 15.3 | 0 |
| modern (Bunker) | base | 1024 x 588 | 0.396 / 2.71 / 0.298 / 0.005 | 6.4 | 4 (orange 0.00 / 1.01) |
| mg_nest | turret | 640 x 492 | 0.244 / 3.73 / 0.503 / 0.017 | 23.4 | 2 |
| flak_gun | turret | 1024 x 336 | 0.263 / 3.78 / 0.449 / 0.030 | 25.6 | 2 |
| howitzer | turret | 640 x 656 | 0.306 / 3.55 / 0.406 / 0.014 | 27.1 | 4 |
| searchlight_sniper | turret | 896 x 336 | 0.300 / 3.45 / 0.440 / 0.031 | 36.2 | 2 |
| anti_tank_gun | turret | 512 x 676 | 0.297 / 3.62 / 0.433 / 0.024 | 31.5 | 4 |
| rocket_battery | turret | 448 x 672 | 0.331 / 3.16 / 0.398 / 0.014 | 35.6 | 4 |
| sandbag_bunker (HD) | fort | 640 x 620 | 0.249 / 3.82 / 0.514 / 0.052 | 16.1 | 1 |
| pillbox (HD) | fort | 512 x 340 | 0.262 / 3.89 / 0.487 / 0.036 | 15.7 | 1 |
| forward_base (HD) | fort | 384 x 540 | 0.314 / 3.41 / 0.480 / 0.040 | 19.2 | 2 |
| minefield (HD) | fort | 320 x 256 | 0.488 / 1.95 / 0.304 / 0.024 | 14.8 | 4 |
| rifle_depot (HD) | fort | 384 x 488 | 0.364 / 2.89 / 0.419 / 0.035 | 18.3 | 4 |
| wire_snare (HD) | fort | 384 x 224 | 0.368 / 2.59 / 0.376 / 0.030 | 29.2 | 4 |
| copper_foundry | skin | 896 x 660 | 0.261 / 3.84 / 0.385 / 0.010 | 7.0 | 4 (orange 4.50 / 4.94) |
| rail_depot | skin | 1024 x 768 | 0.329 / 3.33 / 0.342 / 0.011 | 10.2 | 4 (orange 0.74 / 1.52) |
| clocktower_works | skin | 896 x 792 | 0.317 / 3.28 / 0.307 / 0.006 | 6.8 | 4 (orange 0.00 / 0.46) |
| desert_bunker | skin | 896 x 732 | 0.345 / 3.21 / 0.356 / 0.005 | 8.3 | 4 (orange 0.02 / 1.11) |
| jungle_outpost | skin | 1536 x 492 | 0.368 / 2.99 / 0.321 / 0.003 | 6.3 | 4 (orange 0.13 / 0.68) |
| arctic_radar_station | skin | 1024 x 696 | 0.411 / 2.61 / 0.286 / 0.005 | 9.6 | 4 (orange 0.40 / 0.80) |

The Industrial turrets are team-heavy (25-42% of the silhouette): their finish highlight stays at most 1.6 (COMMON
lesson 1), and every lift on a team surface is paid in team-dark (`look.team_part`), never by covering team.

## Milestone 1: the Foundry, the Gatling Gun, the Mortar Pit, the Trench Parapet

**The Foundry** (`base_industrial.py`; `IND_BASE_KINDS`, finish highlight 2.0, a lit top and a dark core shadow):
- the hall's face in brick tone groups: a darker dado (z 10-40) under a stone sill course and a lit upper wall, 23
  levels apart (the face's light split: lit above, a core shadow down the lower courses), lit pilasters at the
  corner and beside the gate bay; the shipped thin course lines every 10 lu (they read as stripes) are gone, and the
  dado stays a plain dark field (bricks proud of it, tried in pairs, read as a row of dashes);
- polychrome window heads: a cream-brick arch band over each arched window with a stone keystone, in place of the
  shipped pale lintel blocks (dashes); a corbelled brick band in two steps under the team sign;
- the team sign in two tones (team-dark bands along its top and foot) with two cream cogs, in place of a row of
  small cream plates (dots); the tower cap and the crane's girder band in two tones;
- the clock tower stands in two turret boxes: calm, not plain (wave B's S2-2): recessed brick panels about 9 levels
  under its own brick between the string courses, no lines and no stone dashes (the shipped quoins read as a row of
  pale studs);
- the gate: a stone keystone, iron strap hinges and brass ring pulls; the chimney's crown corbelled in two steps with
  a sooty top course; the crumble stages' rubble as broken brickwork (angular lumps and loose bricks) in place of
  round stones;
- the brick, slate and stone take no material kind (at 1.025 px/lu drawn 1.79x a fine breakup turns to grain); the
  iron, brass, copper, timber and sacks take theirs. The window glow, the furnace light and the copper bands (the
  orange-reading parts) are unchanged.

**The Gatling Gun and the Mortar Pit** (`turrets_industrial.py`, the shared `kit_wc.works_plinth_wc`):
- the works plinth a value step below the head (wave B's S2-1): the brick footing in long courses whose joints are
  soft value steps (a darker brick, not pale mortar lines), the riveted cap plate in team-dark (its team area kept,
  a step under the head's lit team), the hazard-striped near edge its one bright coping, the team sign with a cream
  cog;
- Gatling Gun: the receiver in two tones (team-dark bands at its breech and muzzle ends, the drum in team-dark), the
  hopper's lid band in team-dark, a bright steel band at the barrel cluster's muzzle and a copper band at its middle
  (the business end reads at game scale), brass trunnion bolts, the two-tone pennant (`kit_wa.pennant`);
- Mortar Pit: the tube slimmer (the shipped tube was as wide as it was long and read as a tyre), in a lighter iron
  than the pit's dark khaki behind it, with a reinforcing ring and a bright steel lip round the dark bore (the
  muzzle anchor unchanged); the sandbag ring's top row opened in front of the tube so the tube and its bipod show
  from the side; the bags in two tones (a lit top row over a darker lower row) with tied ends; the team tarp moved
  onto the left front bags (a little larger, so no frame loses team) and bound with team-dark lashings; the crate
  with iron corner straps and a two-tone lid, brass shell fuses.
- Both are team-heavy (31-43% of the silhouette): the finish highlight 1.5 (COMMON lesson 1), every lift on a team
  surface paid in team-dark, never by covering team (a riveted foot flange on the gatling's pedestal covered the cap
  plate's team and cost the mount frame 2.3 points: removed).

**The Trench Parapet** (`forts_industrial.py`, the Industrial starter wall: `wall('industrial', 'trench_parapet')`):
the sandbags in three tones (the top course a lit khaki, the middle khaki, the foot row darker) with tied ends; the
corrugated sheets in two tones (lit ridges over dark valleys; the team sheet's valleys in team-dark, its team area
kept); a dark iron loophole plate with a slit in the top course (a new shape, dark on the light bags); stones bedded
in the earth bank; iron eyes on the wire pickets; the flag's team-dark hem (`kit_wa.banner_hems`); finish highlight
1.6.

**Checks** (all green; `look_world.py` on the installed sheets against 9183c2c, `S/world-c/meas/m1_lookworld.json`;
team: the worst frame's drop and the composed item's visible share, new / shipped):

| Item | Sheet px | Worst team drop | Visible team % | Colour | Game-scale rest: flat / micro / edge / highlight (shipped) | Floors missed |
|---|---|---|---|---|---|---|
| Foundry (base, 1x) | 0.896 | 0.00 | 7.03 / 6.70 | orange 0.94 / 2.37 (0.97 / 2.48) | 0.279 / 3.41 / 0.420 / 0.019 (0.325 / 3.31 / 0.341 / 0.007) | 4 of 4 (as live) |
| Gatling Gun | 0.942 | 0.00 | 43.21 / 42.49 | rule 5.2% | 0.111 / 5.00 / 0.585 / 0.057 (0.236 / 4.10 / 0.519 / 0.038) | none |
| Mortar Pit | 0.944 | 0.23 | 31.73 / 30.66 | rule 0.2% | 0.130 / 4.62 / 0.497 / 0.026 (0.272 / 3.79 / 0.416 / 0.007) | none |
| Trench Parapet (HD; 1x) | 0.844; 0.877 | 0.07; 0.24 | 12.09 / 11.78 | no frame worse | 0.125 / 5.25 / 0.582 / 0.055 (0.279 / 3.91 / 0.460 / 0.024) | highlight |

Sheet bytes: the Foundry 50.0 -> 77.2 KB (the Bronze base, live, is 78.5 KB), the Gatling Gun 51.0 -> 62.4 KB, the
Mortar Pit 49.4 -> 62.5 KB, the Trench Parapet's HD sheet 37.9 -> 49.6 KB. Tests after merging `main-ipy06f` 3ebbf1e:
`tests/integrity` and `src/visuals/test` 60 files, 3927 passed (1 skipped); `npm run typecheck` and `npm run lint`
clean.

The Foundry sits under the base floors as the Stone base and the Keep do (COMMON lesson 6): its brick reads in
broad tone groups with no fine breakup, so micro stays low; edge and highlight rose. The reviewer judges it by the
rubric.

Look-dev runs `S/world-c/render/t1`-`t4`, `b1`-`b3`; boards in `S/world-c/boards/` (`v<N>_<item>.png`: before above
after at game scale x3; `b3_base_tur.png`, `b3_x3_hall.png`, `b3_x3_top.png`, `b3_crumble.png`).

## The roll-out: the rest of Industrial, Modern (in progress)

Every turret and fort of the two ages in the scripts at the detail standard (each item's design note sits above its
build in the script). The first renders lost team share where thin team zones met v4's wider, darker line (COMMON
lesson 2), as milestone 1's had; the fixes, item by item:

- **The works plinth** (every Industrial turret): `works_plinth_wc(sign_big=True, sign_s=0.7)`, the team sign 10%
  larger with the shipped cog size (the bigger cog of milestone 1 covered team).
- **Tesla Tower:** the coil's turns copper and team with no line between them, its two team bands a little taller:
  in the destroyed frames the head lies on its side and v4's line along the many thin turns cost 2.4 points of team
  (the lost pixels sit along the turns' edges). The Steam Hammer's team band and the ram's team stripe a little taller
  for the same reason.
- **Rivet Spitter:** an iron lip round the copper hopper's mouth (the colour rule was at 10.1%, over its 10% by a
  tenth); the pressure gauge on the cylinder (a cream face that reads) stays.
- **Sniper Nest:** a steel frame round the slit covered 2 points of the front frames' team: dropped; the plates a
  little larger, the team plate in the rubble too.
- **Tripwire Charge:** the hazard board smaller and lower on the stake (it hid the marker pennant's foot), the team
  sack at the stake's foot a little larger.
- **MG Nest:** the gun's team plate a little larger (an idle frame was 0.5 points short).

| Run | Items | Result |
|---|---|---|
| t5, f5 | the four turrets; the five forts | Recruiting Depot, Rail Barricade, Tesla Pylon pass (installed) |
| t6 | the six that failed | Boiler Mortar and Rivet Spitter pass (installed) |
| t7 | Tesla Tower, Steam Hammer, Sniper Nest, Tripwire Charge | queued |
| mo1 | the Bunker, MG Nest, Flak Gun, Sandbag Bunker | Flak Gun and Sandbag Bunker pass (installed); the Bunker passes (re-rendered with softer rain stains: short wide stains in a row read as drops) |
| mo2 | the other Modern turrets and forts, the MG Nest, the Bunker | queued |

## Scores (rubric 1-5: SS, MAT, SHD, OUT, READ, MOT)

Before = 9183c2c, after = this branch. Milestone 1 is scored at game scale on my own boards (the item composed on
its mount or base at the game's 1.025 / 1.23 px per lu, x3 crops, every clip and the crumble stages:
`S/world-c/boards/b3_*.png`, `v2_gatling.png`, `v4_mortar.png`, `v4_trench.png`). The battle captures on the
phone and the desktop (`tools/art/scenarios/wc-world.json`, `in_*`) follow, and the scores are checked against them.
MOT is unchanged where the item's motion did not change.

| Group | Item | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | Note |
|---|---|---|---|---|
| Base | Foundry | 2.8 2.6 2.6 3.4 3.4 3.2 (3.00) | 3.6 3.4 3.6 3.6 3.7 3.2 (3.52) | held to 3.8 in spirit; see below |
| Turret | Gatling Gun | 3.2 3.0 3.0 3.4 3.4 3.4 (3.23) | 3.8 3.6 3.6 3.6 3.8 3.4 (3.63) | starter |
| Turret | Mortar Pit | 2.8 2.6 2.8 3.2 2.8 3.2 (2.90) | 3.6 3.5 3.6 3.5 3.7 3.2 (3.52) | starter |
| Fort | Trench Parapet | 2.8 2.6 2.8 3.2 3.2 3.0 (2.93) | 3.4 3.4 3.4 3.4 3.4 3.0 (3.33) | starter wall |

Milestone 1: mean 3.02 before, 3.50 after; no item under 3 in SS, MAT, SHD, OUT or READ. What holds the Foundry and
the starter turrets under 3.8: the Foundry's brick reads in broad tone groups with no fine breakup and its turret
boxes are calm (wave A's rule), so on Home and in Customize the empty base is quieter than the Keep's ashlar; the
Mortar Pit's crew figure is the shipped one (a large soft shape that the pit's new detail sits around); the Trench
Parapet's shapes are small at 1x (the loophole plate and the bank stones read only at x2).

## Milestones and commits

| Milestone | Commit | What |
|---|---|---|
| WIP backup | e785885, 396775b | milestone 1 in look-dev; the roll-out in the scripts; the scenarios |
| Merge | d2151d6 | `main-ipy06f` 3ebbf1e into `world-c` |
| WIP backup | cfca476 | the six skins' opt-ins and targeted fixes, the scenes in the scripts |
| Milestone 1 | e749a04 | the Foundry, the Gatling Gun, the Mortar Pit and the Trench Parapet installed, for the review |
| WIP backup | b825030 | the roll-out's team fixes in the scripts |

## Notes

- **A `Face` before its part.** `F.Face(rig, joint, [geo])` reads the geometry's bmesh; `rig.part` consumes it, so a
  Face built after the part segfaults Blender (my first base render, b1). Build the Face first, as the turret signs
  do.
