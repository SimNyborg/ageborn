# Cloud builder MOTION-LIB: report (owner item 57)

Branch `motion-lib`, cut from `origin/main-ipy06f`. Batch 0 (the library) is done, pushed and judged PASS (round 1).
Round 1's two answers are applied (see "Round 1 answers"). Batch 1 waits for "GO batch 1" in
`docs/feedback/motion-lib.md` on `main-ipy06f`.

## Round 1 answers (2026-12-25)

1. Woolly Tuskback budget, option (a): the look gate (`look.checks`) now measures a skin against its own shipped
   sheet, and a new skin, which has none yet, against its unit's. To fit the woolly sheet in +2% of its own, the heavy
   death plays 6 unique poses (`HEAVY_SEQ6`: the contact is held, the rebound pose is gone). Tuskback v2 is installed
   with its skin: Tuskback 1.004, Woolly Tuskback 1.010 of their shipped sheets; skin parity IoU min 0.97. The
   `AGEBORN_TUSKBACK_V2` switch and the old clips are removed.
2. D8: the runtime already drops dead flyers, so the `fall.d8` clip now carries only the tumble (no crash squash or
   bounce: the runtime squashes and rocks the wreck). Its steps before `fallFromStep` fill the runtime's beat in the air
   and those up to `contactStep` its drop, scaled by the flyer's height as `flyerFall` does it
   (`moves.flyer_fall_ms`: 60 + 0.45 x height, then 430 + 2.4 x height ms, height clamped to 20-220 lu, the 118 lu
   reference altitude), and `fallFromMs` / `groundAtMs` say the same numbers. `check_timing.mjs` recomputes them from
   the sheet's `heightLu`. The request moved to `docs/requests/done/` with this note.
3. Found on the way: the runtime's landing beat reads `groundAtMs` on any die clip (`deathGroundMs`) and otherwise
   guesses the first step after 280 ms. For Tuskback that guess was 316 ms while its belly hits at 474 ms, so every v2
   death now writes `groundAtMs` (its contact step's start) and `check_timing.mjs` requires it. Bonker (331 ms, the
   same step the guess picked) and Tuskback are re-rendered with it.

## What changed, per cause

The v2 library sits beside the old one in `art/blender/ageborn_art/moves.py`; nothing in the old tables changed,
so a sheet only changes when its unit is re-rendered on v2. The numbers live in
`art/blender/ageborn_art/timing_tables.json`, which `check_timing.mjs` reads as well. `art/blender/README.md`, section
"Motion library v2", lists every call.

| Cause | Library | Worked example | Installed |
|---|---|---|---|
| C1 light death | `die_d1v2` "back" and "crumple": 8 unique poses with real in-betweens, at most 28-32 degrees a step (was up to 112), struck and held, an arc, a hard squash on contact, one bounce | Bonker, `d1.back` | yes |
| C2 heavy death | `die_heavy` on `heavy.m` / `heavy.l` / `heavy.xl`: the blow lands a step late, front knees buckle, a held kneel, the hinds give, the barrel drops with a squash and dust, the head comes down last; end poses belly, side, head | Tuskback, `heavy.m` belly | yes (with the Woolly Tuskback) |
| C3 hit by mass | `hit_v2` / `hit_beast_v2`: light 250 ms snap, medium the old 310 ms, heavy about 500 ms; hips sink, squash only, never a stretch (Bonker's head used to rise 18 lu over idle on a hit; now it stays within 5 lu) | Bonker light, Tuskback heavy (526 ms) | yes |
| C4 idle by size | `idle_v3`: 6 key poses in 9 uneven steps, two breaths per loop, the weight on the back foot then the front, a secondary action; small 2.5 s, medium 3.3 s, large 4.6 s | Bonker, `idle.small` (2,513 ms, was 920 ms of even steps) | yes |
| C5 weapon beats | `attack_ms` / `attack_timing`: club, thrust, throw, sling, bow (small) and club, thrust, throw (heavy), each its own beat inside the same total, impact step and hold step | Pebbler, `sling`: a quick wind-up, a snap release, a longer flap | yes |
| C7 props | `prop_fall`: a lost helmet, hat or weapon flies one ballistic arc, lands, hops once and lies on its side; never hangs in the air | Bonker's club (and Tuskback's pennant stays strapped on) | yes |
| C9 support death | `die_d3v2` "wobble" and "slump", no strobe | none yet (batch 1) | no |
| C10 variety | `vary(slug, ...)` and `tempo_for`: per-troop deterministic tempo, arc height and length; two variants per family | Bonker tempo 1.033 | yes |
| C11 flyer fall (clip side) | `die_d8v2` on `fall.d8`: the tumble only, its steps fitted to the runtime's fall (`flyer_fall_ms`), `fallFromMs` and `groundAtMs` in the meta | none (no Stone flyer in batch 0) | no |
| C12 vehicles | `die_vehicle` on the `vehicle` table, scaled by mass | none (batch 1) | no |

`check_timing.mjs` now holds every clip that carries a `timing` tag to its table: each step is `round(ms x tempo)`
with the tempo in the table's range, idles play the table's sequence, attacks keep the table's impact and hold steps,
a death's dust poof lands on its contact step and `maxTurnDeg` stays under the limit. Only a tagged clip may change its
idle, hit or die length; no attack's `durationMs` or `impactAt` may change at all. Current result: "timing unchanged
against HEAD (168 units) ... 36 clips follow the v2 timing tables". Every attack keeps its `durationMs` and
`impactAt` exactly (680 ms, 0.4265 for Pebbler and Bonker).

## Decisions

- Additive library: the old tables stay, so no un-rendered sheet can drift.
- Bonker's die uses 8 unique frames, Tuskback's 6 (`HEAVY_SEQ6`) to keep the woolly sheet within +2%.
- Tuskback's legs fold by IK (`gait.solve`), forearms in front of the chest and hinds behind the rump. The first
  version folded them straight down, so they sank up to 24 lu into the ground and were cut off by the canvas. A
  scratch probe now keeps every part above -3.8 lu on every death frame.
- The heavy contact squash is 10% (was 16% in my first pass: it read as a bounce at game scale).
- I did not re-render Bonker's card portrait: the idle change moves the club a few pixels only, and the FACES track
  is re-rendering card complexions now, so I left the portraits to them.
- `src/visuals/unitSheets.gen.ts`, `skinSheets.gen.ts` and `unitSheetPixels.gen.ts` are regenerated as the install
  steps require (manifest durations and sheet sizes for Bonker and Pebbler); no hand edits in `src/visuals` or
  `src/render`.
- The drop-1 signature sheet `tuskback.sig1.x.*` came out of the install with only its keys reordered; I restored it
  from HEAD. No signature clip changed.

## Evidence (`docs/art-round/motion-lib/`, 1.7 MB in all)

- `bonker_die_battle.jpg`: a real battle, phone 844x390, before above after (steps 63-90).
- `tuskback_die_battle.jpg`: the same for Tuskback (the installed 6-pose death).
- `bonker_hit_die_sheet.jpg`, `bonker_idle_sheet.jpg`, `pebbler_attack_sheet.jpg`, `tuskback_hit_die_sheet.jpg`: each
  clip as the game plays it (one tile per 1/20 s, 1/30 s for the attack), at game scale, before above after; the bar
  under each row shows the steps, the red part is the impact or contact step.
- `game_scale_phone_desktop.jpg`: the after tree at game scale on phone and desktop.
- Scenarios: `tools/art/scenarios/motion-lib.json`.

## Checks run

Render look check (Bonker hdSheetPxVsRef 0.988, Pebbler 0.998, Tuskback 1.004, Woolly Tuskback 1.010 of its own
sheet; failures none), skin parity (Pumpkin Head IoU min 0.897, Snowball Pebbler 0.938, Woolly Tuskback 0.97, all ok),
`anchors_only.py --check-only` for bonker, pebbler and tuskback (pass), `gen_unit_manifest.mjs`, `check_timing.mjs`, `npm run typecheck`, eslint on the touched code,
`npx vitest run tests/integrity src/visuals` (73 files pass), the full suite (438 files, 9,741 tests pass), lint and `npm run build`, all green.

AI tells pass (ai-tells.md Part 8) on the installed troops: no strobe, no stretch on a hit, no prop hanging in the air,
no even idle tick. Side by side in Stone, Bonker now dies on its back with the club flying, while the other Stone
humans still die on the old D1 table, so no two troops share a death. Batch 1 has to keep that true as it re-renders
them (the variants and `vary` give each a different tempo and arc).

## Not done

- No worked example yet for C9, C11 and C12 (no Stone support or flyer in batch 0); their tables and meta were
  exercised by a smoke run of the library, not rendered.
- Batch 1 (Commons from Stone up, `ready` clips) waits for "GO batch 1".

## Round 2 nit (2026-12-25)

`tuskback.x.json` (and its HD and woolly twins) lost `"poseSheet": ""` and `"drop": null`. That is the pipeline's
current output, not a loss: `pipeline.py` tags only pose sheets (`*.sigN.x.json`) with `poseSheet` and `drop`, and
`split_pose_sheets.py` pops both keys from the plain extras sheet. The empty pair was residue from an older split. No
reader needs it: `gen_unit_manifest.mjs` checks the keys only on pose sheets, the runtime takes pose sheets from the
generated manifest (`manifest.units.ts`, `poseSheetsOf`), and Bonker's and Pebbler's extras sheets have been without
the keys since batch 0 with the integrity tests green. 36 of 241 extras sheets still carry the empty pair; they lose it
when they are next rendered.

## Open questions

None at the moment.
