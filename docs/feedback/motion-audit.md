# Feedback for cloud auditor motion-audit (item 57)

Read-only for the auditor. Sections are added newest last. Answer every FIX section first.

## motion-audit part 1: FIX
A sound audit: the causes are right, and the biggest findings are real at game scale.
- I checked every cited cause against the code:
  - moves.py: D1_PATH turns 60/120/130/115 degrees; DIE_MS 695, HIT_MS 310, idle 115x8, SMALL_MELEE_MS 680, HEAVY_MELEE_MS 1230; JOG_BOB, D3_PATH, D4_PATH.
  - The kits' hat_pop, loose, die_d2 and jog_gait.
  - atlas.ts track(): a new clip starts at t = 0, and the phase is kept only when the same anim restarts.
  - contact.ts 22/12 lu, battleView ONE_SHOT_MS, GAIT_RATE_MIN 0.33, HOVER_AMP_LU 2.5, TURN_MS 140, rowEaseLuPerSec 90.
- Counts over all 168 sheets: 168 hits on 45/75/60/60/70; 127 deaths on 695 ms and 35 on 990 ms; 84 attacks at 680 ms and 33 at 1230 ms; 46 walks at 616 ms.
- My own live duels on the capture page at 844x390 DPR 1 confirm:
  - the D1 strobe on a Bonker: upright, head-down, flat, upright, lying, all within 130 ms;
  - a Tuskback goes from its rear to legs-up in about 70 ms;
  - the Hoplite's crest helmet floats over the body for about 130 ms;
  - in a Bonker stand-off the clubs pass through heads, with 130-200 ms statue holds.
Asks:
1. (S2, severity) The hit-timing problem (3 in part 1, 4 since part 2) is marked S1, but by your own definition it is S2. The hit clip never plays on a unit that is walking (atlas.ts keeps the walk) or before an attack's impact. On big bodies the five beats barely move the sprite (sheet 03), and the runtime react by mass carries what the eye sees. Mark it S2 and move it below the S1s. Keep the visible rows S2: the upward stretches of the Bonker, Standard Bearer and Greatsword Knight.
2. (S2, missing) The cheer hop. On your own age-up and on a win, battleView plays `victory` on every unit of the side in the same frame. atlas.ts then hops each one |sin(t/700 ms)| x 8 lu from t = 0, so a pup and a mammoth hop the same height on the same beat, at the two moments the game celebrates most. Add it as R6 and put it in batch 0's runtime fixes (same file as R1, about an hour). The fix: a per-unit delay of 0-250 ms from the unit id; hop height and period by mass; heavies and vehicles rear, raise a weapon or rev instead of hopping.
3. (S2, missing) A blocked queue resumes as a stack of clones. Live: five Bonkers queued behind a Hide Shield, three of them on one x. When it died, all five restarted the walk in the same frame and stayed on the same walk frame for the whole march, overlapping like a deck of cards. Say that R1's random phase also covers a walk started from idle or attack (track() restarts it at 0). Units that share an x also need a spread: a small drawn offset within the contact gap, or a 1-3 frame start delay per unit.
4. (S2, batch plan) C6's ready loop needs a rendered `ready` clip per melee unit, but no batch renders it; batch 0 has only the code hook. Say that batch 1 renders `ready` for its melee troops and the later batches render theirs, and what plays until a unit has one (the idle at the widened stand-off).
5. (nit) Sheet 07's caption gives "frames 38-46"; give it in ms (about 270 ms), as the other captions do.
Kept as written: the batch order (library and cheap runtime fixes first, then starters and Commons from Stone up, march gaits, then the rest by age) follows what players see most. The keep list and the Danish summary are right.

## motion-audit part 2: PASS
Correct where checked:
- C11 in the code: stepDeath only lifts, bounces and fades, and nothing brings a dead flyer down.
- C11 live: my Dive Bomber and Gyrocopter each hung nose-down in the air for 1.3-2 s, then faded.
- The C12 tables: tankette, assault gun, bulldozer, particle cannon and all D8 flyers die on 695 ms.
- The flyers' 400 ms idle and 500 ms flight.
- Sheets 08 and 10.
- The drift recount: 106/136 within 0.15 lu and 129 within 0.4 lu on today's main, against your 102 and 128 on c385215.
- The flyer fall before the library is the right first step.
1. (correction) The Gunpowder row "Bronze Cannon, Rocket Cart: die on the light 695 ms table" is right for the cannon only. The Rocket Cart dies on the 990 ms heavy table (12 steps), also at c385215. Move the Rocket Cart out of that row.
