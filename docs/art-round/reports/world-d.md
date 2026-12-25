# Track WORLD-D report: the world of Future and Cosmic to the detail standard (world wave D, the last world wave)

- **Branch:** `world-d` in `S/wt-world-d`, from `main-ipy06f` 8eb24f8. **Look reference:** `AGEBORN_LOOK_REF=19bc466`
  (renders check against `S/world-d/before`, a `git archive` export of 19bc466, the live game since 2026-12-15).
- **Brief:** `docs/art-round/world-d.md`; rules in `docs/art-round/COMMON.md` (section 3 since 56d9c7c: heavy jobs
  through `S/bin/heavy.sh WORLD-D`).
- **Evidence** (not committed): `S/world-d/` (`S` = `/tmp/claude-0/s/448263306536/scratchpad`).

## State (read this first after a restart)

- **Job 5 (2026-12-22): item 55's batch B3, the 24 backdrops composed by hand, age by age.** All eight ages are
  committed, each checked from its board, its battle captures and the tests. The job also removes the sun's rays,
  lowers the haze, makes the flocks follow a phone's view, and draws the seam's haze only between two different looks.
  Every scene's last version is captured at game scale. See "Job 5" at the end of this report: the boards, each age's
  changes, captures, scores and commits.
- **Job 4 (2026-12-22): waves B and C's seven traps got the bolder 1x read.** The work is inside the shipped boxes,
  checked against `main-ipy06f`, with phone and desktop captures. See "Job 4" at the end of this report.
- **Job 3 (2026-12-22), the follow-ups from REVIEW job 7:** the collapse kits, the two bases, the three traps at 1x and
  the Chrono Rift ground. Each is done and committed, and the evidence is recorded: see "Job 3" at the end of this
  report. The look reference for job 3 is the release candidate 35372c9 (`S/world-d/rc`).
- **Status:** every item of the brief installed and committed: milestone 1 (3d41b03, sent to the reviewer), the
  roll-out (bd56e0a), the forts' game-scale pass (2db0c40), the four other scenes' second pass (9546867, c410b12,
  2bbff6a), the Basalt Moon's mesas (a866e59), the report (8ce56ac); after the orchestrator's OK of the two shared-tool
  diffs and the strings: the two strings in their own commit (9d4119d), the merge of `main-ipy06f` 98481c4 (61070f1),
  then the six skins' collapse kits, the `glass_shard` fix and the one thumbnail atlas rebuild (2df850e); the final
  checks in the last commit. The evidence (before 19bc466 vs after c410b12 / a866e59) and the
  scores are below.
- **Scripts:** `art/blender/world/kit_wd.py` (wave D's helpers), `base_future.py`, `base_cosmic.py`,
  `turrets_future.py` (`hover_pad_wd`), `turrets_cosmic.py` (`pad_wd`), `forts_future.py`, `forts_cosmic.py`,
  `base_skins_future.py`, `base_skins_cosmic.py`, `scenes/future.py` (Spire City re-composed), `scenes/cosmic.py`
  (the Basalt Moon in place of the crystal field); each opted-in item's design note sits above its build.
- **Shared tools (the orchestrator's OK, 2026-12-15):** `base_collapse.py`: `WD_KIT_KINDS` (the Future and Cosmic
  skins' kits' material kinds, as WB/WC) and the Bio-Dome kit's shard renamed `dome_glass_shard` (it shadowed Midnight
  Neon's `glass_shard`); `base_thumbs.py`: the skins' HD sheets are not models. Diffs and proofs in
  `S/world-d/diffs/` (`wd_kit_kinds.diff` + `.proof.txt`, `wd_kit_kinds_final.diff`, `glass_shard_rename.proof.txt`,
  `base_thumbs_hd.diff` + `.proof.txt`). `docs/requests/world-d-strings.md`: made, see its resolution.
- **Tools (scratch, not committed):** `S/world-d/tools/`:
  - `wdrun.sh <name> ITEM...` snapshots `art/blender` (with `OVL="world/x.py=/abs/y.py"` overlays), renders with
    `wdb.py` (WORLD-C's `wcb.py`: look checks against the 19bc466 export, a failure per item in `batch.json`, never
    installs) through `blender_run.sh WORLD-D` into `S/world-d/render/<name>`;
  - `wdi.py <render dir> ITEM...` installs items that passed: the 1x pair, then the HD pair as
    `render_world.install` does (`look_world.check_hd`, `render_hd.install_hd`); forts with their card stills;
  - `wdview.py base|turret|fort OUT.png ...` the items at game scale (1.83 device px per lu, as the GPU samples
    them) on a battle-like background: a base with turrets on its mounts, turrets, forts by stage; sources `before`,
    `now`, `R:<render dir>`;
  - `before.py <tree> <rel json>...` game-scale metrics (`S/world-d/meas/before.json`: every Future and Cosmic sheet
    as shipped).
  ITEM: `base:<age>`, `turret:<age>:<slug>`, `fort:<age>:<slug>`, `skin:<age>:<skin>`, `kit:<age>`,
  `skinkit:<skin>`.
- **Locks held:** none between runs (Blender through `blender_run.sh WORLD-D`, one slot).

## Before: the shipped sheets at game scale (19bc466)

`look2d.game_metrics` of the composed item (`S/world-d/tools/before.py`, `S/world-d/meas/before.json`): rest flat /
micro / edge / highlight, the visible team share, the class floors missed (turrets 0.25 / 3.85 / 0.44 / 0.026; bases
0.22 / 4.0 / 0.44 / 0.022; forts on their HD sheet 0.30 / 3.4 / 0.45 / 0.06).

| Item | Class | Sheet (px) | KB | Rest flat / micro / edge / highlight | Visible team % | Floors missed |
|---|---|---|---|---|---|---|
| future (Spire) | base | 896 x 584 | 41.5 | 0.369 / 2.58 / 0.384 / 0.019 | 11.7 | 4 (orange 0 / 0) |
| pulse_laser | turret | 448 x 512 | 36.1 | 0.256 / 3.43 / 0.453 / 0.029 | 24.5 | 2 |
| arc_coil | turret | 512 x 380 | 34.5 | 0.325 / 2.95 / 0.423 / 0.015 | 10.8 | 4 |
| plasma_mortar | turret | 768 x 308 | 35.3 | 0.292 / 3.28 / 0.429 / 0.020 | 17.7 | 4 |
| gravity_well | turret | 448 x 528 | 39.7 | 0.259 / 3.67 / 0.427 / 0.019 | 17.0 | 4 |
| cryo_pod | turret | 384 x 572 | 38.3 | 0.249 / 3.52 / 0.463 / 0.030 | 36.4 | 1 |
| tractor_beam | turret | 512 x 500 | 38.8 | 0.298 / 3.42 / 0.376 / 0.017 | 42.4 | 4 |
| hardlight_barrier (HD) | fort | 1024 x 508 | 39.6 | 0.428 / 2.61 / 0.390 / 0.038 | 14.0 | 4 |
| sentry_pylon (HD) | fort | 512 x 364 | 21.1 | 0.350 / 2.81 / 0.467 / 0.075 | 14.7 | 2 |
| clone_bay (HD) | fort | 896 x 312 | 25.1 | 0.416 / 2.46 / 0.383 / 0.062 | 15.0 | 3 |
| grav_mire (HD) | fort | 384 x 120 | 5.5 | 0.310 / 3.08 / 0.446 / 0.080 | 16.2 | 3 |
| skyguard_pylon (HD) | fort | 448 x 504 | 23.2 | 0.345 / 2.87 / 0.459 / 0.058 | 17.0 | 3 |
| mech_bay (HD) | fort | 448 x 644 | 28.8 | 0.359 / 2.86 / 0.424 / 0.055 | 14.1 | 4 |
| cosmic (Star Ark) | base | 896 x 572 | 46.7 | 0.405 / 2.58 / 0.362 / 0.015 | 26.4 | 4 (orange 0 / 0) |
| ion_turret | turret | 896 x 304 | 39.2 | 0.261 / 3.50 / 0.446 / 0.024 | 29.9 | 3 |
| starburst_gun | turret | 640 x 448 | 39.3 | 0.295 / 3.45 / 0.428 / 0.016 | 28.4 | 4 |
| shard_spitter | turret | 448 x 612 | 40.9 | 0.295 / 3.34 / 0.446 / 0.018 | 33.4 | 3 |
| starfall_battery | turret | 896 x 328 | 48.6 | 0.274 / 3.41 / 0.462 / 0.020 | 30.9 | 3 |
| tachyon_lance | turret | 512 x 696 | 50.7 | 0.287 / 3.34 / 0.435 / 0.019 | 27.2 | 4 |
| event_horizon | turret | 896 x 284 | 42.4 | 0.269 / 3.59 / 0.472 / 0.022 | 32.3 | 3 |
| void_rampart (HD) | fort | 640 x 688 | 36.4 | 0.340 / 2.96 / 0.388 / 0.039 | 24.4 | 4 |
| ion_spire (HD) | fort | 384 x 524 | 22.0 | 0.353 / 2.96 / 0.383 / 0.049 | 21.1 | 4 |
| warp_barracks (HD) | fort | 512 x 628 | 32.2 | 0.340 / 3.10 / 0.416 / 0.050 | 21.0 | 4 |
| void_mine (HD) | fort | 320 x 148 | 6.1 | 0.380 / 2.76 / 0.376 / 0.043 | 15.4 | 4 |
| star_bulwark (HD) | fort | 768 x 408 | 33.0 | 0.313 / 3.09 / 0.424 / 0.061 | 23.5 | 3 |
| stardust_snare (HD) | fort | 192 x 260 | 7.1 | 0.324 / 2.81 / 0.441 / 0.050 | 19.2 | 4 |
| midnight_neon | skin | 640 x 844 | 45.5 | 0.305 / 3.13 / 0.400 / 0.037 | 12.4 | 3 (orange 0 / 0) |
| crystal_spire | skin | 640 x 924 | 54.6 | 0.455 / 2.21 / 0.307 / 0.010 | 11.7 | 4 (orange 0 / 0) |
| bio_dome_arcology | skin | 896 x 668 | 48.4 | 0.184 / 4.21 / 0.497 / 0.015 | 11.3 | 1 (orange 0 / 0) |
| nebula_ark | skin | 896 x 824 | 58.0 | 0.378 / 2.71 / 0.362 / 0.017 | 25.1 | 4 (orange 0 / 0) |
| asteroid_citadel | skin | 896 x 872 | 58.1 | 0.430 / 2.46 / 0.310 / 0.006 | 25.8 | 4 (orange 0 / 0) |
| solar_sail_ark | skin | 896 x 1000 | 56.9 | 0.384 / 2.63 / 0.361 / 0.012 | 25.4 | 4 (orange 0.54 / 0.40) |

What the live sheets show at game scale (`S/world-d/boards/v0_*.png`): the Future base is a flat grey cone ringed by
three mint neon bands with vertical mint light strips, a big magenta glow orb at the gate and glow rings under the
mount discs; the Future turrets stand on hex decks with six mint running lights and a mint hover gap, and their heads
carry constant glows (the Pulse Laser's magenta coils and lens, the Arc Coil's 9 lu mint orb). The Hardlight Barrier
is one flat mint glow slab. The Cosmic base is a stacked rocket with rows of white beads (they read as stitching) and
mint light strips; the Cosmic scenes and props lean on the stock purple crystal look. These are the AI tells the brief
names (T-R5 decorative glow, the stock sci-fi look), and the forts' white parts carry thick grey halos (the v3 line
on a light fill).

## Milestone 1: the Spire, the Pulse Laser, the Arc Coil, the Hardlight Barrier

The approach for both ages (each item's design note sits above its build in the script; the shared helpers are in
`kit_wd.py`):

- **Glow only where the fiction needs it (T-R5, ART-8).** Constant glows become materials: neon rings and seams become
  charcoal collars and panel joints, running lights become dark studs or go, glowing coils become anodized metal,
  glowing orbs become steel, ceramic or glass. What stays lit is small and in the age's one light colour (mint): a
  lamp, a lit window, a robot eye, a weapon's lens. The code's base lights (meta `lightsLu`, which the runtime tints
  mint) now come from lamps modelled at those points. Event glow (a shot's charge, a flash, the heat of a coil after
  the shot, damage fire, a trap springing) stays in the clips that show the event.
- **Turned forms with a lit side and a shadow side.** The game's toon light has no side component, so a round form is
  lit the same on both limbs. The Spire's cladding (`kit_wd.lathe_panels`) paints the turn: each panel takes a tone
  group from its place across the form on the screen (`screen_u`, `turned_group`): lit at the upper left, a mid
  front, a shadow side, about 20 levels apart in fill, each group in two close tones in a seeded order. The panels are
  plain cel parts (with the lifts, each panel caught its own lit top and dark foot and the spire read as tiles: look-dev
  run `m1a`), cut 0.5 lu apart over a core a step darker, so the joints are soft value steps, not lines.
- **Plinths a value step below the head (wave B's S2-1).** The Future hover plinth (`hover_pad_wd`) keeps its footprint
  and top: a charcoal hex foot, the hover gap a dark recess (it glowed), the deck in a shadow ceramic under a lit coping,
  the team hex top with a team-dark inner hex, no running lights, the two-tone pennant (`kit_wa.pennant`). The Cosmic
  star plinth (`turrets_cosmic.pad_wd`) does the same on a dark lavender deck under the violet heads.
- **Calm, not plain, in the turret boxes.** On the Spire the boxes (45 lu to either side of a mount, 75 lu up) keep
  the panels' tone groups in their first tone only; the windows, emblems and lamps sit outside them, on the spire's
  left; the mount decks are one shadow ceramic with a team rim.

The four items, as installed (look-dev runs `m1a` to `m1c`, the Spire's second pass in `r3` and `r5`; checks against
the 19bc466 sheets, all passed; the HD pairs installed with them, `worldHdSheets.gen.ts` regenerated):

| Item | Sheet px vs shipped | Visible team % (shipped) | Rest flat / micro / edge / highlight (shipped) | 1x / HD KB |
|---|---|---|---|---|
| future (Spire) | 0.969 | 12.9 (11.7) | 0.330 / 2.89 / 0.373 / 0.016 (0.369 / 2.58 / 0.384 / 0.019) | 49.3 / 128.1 |
| pulse_laser | 1.016 | 26.1 (24.5) | 0.109 / 4.83 / 0.575 / 0.056 (0.256 / 3.43 / 0.453 / 0.029) | 48.6 / 130.9 |
| arc_coil | 0.963 | 20.2 (10.8) | 0.114 / 4.73 / 0.555 / 0.043 (0.325 / 2.95 / 0.423 / 0.015) | 42.9 / 114.0 |
| hardlight_barrier | 0.904 | 16.9 (14.6) | 0.261 / 3.36 / 0.464 / 0.041 (0.335 / 3.36 / 0.405 / 0.026) | 18.6 / 40.7 |

- **The Spire** (`base_future.py`): a turned ceramic tower in four drums, each clad in large panels in three tone
  groups (lit left, mid front, shadow right) over a core a step darker; two charcoal plinth steps under a lit coping
  (the plinth's one bright edge); three charcoal structural collars where the neon rings were, each with one small
  mint lamp at the code's light point; the team as two tall panels on the left front (team with a team-dark header,
  a pale hex emblem on each), both outside the turret boxes; ceramic fins with charcoal leading edges; three lit and
  three dark window slits; the gate's reactor beacon (a charcoal pedestal, the team collar, a ceramic dome on gunmetal
  arms, the gate light's lens) in place of the magenta glow orb; pale hazard chevrons on the plinth's face; the mount
  decks one shadow ceramic with a team rim. Damage as shipped (cracks, energy fire), the lamps go dark at stages 2
  and 3. Second pass (`r3`): the clean ceramic read as one material at game scale, so the lowest drum carries the
  gate (a charcoal frame round two ceramic leaves with a dark seam and panel lines, a team-dark lintel under a team
  strip, two steps) and a service riser climbs the left front (two gunmetal pipes in charcoal brackets). The team
  panels are 32 and 30 degrees wide: the skins' contract (`cosmetics.bases.test.ts`) holds each skin model's body team
  share to at least the standard base's minus 3 points, and Bio-Dome Arcology's is 6.4 (the Spire's body share is 8.45
  at crumble 0, shipped 7.83).
- **The Pulse Laser** (`turrets_future.py`): the pod in ceramic held under 0.86 so its lit top and core shadow show, a
  charcoal spine over its crown, the team side panel in two tones with the pale hex, a heat sink of dark fins at the
  back, the magenta coils anodized (cel, no glow), a steel lip at the muzzle, one mint status lamp; the lens a dark
  violet glass. On `hover_pad_wd`.
- **The Arc Coil**: the stacked rings ceramic with dark insulator studs, the middle ring team with a team-dark stripe,
  the 9 lu mint orb a polished steel capacitor terminal with a charcoal equator and a 3 lu mint window (its one
  light); the rings' heat glow and the arcs stay the shot's.
- **The Hardlight Barrier** (`forts_future.py`): the hardlight is the wall's material, so it stays light, but built:
  six panes in three tones (the near pane with a glint) between thin gunmetal mullions, a pale coping, four flat
  chevrons; ceramic posts with a charcoal rail, a mint lens each (the projectors), team caps over team-dark collars,
  the team-dark plate with the pale hex on the near post; cracks at stage 1, jagged panes at stage 2, the shards fall
  left of the team rubble.
- **Also installed with milestone 1, from the roll-out** (they passed, same approach; see the next section): the
  Plasma Mortar, Gravity Well, Cryo Pod and Tractor Beam; the Sentry Pylon, Clone Bay, Skyguard Pylon and Mech Bay;
  the Ion Turret, Starburst Gun, Starfall Battery, Tachyon Lance, Shard Spitter and Event Horizon; the Void Rampart,
  Ion Spire, Warp Barracks and Star Bulwark.

## The roll-out: the rest of Future, Cosmic

The same approach item by item (each design note sits above its build). What differs:

- **The Future turrets** stand on `hover_pad_wd` (a charcoal hex foot, the hover gap a dark recess, a shadow-ceramic
  deck under a lit coping, the team hex top with a team-dark inner hex, the two-tone pennant). The Tractor Beam's
  constant magenta coil is anodized and its emitter a small mint lens; the idle pulse ring stays (the beam's own
  rhythm). The Plasma Mortar's and the Tractor Beam's pads carry a wider team top (their armed frames lost team share
  to the darker decks).
- **The Future forts:** the Sentry and Skyguard Pylons and the Mech Bay lose their mint light strips for light-split
  ceramic, charcoal rails and one lamp where the code's light glows; the Clone Bay keeps its clone vats lit (the camp's
  one light) behind a dark-glass window, a taller team band (the clone tank in front of it cost a point of team share);
  the Grav Mire's well is a dark recess with a mint ring at the armed frame only, pale fins that stand when it is
  armed (a ring of pale teeth: the sign by shape), and its team in a lower, longer pennant with a team-dark tip (the
  armed frame lost team share to the dark recess; a team ring round the well stretched every team frame's trimmed box
  and grew the sheet 17-40%, a bigger pennant 12%).
- **The Star Ark** (`base_cosmic.py`): the twenty small glowing viewports that read as rows of beads are two window
  strips on the team bands' left (dark glass in star-white frames with mullions, one pane of each lit in the age's
  mint white) and one round port on the armour band between them (round ports in pairs read as eyes: run r5); the
  violet hull and the star-white armour bands in large plain cel panels in three tone groups (lifted, they read as rows
  of tiles: run r2); the mint light strips, the engine glow, the landing ring's glow and the ramp lights are gone; the
  nose's oval cockpit pane (it read as an eye) is a dark visor band with one lit strip where the code's light glows;
  the beacon on a short mast over the nose (the shipped halo set the base's height band, which the skin models'
  contract measures: without it two skins stood 6-7% taller than the base); the two team bands 4 lu shorter than
  shipped (with the beads gone they showed 2.4 points more team, and the contract holds each skin model to at least the
  base's body team share minus 3 points).
- **The Cosmic turrets** stand on `pad_wd` (a dark lavender star deck under a star-white coping, the team ring with a
  team-dark inner ring, a star emblem); their constant glows are cel materials (the Ion Turret's coils, the Shard
  Spitter's crystals, the Event Horizon's rim), and each keeps one small light where the fiction needs one.
- **The Void Rampart** (the Cosmic starter wall): the five lilac crystal monoliths were the stock purple crystal look,
  and hewn obelisks with pyramid caps still read as crystals (run r2); it is now an engineered rampart of five
  void-metal armour plates, dark joints between them, the team facings with team-dark bands, a lit coping on the
  plinth's lane edge. Its plates' crowns are cut on a slope that falls away from the middle plate's gable, each under a
  thin star-white coping (the forts' game-scale pass below: flat cap blocks on the plates read as white mushroom caps).
- **The Cosmic forts:** the Ion Spire's lilac crystal emitter is a faceted void-glass emitter under a star collar; the
  Warp Barracks' lamps are small and on the pylons; the Star Bulwark's plates take the light split and lose the mint
  seams; the Void Mine (a dark sea mine with five pale studs: its horns read by shape) and the Stardust Snare (pale
  petals that open when armed) keep their event glow for the armed and sprung frames only, and carry their team, like
  the Grav Mire, in a lower pennant inside the box their team parts already span (the traps' sheets have no room).

### The forts' game-scale pass (after the roll-out)

At x3 game scale (`S/world-d/boards/g2/`, the reviewer's scale for forts) three forts still read as their shipped
silhouettes, so their shapes changed (the others' new shapes read: the Clone Bay's tank, the Sentry Pylon's armour
plate, the traps' signs):
- **The Void Rampart:** the sloped crowns and copings above (run `f1`).
- **The Mech Bay:** the shipped dome roof with a pale crane boom over it read as a flat-iron and its handle (before and
  after the roll-out). The roof is a barrel vault (the hangar's own shape) with a team-dark gutter on its front eave;
  the crane a dark jib crane on the plinth at the hangar's left end, its jib reaching past the hangar's end (inside
  the forts' width rule: a jib clear of the plinth made the fort 6.5 lu wider, run `f3`) with the counterweight over
  the roof, the cable and a hook block with a lit steel hook; the team roof band 0.8 lu deeper (the crane's mast on
  the sky cost the visible team share 0.4 points). Run `f4`.
- **The Skyguard Pylon:** its radar dish, seen edge-on, read as a grey lump behind the mast; it is larger (19 lu) and
  turned to the sky, a pale lens with a dark rim and the feed horn on a dark stalk (a concave bowl turned to the camera
  rendered dark in the toon light, run `f2`), and a second team band on the mast under the head keeps the team share.
  Run `f3`.

| Fort | Sheet px vs shipped (1x / HD) | Visible team, 1x (shipped) |
|---|---|---|
| Void Rampart | 0.898 / 0.904 | 31.1% (26.3%) |
| Mech Bay | 0.849 / 0.894 | 17.1% (14.8%) |
| Skyguard Pylon | 0.839 / 0.884 | 22.1% (17.4%) |

## The scenes (T-R3)

- **Future classic, Spire City** (`scenes/future.py`): the white megacity behind the white robots is now a city of
  slate glass and white frames, a value step darker than the robots. The far strip in three rows with value steps (the
  back row hazed and tall, the middle row slate glass with white corner fins, the front row dark glass and low), each
  tower with its own crown (a white halo ring, a white dome, a roof garden behind a white parapet, a roof box, or
  none), window bands on some; a park and a river mouth break the rows; three white sky bridges; the canal with a dark
  quay in place of its glowing edge; the sky arch off-centre over the canal without its glowing seam; three needle
  spires of different builds (a crown band, balcony rings, buttress fins) with aviation beacons; one still hover
  platform. The back strip: an uneven hazed skyline and one great twisted tower (thin turned slabs) on the right. The
  mid strip: a slate plaza on a dark quay with a railing and a stair that breaks the edge, a tall tree in a round
  planter in the foreground (off-centre left), the monorail on charcoal pylons at uneven spacing, one dark-glass dome,
  the transit vault in dark glass on white ribs, a slim dark tower block, two street lamps of different builds. Every
  mint and magenta glow seam, ring, edge and holo pillar is gone; light comes from windows, lamps and beacons.
- **Cosmic classic, the Basalt Moon** (`scenes/cosmic.py`, in place of the crystal field): a moon whose lava cooled
  into six-sided columns. The far strip: a columnar mesa (a flat-topped mass on a plan of zigzag corners, so its cliffs
  read as lit and shaded column faces, a lit cap rock, a scree skirt) as the off-centre landmark with a lower stepped
  mesa beside it, a smaller mesa carrying the comms dish, a broken stepped outcrop on the right, toppled columns, two
  cryo-geyser vents (frost cones with dark mouths; their vapour plumes are ambient emitters: vapour, not light), one
  glass dome with a landing ring, craters of different sizes on a plain whose swells break at a rift. The back strip:
  the ringed planet low on the left, half behind a distant tableland, and flat-topped tablelands with stepped tiers.
  The mid strip: a dust bank of broad swells (a dip shows the plain), column paving where the bank breaks through, a
  columnar outcrop with a broken top in the foreground (off-centre left) with two toppled columns, the outpost's
  modules of different builds (a long habitat, a two-level block, a hangar, a short habitat), the greenhouse dome, a
  lattice mast and the landing pad with its two landing lights. After the evidence capture (run `sc9`,
  `S/world-d/boards/sc/sc9_basalt.png`): with straight walls above a third of their height and a lit rim round a flat
  top, the columnar mesas read as ribbed tanks behind the battle; their walls now taper like a butte, the top is the
  rock's own lit face with no rim, broken into larger column stubs, over a wider scree apron.

- **The four other scenes** (a T-R3 pass, installed from run `sc2`; every layer the pass did not touch re-rendered byte
  for byte): Skyway Metropolis's towers a step under white and its plaza and podiums a mid grey (white stays in the
  frames, the parapet and the skyways), planters of different sizes at uneven spacing with one big tree in the
  foreground, podiums of different sizes with gaps, uneven guideway pylons, fewer lamps of two heights, and the
  guideway's glow strip, the kiosks' and the ring crowns' glowing bands dark; Terraformed Gardens' and Ringed Giant's
  near banks broad swells at uneven spacing with a dip in place of fifteen equal lumps in a row; Nebula Shipyard's
  deck edge dark (it glowed).
- **A second pass on all four** (runs `sc5` to `sc8`; boards `S/world-d/boards/sc/sc5_skyway.png`, `sc6_ringed.png`,
  `sc7_gardens.png`, `sc8_shipyard.png`): Skyway Metropolis's twelve main towers stood in an even row 140-150 lu apart, seven of them with
  a mint or magenta sign; they now stand in clusters of two and three with open sky between them, a lone tower and a
  tall landmark off-centre, at uneven depths, with skyways inside the clusters only and three signs in the age's mint
  (far strip 37.4 KB of 38). Ringed Giant's far strip had three identical winged solar masts: one stays, beside a low
  ground array of tilted panels and a relay dish on a lattice mast; its deck's two equal truss runs are of different
  lengths and heights, and its six equal solar panels five of different widths and tilts with a gap. Terraformed
  Gardens (run `sc7`, `sc7_gardens.png`): of its three vertical farm towers of one build, the middle one is a stepped
  terrace garden, and two of its seven broadleaf trees are cypresses. Nebula Shipyard (run `sc8`): its two floodlight
  masts of one build are a tall one with three lamps and a short one with two, and its deck plates are of different
  lengths (the seams stood every 130 lu).

## The six skins

Each skin takes the age bases' light structure (`look_world.opt_in`, highlight 1.6, the bases' stronger lit top and
core shadow; the large surfaces take no material kind: at 1.025 px per lu drawn 1.79x a breakup turns to grain) and
one targeted fix (look-dev run `r4`; the Solar Sail Ark from `r9`; KB of the installed 1x / HD sheets, all six under the
skins' 100 KB):

| Skin | Fix | Rest flat / micro / edge / highlight (shipped) | 1x / HD KB |
|---|---|---|---|
| Midnight Neon | the neon stays on the signs and the crown; the plinth's magenta glow is a metal coping, the corner and ledge tubes metal mullions and a lit metal lip | 0.260 / 3.36 / 0.470 / 0.040 (0.305 / 3.13 / 0.400 / 0.037) | 50.1 / 138.2 |
| Crystal Spire | the glowing facet strips and veins are cel-shaded facets and dark veins (the crystals are the skin's identity, but they no longer glow) | 0.393 / 2.55 / 0.351 / 0.016 (0.455 / 2.21 / 0.307 / 0.010) | 72.7 / 168.9 |
| Bio-Dome Arcology | the light structure only (it was already the most detailed skin) | 0.170 / 4.13 / 0.585 / 0.038 (0.184 / 4.21 / 0.497 / 0.015) | 72.3 / 197.4 |
| Nebula Ark | four large ports (flat discs in star-white bezels) in place of ten small ones that read as a row of beads | 0.342 / 2.80 / 0.403 / 0.025 (0.378 / 2.71 / 0.362 / 0.017) | 76.6 / 191.7 |
| Asteroid Citadel | five broad merlons with lit caps in place of nine small ones (beads); the facade's and the gatehouse's team a little larger (the skins' contract: see the Star Ark) | 0.357 / 2.69 / 0.350 / 0.015 (0.430 / 2.46 / 0.310 / 0.006) | 65.8 / 162.2 |
| Solar Sail Ark | four large ports on the lower band and three smaller on the team band in place of rows of small ones; the mint strips dark vents; the engine ring and the ramp rails metal (they glowed mint) | 0.335 / 2.74 / 0.408 / 0.029 (0.384 / 2.63 / 0.361 / 0.012) | 93.5 / 240.4 |

**The collapse kits** (run `kits2`, all six passed their look checks): each kit takes its skin's light structure
(`look_world.opt_in`, highlight 1.6, as waves B and C's kits) with its material kinds from `WD_KIT_KINDS` (glass for
the crystals and dome panes, ceramic for the white plating, metal for the trim and ribs, cloth for the sails, fur for
the leaves; the rock, charcoal, dark hulls and the neon, nebula and lamp glows take none). Midnight Neon's kit could
not render at all: `base_collapse.py` defined `glass_shard` twice and the Bio-Dome kit's later one (which needs
`white_lt`) shadowed the one `kit_midnight_neon` calls. The Bio-Dome's is now `dome_glass_shard`; the five other kits
re-render byte for byte with the rename (sheets and HD sheets; `S/world-d/diffs/glass_shard_rename.proof.txt`), and
Midnight Neon's kit renders and is installed with its kinds, so all six skins' kits match their models.

**The thumbnail atlas** (`public/art/bases/skins/thumbs.webp`, rebuilt once after the kits with `base_thumbs.py` and
its one-line fix: the skins' HD sheets were listed as 24 more models, 48 cells in 132 KB): 24 cells in 66.8 KB (budget
70). The six wave D cells show the new models on the new classic scenes (`S/world-d/boards/g2/thumbs_wd.png`). The
WebP re-encode moves every other cell by 1.3-2.4 levels of mean absolute difference (mean 1.9), as any rebuild does;
the orchestrator accepted that drift.

The skins' contract (`cosmetics.bases.test.ts`) ties the skin models to their age's standard base: footprint and
height band within 5%, and the body team share at crumble 0 and 3 at least the base's minus 3 points. Both bases moved
(the Spire's team panels and the Star Ark's bands), so every skin was checked against the new bases
(`S/world-d/tools/bodyteam.py`).

## The AI-tells pass (T-R3, T-R5)

- **Decorative glow (T-R5, ART-8):** every Future and Cosmic sheet lost its constant neon: the light strips, glowing
  rings and seams, cores, bead rows and the engine and landing glows. A light stays only where the code's light points
  sit (a lamp in a dark cup, a lit pane, a visor strip, a beacon) or where it is the fiction's own light (the
  Hardlight Barrier's panes, the Clone Bay's vats behind glass, the Warp Barracks' portal, windows at night), small and
  in one colour family (the Future's mint, the Cosmic mint-white); the shots' charges and the traps' armed and sprung
  glows stay on their event frames. The skins keep the light that is their theme (Midnight Neon's signs and crown).
- **The stock sci-fi look (T-R3):** the Cosmic crystal field is the Basalt Moon; the Void Rampart's lilac crystal
  monoliths are armour plates; the Ion Spire's lilac crystal is a void-glass emitter; the Shard Spitter's and Starfall
  Battery's crystals are cel-shaded with dark studs. The Crystal Spire skin keeps its crystals (its identity), cel and
  unlit: a partial pass. The Future city is a value step under its white robots (Spire City in slate glass).
- **Repetition (ART-9):** the six scenes vary their compositions (a foreground piece, an off-centre landmark, breaks in
  the strip); after the second pass no scene repeats a prop of one build in one view (Skyway Metropolis's towers,
  Ringed Giant's arrays, Terraformed Gardens' farms, Nebula Shipyard's masts). The Star Ark's and the skins' rows of
  small ports (beads) are fewer, larger ports and window strips.

## Evidence

Before = 19bc466 (the live game, `S/world-d/before`), after = this branch (a `git archive` of the commit named in each
batch), the same seeds, phone (844 x 390) and desktop (1280 x 720) at DPR 2, through `S/bin/capture.sh` and
`S/world-d/tools/cap.sh`:

- `tools/art/scenarios/wd-world.json`: 36 battle scenarios: per age the base in battle with both starters on its
  mounts and the starter wall (`fu_world_phone`, `co_world_phone` and their desktop stills), the base on the right
  side, empty, at each crumble stage, the other turrets and forts at rest (`*_rest*`), and the six scenes
  (`sc_<age>_<scene>_<vp>`, the camera across the lane);
- `tools/art/scenarios/wd-world-screens.json`: 16 screens: Customize's Bases page for each age and each of the six
  skins equipped, phone and desktop.
- Captures, before 19bc466 vs after: `S/world-d/cap_fin/` (the 24 battle scenarios) and `S/world-d/scr_fin/` (the 16
  screens), after = c410b12 (every turret, fort, base and skin as committed; the battles' backdrops are the scene the
  game picks for the seed, so the Cosmic battles show the Basalt Moon before its mesa fix); `S/world-d/cap_sc/` (the
  12 scene runs), after = a866e59 (the four other scenes' second pass and the Basalt Moon's mesas). Pair boards
  (before beside after, every frame) in `S/world-d/boards/fin/`; review crops (one frame per scenario, before over
  after) in `S/world-d/boards/g2/rv_*.png`.
- Game-scale boards (no game, the sheets as the GPU draws them): `S/world-d/boards/` (`m1*`, `r2_*` to `r8_*`,
  `now_*`); the forts at x3 before and after the game-scale pass, the traps by stage and both bases with their
  starters: `S/world-d/boards/g2/` (`fut_forts_x3_*`, `cos_forts_x3_*`, `f1_*` to `f4_*`, `traps_x3_grid.png`,
  `base_fu.png`, `base_co.png`); the scenes composed from their strips: `S/world-d/boards/sc/`.

## Milestones and commits

| Milestone | Commit | What |
|---|---|---|
| WIP backups | f6961b7, 3c08304, e2f60d1, 9bf55b0 | look-dev in the scripts; the evidence scenarios |
| Merge | 6659ed5 | `main-ipy06f` b6f4d52 (the HD tier) into `world-d` |
| Milestone 1 | 3d41b03 | the Spire, the Pulse Laser, the Arc Coil, the Hardlight Barrier, and the first roll-out items installed |
| Roll-out | bd56e0a | the Star Ark, the traps, the six skins, the six scenes, the HD sheet table |
| Forts at game scale | 2db0c40 | the Void Rampart's crowns, the Mech Bay's vault and crane, the Skyguard's dish |
| Scenes, second pass | 9546867, c410b12, 2bbff6a | Skyway Metropolis, Ringed Giant, Terraformed Gardens, Nebula Shipyard (T-R3) |
| The Basalt Moon's mesas | a866e59 | they read as ribbed tanks in the evidence; now tapered buttes |
| Report | 8ce56ac | the evidence and the scores |
| Strings | 9d4119d | "Basalt Moon" and the Void Rampart's first sentence (`docs/requests/world-d-strings.md`) |
| Merge | 61070f1 | `main-ipy06f` 98481c4 (with 8ce56ac, HD's final wiring) into `world-d`, before the kits and the atlas |
| Kits and thumbnails | 2df850e | `WD_KIT_KINDS`, the `glass_shard` fix, the six collapse kits, the atlas rebuilt once on the merged tree |
| Report | this commit | the final checks on the merged tree: `tests/integrity`, `src/visuals/test`, the Customize screen and i18n tests (67 files, 4058 tests), typecheck and lint, all green; `worldHdSheets.gen.ts` unchanged |

Every commit ran `tests/integrity` and `src/visuals/test` (62 files), `npm run typecheck` and `npm run lint`, all
green, through `S/bin/heavy.sh WORLD-D`.

## Scores (rubric 1-5: SS, MAT, SHD, OUT, READ, MOT)

Before = 19bc466, after = this branch, by my count (`S/world-d/tools/scores.py` prints the table and the means).
Each item scored at game scale on its board (the item on its mount, base or ground at the game's px per lu, x2 and x3
crops, every crumble stage: `S/world-d/boards/`) and checked in battle and on Customize, phone and desktop (the
captures in "Evidence": `S/world-d/boards/fin/`, crops in `S/world-d/boards/g2/rv_*.png`). MOT is unchanged where the
item's motion did not change (the turrets' clips, the bases' and skins' crumble, the forts' stages). The AI-tells
column is the item's pass on T-R5 (decorative glow) and the stock sci-fi look after the wave.

| Group | Item | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | AI tells (after) | Note |
|---|---|---|---|---|---|
| Base | Spire (Future) | 3.0 2.6 2.6 3.2 3.0 3.2 (2.93) | 3.6 3.5 3.6 3.5 3.6 3.2 (3.50) | pass: one light per code light (mint lamps), no neon rings or strips; the gate light from the beacon's lens | milestone 1; held to 3.8 in spirit: the turn, the gate and the calm boxes read, the ceramic stays clean |
| Base | Star Ark (Cosmic) | 3.0 2.6 2.6 3.2 2.9 3.2 (2.92) | 3.5 3.4 3.5 3.5 3.6 3.2 (3.45) | pass: the bead rows, light strips, engine and ring glows gone; lamps, two lit panes, the visor strip | window strips in place of the bead rows; the beacon on a mast |
| Turret | Pulse Laser | 3.1 2.8 2.8 3.3 3.1 3.4 (3.08) | 3.6 3.5 3.6 3.5 3.6 3.4 (3.53) | pass: one status lamp; the coils anodized; the shot's flash in the fire clip only | starter; milestone 1 |
| Turret | Arc Coil | 3.0 2.6 2.7 3.2 3.0 3.4 (2.98) | 3.6 3.5 3.5 3.5 3.6 3.4 (3.52) | pass: the 9 lu orb a steel terminal with a 3 lu window; heat glow and arcs on the shot only | starter; milestone 1 |
| Turret | Plasma Mortar | 3.0 2.7 2.8 3.2 3.0 3.4 (3.02) | 3.5 3.5 3.5 3.5 3.5 3.4 (3.48) | pass: the band glows on the shot only; the round in the mouth is the one light |  |
| Turret | Gravity Well | 3.0 2.7 2.8 3.2 3.0 3.4 (3.02) | 3.6 3.5 3.5 3.5 3.5 3.4 (3.50) | pass: no glow at rest (the orb dark gloss with a cel rim) |  |
| Turret | Cryo Pod | 3.1 2.8 2.9 3.3 3.1 3.4 (3.10) | 3.5 3.5 3.5 3.5 3.5 3.4 (3.48) | pass: the lens is the one light |  |
| Turret | Tractor Beam | 3.0 2.7 2.8 3.2 3.0 3.4 (3.02) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | pass: the emitter lens; the idle pulse ring is the beam's rhythm (two frames) |  |
| Fort | Hardlight Barrier | 2.8 2.5 2.6 3.1 3.0 3.0 (2.83) | 3.5 3.4 3.5 3.4 3.5 3.1 (3.40) | pass: the hardlight is the wall's material, built in panes; the projector lenses small | starter wall; milestone 1 |
| Fort | Sentry Pylon | 2.9 2.7 2.8 3.1 3.0 3.0 (2.92) | 3.4 3.4 3.4 3.4 3.4 3.0 (3.33) | pass: the mint strips gone; one lamp |  |
| Fort | Clone Bay | 2.9 2.7 2.8 3.1 3.0 3.0 (2.92) | 3.4 3.4 3.4 3.4 3.5 3.0 (3.35) | pass: the clone vats are the camp's one light, behind glass |  |
| Fort | Grav Mire | 2.7 2.5 2.6 3.0 2.8 3.0 (2.77) | 3.3 3.3 3.3 3.3 3.3 3.0 (3.25) | pass: the well's glow at the armed frame only | trap |
| Fort | Skyguard Pylon | 2.9 2.7 2.8 3.1 3.0 3.0 (2.92) | 3.5 3.4 3.4 3.4 3.5 3.0 (3.37) | pass: the mint strips gone; one lamp | the radar dish turned to the sky (it read as a lump) |
| Fort | Mech Bay | 2.9 2.7 2.8 3.1 3.0 3.0 (2.92) | 3.5 3.4 3.4 3.4 3.5 3.0 (3.37) | pass: one lamp | a barrel vault and a jib crane (it read as a flat-iron) |
| Turret | Ion Turret | 3.1 2.8 2.8 3.3 3.1 3.4 (3.08) | 3.5 3.5 3.5 3.5 3.5 3.4 (3.48) | pass: the running lights gone; the coils cel; one tip lamp | starter |
| Turret | Starburst Gun | 3.1 2.8 2.8 3.3 3.1 3.4 (3.08) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | pass: the cores glow on the shot only | starter |
| Turret | Starfall Battery | 3.0 2.7 2.8 3.2 3.0 3.4 (3.02) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | pass: the shard cel, its studs dark |  |
| Turret | Tachyon Lance | 3.0 2.7 2.8 3.2 3.0 3.4 (3.02) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | pass: the mint rails star-white edges |  |
| Turret | Shard Spitter | 3.0 2.7 2.8 3.2 3.0 3.4 (3.02) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | pass: the crystals cel (the charge glows on the shot) |  |
| Turret | Event Horizon | 3.0 2.7 2.8 3.2 3.0 3.4 (3.02) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | pass: the rim cel; the pulse on the shot only |  |
| Fort | Void Rampart | 2.8 2.5 2.6 3.1 2.9 3.0 (2.82) | 3.5 3.4 3.4 3.4 3.5 3.1 (3.38) | pass: armour plates under sloped copings in place of the stock purple crystal monoliths; no seams or cores glow | starter wall |
| Fort | Ion Spire | 2.9 2.6 2.7 3.1 3.0 3.0 (2.88) | 3.4 3.4 3.4 3.4 3.4 3.0 (3.33) | pass: the lilac crystal a void-glass emitter, its eye the one light |  |
| Fort | Warp Barracks | 2.9 2.7 2.8 3.1 3.0 3.0 (2.92) | 3.4 3.4 3.4 3.4 3.4 3.0 (3.33) | pass: the portal is the fiction's light; the pylon lamps small |  |
| Fort | Void Mine | 2.7 2.5 2.6 3.0 2.8 3.0 (2.77) | 3.3 3.3 3.3 3.3 3.3 3.0 (3.25) | pass: the core glows armed and sprung only | trap |
| Fort | Star Bulwark | 2.9 2.7 2.8 3.1 3.0 3.0 (2.92) | 3.4 3.4 3.4 3.4 3.4 3.0 (3.33) | pass: the mint seams and the shimmer gone |  |
| Fort | Stardust Snare | 2.7 2.5 2.6 3.0 2.8 3.0 (2.77) | 3.3 3.3 3.3 3.3 3.3 3.0 (3.25) | pass: the dust glows armed and sprung only | trap |
| Base skin | Midnight Neon | 3.2 2.9 3.0 3.4 3.2 3.4 (3.18) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | pass for its theme: the neon on the signs and the crown only |  |
| Base skin | Crystal Spire | 3.1 2.8 2.8 3.4 3.1 3.5 (3.12) | 3.4 3.4 3.5 3.5 3.4 3.5 (3.45) | partial: the crystals are the skin's identity (cel, no glow now) |  |
| Base skin | Bio-Dome Arcology | 3.4 3.1 3.1 3.5 3.4 3.4 (3.32) | 3.5 3.4 3.5 3.5 3.5 3.4 (3.47) | pass | the light structure only |
| Base skin | Nebula Ark | 3.1 2.8 2.9 3.4 3.1 3.5 (3.13) | 3.4 3.4 3.5 3.5 3.4 3.5 (3.45) | partial: the nebula puffs are its theme; the bead row is four ports |  |
| Base skin | Asteroid Citadel | 3.1 2.8 2.8 3.4 3.1 3.4 (3.10) | 3.4 3.4 3.5 3.5 3.4 3.4 (3.43) | partial: the floating beam is its fiction; the beaded merlons are five |  |
| Base skin | Solar Sail Ark | 3.2 2.9 2.9 3.4 3.1 3.5 (3.17) | 3.5 3.4 3.5 3.5 3.4 3.5 (3.47) | pass: the mint strips are vents; the port rows fewer and larger |  |
| Scene | Future classic (Spire City) | 2.9 2.9 2.8 3.2 2.8 3.2 (2.97) | 3.4 3.3 3.4 3.4 3.5 3.2 (3.37) | pass: no glowing seams; depth bands; off-centre arch; the city a value step under the robots |  |
| Scene | Cosmic classic (Basalt Moon) | 2.8 2.8 2.8 3.2 2.9 3.4 (2.98) | 3.5 3.3 3.4 3.4 3.5 3.5 (3.43) | pass: its own landscape in place of the crystal field; vapour plumes, not light | the mesas taper like buttes (a866e59: they read as tanks) |
| Scene | Skyway Metropolis | 3.1 3.0 3.0 3.3 3.0 3.4 (3.13) | 3.4 3.2 3.3 3.3 3.3 3.4 (3.32) | pass: the glow strips and rings dark; three mint signs in place of seven in two colours | T-R3 pass; the towers in clusters |
| Scene | Terraformed Gardens | 3.3 3.2 3.2 3.3 3.3 3.4 (3.28) | 3.4 3.2 3.3 3.3 3.4 3.4 (3.33) | pass | the lump row broken; a terrace garden and cypresses among the repeats |
| Scene | Ringed Giant | 3.3 3.2 3.2 3.3 3.3 3.4 (3.28) | 3.5 3.2 3.3 3.3 3.4 3.4 (3.35) | pass | the lump row broken; no array twice |
| Scene | Nebula Shipyard | 3.3 3.2 3.2 3.3 3.3 3.4 (3.28) | 3.3 3.2 3.3 3.3 3.3 3.4 (3.30) | pass | the deck's glow strip dark |

**The wave by my count: 3.02 -> 3.41 over 38 items; Base 2.92 -> 3.47, Turret 3.04 -> 3.48, Fort 2.86 -> 3.33, Base skin 3.17 -> 3.46, Scene 3.16 -> 3.35.** Column means after: SS 3.46, MAT 3.38, SHD 3.44, OUT 3.43, READ 3.46, MOT 3.27.

**Against the gate (audit 7.4), by my count:**
- No item under 3 in SS, MAT, SHD, OUT or READ: **met** (the lowest is 3.2: MAT on the four other scenes).
- The wave's mean at least 3.5: **not met: 3.41**, 3.5 item-mean points short over 38 items.
- The bases and the starters held to 3.8 in spirit: the Spire 3.50 (art columns 3.56), the Star Ark 3.45 (3.50); the
  Pulse Laser 3.53, the Arc Coil 3.52, the Ion Turret 3.48, the Starburst Gun 3.47; the Hardlight Barrier 3.40, the
  Void Rampart 3.38. Every item is better than live and none keeps a stock look or decorative glow, but none reaches
  3.8.

**What holds the wave under 3.5.**
- *The forts* (12 of 38 items, 3.33; art columns 3.39): at game scale they are 50-110 px, their MOT is the shipped
  stage set (3.0-3.1), and the traps' sheets have no room (Grav Mire and Void Mine at 1.000 of their pixels; every
  shape a trap gains must stay inside the box its team parts span). The game-scale pass gave the three forts that still
  read as shipped a new silhouette; the others read their new shapes at x3 but stay simple turned forms.
- *MOT across the wave* (3.27): the turrets' clips, the bases' crumble and the forts' stages are the shipped motion
  (this wave is presentation only and keeps every clip's timing).
- *The bases* (3.47): the Spire and the Star Ark read clean, turned and lit from one side, but their large ceramic and
  armour areas stay one material at game scale (the rest flat share 0.33 against the 0.22 floor), and the skins'
  contract ties their team area and height band.
- *The scenes* (3.35): the two classics are new compositions; the four others took a T-R3 pass of their repeats.

**What would close it** (outside this brief's contracts; the orchestrator's call): the HD sheets in battle on 2x
screens (the forts' and turrets' HD sheets are crisper in exactly the small shapes that hold their READ; WORLD-A's and
WORLD-C's lever 1), a fort hit reaction at runtime (MOT on twelve forts), and a third pass on the bases' tertiary
detail (hatches, vents, panel breakup inside the calm turret boxes' rule).

## Job 3: the follow-ups from REVIEW job 7 (2026-12-22)

The orchestrator's recorded exception (`docs/decisions.md`, 2026-12-22) binds this job: S2-1, the two standard bases'
collapse kits (a must), S2-2, the two bases, S2-3, the three traps at 1x, and the nit, the Cosmic lane strip.

- **The tree.** `world-d` took `main-ipy06f` 35372c9 first, as a fast-forward.
- **The look reference for this job** is the release candidate (35372c9), so every check compares with what ships now.
  The renders check against `S/world-d/rc`, a `git archive` export of 35372c9 that the captures also serve as their
  before.
- **The tools** are as above, except `wdrun.sh`, which now defaults to `S/world-d/rc`. There are three new tools:
  - `trapsim.py` draws a trap's sheets on a phone capture's deck at the battle's scale, team frame first;
  - `trapteam.py` gives every trap frame's team share, the way `look_world` measures it;
  - `gproof.sh` renders the seven other arena grounds with and without the job's change.

### S2-1 (a must): the Spire's and the Star Ark's collapse kits

Every Future and Cosmic battle ended on the old models' debris: mint light strips, the lattice cage and magenta bits
for the Spire, violet crystal shards and a glow slab for the Star Ark.

`base_collapse.py` is a shared world tool. Its diff and proof are in `S/world-d/diffs/j3_age_kits.{diff,proof.txt}`.
It now builds both age kits from the wave D models' own parts. Nothing in either kit glows.

- **Palettes.** `P["future"]` takes the Spire's ceramic, charcoal, gunmetal, steel and dark glass. `P["cosmic"]` takes
  the Star Ark's armour, hull, seam, trim and dark glass.
- **`kit_future`:**
  - a lit ceramic panel and a mid ceramic panel;
  - a charcoal collar arc;
  - a gunmetal pipe on its bracket;
  - a window slit in a charcoal frame;
  - a fin with its charcoal edge;
  - a plinth chunk with a pale chevron;
  - a dead lamp: its housing and an unlit lens.
- **`kit_cosmic`:**
  - an armour arc;
  - a hull panel with its seam;
  - a window strip with mullions;
  - a round port;
  - a landing leg;
  - a visor piece;
  - an armour chunk;
  - a beacon rod with a dead lamp.
- **Heaps.** The Future heap is ceramic rubble. Each heap's extra is now a gunmetal or trim strut and a charcoal block,
  where it used to be a glowing shard.
- **Material kinds.** Both kits opt in to the world kinds the way the six skins' kits do (`WD_AGE_KIT_KINDS`, the wave
  D outline).
- **Sheets.**
  - Future: 256 x 144, 8.7 KB, becomes 256 x 128, 9.3 KB.
  - Cosmic: 256 x 144, 8.8 KB, becomes 512 x 64, 9.9 KB.
  - Both pass `look_world` against the RC (sheet px 0.89).
- **No HD tier.** REVIEW asked for "1x and HD", but collapse kits have no HD tier in the game:
  - `worldHdSource` gives none for a `*.collapse.json`;
  - `render_collapse` installs the 1x pair only;
  - no `*.collapse.hd.*` file exists in `public/art/bases/`.
  The 1x pair is therefore the whole fix.
- **Proof.** All 36 sheet files of the other six age kits and of three skins' kits (one per wave: Rose Keep, Bio-Dome
  Arcology, Rail Depot) re-render byte for byte with and without the change.
- **The magenta.** Some of the magenta REVIEW saw came from the Spire itself: its damage fire was still magenta, and
  the runtime's fracture pieces carry it. That fire is now mint (S2-2).

### S2-2: the two bases (REVIEW 3.42 and 3.43)

**The Spire** (`base_future.py`):
- **The value step from the pale Future city (my lever 3).** The cladding has a cooler mid tone, a step darker:
  - lit `#C6CBD1`;
  - mid `#9FA7B2`;
  - shadow `#828C98`, where it was the kit's `#CDCFD1`, `#B3B7BC` and `#989DA5`.
  The decks, the beacon and the plinth keep the kit's ceramic, so the spire's body sits a step under its lit decks.
- **The value anchor is the gate.** Its leaves slide into the frame and open a dark bay (`#15181D`) with a pale sill
  and two charcoal ribs. The glowing seam is gone.
- **Tertiary detail between the turret boxes** (`_bays`, with asserts that every piece is outside the calm boxes):
  - a recessed service bay, 12 x 7 lu, on the middle drum;
  - a row of three hatches high on the cone;
  - vent slats beside the gate.
- **The damage fire and the cable's spark** are now mint, the age's energy colour. They were magenta.
- **The treasury:**
  - level 2's magenta crystal cluster is now steel hex data cores under charcoal caps;
  - level 3's seam is now a charcoal band with one lamp.

**The Star Ark** (`base_cosmic.py`):
- **The value anchor.** The doorway is unlit (`HOLE`) where it was a mint glow blob; the runtime's gate light still
  shows there.
- **Tertiary detail** (`_bays`, the same asserts):
  - a cargo bay, framed in armour with a pale sill and hull ribs, left of the door;
  - a row of three service hatches high on the hull.

**The contracts:**
- Both pass `look_world` against the RC:
  - Spire: 1x and HD px 1.00, visible team 12.87% (RC 12.85);
  - Star Ark: px 1.00, team 26.88%.
- Both HD pairs are installed. The bases' body team share is unchanged at crumble 0 and 3:
  - Spire 8.45 / 6.69;
  - Star Ark 22.93 / 16.91.
- So all six skins still meet the skins' contract (`S/world-d/tools/bodyteam.py`):

| Sheet | Body team, crumble 0 | Crumble 3 |
|---|---|---|
| Spire (`future`) | 8.45 | 6.69 |
| Midnight Neon | 8.82 | 7.61 |
| Crystal Spire | 9.06 | 7.39 |
| Bio-Dome Arcology | 6.30 | 4.83 |
| Star Ark (`cosmic`) | 22.93 | 16.91 |
| Nebula Ark | 21.73 | 22.87 |
| Asteroid Citadel | 23.09 | 14.56 |
| Solar Sail Ark | 21.63 | 18.95 |

### S2-3: the three traps at 1x

**Why they read at x2 but not at 1x.** On the phone a trap's plate is about 24 x 7 CSS px: 26 lu across at 0.91 CSS px
per lu, seen from 16 degrees. Three things kept them from reading:
- **Thin shapes.** The fins and studs were 1.3-1.6 lu thick, about 1 CSS px.
- **Small value steps.** The Grav Mire's pale plate sat on the pale Future deck, and the Void Mine's dark orb on the
  dark Cosmic deck.
- **The flat tops.** Any plate's flat top reads pale at the game's low view, because the look's grazing rim and top
  light lift it, so a "dark well" in a plate cannot show.

**The method: inside the shipped boxes, no widening.** I tried the bolder, simpler read first, as the orchestrator
asked: fewer and larger shapes, with a value step from the deck, carried by forms that stand up out of the plate.
- It fits each frame's trimmed box, so every sheet keeps the RC's pixels:

| Trap | 1x sheet | HD sheet |
|---|---|---|
| Grav Mire | 320 x 40, 1.00 | 256 x 180, 1.00 |
| Void Mine | 320 x 40, 1.00 | 192 x 244, 1.00 |
| Stardust Snare | 128 x 112, 1.00 | 384 x 128, 0.97 |

- No trap box was widened, so `docs/decisions.md` records the ratios with no exception.
- Each drawn trap stays inside its sim trigger width (60 lu): the plates are 24-26 lu across, and the sprung bursts
  reach at most about 15 lu from the centre.
- **The team share.** The bigger shapes and their outlines cover more of the team pennant and stone. Each pennant hangs
  2-3 lu deeper inside the box its pole already spans, and every frame's team share is now at or above the RC's
  (`trapteam.py`).

**The traps:**
- **Grav Mire.**
  - The plate is a charcoal slab, 2.4 lu, under a thin lit lip. It used to have a tall pale coping.
  - Three charcoal talons, 4 lu thick, are folded flat while unarmed. Armed, they rise 10 lu with their tips hooked
    down over the plate, the back talon centred on screen under the yaw. A small mint core is held between them: the
    armed state's one light.
  - Sprung: the talons snap shut round the implosion, now in the age's mint, where it was lilac.
  - Spent: the plate scorched and the talons snapped to stubs.
  - At 1x it reads as a dark three-clawed grab on the pale deck.
- **Void Mine.**
  - A pale armour shell, 12 lu, with a dark seam band and five stubby trim horns on the dark star plate: a sea mine,
    read by silhouette, light on the dark deck.
  - Armed: sunk to its band, the horns raised, with a small lilac lens on its face, the armed state's one light.
  - Dark horns were tried first and ran into the outline as one dark smear on the shell's shadow side, the "handle"
    the RC's orb also had.
  - Sprung: the blaze, as shipped. Spent: a scorched crater with the split shell.
- **Stardust Snare.**
  - Five broad star-white petals, 5.6 x 10 lu, between the plate's points.
  - Unarmed: closed into a bud.
  - Armed: half open, a pale crown on the dark plate round the team hub, holding its lilac dust at the back. This is
    the payload and the armed state's light, and it no longer hides the hub.
  - Sprung: the burst, as shipped. Spent: the petals broken short, flat and dull.

**Waves B and C's traps: yes, the same pass, as its own job.** REVIEW found the same thing in waves B and C, and this
method answers it without new contracts:
- standing forms of the trap's own fiction;
- a value step from the age's deck;
- the pennant deepened to keep the team share;
- inside the shipped boxes.

The candidates are the Wolf Pits, Bear Snares, Powder Keg and Fougasse (B), and the Tripwire Charge, Minefield and Wire
Snare (C), with Stone's and Bronze's two (A) if the job covers every age. Expect each to need its own read: a pit or a
snare is flat by nature, so its standing form has to come from its own fiction, such as stakes, jaws, a fuse post or a
plunger. The trap that cannot read inside its box is the one to widen, recording the ratio.

### The nit: the Cosmic lane strip is the Chrono Rift arena's ground

The "hex-and-zigzag deck strip and its crystal tufts" is not part of the three Cosmic scenes. It is the front soil of
the Chrono Rift arena's ground:
- the ground is `public/art/ground/chrono_rift.webp`, built by `art/blender/world/scenes/grounds.py`;
- the capture page and the showcase dioramas put the Cosmic age on it (`DIORAMA_GROUND`), so all three Cosmic scenes
  sat over it in every review;
- in a real match it is the ground of arena 8 (3,400 trophies) for every age.

I changed only that arena's branch:
- **`decor_chrono_rift`.** The glowing lilac zigzag every 150 lu and the lilac hex crystal clusters are gone. The
  ground now carries the basalt moon's own geology:
  - three dark fissures that wander across the soil, unlit, with a lit far lip (the rift, now a crack in the cooled
    lava);
  - six stands of the scene's six-sided basalt columns stepping up out of the dust, with lit caps;
  - two toppled columns;
  - five shallow craters with a lit far rim;
  - the rocks as before.
- **`basalt_chips`.** The verges carry short basalt stubs where purple grass tufts used to grow on the moon.
- **No glow** anywhere on the ground. The webp went from 27.8 KB to 20.5 KB.
- **Proof.** The seven other grounds re-render byte for byte with and without the change, and match the installed
  files (`S/world-d/diffs/j3_grounds.{diff,proof.txt}`).
- **Not mine.** `grounds.py` is not on WORLD-D's list of owned files, so the diff waits for the orchestrator's OK.
- **The code paths.** Two code paths in `src/visuals/backdrops/ground.ts` still draw the old look:
  - the painted fallback, seen until the webp loads;
  - the lilac four-point sparkles that drift over the lane (`groundAmbient`).
  Both are asked for in `docs/requests/world-d-chrono-ground.md`.

### Checks

All checks ran in one `heavy.sh` slot on 4aec069 (`S/world-d/tools/checks.sh`, `HDREGEN=1`):
- the world HD table's regeneration (`UPDATE_WORLD_HD=1 worldHd.test.ts`), which left `worldHdSheets.gen.ts` unchanged;
- `tests/integrity`, `src/visuals/test`, the Customize screen test and `src/i18n`: 67 files, 4,062 passed, 1 skipped;
- typecheck: green;
- lint: green.

Every render passed `look_world` against the RC:
- the two kits;
- the two bases with their HD pairs;
- the three traps with their HD pairs and card stills.

### Evidence (job 3)

All paths are under `S/world-d/`. The before is the RC 35372c9 (`rc/`) and the after is 4aec069, with the same seeds at
DPR 2. The scenarios are in `tools/art/scenarios/wd-j3.json`.

- **Captures:** `cap_j3/<scenario>_{before,after}/`, 18 scenarios on phone and desktop:
  - the two bases with their turrets, forts, traps and troops;
  - the traps in the forts' row (REVIEW's layout);
  - both collapses;
  - the three Cosmic scenes.
- **Boards:** `boards/j3c/`:
  - `bases_phone_x1.png`, `bases_desktop.png`: the bases at game scale beside their neighbours;
  - `collapse_phone_x1.png`, `collapse_fu_detail.png`, `collapse_co_detail.png`, `collapse_desktop.png`, and the
    full sequences in `collapse_{fu,co}_phone_strip.png`: the collapse debris;
  - `traps_fu_phone_x1.png`, `traps_co_phone_x1.png`, `traps_desktop_x1.png` (1:1 device px) and
    `traps_phone_x2.png`: the traps;
  - `scenes_phone_ground.png`, `scenes_desktop.png`, `ground_strip_phone_x1.png`: the three Cosmic scenes over the
    ground.
- **Renders and sheets:** `boards/j3/`:
  - `kit_{future,cosmic}_{old,new,pieces}.png`: the kits;
  - `spire_b1_x2.png`, `ark_b1_x2.png`: the bases at x2.
- **Traps and ground:** `boards/j3t/`:
  - `traps_now_frames.png` (RC) and `traps_hd_final.png` (job 3): every trap frame, HD, team-tinted;
  - `sim_{gm,co}_t*.png`: the iterations on a phone deck;
  - `ground_chrono_{now,g2}.png`: the ground before and after.

### The AI-tells pass (job 3)

- **Decorative glow.** None was added. Glow was removed from:
  - the kits: the glow slab, the glowing crystal shards and the mint strips;
  - the Star Ark's door;
  - the Grav Mire's well ring;
  - the ground's zigzag rifts.
  The lights left are signal: each trap's one armed light, the sprung events, the bases' lamps and damage fires.
- **Stock sci-fi.** Gone:
  - the lilac hex crystals and glowing zigzags of the Cosmic lane strip;
  - the magenta crystal cluster in the Spire's treasury;
  - the violet crystal shards in the Star Ark's debris.
  What replaces them comes from each item's own fiction: basalt columns and fissures, data cores, hull panels, ports
  and landing legs.
- **A reason for each detail.** Each new piece belongs to its object: a service bay, a hatch row, vents, a cargo bay,
  talons that grab, a sea mine's horns, petals that close.
- **The runtime's own collapse effects still show:**
  - the shield ring and its shards;
  - the dust;
  - the fracture pieces, which carry the base's damage fire: mint for the Spire now, the age's violet for the Star Ark.
  They are not the kit's.

### Scores (job 3; REVIEW job 7's after as the before, on its scale, at 1x)

| Group | Item | Before (REVIEW job 7) | After: SS MAT SHD OUT READ MOT (mean) | What changed at game scale |
|---|---|---|---|---|
| Base | Spire | 3.42 | 3.5 3.5 3.5 3.5 3.5 3.3 (3.47) | the open gate bay as the value anchor, bays and hatches between the boxes, a cooler mid tone under the city; it falls into its own parts |
| Base | Star Ark | 3.43 | 3.5 3.5 3.5 3.5 3.5 3.3 (3.47) | an unlit doorway and a cargo bay as the anchor, a hatch row; it falls into its own hull, ports and legs |
| Fort | Grav Mire (trap) | 3.20 | 3.4 3.3 3.3 3.3 3.4 3.0 (3.28) | a dark three-clawed grab on the pale deck at 1x, where there was a pale disc with pins |
| Fort | Void Mine (trap) | 3.20 | 3.4 3.3 3.4 3.3 3.4 3.0 (3.30) | a pale spiked mine on the dark deck at 1x, where there was a dark orb lost in it |
| Fort | Stardust Snare (trap) | 3.20 | 3.4 3.3 3.3 3.3 3.3 3.0 (3.27) | a pale crown round the team hub at 1x, where there was a pile of dust |
| Scene | Cosmic classic | 3.37 | 3.5 3.3 3.4 3.3 3.4 3.4 (3.38) | the lane strip in the moon's own geology |
| Scene | Ringed Giant | 3.33 | 3.4 3.3 3.3 3.3 3.4 3.4 (3.35) | the same ground |
| Scene | Nebula Shipyard | 3.30 | 3.3 3.3 3.3 3.3 3.3 3.4 (3.32) | the same ground |

**The wave on REVIEW's scale: 3.38 → 3.39 over 38 items** (+0.38 item points). This job closes the exception's must and
its scope, not the gate.
- **Bases.** The two bases gain the anchor, the detail and the step that REVIEW named, and still sit under 3.8. Their
  ceramic and armour areas stay one material between the bands, inside the skins' contract.
- **Traps.** The traps now read at 1x inside their shipped boxes. Their MOT is the shipped stage set.

### Commits (job 3)

- 2d3698b: the kits (S2-1) and the bases (S2-2), a WIP backup;
- 4aec069: the traps (S2-3) and the ground (the nit), a WIP backup;
- this commit: the report, `docs/decisions.md`, the request, and the capture scenarios.

**The orchestrator's OK (2026-12-22):**
- the `base_collapse.py` and `scenes/grounds.py` diffs are approved on their proofs;
- the `ground.ts` request is approved, and WORLD-D was granted the change itself (next section).

### After job 3: the Chrono Rift ground's code paths (`src/visuals/backdrops/ground.ts`, the orchestrator's grant)

- **The painted fallback** (`paintGround`, case `chrono_rift`) is the shared fill only, with no strokes and no
  triangles. It shows only until the webp loads.
- **The lilac sparkles** over the lane (`groundAmbient`, case `chrono_rift`) are removed, with no replacement. The
  scenes carry their own ambient life.
- **Tests.** None pins either change.
- **Checks** after the change, in one `heavy.sh` slot:
  - 68 test files pass;
  - typecheck is green;
  - lint is green.
- **Evidence:**
  - `S/world-d/boards/j3c/ground_sparkles_phone.png`, the Cosmic classic's lane on the phone at three stages: the RC
    with its zigzag rifts, crystals and sparkles; job 3 with the basalt ground and the sparkles still on; and now;
  - `S/world-d/cap_gt/`, phone and desktop after the change.

## Job 4: waves B and C's traps get the bolder 1x read (2026-12-22)

The orchestrator's job 4 took job 3's trap method to the seven traps of waves B and C, the candidates job 3 named:
- Medieval: Wolf Pits, Bear Snares;
- Gunpowder: Powder Keg, Fougasse;
- Industrial: Tripwire Charge;
- Modern: Minefield, Wire Snare.

The same rules applied:
- inside the shipped boxes first;
- never drawn wider than the trigger width;
- team share kept;
- `look_world` against the current `main-ipy06f`;
- the 1x read confirmed in phone captures, before = main 35372c9.

**The setup:**
- `world-d` merged `main-ipy06f` 78bec98 first (e915577). `docs/decisions.md` conflicted only because both sides
  appended to its end; main's entries now come first, then job 3's entry.
- **The look reference.** No fort sheet or fort script changed between 35372c9 and 78bec98: `git diff` of
  `public/art/forts`, the four fort scripts, the kits and `look_world.py` is empty. So `S/world-d/rc`, the 35372c9
  export, is `main-ipy06f`'s forts byte for byte. It serves as both the look reference and the captures' before.
- **Before the grant.** The Chrono Rift ground's code paths (`ground.ts`, the orchestrator's grant) went first:
  da6b7b3, see the job 3 section.

### Why they read at x2 but not at 1x

All seven stand on a pale earth pad about 40-54 lu across: flat ovals that read as patches of dirt at 1x.
- **The signs were too small for 1x.** WORLD-B's and WORLD-C's game-scale passes had given each trap one bold sign:
  - the Wolf Pits' bleached points, 6 lu tall;
  - the Bear Snares' rings of teeth;
  - the Powder Keg's banded keg, 7.5 lu;
  - the Fougasse's pale cairn;
  - the Tripwire Charge's burst;
  - the Minefield's pale plates;
  - the Wire Snare's pale coil.
  At 1x each was 3-7 CSS px of detail on the pad.
- **Two signs lay flat.** The Bear Snares' rings and the Minefield's plates were seen edge-on from 16 degrees.
- **One had no value step.** The Fougasse's pale stones sat on the pale Gunpowder sand.

### The changes (`forts_medieval.py`, `forts_gunpowder.py`, `forts_industrial.py`, `forts_modern.py`)

Each trap keeps its fiction and its four states. The sign becomes larger and stands up out of the pad, with a value
step from its deck:

| Trap | Before (armed) | After (armed) |
|---|---|---|
| Wolf Pits | seven bleached points 3.2 lu thick, 6 lu tall, and straw tufts on the dark hurdle | five points 5.6 lu thick and 10.6 lu tall in a fan, through the hurdle; no straw |
| Bear Snares | three toothed rings 10 lu across, lying flat under leaves | two snares 13 lu across, the dark iron jaws raised 50 degrees with five big pale teeth each (two toothed V's); the leaves round them, fewer |
| Powder Keg | the banded keg standing 7.5 lu out of the straw | the keg a third larger, 10.8 lu; six low straw tufts at its sides and back |
| Fougasse | a pale cairn, 9 lu, on a dark mound | the cairn a course taller (11 lu) in mid-grey stones with lit tops: a dark heap on the pale sand |
| Tripwire Charge | the dark tin sunk to its burst, pickets 7 lu | the tin a third larger on the ground, its burst 7 lu across; the pickets 11 lu with the wire at their heads |
| Minefield | four mines lying flat, their plates thin pale lines | three mines a third larger, dug in tilted 28 degrees toward the camera: round pale plates 7 lu across on the dark asphalt |
| Wire Snare | nine thin loops (wire 0.52 lu) | six loops 11 lu across in wire 0.8 lu thick; the pickets 12 lu |

The unarmed, sprung and spent frames follow wherever the sign is in them:
- the Wolf Pits' bigger points;
- the Bear Snares' two snares, open flat with their teeth up, snapped shut, and one shut when spent;
- the Fougasse's darker stones.

The Tripwire Charge's and the Wire Snare's unarmed pickets stay as shipped. Their team frames held only that way.

**The contracts** (`look_world` against `main-ipy06f`; sheet pixels at 1x / HD):

| Trap | 1x sheet | HD sheet | Worst frame's team drop (limit 0.5) |
|---|---|---|---|
| Wolf Pits | 448 x 44, 1.00 | 320 x 216, 1.00 | 0.49 (armed) |
| Bear Snares | 384 x 44, 1.00 | 256 x 212, 1.00 | 0.07 |
| Powder Keg | 128 x 112, 1.00 | 256 x 208, 1.00 | 0 |
| Fougasse | 384 x 44, 1.00 | 256 x 212, 1.00 | 0 |
| Tripwire Charge | 192 x 88, 1.00 | 256 x 224, 1.00 | 0 |
| Minefield | 320 x 72, 0.95 | 384 x 188, 1.00 | 0 |
| Wire Snare | 512 x 44, 1.00 | 448 x 168, 1.00 | 0.25 |

- **No box widened, so there is no pixel-ratio exception.**
- **Drawn widths.** Every pad and sign is drawn inside its trap's trigger width: the pads are unchanged, at most ±27 lu
  against ±30.
- **The team share.** Where the bigger shapes cost team share, the team parts grew inside the boxes their markers
  already span:
  - the Bear Snares', Powder Keg's and Fougasse's rags hang 1.2-2 lu deeper;
  - the Tripwire Charge's pennant hangs 1.4 lu deeper;
  - the Minefield's tape is 0.4 lu taller upward, and its warning chevron a step smaller;
  - the Wire Snare's picket rags are taller; armed, they are wider toward the coil.
- **What the packer taught.** Three tries grew the HD sheet by 2-15% through one team frame a few pixels wider or
  taller, and were undone:
  - a taller tape, whose outline then showed past the stake;
  - a larger warning plate;
  - armed rags further out, whose far sides the bigger coil no longer hid.

### The 1x read in the captures

- **Captures:** `S/world-d/cap_j4/<scenario>_{before,after}/`. Four ages on phone and desktop, each with the age's
  forts on the five Home pads and both its traps (the Industrial age has one) in REVIEW job 7's layout, with enemies
  coming in. The scenarios are in `tools/art/scenarios/wd-j4.json`.
- **Boards:** `S/world-d/boards/j4/`:
  - `caps_{md,gp,in,mo}_phone_x1.png`: the traps at 1:1 device px, before above after;
  - `caps_traps_phone_x2.png`: the same at x2;
  - `caps_traps_desktop_x1.png`: the desktop crops;
  - `sim_{md,gp,in,mo}_t*.png`: the iterations;
  - `traps_now_bc.png`: every shipped frame.

**At 1x on the phone** (`caps_*_phone_x1.png`, before above after, the frames at sim 60 and 180), every trap now
reads as the object it is, or close to it:
- **Wolf Pits:** a fan of big pale spikes on the dark hurdle, where small points sat in a patch.
- **Bear Snares:** two dark-iron jaws with pale teeth, where pale rings hid among the leaves.
- **Powder Keg:** a dark keg with its band.
- **Tripwire Charge:** the dark tin with its pale burst between two posts.
- **Minefield:** three round pale mine plates, where there were pale lines.
- **Fougasse** (the smaller gain): a grey cairn, a value step on the pale sand.
- **Wire Snare** (the smaller gain): a bigger, denser coil. Its loops are still wire, so it is the lightest of the
  seven at 1x, and the Wire Snare's team frames left the least room.

The desktop crops agree (`caps_traps_desktop_x1.png`). The units, the forts and the turrets are unchanged, and the
traps stay on their pads among them.

### Scores (job 4; REVIEW's scale; before from REVIEW's jobs 4-5 and the wave reports' trap rows)

| Trap | Before (REVIEW) | After: SS MAT SHD OUT READ MOT (mean) | At 1x |
|---|---|---|---|
| Wolf Pits | 3.22 | 3.4 3.2 3.2 3.2 3.5 3.0 (3.25) | a fan of five big pale spikes on the dark hurdle |
| Bear Snares | 3.23 | 3.4 3.3 3.2 3.2 3.5 3.0 (3.27) | two dark-iron jaws, raised, with big pale teeth |
| Powder Keg | 3.12 | 3.3 3.1 3.1 3.2 3.4 3.0 (3.18) | the keg a third larger: the band reads |
| Fougasse | 3.18 | 3.3 3.2 3.2 3.2 3.4 3.0 (3.22) | a grey cairn on the pale sand |
| Tripwire Charge | 3.22 | 3.3 3.3 3.3 3.2 3.4 3.0 (3.25) | the burst reads at 1x now, between taller posts |
| Minefield | 3.27 | 3.4 3.3 3.3 3.3 3.5 3.0 (3.30) | round pale plates, three mines |
| Wire Snare | 3.28 | 3.4 3.4 3.3 3.3 3.4 3.0 (3.30) | a bigger, denser coil; the lightest gain |

Every trap gains, by 0.02-0.06 by this count. MOT stays the shipped stage set. The traps' scores are held by MOT and by
their size on the lane, so the next lever is not here: a hit reaction or a sprung motion at runtime, or the pads
themselves.

### Checks

All checks ran in one `heavy.sh` slot on 6d380af (`S/world-d/tools/checks.sh`):
- `tests/integrity`, `src/visuals/test`, the Customize screen test and `src/i18n`: 68 files, 4,066 passed, 1 skipped;
- typecheck: green;
- lint: green.

Every trap passed `look_world` against `main-ipy06f` with its HD pair and card stills (table above). The world HD table
needs no change: no base, skin, turret or decoration changed.

### Commits (job 4)

- e915577: the merge of `main-ipy06f` 78bec98;
- da6b7b3: the Chrono Rift ground's code paths (the job 3 grant);
- 6d380af: the seven traps, a WIP backup;
- this commit: the report and the `docs/decisions.md` entry.

## Job 5: the backdrops composed by hand (item 55's batch B3, 2026-12-22)

- **Brief:** `docs/art-round/backdrops-1.md` (T-R3, and the backdrop half of T-R5). **Look reference:** `main` 35372c9
  (`S/world-d/rc`). **Order:** Future, Stone, Medieval, Cosmic, Bronze, Gunpowder, Industrial, Modern.
- **Boards** (before rendering, one per age): `S/world-d/boards/j5/<age>_board.jpg`. Each shows the age's three
  scenes in battle as they are, at game scale (phone 844 x 390, desktop 1280 x 720, troops on the lane), the whole
  strip with the plan painted over it, and the plan's lines.
- **Captures** (`tools/art/scenarios/wd-j5.json`): the 24 scenes in battle with two troops a side, phone (camera
  400-1323) and desktop (300-1700), the same seeds before (35372c9) and after, in `S/world-d/cap_j5/`. The classics use
  `scenes=game`, because without it the capture page dresses an age in its best skin.

### Across every age

- **No light rays** (93c8f12, its own commit, `src/visuals/backdrops/sky.ts`). `paintSky` and `paintSceneSky` drew
  seven additive rays from the sun. They fell from the top left over Stone and Medieval, and over every format 2 scene
  with a sun. Decorative rays are a stock tell (T-R5): a scene's light comes from its own sources. The sun disc, its
  glow and the side glow stay. No test pinned the rays, and the sim's timing is not touched.
- **Less haze** (`scenes/common.py` `LOOK`, as desaturation / haze at the top / haze at the foot):
  - back 0.30/0.30/0.40 → 0.24/0.24/0.32;
  - far 0.22/0.14/0.26 → 0.15/0.08/0.17;
  - mid 0.14/0.04/0.12 → 0.09/0.02/0.07.

  Each scene's own `look` drops by about a third too. The change reaches an age only when that age is re-rendered in
  this job. The colour rule (`sizes.py`: team-band saturation, at most 2% per strip and 3% for the thumbnail) is checked
  per scene.
- **The flocks fly in a band that follows the view's top** (its own commit; `backdropView.ts` `skyBandScale`, test in
  `parallax.test.ts`). This was wave A part 2's open nit: a phone's view ends about 317 lu up, and the code flocks flew
  just above it. Now a short view brings the sky's drifters down with it, as the layers shrink, with the band's top
  60 lu under the view's edge. A tall view (a desktop) keeps the band where it is authored. The phone captures show
  it: the Future drones, the Stone crows.
- **The seam's haze only between two different looks** (b311dc0, its own commit; `backdropView.ts` `seamHazeShown`,
  tests in `provider.test.ts` and `backdropScenes.test.ts`). The pale 30% column at the seam drew in every battle. In
  a battle where both halves show the same age, scene and skin there is no seam to mark, so the column was residue: it
  read as a stripe of fog down the middle of the view. It now draws only when the halves differ.
- **`kit.scaled`** (`scenes/kit.py`): a kit piece built at another size (Castle Hills' castle, the Misty Moor abbey,
  Harbour Town's crane, the siege's ram) without threading a scale through the kit. Two local helpers do the same for a
  whole build: Gunpowder's `_moved` (Treasure Cove's fort, moved left) and Modern's `_placed` (the gate guardian, turned
  nose-up). Nothing else calls them, so no other scene renders differently.

### Future (white on white)

Board: `boards/j5/future_board.jpg`. The orchestrator approved the plan.

- **Spire City** (classic):
  - the city parts: open sky over the park and the canal mouth (x 372-618), and a narrow gap at the river mouth;
  - the sky arch moves over the gap (x 366-604, apex 214), so the left half's landmark stands against the sky;
  - the skyline follows a profile (`sc_profile`): downtown rises left of the arch, with the crown spire the city's
    tallest; the mid district runs lower, and the twisted tower's district rises on the right (crisper haze);
  - fewer domed and ringed caps (they read as a field of pills), with flat roofs, setbacks and a few slanted crowns
    instead;
  - a near tree about twice its size at the plaza's front, and a near dark-glass tower block with white blades and a
    lit lobby (x 944), frame the view and overlap the city;
  - the monorail moves back to the city's foot (the far strip), with a long white span over the park. It ran on the
    plaza at one height across the whole strip, right over the robots; now the near tree and tower overlap it and its
    train;
  - the railing is charcoal and in segments (a pale rail ran at the robots' head height);
  - the far haze drops from 0.18/0.09/0.20 to 0.12/0.05/0.12.
- **Skyway Metropolis:**
  - one great terraced arcology (sandstone tiers, slate glass bands, white parapets, green terraces, a garden crown) is
    the left half's landmark, in place of four alike in the back haze;
  - open sky between it and the right cluster, where the flying-car lanes cross;
  - the towers are blue-grey glass, slate glass and sandstone (`#6A7C90`, `#56667A`, `#B4A48C`, saturation under the
    colour rule's 40%), with white floor bands, frames and skyways, in place of pale grey `#BEC4CE`, which sat close to
    the robots' white. This is the white-on-white fix;
  - the tallest needle tower (352 lu, a white halo ring, a spire and a beacon) is the right half's landmark, its
    cluster joined by skyways at three heights;
  - the guideway starts at a station at the arcology's flank (a white hall, a vaulted canopy over the track's end),
    and the maglev fades in at its mouth;
  - a near plaza tree, planters of three builds, lamps of three builds, one holo kiosk;
  - the parapet is slate under a thin white coping, and the paving is a value darker;
  - the sky's zenith is deeper (`#7EA4C9`; the thumbnail's colour rule held it under 40% saturation).
- **Terraformed Gardens:**
  - the waterfall sky bridge moves right of centre (x 858-1042) and grows (deck 226, towers to 288);
  - one great bio-dome (r 140) as the left half's landmark, and a small one by the lake, in place of three alike;
  - the hills part at x 430-700, and the lake runs to the horizon there;
  - a near old tree (a forked trunk, a broad crown) overlaps the great dome;
  - one vertical farm, and at the left a low orchard terrace;
  - trees of different builds at uneven spacing (broadleaves, a birch pair, an olive, cypresses), and lamps of two
    builds;
  - the lawn is a value darker behind the robots, and the far haze drops from 0.18/0.08/0.20 to 0.12/0.05/0.12.
- **Motion:** every scene keeps its life: the hover discs, the monorail (now behind the near pieces), the beacons, the
  flying cars, the maglev, the holo, the turbines, the waterfall, the drones. The code drones now fly inside a phone's
  view.
- **Budgets** (`sizes.py` OK, colour rule 0.00% in every strip):

  | Scene | Before | After |
  |---|---|---|
  | Spire City | 79,603 B | 79,014 B |
  | Skyway Metropolis | 86,616 B | 80,335 B |
  | Terraformed Gardens | 87,842 B | 89,134 B |

**At game scale** (`cap_j5/j5_future_*_{phone,desktop}_{before,after}`):

- The robots' white now sits a value step over the city. Behind their heads and shoulders are the slate city, the
  charcoal railing, the slate parapet and the darker lawn, where before they had pale grey towers and a pale rail.
- Each scene shows one landmark per half:
  - Spire City: the arch against the sky, and the twisted tower;
  - Skyway Metropolis: the arcology, and the needle tower;
  - Terraformed Gardens: the dome, and the bridge.
- The near pieces overlap the far strip.
- The three scenes no longer share a layout. Spire City is a dense dusk city parted by a park. Skyway Metropolis is a
  bright day of one megastructure and a tower cluster around open sky. Terraformed Gardens is an open lake landscape
  with a low horizon.
- What stays: the seam's 30% grey haze. When both halves show the same scene it draws a pale column through the
  middle of the sky (`HazeLayer`, at the seam between halves). That is the runtime's A11 seam, outside the scene art; it
  is raised with the orchestrator, not changed.

**AI tells** (Part 8, rules 1-6; 7-12 do not apply to scenes):

1. Specific, not average: yes. Each scene now has its own layout and landmarks. The Future reads as slate glass,
   ceramic and sandstone, not white-on-white neon.
2. Seen in its set at game scale: yes, in battle on both viewports beside the lane and the troops.
3. No residue: yes.
4. One measured look: yes. The scene outline, the light from the upper left, the palette and the detail density hold.
5. Detail with a purpose: yes. Detail sits at the landmarks and near pieces, and the rest areas are quieter (fewer
   caps, fewer pill tops).
6. Things work, and glow is a signal: yes. The light comes from windows, lamps, beacons and lobbies only; no rays, no
   glowing seams. The station's mouth is where the train fades in (a dark opening, not a glow).

**Scores** (REVIEW's scale, SS MAT SHD OUT READ MOT; before = REVIEW job 7's after for wave D):

| Scene | Before | After | What holds it back |
|---|---|---|---|
| Spire City | 3.33 | 3.6 3.3 3.4 3.3 3.6 3.3 (3.42) | the towers stay one material family; the monorail is thinner now |
| Skyway Metropolis | 3.32 | 3.6 3.4 3.4 3.3 3.6 3.4 (3.45) | the station's pod shape; the open sky is pale at the horizon |
| Terraformed Gardens | 3.33 | 3.5 3.3 3.3 3.3 3.5 3.4 (3.38) | the hills stay soft lumps; the lake band is flat |

**Checks** (checks.sh through `heavy.sh`, on the tree with the Future scenes and the flocks band):
`tests/integrity`, `src/visuals/test`, the Customize screen and the i18n tests: 69 files, 4,074 tests pass. Typecheck 0,
lint 0.


### Stone (the light shafts)

Board: `boards/j5/stone_board.jpg`. The light shafts were the sky's runtime rays, gone with 93c8f12.

- **Smoke Mountain** (classic):
  - the volcano becomes the scene's one landmark: base radius 290 → 340 and height 194 → 252 (it stood no taller than
    the snow peaks beside it), with its forest belt, crater glow and plume;
  - a near stand of three big spruces on a mossy rock knoll at the left (x -34..72, up to 236 lu), behind a grassy lip,
    overlapping the far peaks;
  - the bank's pines gather in two stands and the near stand, with clearings between them (sixteen were spread along
    the bank);
  - the far forest clusters have uneven sizes and gaps (sixteen stood every 112 lu);
  - a split erratic boulder and a birch stand by the lean-to, as the right half's near piece;
  - the far haze drops from 0.20/0.10/0.22 to 0.13/0.05/0.12.
- **Glacier Valley:**
  - a near snow-laden spruce (226 lu) and an ice boulder at the bank's front on the left;
  - the ice-cave crag under the frozen fall is a third bigger and closer, with a wider mouth and longer icicles: the
    right half's near piece;
  - the spruce stands are uneven, with gaps by the crag and on the right (they repeated at one height);
  - a dark rock ledge breaks the bank's front under the camp, and a meltwater channel runs from the cave;
  - the haze is the new default.
- **Sabre Savanna:**
  - one huge near acacia (236 lu) at x 1058, its crown over the escarpment: the right half's foreground piece;
  - the bank's acacias come in three builds (a broad flat-topped thorn, a tall narrow umbrella, a low wide young tree)
    at uneven spacing, where five of one build stood; the far acacias vary the same way;
  - the escarpment parts at x 700-1000, so the plain runs to the horizon behind the herd;
  - the far haze drops from 0.20/0.10/0.22 to 0.13/0.05/0.12. The dust stays as the scene's warm horizon, and the
    colour rule holds (mid 1.07% → 0.93%).
- **Motion:** the plume, the camp smoke and fire, the waterfall, the aurochs, the hunters, the mammoths, the eagle,
  the sabre-tooth's tail, the deer, the vultures and the dust devil all stay. The code flocks now fly inside a phone's
  view.
- **Budgets** (`sizes.py` OK):

  | Scene | Before | After | Colour rule mid (before → after) |
  |---|---|---|---|
  | Smoke Mountain | 94,085 B | 98,235 B | 0.03% → 0.26% |
  | Glacier Valley | 102,249 B | 103,959 B | 0% |
  | Sabre Savanna | 93,634 B | 96,676 B | 1.07% → 0.93% |

**At game scale** (`cap_j5/j5_stone_*`):

- No rays.
- The volcano dominates the classic's middle.
- The greens and browns are less grey.
- The crows' code flock sits inside the phone view's top, and was cut at the edge before.
- The three scenes keep different layouts: a summer valley under the volcano, a winter glacier between twin peaks, and
  a hazy savanna under a natural arch.
- What holds them: the near pieces sit at the strips' ends, so the capture camera (x 400-1323) shows them only at its
  edges. A player sees them when the camera is at their base or follows a push.

**AI tells** (rules 1-6):

1. Specific: yes (the volcano, the glacier, the arch; the hide camps).
2. Seen at game scale: yes.
3. No residue: yes.
4. One look: yes.
5. Detail with a purpose: yes, with fewer repeats (the pines' and acacias' rows broken).
6. Glow as signal: yes, with no rays; the fire, the crater and the tents' doors at night.

**Scores** (REVIEW's scale; before = REVIEW's latest scene scores, wave A part 2 and job 2):

| Scene | Before | After | What holds it back |
|---|---|---|---|
| Smoke Mountain | 3.47 | 3.6 3.3 3.4 3.4 3.7 3.6 (3.50) | the far hills stay soft lumps; the spruces are one build at many sizes |
| Glacier Valley | 3.50 | 3.6 3.4 3.3 3.4 3.7 3.6 (3.50) | the camp still stands on one band; the snow bank is pale |
| Sabre Savanna | 3.45 | 3.6 3.2 3.3 3.4 3.8 3.6 (3.48) | the dust haze on the far strip; the near acacia shows at the phone view's edge |


### Medieval

Board: `boards/j5/medieval_board.jpg`.

- **Castle Hills** (classic):
  - the castle is built at 1.25 (`kit.scaled` about its base, with its footing, the keep's cones and the pennants'
    anchors) on a higher hill (102 → 122): the scene's landmark, where it read as a small block on the horizon line;
  - a near oak with a forked trunk and a broad crown at the bank's front on the left;
  - trees of different builds at uneven spacing (two oaks, a pair of poplars, a willow at the mill pond, the orchard),
    where seven broadleaves of one build stood along the bank;
  - the church's tower and spire are taller, the right half's landmark;
  - the far haze drops from 0.18/0.09/0.22 to 0.12/0.05/0.12.
- **Misty Moor:**
  - the abbey ruin is built at 1.2 about its rise, the left half's landmark. The bell's pivot sits at the belfry now
    (x 548; it hung 28 lu left of it);
  - a near wind-bent hawthorn, its crown streaming downwind, and a leaning standing stone on the left. The moor's one
    small hawthorn by the wall became gorse in flower;
  - the moor dips into a valley at x 860-1100, beyond the lone tower's rise;
  - the far haze drops from 0.18/0.08/0.20 to 0.12/0.05/0.12, and the fog banks stay (the scene's own weather).
- **Harbour Town:**
  - the waterfront's merchants' houses come in uneven widths and heights (seven heights, four gable steps), with two
    streets climbing between them and the market belfry over them, where eighteen gables of one height stood in an
    even row;
  - on the quay, four builds at different heights with a stepped street between them: broad and tall-narrow timber
    houses, a stone crow-stepped warehouse with a hoist, and a low thatched tavern with a sign. Eight houses of two
    builds stood there;
  - the treadwheel crane at 1.35 and a moored cog's mast with its furled sail and shrouds beside it, the right half's
    near pieces; the lighthouse stays the landmark;
  - the far haze is lower.
- **Motion:** the pennants, the mill wheel, the cart, the swans, the crows, the bell, the fog banks, the gulls, the
  windmill and the cogs all stay.
- **Budgets** (`sizes.py` OK):

  | Scene | Before | After | Colour rule |
  |---|---|---|---|
  | Castle Hills | 99,291 B | 104,765 B | at most 0.03% |
  | Misty Moor | 69,383 B | 77,491 B | at most 0.10% |
  | Harbour Town | 84,339 B | 89,659 B | at most 0.01% |

**At game scale** (`cap_j5/j5_medieval_*`):

- The castle dominates the classic's left, and the near oak frames it.
- Harbour Town reads as a town that climbs, with the crane and the mast as the near pieces.
- The seam haze is gone in these captures (b311dc0).

**AI tells:**

1. Specific: yes.
2. Seen at game scale: yes.
3. No residue: yes.
4. One look: yes.
5. Detail with a purpose: yes, with no row of one build left in these views.
6. Glow as signal: yes (windows, the lighthouse, the tavern's lamp; no rays).

**Scores** (before = REVIEW's latest scene notes):

| Scene | Before | After | What holds it back |
|---|---|---|---|
| Castle Hills | 3.13 (under Winterfall) | 3.6 3.3 3.4 3.4 3.7 3.6 (3.50) | the downs stay soft lumps |
| Misty Moor | 3.42 | 3.5 3.3 3.3 3.4 3.7 3.6 (3.47) | the moor's band of rises is still long |
| Harbour Town | 3.42 | 3.6 3.4 3.4 3.4 3.7 3.6 (3.52) | the crane reads as a dark tower |


### Cosmic

Board: `boards/j5/cosmic_board.jpg`.

- **Basalt Moon** (classic):
  - the basalt and the dust turn from violet-grey to near-neutral charcoal greys. The violet stays in the sky and the
    nebula, so the age's purple troops now read against the moon by hue as well as by value (troops, lane and rock
    were one purple);
  - the fluted column tower grows by about a third (224 lu), the left half's landmark, and the slanting outcrop on the
    right becomes the right half's;
  - the broken column stand comes nearer and twice as tall at the left, with fallen columns at its foot: a near piece
    over the far plain;
  - the tablelands on the horizon break into one tall butte, one low one, a tall one and a middling one, with a gap
    where the planet hangs, where five flat tops stood at one height.
- **Ringed Giant:**
  - the asteroid belt gathers into five clumps of mixed sizes along the rings' plane, with gaps between them. Before,
    forty-six rocks of one size ran across the sky as a dotted line;
  - the deck's second panel truss becomes a rack of cargo pods, and the right habitat becomes a dome. No prop repeats
    in a view;
  - a near piece: a big relay dish on a truss mast at the deck's front (x 944, to z 214), with a blinking beacon;
  - the regolith turns near-neutral grey; the giant keeps its ochre-violet bands.
- **Nebula Shipyard:**
  - the nebula's baked clouds turn from the stock bright violet to a dusty violet-grey with a cool grey-teal second
    tone at low saturation: a lit cloud, not a glow (T-R5);
  - the right-hand gantry becomes a lattice service tower with two platforms, so the two sides of the drydock are no
    longer one build twice;
  - a near piece: a hull plate on its cradle at the deck's front (x 930), with a crane hook hanging over it;
  - the deck turns near-neutral grey under the troops. The ark under construction stays the landmark, left of centre.
- **Haze:** the looks stay as wave D set them; the far strip was already a step clear of the sky.
- **Motion:** the shooting stars, the shuttle, the drifting asteroids, the welding sparks and the beacons all stay.
- **Budgets** (`sizes.py` OK; the Nebula's far strip is at 38,568 B of 38,912 B):

  | Scene | Before | After | Colour rule |
  |---|---|---|---|
  | Basalt Moon | 55,007 B | 55,647 B | at most 0.03% |
  | Ringed Giant | 71,206 B | 67,224 B | at most 0.09% |
  | Nebula Shipyard | 87,475 B | 89,294 B | at most 0.08% |

**At game scale** (`cap_j5/j5_cosmic_*`; the lane strip below differs because of job 3's Chrono Rift ground change):

- On the Basalt Moon the purple troops now stand off the grey rock, and the near column stand is the darkest value
  in the view.
- The Ringed Giant's dish and the Nebula's hull plate first stood at x 1080-1140, right of the phone's view at the
  capture's camera. A follow-up commit moved both to about x 940, where the phone's view shows them on its right edge
  from the first frame (re-captured).
- The Nebula's clouds read as cloud, not light.

**AI tells:**

1. Specific: yes.
2. Seen at game scale: yes.
3. No residue: yes.
4. One look: yes.
5. Detail with a purpose: yes. The asteroid line and the twin gantries are gone.
6. Glow as signal: yes. The nebula no longer glows; only the beacons, the welding sparks and the windows do.

**Scores** (before = REVIEW's latest scene notes):

| Scene | Before | After | What holds it back |
|---|---|---|---|
| Basalt Moon | 3.37 | 3.6 3.3 3.4 3.4 3.7 3.5 (3.48) | the plain between the buttes is still wide and even |
| Ringed Giant | 3.33 | 3.5 3.3 3.3 3.4 3.7 3.5 (3.45) | the deck's props stay small beside the giant |
| Nebula Shipyard | 3.30 | 3.5 3.3 3.4 3.4 3.7 3.5 (3.47) | the clouds stay soft bands |

### Gunpowder

Board: `boards/j5/gunpowder_board.jpg`.

- **Star Fort Coast** (classic):
  - a near piece: a stone pine at the bank's front, right of the cottage (x 900-1000, about 210 lu), its bare trunk
    forking under a flat umbrella crown: the right frame of the phone's view;
  - the poplars gather into a pair by the powder magazine, a tall pair on the far-left dunes and a lone one on the
    right dunes, instead of eight in two even rows of three;
  - the star fort stays the landmark, left of the strip's centre, with the lighthouse on the right; the far haze drops
    from 0.15/0.05/0.12 to 0.11/0.04/0.10, so the fort's pale stone keeps its edge against the sea.
- **Treasure Cove:**
  - the fort's headland moves 80 lu left, off the strip's centre (built about its old place and moved whole);
  - the islands lose their mirror: low wooded hills on the left, and one tall old volcano with a shoulder on the
    right, instead of two matching pairs of peaks;
  - a near piece: one great palm at the bank's front on the left (about 280 lu), leaning in over the lane, with long,
    narrow fronds of its own. Its crown frames the top-left of the view;
  - one swaying crown (x 700) instead of two: both drew the same crown in one view, and a second crown would not fit
    the 14 KB props budget. The other palms stand in clusters of different heights and leans;
  - the far haze drops from 0.22/0.14/0.26 to 0.12/0.05/0.12.
- **Windmill Polder:**
  - the mills come in four builds: the near gallery mill stays the landmark (x 360); in the far strip a post mill (a
    tarred timber body on a brick roundhouse, with a ladder and a tail pole), a round brick tower mill and a thatched
    ground-sailer, instead of three of the near mill's build. Each keeps its turning sails;
  - pollard willows (knotwilgen) stand along the ditch in a row of three, a pair, lone ones and a row on the right,
    instead of ten round crowns on sticks. A great one at the bank's front over the farmhouse is the near piece;
  - the farms come in four builds: stolp farms under their pyramid of thatch, long farms with a hay barrack beside
    them, and a cottage with a tiled roof, instead of five brick boxes. The farm's white gate stands in the fence, and
    the cows come in four poses (grazing, lying, standing, a calf);
  - the horizon keeps one poplar row (three drew the same comb), and the second village has a lantern tower instead of
    a second spire;
  - the far haze drops from 0.18/0.08/0.18 to 0.13/0.05/0.12.
- **Motion:** the fort's flag, the frigates, the sloop, the gulls, the parrots, the swaying crown, the foam, the
  campfire's smoke, the mills' sails, the drawbridge and the barge all stay.
- **Budgets** (`sizes.py` OK):

  | Scene | Before | After | Colour rule |
  |---|---|---|---|
  | Star Fort Coast | 73,990 B | 76,364 B | 0 |
  | Treasure Cove | 95,217 B | 95,740 B | at most 0.09% |
  | Windmill Polder | 82,677 B | 91,833 B | at most 0.42% |

  Treasure Cove's props stay at 14.0 KB of 14 KB with one crown fewer; the Windmill Polder's props sheet was already at
  the encoder's lowest step (q58) before this job and is unchanged.

**At game scale** (`cap_j5/j5_gunpowder_*`):

- The stone pine frames the Star Fort's phone view on the right, and the fort still carries the view.
- Treasure Cove's near palm hangs its fronds over the top-left corner; the fort sits left of centre with the cove's
  water and the sloop beside it.
- The polder reads as a Dutch polder: four mills of four builds, the pollard rows, the stolp farms, the white gate.

**AI tells:**

1. Specific: yes (the stone pine, the knotwilgen, the stolp farms and hay barracks, the post mill).
2. Seen at game scale: yes.
3. No residue: yes.
4. One look: yes.
5. Detail with a purpose: yes, with no row of one build left in these views.
6. Glow as signal: yes (windows, the lighthouse, the bridge's lamps; no rays).

**Scores** (before = REVIEW's latest scene notes):

| Scene | Before | After | What holds it back |
|---|---|---|---|
| Star Fort Coast | 3.37 | 3.6 3.3 3.3 3.3 3.6 3.3 (3.43) | the clouds stay flat cut-outs |
| Treasure Cove | 3.40 | 3.6 3.3 3.3 3.3 3.7 3.5 (3.45) | one swaying crown instead of two |
| Windmill Polder | 3.40 | 3.6 3.3 3.3 3.4 3.7 3.6 (3.48) | the field strips stay a busy band |

### Modern

Board: `boards/j5/modern_board.jpg`.

- **City Skyline** (classic):
  - the Art Deco tower grows to 128 lu (from 92) and stands alone over the centre-left: the back row's towers beside it
    come down from 96 and 100 to about 60, and the tall group stays on the left;
  - a near piece: a great timber water tank on its own steel tower at the bank's front (x 930, about 190 lu), its legs
    braced in two stages, a catwalk round the tank's foot and a ladder up to it. Two more roof tanks of the same build
    go;
  - a park cuts a green notch into the city's front blocks (x 70-190), so the wall of blocks breaks. A plane tree with
    a broken crown stands by the siding instead of a third round tree, and the riverside lamps come in two builds, four
    instead of six;
  - the far haze drops from 0.20/0.09/0.20 to 0.13/0.05/0.12; the rows keep their own steps of haze toward the sky.
- **Desert Airbase:**
  - one great mesa left of the control tower is the landmark (x 330, 188 lu with a second tier), with a long low
    escarpment on the right and one spire on the left, instead of big and slender buttes taking turns along the
    horizon;
  - a near piece: the gate guardian, a retired jet fighter climbing at 26 degrees on its concrete pylon at the bank's
    front (x 128, about 130 lu), instead of a second transport parked on the sand;
  - two small planes on the far apron instead of five of one model. The near half keeps its own transport at the big
    hangar;
  - the far haze drops from 0.18/0.08/0.18 to 0.13/0.05/0.12, so the mesas' ochres keep their colour.
- **Monsoon River:**
  - limestone karst towers rise out of the misty ridges behind the jungle, in two groups with a gap between them, with
    the jungle clinging to their crowns: the horizon breaks, and the scene gets a shape of its own;
  - a near piece: a great clump of bamboo at the bank's front on the left (x 112, about 230 lu), its culms fanning out
    and arching over, with sprays of narrow leaves;
  - the stilt village comes in three builds: a longhouse in the middle with its ridge along the bank, a rice store on
    posts with rat guards, and three huts of three sizes. One rain tree with a wide flat crown replaces two round ones,
    and the palms stand as a pair, two lone ones and a pair, where eight stood in even pairs. A third of the fern clumps
    go to give the strip's bytes to the bamboo;
  - the far strip keeps the global look's haze and a little more (0.16/0.08/0.16, from 0.22/0.14/0.26): the dense
    canopy is the monsoon's air, and its bytes stay in budget.
- **Motion:** the bridge traffic, the tug, the freight train, the pigeons, the radar dish, the windsock, the plane
  landing, the vultures, the patrol boat, the waterfalls' sheen, the fog bank and the birds all stay.
- **Budgets** (`sizes.py` OK):

  | Scene | Before | After | Colour rule |
  |---|---|---|---|
  | City Skyline | 96,188 B | 100,117 B | 0 |
  | Desert Airbase | 89,669 B | 91,875 B | at most 0.02% |
  | Monsoon River | 101,959 B | 109,666 B | at most 0.01% |

  The Monsoon River is the heaviest scene in bytes: its mid strip is at 49,082 B of 49,152 B, at the encoder's q72 (a
  first render with fourteen bamboo culms and all the ferns fell to q60).

**At game scale** (`cap_j5/j5_modern_*`):

- City Skyline's dark Art Deco tower now carries the skyline, and the water tank frames the right of the view.
- The Desert Airbase's great mesa fills the left half's horizon; the gate guardian climbs at the phone's left edge.
- The Monsoon River's bamboo clump frames the left; the longhouse breaks the village's row of peaks.

**AI tells:**

1. Specific: yes (the timber water tank, the gate guardian, the karst towers, the longhouse and the rice store).
2. Seen at game scale: yes.
3. No residue: yes.
4. One look: yes.
5. Detail with a purpose: yes. The rows of one build (water tanks, round trees, parked planes, stilt huts, palms in
   pairs) are gone from these views.
6. Glow as signal: yes (windows, the beacons, the lamps; no rays).

**Scores** (before = REVIEW's latest scene notes):

| Scene | Before | After | What holds it back |
|---|---|---|---|
| City Skyline | 3.37 | 3.6 3.3 3.4 3.4 3.7 3.5 (3.48) | the city's fabric is still a dense pale wall behind the park |
| Desert Airbase | 3.38 | 3.6 3.3 3.4 3.3 3.7 3.5 (3.47) | the jet on its pylon is small at game scale |
| Monsoon River | 3.38 | 3.5 3.3 3.3 3.4 3.6 3.5 (3.43) | the canopy stays a texture of round crowns; the mid at q72 |

### Bronze

Board: `boards/j5/bronze_board.jpg`.

- **Hill Temples** (classic):
  - a near piece: one great gnarled olive at the bank's front (x 660, about 140 lu), its trunk twisting into three limbs
    and its crown in flattened clumps of two silvery greens with gaps between them. It stands right of the hill temple
    and frames it. The first render put it at x 470, in front of the temple: at game scale it hid the landmark, and its
    crown, the kit's olive scaled up, read as a cloud of round puffs;
  - the cypresses gather into a tall stand of three by the shrine, a lone tall one in the vineyard and a pair on the
    right, where eleven stood in even pairs along the bank;
  - the olives stand in two groves with a clear gap between them;
  - the far haze drops from 0.22/0.14/0.26 to 0.12/0.05/0.12, so the limestone, the olive greens and the terracotta
    keep their colour, and the volcano's ash cone reads on the horizon.
- **Aegean Harbour:**
  - the whitewashed town on its headland breaks its stack of equal cubes: houses of four sizes and heights, stair
    streets between them, domes and roof terraces;
  - a near piece at the quay: a beached galley's high curved stern with its steering oar, and an amphora stack beside
    it;
  - the cypresses stand as a pair, a lone one and a pair, instead of a row along the shore; lanterns of the quay at
    three places;
  - the lighthouse column stays the landmark right of the town.
- **Siege of the Bronze City:**
  - the besieged city grows into the landmark: its walls rise from 58 to 70, with the citadel's temple and the smoke
    plumes over them, and the wooden horse stands left of it, taller than the walls;
  - the camp's tents come in three builds (ridge tents, bell tents, lean-tos) in clusters with lanes between them,
    instead of rows of one ridge tent; the command pavilion stays the right half's mark;
  - a near piece: the battering ram's shed at the bank's front, at 1.32;
  - the dust haze drops from 0.20/0.10/0.22 to 0.13/0.05/0.12, and the dust stays at the horizon.
- **Motion:** the altar flame, the goatherd and his goats, the lighthouse fire, the galleys at sea and at their moorings,
  the gulls, the city's banners, the chariot, the crows and the smoke all stay.
- **Budgets** (`sizes.py` OK):

  | Scene | Before | After | Colour rule |
  |---|---|---|---|
  | Hill Temples | 87,551 B | 92,472 B | at most 0.04% |
  | Aegean Harbour | 74,138 B | 75,359 B | at most 0.30% |
  | Siege of the Bronze City | 87,717 B | 87,966 B | at most 0.19% |

**At game scale** (`cap_j5/j5_bronze_*`; Hill Temples re-captured at 22:57 with the olive at x 660):

- The hill temple stays the landmark of the classic's view, with the great olive framing it on the right.
- The Aegean town reads as a town of houses of different sizes climbing its headland, not a stack of one cube.
- The besieged city is the siege's landmark, its walls over the camp; the ram's shed stands in front.

**AI tells:**

1. Specific: yes (the olive, the galley's stern, the ram's shed, the bell tents).
2. Seen at game scale: yes.
3. No residue: yes.
4. One look: yes.
5. Detail with a purpose: yes. The rows of one build (cypress pairs, cube houses, ridge tents) are gone from these
   views.
6. Glow as signal: yes (the altar flame, the lighthouse fire, the camp fires, windows; no rays).

**Scores** (before = REVIEW's latest scene notes; Hill Temples has none, so its before is mine):

| Scene | Before | After | What holds it back |
|---|---|---|---|
| Hill Temples | 3.35 (mine) | 3.5 3.3 3.4 3.4 3.7 3.5 (3.47) | the olive groves stay kit puffs |
| Aegean Harbour | 3.42 | 3.6 3.3 3.3 3.3 3.7 3.7 (3.48) | the galley's stern stands right of the phone's view |
| Siege of the Bronze City | 3.45 | 3.6 3.3 3.3 3.4 3.8 3.6 (3.50) | the camp's tents are small at game scale |

### Industrial

Board: `boards/j5/industrial_board.jpg`.

- **Iron Valley** (classic):
  - a cotton mill by the canal becomes the landmark right of centre (x 790-1000): five brick storeys with stone string
    courses and rows of tall windows, a stair tower with a pyramid cap at its left end, the engine house with its great
    arched window at its right. Its roof rises over the viaduct's deck, so the viaduct stops reading as one band across
    the view;
  - a near piece: the mill's own chimney at the bank's front (x 958, about 275 lu), octagonal on a square plinth with a
    corbelled stone crown and soot at its mouth, smoking. It stands over the mill's right end;
  - the rows vary: the right flank's terrace is stone weavers' cottages with a long band of top-floor windows; a
    foundry hall with a raised lantern replaces the second row of saw-tooth sheds; three far chimneys of three heights
    replace five; the lamps come in three builds (a swan-neck, a lantern on a column with its ladder bar, a double arm)
    instead of six of one;
  - the far haze drops from 0.22/0.14/0.26 to 0.11/0.04/0.10. The smog stays in the sky, and the brick and slate keep
    their colour.
- **Viaduct Gorge:**
  - a near piece: a great Scots pine at the bank's front (x 926, about 260 lu), its trunk orange-brown above a kink, its
    crown in dark clumps;
  - the mid's trees come in four kinds: spruce stands of different sizes, a larch (slim, light, many short tiers), a
    pair of birches, and the Scots pine, instead of fifteen spruces of one build;
  - the telegraph poles carry their wires (two sagging lines from pole to pole) and stand a little out of true, so they
    read as one line, where poles stood alone at even steps; the pole beside the signal steps aside;
  - the mountains form one massif with its summit left of the gorge, a ridge falling away to the right and a second
    group far right, instead of twelve peaks at even steps;
  - the far haze drops to 0.12/0.05/0.12. Grass tufts and boulders are thinned to give the strip's bytes to the trees
    and the wires.
- **Zeppelin Docks:**
  - a near piece: the tail of an airship's hull frame on two timber cradles on the apron (x 760-950), turned so its
    length shows: four main rings of duralumin girders narrowing to the tail cone's point, stringers, and wire bracing
    in some panels. A first try, a single ring with spokes, read as a fairground wheel at game scale;
  - the hangars stay the landmark on the left, with the mast and its swaying airship right of them. The second mast
    becomes a squat stub mast on its bogie, its airship low over the field;
  - the works on the field's far edge are now a saw-tooth shed, a row of poplars, the envelope works with a water tank
    on its roof, and a low store, instead of nine of one block. The huts come in three builds on the field and three
    on the apron, instead of five and five of one. One gas holder fewer opens up the right;
  - one lattice searchlight tower and one timber one instead of three of one build; a drum winch and a capstan
    instead of three drums; two lamps of two heights; less far haze (0.13/0.05/0.12 from 0.18/0.08/0.18).
- **Motion:** the train on the viaduct, the winding wheel, the crane's jib, the narrowboat, the smoke, the steam
  train into the tunnel, the waterfall's sheen, the hawks, the moored airship, the drifting airship and the gulls all
  stay.
- **Budgets** (`sizes.py` OK):

  | Scene | Before | After | Colour rule |
  |---|---|---|---|
  | Iron Valley | 68,635 B | 77,229 B | at most 0.06% |
  | Viaduct Gorge | 98,611 B | 100,807 B | at most 0.39% (thumbnail 2.75% of 3%) |
  | Zeppelin Docks | 75,355 B | 87,267 B | 0 |

  The Viaduct Gorge's mid strip sits at the encoder's q76 within 48 KB, as before this job. Its thumbnail's team-band
  share rose from 1.44% to 2.75% with less haze on the far strip, under the 3% rule.

**At game scale** (`cap_j5/j5_industrial_*`; Viaduct Gorge re-captured at 22:58 with the thinner wires):

- Iron Valley's mill and its chimney carry the right of the view, and the viaduct no longer runs as one band; with less
  haze the chimneys, the viaduct and the terraces read in their brick.
- The Scots pine frames Viaduct Gorge's view on the right; the viaduct stays the landmark under the thinner wires.
- The airship's tail frame stands at the right of the Zeppelin Docks' phone view, with the stub mast and its airship
  behind it.

**AI tells:**

1. Specific: yes (the cotton mill and its octagonal chimney, the weavers' cottages, the Scots pine, the stub mast, the
   tail frame).
2. Seen at game scale: yes. The first Zeppelin near piece read as a Ferris wheel at game scale and was replaced.
3. No residue: yes. The unused ring frame builder was deleted.
4. One look: yes.
5. Detail with a purpose: yes. The rows of one build (chimneys, lamps, spruces, works blocks, huts, searchlight
   towers) are gone from these views.
6. Glow as signal: yes (windows, lamps, the signal box, the searchlights; no rays).

**Scores** (before = REVIEW's latest scene notes; Iron Valley has none, so its before is mine):

| Scene | Before | After | What holds it back |
|---|---|---|---|
| Iron Valley | 3.30 (mine) | 3.6 3.3 3.4 3.4 3.7 3.6 (3.50) | the viaduct still spans most of the strip |
| Viaduct Gorge | 3.40 | 3.6 3.3 3.3 3.4 3.6 3.5 (3.45) | the mid strip at q76; the far forest is a texture |
| Zeppelin Docks | 3.40 | 3.6 3.3 3.3 3.4 3.7 3.5 (3.47) | the field between the hangars and the mast stays open and flat |

### Frame time

Not measured. `quiet.sh` waits until neither Blender slot is held, and FACES held `blender-1` for its roll-out from
21:02 to about 01:30. What the job changed cannot add cost at runtime:

- every strip keeps its pixel size, and only the texture contents changed;
- no scene gains a sprite, a prop frame or an emitter:
  - Treasure Cove loses one crown sprite;
  - Iron Valley loses one smoke emitter (two chimneys out, the mill's in);
- the seam's haze now draws in fewer battles (b311dc0);
- the flocks' band is one multiply per drifter (971cff7).

The heaviest scene in bytes is the Monsoon River (109,666 B, from 101,959 B). That is the one to time when the
`quiet` lock is free.

### Checks

- `sizes.py`: OK for all 24 scenes (budgets and the colour rule).
- Full install: 69 test files, 4,076 tests, typecheck and lint green (`tests/integrity`, `src/visuals/test`, the
  Customize screen test, `src/i18n`), before every age's commit from Cosmic on. The Future, Stone and Medieval commits
  and the two runtime commits ran the same checks.
- Captures: all 48 scenarios before (35372c9) and after, each after of a scene's last version. The Future and Stone
  afters were re-taken without the seam column.
- Final run on the closing tree (22:48-22:53): 69 test files, 4,076 tests, typecheck and lint green.

### Evidence (job 5)

All under `S/world-d/`:

- **Boards:** `boards/j5/<age>_board.jpg`, with their plans in `boards/j5/<age>_plan.json`.
- **Strips before and after:** `boards/j5/<age>_strips_now.png` and `<age>_strips_after*.png`.
- **Captures:** `cap_j5/j5_<age>_<scene>_<phone|desktop>_<before|after>/`.
- **Before/after pairs at game scale:** `boards/j5/pairs/j5_<age>_<scene>_<vp>.png`.

### Scores (job 5; REVIEW's scale: SS MAT SHD OUT READ MOT; before from REVIEW's latest scene notes)

| Age | Scene | Before | After |
|---|---|---|---|
| Stone | Smoke Mountain | 3.47 | 3.50 |
| Stone | Glacier Valley | 3.50 | 3.50 |
| Stone | Sabre Savanna | 3.45 | 3.48 |
| Bronze | Hill Temples | 3.35 (mine) | 3.47 |
| Bronze | Aegean Harbour | 3.42 | 3.48 |
| Bronze | Siege of the Bronze City | 3.45 | 3.50 |
| Medieval | Castle Hills | 3.13 | 3.50 |
| Medieval | Misty Moor | 3.42 | 3.47 |
| Medieval | Harbour Town | 3.42 | 3.52 |
| Gunpowder | Star Fort Coast | 3.37 | 3.43 |
| Gunpowder | Treasure Cove | 3.40 | 3.45 |
| Gunpowder | Windmill Polder | 3.40 | 3.48 |
| Industrial | Iron Valley | 3.30 (mine) | 3.50 |
| Industrial | Viaduct Gorge | 3.40 | 3.45 |
| Industrial | Zeppelin Docks | 3.40 | 3.47 |
| Modern | City Skyline | 3.37 | 3.48 |
| Modern | Desert Airbase | 3.38 | 3.47 |
| Modern | Monsoon River | 3.38 | 3.43 |
| Future | Spire City | 3.33 | 3.42 |
| Future | Skyway Metropolis | 3.32 | 3.45 |
| Future | Terraformed Gardens | 3.33 | 3.38 |
| Cosmic | Basalt Moon | 3.37 | 3.48 |
| Cosmic | Ringed Giant | 3.33 | 3.45 |
| Cosmic | Nebula Shipyard | 3.30 | 3.47 |

The mean goes from 3.38 to 3.47. Three things hold the scenes under 3.5:

- **MAT:** the strips stay flat toon fills at their budgets.
- **MOT:** the ambient set is the shipped one, unchanged.
- **The far textures:** the far canopies, forests and city fabrics are still made of many small repeated forms, and
  only a new kit piece per texture would lift them.

### Commits (job 5)

- **Runtime and set-up:**
  - 93c8f12: `sky.ts`, the rays removed;
  - c0bef01: the scenarios;
  - 030d4c7: the merge of `main-ipy06f` 85e8ae7;
  - 971cff7: the flocks' band;
  - b311dc0: the seam's haze.
- **The ages:**
  - Future: 29192c1 (WIP, with `common.py`'s lower `LOOK`) and 5c7b282;
  - Stone: 0d352b9;
  - Medieval: 1c1d09e, with `kit.scaled`;
  - Cosmic: 0876095, with the near-piece follow-up 11cb6e8;
  - Gunpowder: fca9e9a;
  - Modern: 99a7045;
  - Bronze: 88cb356;
  - Industrial: 142fef0.
- **The close:** c9a8eab (this report's close and the `decisions.md` entry); the last captures' notes in the commit
  after it.

## Job 6: the backgrounds made logical and impressive (owner item 56, 2026-12-24)

- **The owner's words:** "Many of the backgrounds are very AI-like, with illogical things such as crooked roofs and things
  that make no sense. Fix it, so the backgrounds become beautiful and logical, not AI-like, so you get an impressive
  feeling of playing the game."
- **Set-up:** `world-d` fast-forwarded to `orch-check` 459fd75. The render set-up is checked: the venv's `bpy`, PIL and
  numpy are there, every scene script parses with no undefined names, and the lock tools are in place. The audit
  (SCENE-AUDIT, `docs/art-round/scene-logic-audit.md` on `scene-audit`) arrives age by age.

### The kit-level causes found (before the audit)

1. **Rhombus roofs.** A roof drawn as a four-segment lathe with `squash` and a 45° turn is not a hipped roof:
   - `Geo.lathe` squashes the section before it turns it, so the eaves come out a rhombus over rectangular walls;
   - its corners stick out past two walls and fall short of the other two: the crooked roofs;
   - every Iron Valley terrace (`terrace_row`), the chapel, the brick works, the signal box, the linesman's hut, the
     Medieval thatch at x 1080 and `kit.cube_house`'s tiled roofs are built this way;
   - a four-segment spire without the turn sits as a diamond on its square tower.
2. **Rows of buildings at random yaws:**
   - Hill Temples' village ±16°;
   - the Aegean town ±10° and ±12°;
   - City Skyline's towers and blocks ±8°/±14°;
   - Spire City ±8°;
   - the siege city's houses ±4°.
   Neighbours that face different ways read as a jumble of crooked boxes.
3. **Roofs placed by hand.** Walls and roof are separate calls with a hand-computed height, so nothing ties the eaves
   to the wall top.
4. **Scatter at random heights.** About twenty loops place bushes, trees and olives at a random z on a narrow depth
   band, with no ground under them, for example:
   - Treasure Cove's far bushes hang over the sea;
   - Terraformed Gardens' broadleaves stand 10-60 lu above their land;
   - the hill bushes and olives of Hill Temples and Iron Valley.
5. **Crowns as free clumps.** The great trees of job 5 (olive, stone pine, Scots pine, plane tree, rain tree) and the
   kit's olive scaled up place foliage clumps at fixed points, with branches that do not reach them.
6. **Structures finished by sprites vanish:**
   - What is drawn as a sprite: mill sails, palm crowns, the drawbridge's leaves, dishes, jibs, the moored airship.
   - On Lite: only the first three sprites are kept (`SPRITE_LIMITS.lite`). The polder's landmark mill loses its sails
     and its drawbridge loses its deck; the Basalt Moon's dish mast loses its dish.
   - In every scene thumbnail and in the review strips the sprites are never drawn, so the strips show mills without
     sails and headless palm trunks.
7. **Cloned rows:** evenly stepped loops of one build remain, for example:
   - City Skyline's quay trees (sixteen, every 68 lu);
   - the polder's far bushes;
   - the Star Fort's far broadleaves;
   - the telegraph-pole rhythm.

### How the work was split

- **Kit freeze** (b5bc020, merged as `orch-check` fa2da58): the kit upgrades, `art/blender/world/SCENE_GUIDE.md` (the
  method), `art/blender/world/CLOUD_BRIEF.md` (the worker brief) and `tools/art/scene/` (render, install, preview and the
  proof set: real framing, Lite, HUD, 1x, value and pair boards).
- **REVIEW's six rules** (the polder's bar):
  1. one hero sized for desktop, clear of the HUD at L/M/R;
  2. a posterize-5 value ladder (near dark, hero strongest, far light, sky deeper above);
  3. light and shade laid on the land;
  4. trees by species silhouette, no ball crowns, no identical rows;
  5. a logic pass against the audit's S1/S2;
  6. grounds to the quay's standard.
- **Three cloud workers** took fifteen scenes on `world56-<w>` branches. WORLD-D kept the kit and the requests, the
  cove and Iron Valley passes, the Star Fort Coast, the four Future and Cosmic scenes below, and the Future lane edge.

### WORLD-D's scenes

| Scene | State | REVIEW | Last render, commit |
|---|---|---|---|
| Windmill Polder | passed | pass | (earlier rounds) |
| Iron Valley | passed round 2; its nit (the receding deck rises in one line) folded in, no re-review | pass | iv11, 15dfec1 |
| Treasure Cove | passed round 3; its two nits (a broken rock rim on the cave, the last ball bushes as creeper mats) folded in, no re-review | pass | tc21 8a6836d, tc22 4734637 |
| Star Fort Coast | passed round 3; its nit (the curtain's merlons read as rounded pads at desktop 2x) folded in, no re-review | pass | sf21 222ada5 |
| Spire City (Future classic) | round 1 FIX (A, B, C and three items); round 2 FIX (the pincushion, the arch); passed round 3; its optional fold-in (the near tower's lower drum a step lighter) folded in, no re-review | pass | x20 cabfcff, x25 2c1b8b3 |
| Basalt Moon (Cosmic classic) | round 1 FIX (A, B, C and five items); round 2 FIX (the mesas, the tower, the berms and pad, the planet); round 3 sent as a full proof set | round 3 pending | x26 |
| Skyway Metropolis | round 1 FIX (A, B, C and three items); round 2 FIX (the station hid the hero, the cars, the arcology); round 3: all four items landed, two fixes left (three needles of one build on round pads, floating tops in the haze) and a nit (pill glazing), to pass from crops | crops pending | x29 |
| Terraformed Gardens | round 1 FIX (A, B, C and two items); round 2 FIX (the fall, the lens); round 3 sent as crops | round 3 pending | x29 |
| The Future lane edge (`orbital_ring` ground) | deck marks (joints, drains, hatch covers) in place of tufts and pebbles; the other seven arenas re-render byte for byte | REVIEW's ground nit, with round 2 | gp56 or4, 222ada5 |

### What changed, scene by scene

- **Treasure Cove:**
  - the islet is a dark basalt mass in columns: a causeway stepping down at the left, a buttress stepping down to the
    jetty, columns fallen in the surf;
  - a tall sea cave at the waterline with surf running in, its rim broken rock;
  - the fort's watchtower has square merlons and an arrow slit, and the parrots circle it against the sky;
  - ferns and creeper mats replace every ball bush.
- **Iron Valley:**
  - a viaduct crosses the valley and recedes into it, its deck rising in one line, the train riding on it;
  - the terraces climb the slope with three-value roofs;
  - a torn smog canopy with the sun behind its thinnest bank.
- **Star Fort Coast:**
  - the fort at twice its size on a raised headland, its plan stretched in depth so the star reads from the low camera;
  - the frigates ride at anchor with furled sails on open water: they had sailed over the grown headland's grass;
  - hedges as continuous bands; real gable roofs on the magazine and the cottage.
  - Round 2 adds:
    - a kit stone pine;
    - stooks in loose rows;
    - a continuous dry-stone wall;
    - a dark bedded cliff wrapping the headland's seaward end;
    - a track from the quay up the cliff and the glacis to the gate;
    - outcrops breaking the slope;
    - the headland in a cloud's shade with the fort kept in the sun;
    - a glitter path on the sea.
  - Round 3 (the pass): the near frigate moved clear of the right cypress at phone R; the nets hang in folds; the stone
    pine's canopy is deeper and a little lower, so the horizon crosses it on every frame (at phone R its top had sat on
    the horizon line). Then the pass's nit: the curtain's merlons longer and taller with wider embrasures under a thin
    outline, so they read as square blocks.
- **The Future (Spire City, Skyway Metropolis, Terraformed Gardens):** the audit's finding was identity: the median
  sci-fi city.
  - The age's own building, the ceramic spire (`future.ceramic_spire`), now makes the city: banded panels, charcoal
    collars, decks on arms, garden crowns, skybridges at shared storeys.
  - Spire City: its fabric lower and quieter round the arch and the twisted tower; the twisted tower rebuilt in thin
    plates with a spiralling seam.
  - Skyway: its arcology rebuilt with uneven terraces, cantilevers on struts, plantings spilling down the faces and a
    glazed atrium; its needle tower has an open halo ring.
  - Terraformed Gardens: the aqueduct is fed by pumps up its tower to a header tank, and the fall pours from a
    spillway. The audit's S2: the fall had poured from an arch no water reached.
  - In all three, plantings are bands and trees are kit species in place of round bushes, decorative glows are gone,
    and the side sun is painted on.
- **Basalt Moon:**
  - the giant planet has no rings (they made it a hat, and they belong to Ringed Giant);
  - it hangs clear of the horizon beside a butte, with its bands painted by latitude on its tilted axis and a night
    side past the terminator.
- **Round 2 of the four space scenes** (REVIEW's round 1 on 671cb25 was FIX, with three kit-level misses first):
  - **A, ball crowns:** a new kit species for near frames, `kit.city_tree` (plane with its mottled bark, linden): one
    crown mass with its lobes sunk behind it, so only the bumps on its rim carry the outline, and dark openings low in
    the crown. It replaces the near trees of Spire City and Skyway and the Gardens' olive; the Gardens' own trees are
    weeping birches with their foliage hanging from arching limbs. No pots: beds built into the deck with a coping.
  - **B, the hero carries the strongest contrast:** Spire City's arch stands on a dusky cloud (`skies.spire`); Skyway's
    arcology has sharp-cornered slabs with dark glazing and white rails against a white cumulus; the Gardens' aqueduct
    is white on a hill in a cloud's shade; Basalt Moon's column tower has a hard terminator, its sunward flutes near
    white and its far side near black.
  - **C, stock sci-fi:** no sun discs and no bands of puffs (each sky is a painted design); no hover discs; lamps,
    windows, landing lights and the shuttle's exhaust are warm, and the mint underglows are slate skirts.
  - **Spire City:** the city in three districts on podiums with open air between them (the park under the arch, the
    river mouth, a plaza), towers of their own girths with skybridges; the twisted tower a slab turning half a turn;
    the arch broad and flattened with collars and a glazed station at its crown, and a sky tram that climbs to it; the
    near tower a frame in mid values.
  - **Skyway:** the arcology with a core, columns under its cantilevers, square-ended glazed slabs with rails, an atrium
    cut through it; crowns varied; the needle's halo a glazed sky lobby; the far strip back under its byte budget.
  - **Gardens:** the audit's first option whole: the channel leaves the hill through a portal, falls gently on piers to
    the bridge, runs along its deck behind a parapet and spills through a notch at its left end into the lake; the
    towers that made the goalpost are piers ending under the deck; the cake planter and the disc pagoda are gone.
  - **Basalt Moon:** mesas with a caprock and gullies, low swells on their tops and no blocks; a lava-tube skylight in
    place of the black column stand; the planet lower and bigger behind the far hills; a lander on legs in place of the
    saucer; the habitats under regolith mounds with an airlock and a walkway; one shuttle descends to the pad.
- **Round 3 of the four space scenes** (REVIEW's round 2 on 965a487 was FIX for all four):
  - **Spire City (passed):**
    - The pincushion is gone. Sharp tips stay on four towers only. Every other tower is on a fuller shaft and ends in a
      roof terrace, a stepped ceramic cap or a low planted roof, and each district starts with its fat drums.
    - The arch is about 1.5 times wider than tall, on a near-parabola whose legs splay onto stepped pedestals. The tram's
      rail runs as a dark line along its outer edge to the crown station, and the tram climbs it, stops and comes back.
    - The streaks have their own lengths and thicknesses. The plane tree has openings of its own sizes and long bark
      patches.
  - **Skyway Metropolis:**
    - The arcology is asymmetric: its left face steps in slowly, its right face fast. It has two cantilevers on white
      columns, an atrium slot with two bridges, and plantings spilling down the terraces.
    - The station that hid it moved to the right edge as a near piece: a mid-grey hall with a glazed front and a canopy
      on columns, on a guideway with pylons.
    - The cars are car bodies (a wedge side profile, a canopy set forward, a fin, headlight and tail light) of two sizes
      and colours, each on a skyway deck at its own height. A sky tram keeps the scene's second moving piece.
    - The cumulus is one broad heap whose peaks fall away to the right, not a snowman.
  - **Terraformed Gardens:**
    - The fall leaves the channel through a notch cut in the parapet, clear of the piers. It widens from 11 to 26 lu
      over a foam lip, in seven strands, into a foam pool with a ring of spray.
    - The channel's water shows on desktop as a blue band with a white line along the deck.
    - The lens became a glasshouse: a plinth, a glazed box with bars, a gabled glass roof with its ridge, and a door.
    - The birches vary (weeping birches, lindens, poplar-like cypresses, a plane), with two strands to a curtain. The
      pergola has box posts and beams, climbers twining up three posts and rafter runs with gaps.
  - **Basalt Moon:**
    - The mesas have uneven tops under a thin, broken dark caprock, V-gullies cut into their fronts with scree fans
      below, and one splits in two over a scree saddle.
    - The column tower is a broad rock stump: a core with tapered perimeter columns, plateau stubs on top, a talus apron
      with fallen drums, and a hard terminator.
    - The habitats are buried under regolith mounds with sandbag courses and windows in wells. The pad is a graded disc
      with a band ring, scorch streaks and three lights.
    - The planet is a gibbous with stronger bands and a night side, without the light oval.
  - **After the round 3 captures, before sending** (x26), from my own look at desktop and phone 1x:
    - Gardens: the birch curtains, rows of separate capsules, still read as a bead curtain at desktop. Each limb's foliage
      is now one drape hanging from its arc, its hem ragged with strands of their own lengths, with darker streaks of
      hanging twigs down it and the limbs' drapes at their own depths. The spray ring of twelve puffs read as a row of
      eggs and is now one churned foam mound. The glasshouse's pale roof read as a white slab; its roof is now a ridge
      and furrow of five glass gables with their ends to the camera (x29).
    - Basalt Moon: the caprock, a disc with upright walls proud of the slope and lit on top, still read as a lid. It is
      now the crest's own thin dark crust, flush with the slope, broken away in two to four places, its top
      foreshortened. The tower's terminator cut its talus apron in two with a vertical line, the lit half white as snow;
      the talus is now lit by its own faces.
  - **Skyway, REVIEW's round 3** (two fixes and a nit; x27, x29):
    - Left of the arcology three pale needles of one build hovered over their own round pads. One left district on one
      podium with square corners and a white coping stands there now: a fat drum under a roof terrace, the district's
      only needle and a stepped ceramic cap, each of its own girth, height and gap, with a skybridge from the drum to the
      needle.
    - Pale tower tops floated in the haze: the back strip's spires are one hazed value from crown to shaft, and only
      those tall enough to stand clear of the strip's fade are drawn.
    - The nit: the arcology's glazing is flat, square-ended bands with mullions.

### Kit pieces added after the freeze (opt-in; nothing that renders today changes)

- `kit.hedge`: the Star Fort's hedge band as a kit piece, with a `spill` over a terrace's edge.
- `kit.city_tree`: a plane or a linden for a near frame (above).
- `fauna.frigate(furled=True)`: a ship at anchor.
- `skypaint.wisp(fray=, thin_min=)`: torn ends (before the freeze).
- The cloud workers' requests (ac5d054):
  - worker A: `kit.silver_birch`, `kit.olive_tree`, `kit.snow_spruce`, `kit.block_house(pal)`, `kit.mountain_range` with
    `kit.ridge_crest`;
  - worker B: `kit.wall_path`, `kit.crenels`, `kit.crown_tree`, `kit.hedgerow`, `kit.field_wall(pal)`, `kit.hawthorn`,
    `kit.sarsen`, `kit.cog_hull(pal)`, `kit.scots_pine`, `kit.tunnel_portal(pal)`.
- `future.ceramic_spire(tone0=)`: the lowest band in its own tone (Spire City's fold-in).

### The lane grounds against Powder Bay's quay

The coordinator's task: audit the eight lane grounds at phone 1x and desktop against Powder Bay's quay, and fix the
ones with a tell.

| Ground | Tell found | Change |
|---|---|---|
| tar_pits | round glossy tar pools with raised pale rims at even steps (manhole covers at phone 1x), cartoon dog bones between them | flat tar seeps of their own sizes, lobed where two run together, an oily stain round each, slow bubbles; a beast's rib cage half sunk in the largest, its spine running away from the camera and its ribs arching out of the tar, nested, two snapped and one missing; a tusk and long bones |
| frostfang | white oval snow pills spread evenly, chevron marks stamped on the ice | drifts of their own sizes in loose groups, wind-shaped with a long tail to the lee; long wandering cracks with short branches |
| iron_front | raised pale oval crater lids at even steps, a zigzag wire with a post every 60 lu | shell holes sunk into the mud with standing water and broken rings of thrown clods; a duckboard of two stringers and close slats (one missing, one askew); wire on stakes at their own spacing, some leaning, one snapped, sagging and broken in places |
| neon_harbor | twenty identical rounded pillows between a mint and a pink glow line | a precast quay wall of panels of their own widths with dark joints, a steel kerb, flat rust stains running down from drain outlets, whole tyre fenders upright on their chains, a steel ladder; no glow |
| kingsmoat | (worker B's: the cloud brief gave it `decor_kingsmoat` and `kingsmoat.webp`, and REVIEW-2 passed B's moat revetment on `world56-b`) | none here: left at the freeze, so the two branches do not collide |
| powder_bay, orbital_ring, chrono_rift | none (chrono_rift: fissures, column stubs and fallen drums of the age's basalt, no stamped row) | re-render byte for byte |

The byte proof is `S/world-d/diffs/j6_lanes.proof.txt`: kingsmoat, powder_bay, orbital_ring and chrono_rift come out
SAME against the freeze's `grounds.py`.

- **REVIEW's round 1 on the lane grounds** (17f8a51) passed neon_harbor and asked for one or two small fixes on each of
  the other three. Round 2 (l7):
  - tar_pits:
    - the tar is the ground's darkest value, a near-black warm brown with a thin bright oily edge at the mud and a
      tight highlight. It had read as grey puddles;
    - the rib cage (a fishbone icon) is gone. The tusk and a great skull dome, half sunk at the largest seep, tell it.
  - frostfang: pale fracture lines with a thin dark core in place of dark lines that read as twigs.
  - iron_front: each shell hole has a broken bank of thrown clods, lit on its far rim, a sunk floor, a shaded near
    inner wall and its water low in the hole. They had read as flat lenses, slots or drains.
  - neon_harbor (REVIEW's nit): the tyres have a wider hole.
- **REVIEW's round 2** (from 1:1 spot crops, a041234) passed frostfang and neon_harbor and asked for one fix on each of
  the other two. Round 3 (l8):
  - tar_pits: the skull went. At 1x the small white dome with its socket and thin tusk read as a tadpole. One heavy
    tusk now rises steeply out of the largest seep's tar and curls over: its foot is still coated black where it leaves
    the tar, with a glossy tar collar round it. The long bones stay.
  - iron_front: the hole shows as a hole. It is opened deeper than the lane's foreshortening so the inside has room:
    the far inner wall faces us and is lit, the floor is dark below it, the near inner wall is in shade under the near
    rim and the water lies low in the floor. The thrown earth is a broken raised rim in the mud's own colour (ten wide
    low banks, two missing, never side by side), lit only on the far rim, with a few loose clods outside it. The ring
    of 16 grey clods, which read as a heap of stones and repeated the pebble shape, is gone. The shared random stream
    keeps its count, so the duckboard and the wire stay as passed.
  - The byte proof now also checks the two grounds that passed in round 2 against what is installed.
  - A first take (l8) was not sent. At 1:1 its holes were one dark puddle, with the far wall a shade off the mud, and
    short outlined banks read as a ring of flat stones. In l9 the hole is dark all over, with a lit far-wall band, and
    the banks are long, overlapping and unoutlined.
- **REVIEW's round 3** (l9) passed tar_pits and iron_front, so all four grounds this track changed have passed. Its
  optional nit, taken in l10: on iron_front, a shared soil stone just behind a wire stake showed on the stake's top and
  read as a mushroom. A stone that would show on a stake now moves clear of it. The random stream is unchanged, so
  every other stone stays where it was.
- **REVIEW-2's note on Monsoon River** (a row of identical rounded blocks along the Modern lane ground's lower edge) was
  the old neon_harbor pillow ground, from before world-r6 reached main-ipy06f (5da01e9). A capture of Monsoon River on
  today's tree (`real_m35`; boards `boards/gr2/mr_ground_desk.png` and `mr_ground_phones.png`) shows the passed quay
  wall, and REVIEW confirmed it is resolved. Nothing was changed or re-rendered.
- **The coordinator's call:** the pebble field shared by all eight grounds gets clusters, a size spread and lone
  stones, in a commit of its own once worker B's kingsmoat is on main. REVIEW then judges one board of all eight.
- **The pebble pass** (06699ae, on worker B's Kingsmoat lane taken from main in e961f36): the shared field now draws
  about 21 clusters, each a bigger stone with two to six small ones round it, plus as many lone stones. One stone in
  four stays on the walking line down the lane's middle. It uses its own random stream and moves the shared one on by
  what the old field drew, so the tufts, the soil stones and every arena's decor are unchanged. orbital_ring
  re-renders byte for byte, and outside the lane band the others differ only by webp noise. REVIEW passed all eight.
  - Its optional nit, taken in 8674eba: a cluster sat on an edge tuft's base in places. The tufts' positions are read
    ahead from a copy of the shared stream, and a stone among a tuft's blades moves in toward the lane's middle.
  - chrono_rift's installed texture from job 3 already differed slightly from a render of today's code (max 81 of 765);
    the new one carries both. REVIEW noted it as fine.
  - Boards: `S/world-d/boards/gr2/peb2_board.png` (all eight, 1:1), `peb2_board_2x.png`, and the nit's spots in
    `peb5_powder_bay_2x.png` and `peb5_iron_front_2x.png`.
- **Misty Moor and POLISH job 12** (batch world-r8, on main with polish c6172af merged): with every phone far strip
  fitted about 5.5% smaller, the abbey slid behind the near hawthorn at the left base (20% and 22%; the guard allows
  12%). The hawthorn and its mark move 36 lu to windward, its build unchanged. Only the mid strip changes.

### Item 15: the World's Fair kit pieces (7ced0a9, batch world-r5 91f5374, on main-ipy06f c564bad)

- **The pieces:** `kit.saucer_tower`, `kit.monorail` (with an optional train), `kit.boomerang_roof` and
  `kit.rocket_gantry`.
- **Scale cues:** each has one, such as a door, a window row or a rail.
- **Palettes:** `kit.WF_CITY` (charcoal, white, magenta, mint) and `kit.WF_MOON` (violet, star white, the shared
  mint).
- **Review sheet:** `S/world-d/boards/wf_city.png` and `wf_moon.png`.

### Item 15: the identity pass (skyline and low pieces only, so the passed heroes keep the frame)

- Spire City: a saucer-topped tower and a rocket on its gantry behind the right district, a step hazier than its back
  row and under the arch's crown.
- Skyway: the right cluster's seventh tower is a saucer-topped tower standing free, and a low ticket hall under a
  boomerang roof sits on the terrace, clear of the arcology at every pan.
- Gardens: a saucer-topped tower on the left shore beyond the great dome, and a boathouse under a boomerang roof at
  the jetty's foot.
- Basalt Moon: a second, smaller dome beside the greenhouse dome, joined to it by a pressurised walkway, with its hatch
  toward the pad. The lander was already there.
- **The in-game shots (m32)** showed that two of the pieces never reached a framing. Spire City's saucer tower stood
  past the right edge of every pan, with the rocket gantry beyond it, and Gardens' saucer tower stood past the left
  edge. In x38:
  - Spire City's saucer tower stands over the low mid district beside the arch's right leg, a step hazier than the
    district's back row and lower than the arch's crown. The gantry went: no place in the framings had room for it
    without crowding the arch, the needle spire or the twisted tower.
  - Gardens' saucer tower stands on the terraced hill's lakeside foot across the water, behind the greenhouses, where
    the lake opens to the horizon. Its height is kept, so the strip's fit does not change.
- **REVIEW** passed Skyway and Basalt Moon (from crops, a041234), each with an optional nit, both taken in x38:
  - Skyway: at phone 1x the hall read as a thin white V on the deck. Its roof slab now has depth (3.4 lu, was 1.4) and
    warm interior light shows behind the lower glazing. Gardens' boathouse uses the same piece and gets the same.
  - Basalt Moon: two smooth hemispheres side by side, with the walkway hidden, read as a matched pair of bubbles. The
    crew's module is now of another build, a short white drum with a band and three warm portholes under a low hull
    cap. It sits a walkway's length clear of the greenhouse, so the ribbed tube shows between them.
  - `kit.boomerang_roof` takes the two new arguments (`thick`, `lit`) opt-in. Its defaults keep every other call as it
    was.
- **REVIEW** passed Spire City and Gardens on x38 and confirmed the three nits. Its optional note on the set, taken in
  x39: the saucer tower appeared in three scenes with nearly the same deck, stalk and light, three near-copies that
  risk reading as one prop pasted round the age. They are now a family. `kit.saucer_tower` takes `deck` (the saucer's
  width), `at` (its height up the stalk), `ring2` (a restaurant's glazed ring lower on the stalk) and `cage` (an open
  lift cage up the stalk's side, its car part way up), all opt-in:
  - Skyway keeps the first one (the defaults);
  - Spire City's has a wider deck, the saucer lower on its stalk and the lift cage with its magenta car;
  - Gardens' has a narrower saucer and the restaurant ring half way up. Its top height is kept, so the strip's fit
    does not change.
- **Lite battles** (m33, m34): the four scenes play with the new pieces in place, and nothing is missing.
- **REVIEW passed the family** (x39, e4194d8), so the identity pass is done: Skyway and Basalt Moon in their first
  round, Spire City and Gardens in their second, all nits taken.

### Scores (job 6; REVIEW's scale: SS MAT SHD OUT READ MOT; before = job 5's after)

| Scene | REVIEW | Before | After |
|---|---|---|---|
| Windmill Polder | pass (the polder's bar) | 3.48 | 3.62 |
| Iron Valley | pass, round 2 | 3.50 | 3.58 |
| Treasure Cove | pass, round 3 | 3.45 | 3.56 |
| Star Fort Coast | pass, round 3 | 3.43 | 3.58 |
| Spire City | pass, round 3 | 3.42 | 3.58 |
| Skyway Metropolis | pass, round 3 (from crops) | 3.45 | 3.55 |
| Terraformed Gardens | pass, round 3 (from crops) | 3.38 | 3.55 |
| Basalt Moon | pass, round 3 (from crops) | 3.48 | 3.56 |

The mean of WORLD-D's eight scenes goes from 3.45 to 3.57. What lifted them:
- **READ:** one hero per frame, carried by the frame's strongest value pair.
- **SS:** silhouettes with a reason, such as the arch on its pedestals, the tower's columns, the glasshouse's ridge and
  furrow and the eroded mesas.
- **AI tells:** no rows of clones, no ball crowns, no floating pieces, no decorative glow.

What holds them under 3.7:
- **MAT:** flat toon fills at the strips' byte budgets.
- **MOT:** the shipped ambient set.

### Evidence (job 6)

All under `S/world-d/`:
- **Round 3 crops:** `boards/r3_sc_*` (Spire City), `boards/r3e_sk_*` (Skyway), `boards/r3d_tg_*` (Gardens) and
  `boards/r3d_bm_*` (Basalt Moon). The earlier `proof3_*` sets were pruned when the disk filled; the crops and the real
  framing below hold what they showed.
- **Real framing per render:** `real_m18` to `real_m34`; Lite battles in `lite_m19` to `lite_m34`.
- **Item 15 identity pass:** `boards/id/`:
  - before/after pairs at 1:1 and 2x: `sm_pair_*`, `bm_pair_*`, `m33_sc_pair_*`, `m33_tg_pair_*`, `m33_sm_hall_*`,
    `m33_bm_pair_*`;
  - the saucer family: `m34_family_three.png`, `m34_sc_family_*`, `m34_tg_family_*`;
  - whole frames: `*_pair_desk1x.png` and `m33_*_phones.png`;
  - Lite battles: `m33_lite.png` and `m34_lite.png`.
- **Lane grounds:**
  - capture-page shots: `real_g7` (round 2), `real_g5` (round 1) and `real_g0` (before);
  - real battles: `gbattle_g5`;
  - boards: `boards/gr/` and `boards/gr2/` (round 2 and 3 spot crops at 1:1, the stake nit, desktop and phone boards);
  - textures at 1:1: `boards/g57/`;
  - the byte proof: `diffs/j6_lanes.proof.txt`.

### Commits (job 6, from round 2)

965a487, 39bdd02, ac5d054, cabfcff, 2c1b8b3, 0882b29, d3fdda2, be25783, 17278d3, 31e6ae0, bcc7f89; then the lane
grounds and item 15: 8c4780d, 7ced0a9, fd6f72e, a041234, 62c897c, c92d78c, f23ddb6, a812272, e4194d8 and this
report's last update.

Batches for the orchestrator:
- world-r4 126662a (the four space scenes);
- world-r5 91f5374 (the World's Fair kit);
- world-r6 e61fc3b (the lane grounds);
- world-r7 1f972c3 (the identity pass, on world-r6);
- world-r8 (Misty Moor under POLISH job 12's fit);
- world-r9 (the pebble pass).
