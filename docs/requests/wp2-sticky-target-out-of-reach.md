# Request (MERGE15 to WP2): a melee target beyond reach but inside the leash holds a blocked troop idle

**Asked by:** MERGE15 (queue item 15, branch `merge15`), 2026-12-27, as the orchestrator ruled on push 34's review
(ruling 5: report it, do not fix it on this branch). **Status: built** on `a2-7-retarget` (rule in 01e983e, review fixes in the push after 4dcab79; DESIGN A2.7 "Reach retarget", SIM_VERSION 10.1.0, `battle.reachRetarget`).

## What happens

`updateTarget` (A2.7, `src/sim/systems/targeting.ts`) keeps a target while it stands within range plus the leash
(`econ.leash`, 20 lu; `currentTarget`), re-checks every 1.0 s, and switches only to a candidate at least 60 lu nearer.
Movement (`movement.ts`) stops a ground unit at the nearest enemy ahead. So a troop whose target sits just beyond its
reach, but inside reach plus the leash, while another body blocks it in contact, neither swings (the target is out of
reach), moves (it is blocked) nor retargets (the target is still valid and nothing is 60 lu nearer). It stands idle until
something dies or moves.

## Repro

The Samurai build (`contentFor({ signatures: 2, merge15: true, shogun: true })`), the bait check's arm on the lane runner
(`tools/signatures/firstCut.ts`, `baitArmSetup('foot_samurai', 'taketaba_bearer', 'stirrup_spear', true, 1)`, seed 1):
four Foot Samurai trained into Hold at 450, a Bamboo Bearer walking in, and a Stirrup Spear at full run-up spawned 200 lu
behind it on the first cut.

- With the cut: the Spear (unit 6, side 0, x 1,514,000 mlu) aims at the Foot Samurai unit 1 (x 1,570,050). Edge to edge
  20,050 mlu against its reach of 18,000; idle in contact from tick 503 (counted at tick 543, 2 s in).
- With `draw.off` (the same arm): the same Spear, the same target and edge distance, idle from tick 525.
- `draw.off`, the plain arm (the Spear first, the bait behind it on its first engagement): Foot Samurai unit 1 and the
  Spear unit 5 aim at each other at 20,050 mlu, both idle from about tick 353.

`LaneRun.idle` (new in push 35) counts every unit that stands 2 s or longer with attack 0 aimed at a live enemy troop
beyond its reach, no windup pending and no movement. Over 20 seeds: the bait arm 1-2 idle units a run with the cut and 1
without; the plain arm 0 with the cut and 2 without. The orchestrator's trace saw a Spear whose charge lands idle
14.5-18 s, in 20 of 20 runs with `draw.off`; it did not reproduce on two live pairs.

## Why it matters

The bait check's gain bar (4.10) reads the scores of these arms, and the idle decides them: the orchestrator's probe
with the idle removed reads 42.1% against 34.0% with the cut and 47.5% against 43.6% without; with it, the bait arm reads
8.4%. Until this is fixed, the bait check judges its tell bars and only reports its gain bars, with the idle count beside
them (`cut_charge` and `cut_brace` print the count too).

## The amendment asked for (A2.7)

"A unit whose target is beyond its reach switches at once to the best candidate within its reach, when it has one."

It touches live code, so it moves the live pins and goldens: it needs its own SIM_VERSION decision, which is why it is
not made on `merge15`.
