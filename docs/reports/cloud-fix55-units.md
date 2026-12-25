# FIX55-UNITS: P2 UNITS, faces to the camera and a head per unit

Builder: FIX55-UNITS (cloud), branch `fix55-units` from `origin/main-ipy06f` (`b4be0cc0`). Brief: section 5.2 of
`docs/design-history/item55-audit-2.md` (art-2 S1, art-7 S2), rules in section 5.0. Sections are added newest first.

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

- HANDOVER is not written yet: it follows once the head changes are merged.

### Checks

All on the tree merged with `origin/main-ipy06f` (`b02b03f6`):

- `npm run typecheck`, `npm run lint`: both pass
- `npx vitest run` (whole suite): 10783 passed, 3 skipped
- `npm run build`: passes
- `git diff b02b03f6 HEAD -- src/sim src/ai src/meta src/core src/content`: empty
- `pack_portrait_previews.py --check`: preview sheets match the installed art

### Waiting on the owner

Nothing. The Herald and the Alchemist question is answered (they stay) and done.
