FIX: d3-content at ca561e77 (code bac23482, report 0fb99635)

# Drop 3, C3b (the merged Future): review round 1

## Summary

The code is sound. Nothing outside the switch moves, and the 40 cards carry the design's families, numbers, counters and
plan swaps. What needs work is the report, one card line and the merge step:

1. The G4 reading compares drop 3 with a matrix that does not contain drop 3, and the conclusion drawn from it is wrong.
2. The list of failing scenarios is incomplete, and one of its reasons is wrong.
3. The Rock Candy's Weak line is untrue, and G2 is not reported at all (19 of 82 named counters lose).
4. Two tests are red and the report does not call them red.
5. The report's table of the 40 lines is empty.

None of the five needs a change to a card's numbers. Numbers marked "fresh matrix" below come from a drop 3 Future duel
matrix I measured for this review; it is not committed.

## Findings that block the merge

### 1. G4 is read on a matrix without drop 3 in it

**Where:** `tools/signatures/drop3Rows.ts:65` (`drop3G4` reads `content.counters`); `docs/signatures/reports/d3-content.md`,
"Smoke reads" and question 7.

**Why:** drop 3 has no matrix yet, so its compiled counters are byte-identical to drop 2 merged's. The read cannot see any
C3b change. I get the same 24 pairs (19 in the Future), but they describe drop 2's cards. The table's heading does name the
matrix; the sentence "The design's shape changes (the Walker Mech's heavier blows, the Barrier Trooper's wall) were not
enough" does not follow from it. The fresh matrix has **12** Future pairs at or above 0.92:

| Pair | r | Pair | r |
|---|---|---|---|
| Walker Mech / Hover Tank | 0.986 | Crab Mech / Moon Rock | 0.957 |
| White Knight / Deckhand | 0.980 | Crab Mech / Hover Tank | 0.953 |
| Walker Mech / Moon Rock | 0.975 | Long Shot / Lens Ranger | 0.953 |
| Android Pair / Deckhand | 0.964 | Lance Corporal / Can Opener | 0.949 |
| Hover Tank / Moon Rock | 0.959 | Rock Candy / Board Bandit | 0.940 |
| Walker Mech / Crab Mech | 0.958 | Clock Titan / Moon Rock | 0.921 |

The Barrier Trooper's wall did work: White Knight / Barrier Trooper falls from 0.968 to 0.817, and Barrier Trooper / Rock
Candy from 0.995 to below 0.81. Rock Candy / Deckhand and Hover Biker / Board Bandit are no longer on the list.

**Fix:** measure the matrix with `npx tsx tools/counters.ts --signatures 3`, and read G4 from it (or make `drop3G4` refuse
to run when the compiled matrix is not drop 3's). Replace the G4 row, the list of pairs, the sentence above and question 7.

### 2. The list of failing scenarios is incomplete, and one reason is wrong

**Where:** report, "Scenarios that fail". Command: `tools/signatures/drop3.ts scenarios --signatures 3`.

- **Five** strafe rows fire 0 times, not four: `dive_ball` strafe; `dive_aa` pulse trooper, rail gunner and power;
  `dive_bait` strafe.
- `death_blast` with the Needle Gunner: "Shatter kills outside the burst" is wrong. It reads 0 because no Rock Candy dies.
  Three Needle Gunners win 7.6%.
- Failing and not named: `death_blast` with the Long Shot (15.0%); `overrun` small, Walker Mech behind a White Knight
  (32.1%); `charge` Hover Tank against a slow (17.6%) and against chaff (8.3%); `volley_row` on the held column, where the
  Night Light's row of three does 10.7 points **worse** than all three on one point.

**Fix:** list them all with the cause from the table under "Does each signature fire". Carry `volley_row` to T3 by name: a
held column is exactly what the Night Light's Strong line claims.

### 3. The Rock Candy's Weak line is untrue, and G2 is unreported

**Where:** the Rock Candy's Weak string, "The Long Shot and the Needle Gunner, who break it from a safe distance.", and the
report, which has no G2 row.

**Why:** at equal gold the Long Shot wins 13% and the Needle Gunner 8% against it, and both fail its scenario. Of the 82
named counters in the Future, 25 are under 60% and **19 under 50%** (fresh matrix):

| Card | Named counters that lose | Best measured answers |
|---|---|---|
| Rock Candy | Long Shot 13, Needle Gunner 8 | Clock Titan 89, Board Bandit 69, Hover Tank 62, Moon Rock 61 |
| White Knight | Android Pair 37, Needle Gunner 15 | |
| Board Bandit | Hover Biker 35, Can Opener 33 | Clock Titan 74, Moon Rock 68, Hover Tank 65, Walker Mech 64 |
| Barrier Trooper | Needle Gunner 16, EMP Saboteur 10 | |
| One each | Crab Mech: Needle Gunner 13. Hover Tank: Android Pair 19. Jetpack Trooper: Needle Gunner 22. Strafer: Needle Gunner 24. Projectionist: Lens Ranger 29. Long Shot: Sunball Thrower 32. Lens Ranger: Queue Jumper 34. Deckhand: Lens Ranger 35. Android Pair: Lens Ranger 38. Hover Biker: Deckhand 40 | |

A support's duel is a poor measure, so the supports' rows need their scenarios. The names are the design's, and PLAN-3
renames counters only at T3. So the other lines may wait; a false line with no note may not.

**Fix:** (a) add this G2 table to the report and carry it to T3; (b) change the Rock Candy's Weak line now to something that
holds, for example "The Hover Tank and the Moon Rock, big enough to finish it and shrug off the burst.", and set its
`counters` to match, with a line in `docs/decisions.md` saying it departs from A18.17.18. Test the new line in `death_blast`
first. (c) The Long Shot and the Sunball Thrower each name the other as their counter. Only the Long Shot's win is true (68%).

### 4. Two red tests

**Where:** `tests/integrity/poseDrops.test.ts`, "the table follows the content" and "no extras sheet holds a pose".

**Why:** both pass on `origin/main-ipy06f` and fail here. It is ruling 4's known re-file, and the report names the eight
cards, but it never says the suite is red and gives no test totals.

**Fix:** land the re-file in the same merge (`UPDATE_POSE_DROPS=1 npx vitest run tests/integrity/poseDrops.test.ts`, then
`.venv-blender/bin/python art/blender/split_pose_sheets.py`), run the file again, and say "2 red until the re-file" in the
report.

### 5. The table of the 40 lines is empty

**Where:** the report's last section, "The 40 lines, in crew order (the copy pass)". It has a header and no rows, both at
0fb99635 and at ca561e77, while the commit message says "report with the 40 lines".

**Fix:** add the rows, or delete the section and point to `src/i18n`.

## Findings that do not block

6. **The patch-only test has a hole.** It caught six of seven copied absolutes (Walker Mech damage, Barrier Trooper HP,
   rider damage, Board Bandit HP, Tendril Nurse heal, Dish Crawler minimum range). `minRange: 90` on the Night Light passed
   all 21 tests, because the perturbation does not bump that key there. Windup share, class modifiers, projectile speed and
   cleave are not bumped either. Fix: perturb every numeric leaf of the merged rows.
7. **The schema's overrun rule is wider than its need.** `<=` lets a future overrunner of any size pass its own size. Limit
   the equality to `small`.
8. **An unmentioned side effect:** the Mech Bay's levy, `mini_mech`, is cloned from the Walker Mech, so it changes too
   (damage 35 to 46, interval 1,500 to 2,000 ms). Say so, or pin it.
9. **The dev page for cards ignores `sig`.** `?dev=1&sig=3#screens/card-...` shows the live texts ("Cosmic", 1,250 HP); the
   page knows only `merge` and `shogun`, and most of the 40 cards have no variant. Not C3b's fault, but UI-3 is told to take
   its screenshots this way.
10. **Copy.** About 30 of the 40 Weak lines have one shape ("The X, whose ..., and the Y, who ..."). Each is specific, but
    read in a row they sound like a template; vary a third of them at T3. The Repair Drone and the Tendril Nurse leave out
    the heal per second that the copy guide's template asks for.
11. **The Clock Titan's Weak line** says Stand-Ins "make it waste one". In `decoy_bait` that happened 0 of 5 times. Watch at T3.
12. **Focus has the same split as Burn** (question 8): the Tank Popper builds +30% up to x2.5, while drop 2 was tuned to
    +20% up to x2. The card prints its own numbers, so nothing is untrue.
13. `counters.m15.sig2.json` is stale by `tools/counters.ts --check --merge15 --signatures 2`, here and on main-ipy06f alike.

## 1. Nothing else moves: confirmed

- Hashes, same on both branches: live `ae96420f`, drop 1 `d4973043`, drop 2 `401860da`, drop 2 merged `5bda8648`, with the
  Samurai Age `7c714c7a`. Drop 3 is `3780a221` and `589a04e7`, as reported. No golden file is in the diff.
- 30 headless matches (5 seeds, three formats, live and `--signatures 2`) against main-ipy06f: 30 byte-identical replays.
- The changes outside the drop's files do what the report says. No live card uses either new schema permission.

## 2. The cards against the design

Families, numbers, counters and both plan swaps match A18.17.18 on all 40 cards. The differences are in wording only: the
Strafer says "up to four enemies", and the Dish Crawler adds its minimum range and "or air". Both make the lines truer. The
deck drones' gun follows the Attack Drone's ratio (6), which `docs/decisions.md` records.

## 3. Does each signature fire

Read from 240 matches (120 with General plans, 120 with random plans; tier VII, `w1.future`) and 16 targeted matches for each
of 17 rare cards. Most signatures fire, often. The exceptions:

| Signature | What happens | Fault |
|---|---|---|
| Sky Hermit's pulse, Bug Nanny's Nippers and Pack | 0 spawns in every match, and 0 on drop 2 merged | **AI**, older than C3b: the bots never train them. Both work when placed: 25 marks in the Hermit's scenario; a Pack forms from one Nanny in 2 of my 5 set-ups, and a pressed brood never reaches three |
| Hardlight wall switched off | 8 EMP pulses in 120 matches, 0 walls | **AI and rarity**; works in `hardlight_wall` |
| Strafer's strafe, real matches | 6 locks in 120, 8 in 120, 9 in 16 targeted | rare but real |
| The five strafe scenario rows | 0 locks | **Scenario**: the Strafer has no escort and its side is held at 900. With that side on Charge it locks in 5, 5, 3 and 5 matches, and the power spoils all of them. Two readings then still fail: 3.0 points off the held ball (needs 5), and anti-air at 34% and 39% |
| `death_blast`, Needle Gunner | no guard dies | **Card**: the counter is too weak |
| Stand-Ins as bait | 0 of 5 EMPs, 0 of 5 Time Stops, 0 of 13 dives; 10 of 10 pulses | scenario is fair; the claim is weak |

Frenzy and the auras emit no event, so I could not count them.

## 4. Texts

I read all 40 card texts, 80 Strong and Weak lines and the six chips. No em dashes and no banned words. Every number matches
the data, and so do the claims I could test: the Board Bandit's list of what stops it, the Nurse's "never mechs", and every
comparison of reach. Apart from findings 3, 10 and 11, they are plain and specific.

I rendered the Strafer, Tank Popper, Barrier Trooper, Bug Nanny and Projectionist in the card detail at 844x390 and 1280x720.
Because of finding 9 I used a scratch copy of the dev page pointed at `contentFor({ signatures: 3 })`. Nothing is clipped. At
1280x720 everything fits without scrolling. At 844x390 the text and both lines are in view at once, even for the longest (the
Strafer, five lines), and the stats need a scroll. The class rows do not contradict the lines. The texts are short enough.

## 5. Gates

Typecheck, lint and build pass. Vitest on the six paths: **3,767 passed, 2 skipped, 2 failed** (finding 4).

## Answers to questions 6 to 9

**6. The Board Bandit: take `vsBaseDamage` at half its hit (35).** `overrun_rush`, tier VII, `w1.future`:

| Row | Win rate | Matches |
|---|---|---|
| The design's | 80.0% and 86.7% | 60 + 60 (seeds 21000, 41000) |
| **Half against bases (35)** | **13.9%**, blocks of 60 from 10.0 to 16.7% | 360 (six blocks, seeds 21000 to 81000) |
| 60% (42) | 25.0% and 16.7% | 120 |
| 47, with HP 447 | 28.3% and 30.0% | 120 |
| 35, with trample 25% | 17.5% and 18.3% | 120 |
| 46, with trample 25% | 15.0% and 16.7% | 120 |

Half is the simplest row that passes with room, and it leaves the duels alone. The card must then say it: add "Half damage to
bases.", the wording the Night Light uses. That its line makes no claim about bases is a reason to add one, not to stay silent.

**7. G4: not the Rock Candy first.** That order comes from the old matrix. On the fresh one (mean duel score in brackets):

1. **Hover Tank: range 90 to 150, HP 1,859 to 1,700** (61.2 to 59.9). Walker Mech 0.914, Moon Rock 0.886, Crab Mech 0.864.
   12 pairs become 9.
2. **Walker Mech: HP 1,860 to 1,300, damage 187 to 265, interval still 2,000 ms** (61.5 to 57.2). Moon Rock 0.897, Crab Mech
   0.893. With step 1, 7 pairs are left.
3. **White Knight / Deckhand and Android Pair / Deckhand: Deckhand range 90, HP 400, damage 54** (53.2 to 55.1). 0.791 and
   0.740. Range 60 is not enough (0.974), and changes to the Knight's shield, HP or cleave do nothing. This makes the Deckhand
   a thrower, which touches its text and its Phalanx role, so the lead must approve it.
4. **Long Shot / Lens Ranger: Long Shot interval 2,000 ms, damage 90** (53.5 to 50.4). 0.900.
5. **Crab Mech / Moon Rock (0.957) is unsolved.** HP, damage and cleave changes on either card leave it between 0.936 and
   0.972. It needs a different family or range, not a number.

For the strongest six, steps 1 and 2 clear four (all but the two Deckhand pairs) and step 3 clears those two. I did not
measure all four steps together: do that on one matrix, and check G2 and the prices again after step 2.

**8. Burn: one number, 4%.** The Lance Corporal's plan wins 47.9% without Burn, 45.4% at 4% and 46.7% at 15% (120 matches each,
noise about 9 points), so the balance does not need 15%. Burn is 3.3% of its damage at 4% and 10.8% at 15%. Its job is the
halved healing, which does not depend on the number, and one keyword should mean one thing on every card. Settle Fire Arrows
and the Samurai uses of 15%, and the Focus split (finding 12), in the same decision.

**9. Two Board Bandits passing each other: not worth keeping. Let overrunners block each other.** In 12 mirror matches only 23
of 470 Bandits were killed by another Bandit, and the match is a race of bases (2:07 on average). In `overrunPassable`
(`src/sim/systems/overrun.ts:31`), before the size check:

```ts
if (er.sig2b?.overrun) return false;
```

Mirrors then last 4:47 and 1,001 of 1,642 Bandits fall to a Bandit. The rush win rate is unchanged (80.0 and 86.7% for the
design's row, 16.7 and 13.3% at half), and the sim tests pass (872). No drop 2 card can overrun another overrunner, so nothing
earlier moves. Add "other Board Bandits" to the card's list of what stops it, and a line to the design.

## What I did not check

- `overrun_rush` in formats other than `w1.future`, and G1 or G5 at release size.
- The WP and SK rows, and the Modern half beyond the scenarios run.
- Whether Frenzy and the auras take effect in matches (no event to count).
- The `sig=3` owner preview's save shim in a browser; the full app was not played.
- The pose re-file itself, and the art: the locked cards show as silhouettes in the renders.
- The combined G4 levers, and the suggested Rock Candy line in its scenario.
