# Track SIG-ART, job 1: drop 1's pose clips and the Legion's model (report)

Brief: `docs/signatures/art-1.md`. Worktree `S/wt-sig-art` (branch `sig-art`, from main-ipy06f abbe8b5), ports
8203-8205, scratch `S/sig-art/`, lock tag SIG-ART. `AGEBORN_LOOK_REF=abbe8b5` for every render.

## State (kept current; read this first after a restart)

- 2026-12-08 21:20 UTC: read the brief, PLAN, DESIGN A18.17.6/.10, item 45 4.1/5.6, COMMON, the README sections,
  ai-tells (art). Survey done (below). Authoring the W1 `shield_lock` clips first.
- 21:50 UTC: all eight W1 clips authored in their unit scripts (WIP backup commit, no sheets installed yet);
  previews iterated for the three `shield_lock`s and the Spear Hunter. Blender is blocked by HD's `e2e` lock until
  about 22:30; then: previews of the Phalangite, Tuskback and War Chariot, then the full renders with `--install`
  (units with skins: `--skins`). The manifest registration (generator + `manifest.units.ts` + a test) is written and
  green, **uncommitted until the orchestrator approves the diff** (`S/sig-art/registration.diff`).
- 22:20 UTC: the Legion's model script `art/blender/units/legion.py` written (build, idle, walk, attacks A/B/C, hit,
  die, the formation clips in three roles, the portrait composer); a first full render (not installed) in
  `S/sig-art/legion_r/` passed its checks (colour rule worst 1.44%, team fill min 22.1%, no clipped frame). The art
  spike's first composite (`S/sig-art/evidence/legion_spike1.png`) did NOT yet read as a shell: the far-row roof
  slabs sat behind the near row's helmets. Fixed in the script (the near row crouches deeper with the crests hidden,
  the roof slab rides 8 lu above the raised hand); re-check pending (Blender waits on RUNTIME's `quiet` until 22:33).
- 22:55 UTC: **the Legion's art spike passes** (section "The Legion", below): composed the way SIG-VIEW's
  `shellLayout` stages a closed squad, the four read as one shell at phone size, on the condition that the view draws
  the near row's side member over its front member. The W1 full renders with `--install` are running one unit at a
  time (Hide Shield and Shield Bearer installed: core sheets byte for byte; in both extras sheets three existing
  `attack_b` frames re-render with a small shading drift, under investigation with a control render of the base
  revision, so nothing is committed yet).

## Survey (2026-12-08)

- **W1 units have no pose clips yet** (tuskback, war_chariot, hide_shield, shield_bearer, hoplite, spear_hunter,
  phalangite, belly_bowman): their extras sheets hold `attack_b`/`attack_c` only. The War Chariot's script has no
  `charge`.
- **Skins re-render with their unit** (the skin sheet must list the unit's extras clips, `gen_unit_manifest.mjs`
  `skinProblems`): `tuskback@woolly_tuskback`, `war_chariot@sun_chariot`, `hoplite@marble_hoplite`.
- **W2 Medieval clips are installed** in the extras sheets: `pikeman.x` `pike_set` (760 ms loop), `footman.x`
  `shield_lock` (800 ms loop), `destrier_knight.x` `charge` (520 ms loop, gait `rider`, 150 lu/s), `crossbowman.x`
  `aim` (320 ms loop, reuses attack frames 3-4). Their skins (`footman@tin_can`, `destrier_knight@chess_knight`) carry
  them too.
- **No pose clip is registered in the manifest.** `gen_unit_manifest.mjs` keeps only `attack_b`, `attack_c`,
  `attack_alt` and the aimed variants from an extras sheet, so `unitSheets.gen.ts` and the `manifest.units.ts`
  entries do not list `shield_lock`, `pike_set`, `charge` or `aim` for any unit (W2-W4 alike).
- **Runtime notes for VIEW** (not this track's files): the atlas view plays a clip outside `LOOP_CLIPS` as a one-shot
  (`play()` forces `loop: false`), and loads an extras sheet only for `EXTRA_CLIPS` and aimed variants
  (`atlasMotion.EXTRA_CLIPS`); every drop-1 pose unit also has `attack_b` in its extras sheet, so the sheet loads and
  `mergeExtras` brings the pose frames in.

## The W1 clips (authored; renders pending)

Every clip is a pose on the unit's existing rig, no new parts, in the extras sheet (`pipeline.POSE_CLIPS`).

| Card | Clip | What it shows | Unique frames | Steps (ms) |
|---|---|---|---|---|
| Hide Shield | `shield_lock` | dip (knees give, shield drawn in, axe cocked up), SLAM (shield driven onto the planted near foot, squash 0.9/1.1, dust and three impact lines), rebound, then a held brace: eyes over the rim, axe cocked over the shoulder, far leg back on the ball of its foot | 6 | 80 90 90 \| 220 180 220 180 |
| Shield Bearer | `shield_lock` | the same lock; the thureos is planted low (its foot near the ground), he crouches behind it with the pilos and eyes over the rim, the kopis cocked high behind | 6 | same |
| Hoplite | `shield_lock` | the same lock as the Phalanx front: the aspis planted, the spear swung from the ear down level over the rim (under the eyes), point a little down | 6 | same |
| Spear Hunter | `spear_set` | cocks the spear up, swings it down past level as he lunges (squash 0.94/1.06, a streak), then holds it level at shoulder height in both hands over the shield in front | 5 | 80 90 90 \| 220 180 220 180 |
| Phalangite | `spear_set` | lifts the sarissa to the port, lowers it in one stroke as he sets, then holds it level at chest height, braced wide | 5 | same |
| Tuskback | `charge` | a bounding gallop at 103 lu/s (the trot x 1.5), head down with the tusks levelled, ears pinned, tail up, dirt kicked back; gait meta `quad` | 8 | 8 x 65 |
| War Chariot | `charge` | the horse flat out at 121.9 lu/s (x 1.5), head stretched, the car bouncing a frame late with dirt off the wheels (22.5 degrees a frame, as the walk), the driver leaning in with the khopesh raised; gait meta `rider` | 8 | 8 x 48 |
| Belly Bowman | `aim` (optional) | attack A's HOLD and its squint-wobble partner, reused (no new pixels), like the Crossbowman's | 0 new | 160 160 |

**`loopFrom` (new clip meta, for VIEW).** The W1 `shield_lock` and `spear_set` clips start with a 260 ms lock that
plays once (steps 0-2), then loop the held part: `meta.ageborn.clips.<clip>.loopFrom = 3` (the first step of the
held loop), `loop: true`. The W2-W4 held poses have no `loopFrom` (they loop from step 0). The atlas view today plays
a clip outside `LOOP_CLIPS` as a one-shot and wraps a loop to step 0; to show these clips right it must loop pose
clips and wrap a `loopFrom` clip to that step (`t = intro + (t - intro) mod (duration - intro)`, intro = the steps
before `loopFrom`). A player that ignores `loopFrom` would replay the slam every 1.06 s. The charges are plain loops
with `gait`, `gaitSpeedLuPerS` and `cycleMs` like the Destrier Knight's (VIEW frame-locks them like the walk).

## W2 Medieval clips: verified

| Card | Clip | Installed | Read at game scale (`S/sig-art/evidence/w2_board.png`, strips `S/sig-art/w2/`) |
|---|---|---|---|
| Pikeman | `pike_set` (760 ms loop, 4 frames) | `medieval/pikeman.x` | down on the far knee, the pike set at a horse's chest: a new silhouette (the pike low and long), reads |
| Footman (and Tin Can) | `shield_lock` (800 ms loop, 4 frames) | `footman.x`, `footman@tin_can.x` | the kite shield raised to the eyes, the sword cocked back over the shoulder: reads |
| Destrier Knight (and Chess Knight) | `charge` (520 ms, gait `rider` 150 lu/s) | `destrier_knight.x`, `@chess_knight.x` | the lance couched level, a gathered gallop: reads (no dust in the clip; VIEW's `fx.momentum_trail` adds the trail) |
| Crossbowman | `aim` (320 ms loop, attack frames 3-4 reused) | `crossbowman.x` | the crossbow shouldered and held: reads |

All four were installed but **not registered** (see the survey); the registration change covers them.

## The Legion

### The art spike (item 45 5.6 point 9): passes

Four legionary sprites, closed and gathered, composed from the model's own outlined frames (`hold_<role>` step 0)
the way the battle view stages a closed squad in SIG-VIEW's `shellLayout` (`src/render/depth.ts` on `sig-view`,
commit 64fd6b8): the near row (front and side) and the far row (two roofs) 12 lu apart in depth, the far row drawn
behind; the sim's single-file spacing for small units (`(24 + 24) x spacingBp 0.3` = 14.4 lu) gathered up to 12 lu
toward the group's middle, which puts the near row's front member 9.6 lu ahead of the side member and the roofs 9.6
lu apart. Shown at game scale, at 32 px per legionary, as a silhouette, in both team colours, and pasted at the
capture's own scale (2.08 device px/lu, measured on the Hoplite) into a real 844 x 390 Bronze Age battle capture
beside the live Bronze infantry, with the same four open for comparison.

| Check | Result |
|---|---|
| Reads as one shell at phone size | yes: a compact block, a roof of team-coloured scuta over a wall of them, the helmets and eyes peeking between; the open squad (four crested soldiers) is unmistakably different |
| Silhouette (game scale and 32 px) | one solid block with the gladius's point as its only spike; no gaps between the members |
| Team colour, both presets | the roof and the wall carry it; team share of the closed shell 24.0% (needs 18%) |
| Colour rule | 3.39% (limit 10%) |
| 32 px strip | the Legion's rectangular scutum and banded steel separate it from the Hoplite (round aspis), the Shield Bearer (oval thureos) and the Phalangite (sarissa) |

**Conditions for the view (SIG-VIEW):**

1. In the near row, draw the side member(s) over the front member (a fraction of a lu nearer, or by role): drawn the
   other way the front member's bare flank (shoulder hoop, sword arm) covers the side member's scutum and the wall
   breaks up (`legion_spike3_variants.png`, V2).
2. Keep the far row 12-16 lu up the screen (the composite holds at 12, 14 and 16); the roof slabs then sit on the
   near row's helmets.
3. Members at the same sim x (the army's three-wide front stands side by side) would draw on top of each other:
   the gather alone cannot spread them. A closed squad needs about 10 lu between its members' drawn x.

**Evidence** (`S/sig-art/evidence/`): `legion_spike3.png` (game scale x2 blue/orange, silhouette, the open squad, 32
px strip, the Bronze infantry at 32 px, the numbers), `legion_spike3_variants.png` (the staging variants),
`legion_spike3_phone.png` and `legion_spike3_phone_css.png` (the phone capture at device and CSS size),
`legion_spike3_phone_css_x3.png` (a 3x crop); earlier rounds `legion_spike1.png` (failed: the roof hid behind the
helmets) and `legion_spike2.png`.

## Work log

(per clip: what it shows, frames, timing, checks, evidence paths, rubric)

## Evidence

All under `S/sig-art/` (not committed).
