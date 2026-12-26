# FIX55-UNITS: P2 UNITS, faces to the camera and a head per unit

DONE. Round 2 passed (merge-ready `86988cd920cf1380d7a33ef5bc052a6b752a7de9`); the reviewer's nit is answered in
`b3086783`. Nothing new on the review or feedback file in the 4 hours after the last push. Left for MOTION-LIB: the
eight Fleet/Future sheets and the 16 handover stills in `art/blender/handover/fix55-units/portraits/`.

Builder: FIX55-UNITS (cloud), branch `fix55-units` from `origin/main-ipy06f` (`b4be0cc0`). Brief: section 5.2 of
`docs/design-history/item55-audit-2.md` (art-2 S1, art-7 S2), rules in section 5.0. Sections are added newest first.

## Round 2

READY FOR REVIEW: 86988cd920cf1380d7a33ef5bc052a6b752a7de9 REV55-UNITS round 1 FIX 1 and 2 (Fleet stills match the lane, HANDOVER), nit 3 (card-window lint, Sapper and Boulder Hurler), this report

Answers to REV55-UNITS round 1 (`docs/reviews/fix55-units.md`), in its order.

### FIX 1: the Fleet cards showed a head their lane unit does not have

Done as the reviewer proposed (`79f7e917`). The eight installed stills are rendered from the current-head scripts
(the art-7 changes reverted in a scratch worktree, so nothing of it is committed) with the new card pose, so card
and lane match after this merge. All eight pass the rig lint (angles 44.0 to 46.9 degrees). The new-head stills
moved, unchanged, to `art/blender/handover/fix55-units/portraits/` (16 files); the HANDOVER below says when to
install them. Capture: `docs/reports/fix55-units/fleet-stills-now-and-handover.jpg` (each card's installed still,
the lane's head, next to its handover still, the new head).

### FIX 2: the handover

Written below, in this round, so it is in the merged report.

### Nit 3: eyes near the card frame's edge

I measured it rather than guess. The card tile shows the still through a 3:4 frame (`cardTile.css`: cover at
`50% 32%`), so the middle 75% of the still's width is visible (x 0.125 to 0.875). The Tragic Chorus's far eye
ends at x 0.71 (checked on the still with a grid), about 17 px inside the edge of an 85 px tile, so it is clear.
But the check the reviewer suggested was worth having and found two real cases:

- The rig lint now projects both eyeballs' extents (head kit and the Bronze face kit, which it did not record
  before) and fails a still whose eyes come within 4% of the window's edge (`CARD_WINDOW`, `CARD_EYE_MARGIN`).
- The Sapper's far eye sat at 0.853 and the Boulder Hurler's at 0.834 (2 to 4 px from the tile's edge). They now
  turn 10 and 7 degrees further (`PORTRAIT_YAW_DEG` 35 and 32 in their modules): 0.81 and 0.80, faces more frontal.
- All 203 stills pass the new lint. `v3-card-stills.jpg` and `all-card-stills.jpg` are re-made with the new
  Boulder Hurler and the Fleet stills.

### Nits 1 and 2

Noted in the HANDOVER for MOTION-LIB's sheet round: the Plasma Lancer's plume and the Needle Gunner's ear cup are the
quietest features, and the real mixed-fight check at 844x390 belongs with the new sheets.

### HANDOVER

HANDOVER: the eight scripts and two kits are MOTION-LIB's again

That is `units/nova_thrower.py`, `antimatter_rifler.py`, `star_mortar.py`, `void_skimmer.py`, `barrier_trooper.py`,
`needle_gunner.py`, `plasma_lancer.py`, `jetpack_trooper.py`, and the kits `ageborn_art/kit_cosmic_wave.py` and
`units/futcos_w4.py`. I will not touch them again. What changed (commit `e8920a2c`):

| Unit | Change | Where |
|---|---|---|
| Nova Thrower | open visor with the FACES face (`helmet_kind="open"`), cheek guards, team crest; an orb pouch on the hips; the clips go through `CW.faced_clips` (the visor glyph clips drive the FACES face: blink, squint, X, spiral) | `kit_cosmic_wave.open_helmet`, `OPEN_HEAD`, `face_from_glyphs`, `faced_clips`, `orb_pouch` |
| Antimatter Rifler | scope eyepiece on a hinge over the visor; the barrel stays 30 lu (`BARREL`) | `kit_cosmic_wave.scope_visor` |
| Star Mortar | antenna off the helmet; a spare team tube slung on a team strap | `kit_cosmic_wave.antenna`, `star_mortar._slung_tube` |
| Void Skimmer | tail fin, team root and violet blade; `CROUCH` merged into the idle only (hips 5 lu lower) | `kit_cosmic_wave.fin_crest`, `void_skimmer.CROUCH` |
| Barrier Trooper | riot guard: brow peak, chin bar, neck plate, side rails, mint strip | `futcos_w4.riot_guard` |
| Needle Gunner | ear defenders (team cup on the near side), yoke, mic boom | `futcos_w4.ear_defenders` |
| Plasma Lancer | the stock crest off (`crest=False`), a brush plume in the same box: team brush, white comb, three white bindings | `futcos_w4.plume_crest` |
| Jetpack Trooper | flight goggles on the brow (strap clipped at x > 1 to keep the cap's damage spot team), breathing hose to the pack | `futcos_w4.flight_goggles` |

Numbers your sheet render should reproduce (my scratch render: `render_all.py --units <unit> --v3 --no-fx
--no-mockup --no-previews --no-review`, against the shipped sheets):

| Unit | HD sheet px vs shipped | team fill min |
|---|---|---|
| Nova Thrower | 0.981 | 18.4% |
| Antimatter Rifler | 1.000 | 21.4% |
| Star Mortar | 1.019 | 18.5% |
| Void Skimmer | 1.011 | 19.2% |
| Barrier Trooper | 1.000 | 21.2% |
| Needle Gunner | 1.000 | 21.8% |
| Plasma Lancer | 1.009 | 23.3% |
| Jetpack Trooper | 0.993 | 22.6% |

Budget limits I hit; please do not undo them without re-measuring:

- The packer amplifies frame growth (+1% frame area packed to +3% in my runs; the unchanged units render to exactly
  1.000, so it is the packer). Star Mortar at 1.019 has almost no room left.
- Rifler barrel 30 lu (38 gave 1.06). Mortar antenna kept low. Skimmer fin blade violet (a team blade grew the team
  layer's box by 6%). Lancer plume inside the stock crest's box (centre (-0.5, 63.6), radii 10.4 x 2.6, tilt -8);
  a taller plume above the dome failed the gate at 1.027 to 1.040.
- Team fill: the Nova's crest and wider band, and the Mortar's team strap, exist to keep team fill over 18%.

Card stills: install the 16 files in `art/blender/handover/fix55-units/portraits/` into `public/art/portraits/` in
the same commit as the eight new sheets, run `pack_portrait_previews.py` (and `--check`), and delete the handover
folder. If you change a head, re-render the eight with `render_portraits.py <slugs>` instead (the rig lint runs with
it; all eight pass today).

Card-only lines in other unit modules (outside the eight; MOTION-LIB should know they exist): `still_pose` at the end
of `friar.py`, `pelt_rager.py`, `highlander.py`, `beast_caller.py`, `thracian_raider.py` and `torch_runner.py`
(with `PORTRAIT_HEAD` in `friar.py`), and `PORTRAIT_YAW_DEG` in `sapper.py` and `boulder_hurler.py`. Only
`render_portraits.py` reads them; battle sheets never do. Keep them when editing those files.

For the fight review (owner item V8): at 844x390 the Plasma Lancer's plume and the Needle Gunner's ear cup are the
quietest of the eight; if the four Pulse Troopers still read as one there, a taller plume is the first change, budget
allowing.

### Checks

On the branch (`origin/main-ipy06f` `b02b03f6` merged, nothing newer): `npm run typecheck` and `npm run lint` pass;
whole vitest suite 10783 passed, 3 skipped; `npm run build` passes; `pack_portrait_previews.py --check` matches; rig
lint over all 203 stills: 0 failing; no file under `src/sim`, `src/ai`, `src/meta`, `src/core`, `src/content`,
`src/i18n`, `package.json` or the lockfile differs from `b02b03f6`.

## Round 1

READY FOR REVIEW: 68c2932161ceb64280a76538a06a2e86ec56825b art-2 card pose and rig lint, art-7 Fleet heads, 143 re-posed card stills (the Herald and the Alchemist included) and previews, this report

Commits (one item each):

- `5b6589a1` art-2: card stills face the camera, with a rig lint (`render_portraits.py`, five unit `still_pose` hooks,
  `art/blender/README.md`)
- `e8920a2c` art-7: a head per Fleet trooper (`kit_cosmic_wave.py`, `futcos_w4.py`, the eight trooper scripts)
- `c2ebea23` art-2 V3: the 141 re-posed card stills, the Torch Runner's `still_pose`, regenerated preview sheets
- the report commit (this file and the captures under `docs/reports/fix55-units/`)
- `5e4d0744` merge of `origin/main-ipy06f` (`b02b03f6`)
- `73cc03e9` the Herald and the Alchemist re-posed (owner decision in `docs/feedback/fix55-units.md`)

No sim, AI, meta, core or content file changed, so goldens, `SIM_VERSION` and every sim hash are untouched. No unit
sheet and no `unitSheets.gen.ts` is committed (MOTION-LIB owns them). No `package.json`, lockfile or i18n change.

### art-2 (S1): card stills turned away

What was wrong: every card still was rendered from the battle rig at the battle yaw (-10 degrees), a side view, so
the faces looked past the player.

Built:

- **The card pose** (`render_portraits.pose_card`). A person still is built at `-10 - 25` degrees (`PORTRAIT_YAW_DEG`),
  the head turns 12 degrees more toward the camera (`HEAD_TURN_DEG`) and lifts 3 (`HEAD_LIFT_DEG`), and the unit's
  `PORTRAIT_HEAD` swaps in a still-only head where one exists. A unit can adjust its own still with
  `still_pose(pose, head)`. Battle sheets are never touched: the pose exists only in the stills script.
- **The rig lint** (`render_portraits.lint_card`, CLI `--lint <jsonl>`, `--battle-pose` to lint the old pose). It
  measures the angle between the face's forward direction and the camera (fails over 55 degrees) and ray-casts from
  both eyes and the face centre toward the camera: if two of three rays hit the unit's own body or weapon, the face
  is hidden and the lint names the part. Whole units (vehicles, beasts, golems drawn whole) are skipped.
- **Damage and mark spots** are skipped in stills (they are side-view ray-casts that only make sense at the battle
  yaw; they errored for the Friar, the Tragic Chorus, the Torch Runner, the Elk Chieftain and the Atlatl Thrower).
- `still_pose` hooks where the lint found the face behind a weapon at the new yaw: the Friar (book at the chest,
  a softer lid), the Pelt Rager, the Highlander, the Beast Caller, the Thracian Raider and the Torch Runner (the
  weapon arm lowered from across the face).

Decisions and why:

- 25 + 12 degrees: the face turns well past the lint's 55 degrees (median 44.5) while the body still points right,
  toward the enemy, as in battle, so the card and the unit on the lane read as the same figure.
- Every person card is re-posed, including the two that passed the old lint (the Bronze Colossus and its skin),
  so the album has one consistent pose.
- The Alchemist and the Herald first kept their shipped stills while the owner decided. The owner keeps both
  (feedback file), so they are re-posed like the rest; the temporary `KEEP_BATTLE_POSE` list is removed.
- Whole units keep the battle pose: they have no face to turn, and a turned vehicle reads as a different model.

Measurements (lint over all 203 stills):

| | battle pose (shipped) | card pose (shipped now) |
|---|---|---|
| person stills | 143 | 143 |
| lint fails | 141 (median face angle 80.8 degrees) | 0 (median 44.5, max 50.3) |
| whole units skipped | 60 | 60 |

The 141 lint failures include the Alchemist and the Herald; the 143 re-posed person stills include the two that
passed at the battle pose (the Bronze Colossus and its skin). 143 re-posed: 120 units and 23 skins.

Captures: `docs/reports/fix55-units/v3-card-stills.jpg` (V3: the Friar, the Tragic Chorus, the Boulder Hurler and
the Rifleman, before and after), `all-card-stills.jpg` (all 141 re-posed stills, on the card background with the
player blue), `herald-alchemist.jpg` (the two owner-decision cards, before and after), `game-card-friar-844x390.jpg` and
`game-collection-1280x720.jpg` (the stills in the game).

### art-7 (S2): Fleet helmets alike

What was wrong: the four Cosmic legion troopers and the four Future Pulse Troopers each wore one helmet and read as
one unit with different guns.

Built (one role-tied head feature each, drawn in the existing kits):

| Unit | Head | Why this one |
|---|---|---|
| Nova Thrower | an open visor with a real face (FACES kit), star-white cheek guards, a team crest | the thrower is the one trooper who looks where it throws |
| Antimatter Rifler | a scope eyepiece swung over the visor | the sniper |
| Star Mortar | an antenna and a spare team tube slung on a team strap | the spotter-artillery |
| Void Skimmer | a swept tail fin (team root, violet blade) and a lower crouch on the board (idle only) | the racer |
| Barrier Trooper | a riot guard: brow peak, chin bar, side rails, mint strip | the shield wall |
| Needle Gunner | ear defenders with a mic boom | the gunner beside the noise |
| Plasma Lancer | a team brush plume with white bindings on a white comb, in place of the stock crest | a pikeman's crest |
| Jetpack Trooper | flight goggles pushed up on the brow, a breathing hose to the pack | the flyer |

Decisions and why:

- Every feature had to stay within the +2% HD sheet budget (look.py hard gate, decoded memory). I rendered all
  eight sheets to scratch and checked them with look.py; the sheets themselves are not committed. Results:

| Unit | HD sheet px vs shipped | team fill min |
|---|---|---|
| Nova Thrower | 0.981 | 18.4% |
| Antimatter Rifler | 1.000 | 21.4% |
| Star Mortar | 1.019 | 18.5% |
| Void Skimmer | 1.011 | 19.2% |
| Barrier Trooper | 1.000 | 21.2% |
| Needle Gunner | 1.000 | 21.8% |
| Plasma Lancer | 1.009 | 23.3% |
| Jetpack Trooper | 0.993 | 22.6% |

- The budget is tight and the packer amplifies small changes (a frame-area growth of +1% can pack to +3%). I
  checked this: the unchanged units render to exactly 1.000, so the noise is the packer's, not the renderer's. That
  is why the Rifler's barrel stays at 30 lu (38 gave +6%), the Mortar's antenna is low, the Skimmer's fin blade is
  violet (a team blade grew the team layer's box by 6%), and the Lancer's plume replaces the stock crest inside the
  same box instead of rising above it.
- The Plasma Lancer's plume is the quietest of the eight at battle scale: it reads by colour (white bindings on the
  team brush), not by height. The spear held up in front of the face carries the rest.
- The FACES work is kept: the Nova Thrower's open visor uses the FACES face (warm eye whites on deep complexions),
  and the re-posed stills keep it.

Capture: `docs/reports/fix55-units/fleet-fight-before-after.jpg`, a mixed Fleet line at battle scale (844 x 390,
blue right, orange left; top before, bottom after), rendered at the game's 1.83 px per lu.

Not done:

- HANDOVER is not written yet: it follows once the head changes are merged. (Written in round 2.)

### Checks

All on the tree merged with `origin/main-ipy06f` (`b02b03f6`):

- `npm run typecheck`, `npm run lint`: both pass
- `npx vitest run` (whole suite): 10783 passed, 3 skipped
- `npm run build`: passes
- `git diff b02b03f6 HEAD -- src/sim src/ai src/meta src/core src/content`: empty
- `pack_portrait_previews.py --check`: preview sheets match the installed art

### Waiting on the owner

Nothing. The Herald and the Alchemist question is answered (they stay) and done.
