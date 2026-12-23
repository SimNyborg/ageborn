# Track SIG-ART, job ART-2: drop 2's pose clips (report)

Brief: `docs/signatures/PLAN-2.md` sections 1-5 and 6.8, done the way drop 1 was (`docs/signatures/art-1.md`, report
`docs/signatures/reports/art.md`). Worktree `S/wt-sig-art`, branch `d2-art` from `orch-check` b1349a3 (round 8: FACES'
re-dealt faces and Q5 stills, drop 2's sim and VIEW-2's tells). Scratch `S/d2-art/`, lock tag ART2, ports 8221-8223
(8203-8205 are SIG-SIMB's in `jobs-2.md`). `AGEBORN_LOOK_REF=b1349a3` for every render.

## State (kept current; read this first after a restart)

- 2026-12-23 21:42 UTC: brief read; survey of the installed drop-2 clips (below). The Fusilier's `kneel_fire` did not
  fit the view: the view holds it as a stand pose (a loop) while it was the old one-shot kneel-fire-reload-stand shot.
  Asked the coordinator.
- 22:23 UTC: the Voltigeurs' `hop_back` installed and committed (2f5c982).
- 22:30 UTC: the coordinator's decision: `kneel_fire` becomes a stance and a new `kneel_shot` takes the attack's
  timing (option 1); the stronger Square (a braced lunge) is approved. The three shared lists and the clip switch are
  this track's to change (atlas.ts, not `signatureFeel.ts`, which AUDIO is editing).
- 22:46 UTC: the Fusilier's three clips previewed and rendering with the Toy Soldier; the atlas switch and its test
  written and green.
- 22:50 UTC: the coordinator: a shot aimed up at a flyer must kneel too (aimed `kneel_shot` variants, `kneel_shot` in
  the aimed bases), after the five Gunpowder clips are judged at game scale and only within the byte budget, with
  the bytes it costs reported. Industrial still waits for the coordinator's go.

## Survey (2026-12-23, orch-check b1349a3)

| Card | Clip | As installed | Drop 2 needs |
|---|---|---|---|
| Fusilier (and Toy Soldier) | `kneel_fire` | 11 frames, 790 ms, one shot: kneel, fire, reload, stand (the attack A until W2) | a stance the view holds while the unit is the Firing Line's front member |
| Fusilier (and Toy Soldier) | `square` | 2 frames, 460 + 460 ms loop: the bayonet levelled at chest height | the Square against cavalry |
| Cuirassier (and Parade Cuirassier) | `charge` | 8 frames, 560 ms loop, gait `rider` 150 lu/s | judged at game scale |
| Wall Gunner | `aim` | 2 frames, 920 ms loop | optional; judged at game scale |
| Voltigeurs | (none) | | optional `hop_back` for the Backstep |

Industrial (waits for the coordinator): `carbineer.x` `kneel_fire` (6 frames, 765 ms, one shot: the same mismatch as
the Fusilier's), `steam_golem.x` `charge` (8 frames, 560 ms), `iron_mantlet.x` `shield_lock` (4 frames, 800 ms loop),
`sapper.x` `burrow` (6 frames, 1000 ms) and `surface` (6 frames, 1500 ms); the Mammoth Matriarch has no `stomp_walk`.
