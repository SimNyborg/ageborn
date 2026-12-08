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

## Work log

(per clip: what it shows, frames, timing, checks, evidence paths, rubric)

## Evidence

All under `S/sig-art/` (not committed).
