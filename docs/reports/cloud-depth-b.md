# Cloud report: DEPTH-B (item 58 phase B)

Builder DEPTH-B, branch `depth-b` from `main-ipy06f`. The brief: phase B of `docs/design-history/item58-strategic-depth.md`
as the lead listed it in `docs/feedback/depth-board.md` (REVIEW-3), on the owner's answers of 2026-12-25 (levels
+3.5%, bot card level ±2 shown on VS; round 4 moved the step to +3% on the orchestrator's O1 rule). Every number below is from a run on this branch, at 800 matches a pair unless
the row says otherwise, with its 95% interval.

DONE (2026-12-26): REV-DEPTH-B passed round 4 (merge-ready 8c725699f0ce0b0ed14287ea183035494cc27ae7); round 5 (the
two nits, f2ee4621) had no review or feedback in the 4 hours after its push. Everything is behind `DEPTH_B_LIVE`
(`src/core/depthB.ts`, off): step 4a's tiers and the floor phase-in for Ladder bots only, change 5 at +3%, the refitted
anchors and the level step's base functions. Open: R5 for the orchestrator (one level step for all modes, or the step
in `MatchConfig`); the call sites in `docs/requests/depth-b-level-step.md` sections 1-5 (P5 and the rewards, Settings
and i18n owners; section 6 on hold). Change 4, change 6 and phase C wait.

## Round 5 (2026-12-26)

READY FOR REVIEW: f2ee46215b328d0f1075a90f0346ef151a47badc round 4's two nits (REV-DEPTH-B round 4 PASS at 8c725699): the level edges read 165 and
139 (the fits 165.46 and 139.48; nothing derived changes) in `src/content/levelStep.ts` and round 4's table, and the
round 4 tests that play whole matches (`src/app/test/matchSetup.test.ts`, `src/ai/test/depthB.test.ts`) have a
60 s timeout, as main gave its whole-match AI tests. R5 stays with the orchestrator.

Checks after merging main-ipy06f: typecheck, eslint on the changed files, and the two test files, `src/content`,
the level-step suites, the goldens and `tests/integrity` (56 files, 1,227 tests).

## Round 4 (2026-12-26)

READY FOR REVIEW: 8c725699f0ce0b0ed14287ea183035494cc27ae7 the orchestrator's answers to O1 and O2 (`docs/feedback/depth-b.md`): change 5 at +3%,
the anchors and level edge refitted for it, criterion 3 rerun, and phase B for the Ladder only; based on
main-ipy06f 6eadb2dc and merged with d410a4a9.

### O1: +3% against +3.5%

SK10, the tier V mirror with one side's cards +1 or +2 levels, 800 matches a cell, both bots `depth-b` with the whole
floor, the same command and seeds as round 1 (`skill --mode full --rows SK10 --formats short,standard --ai-rules
depth-b,floor-home,floor-counter --floor phase-in --seed 58001`), once with each patch:

| Cell | +3.5% (round 1, `item58-change5-350.json`) | **+3%** (`item58-change5.json`) | Target |
|---|---|---|---|
| L5 +1, Short | 71.9% [68.7, 75.0] | **65.1%** [61.8, 68.3] | about 70% [66, 74] |
| L5 +2, Short | 84.6% [82.0, 87.1] | **80.6%** [77.7, 83.4] | ≤ 85% |
| L3 +1, Short | 75.0% [71.9, 77.9] | 67.5% [64.2, 70.7] | reported |
| L8 +1, Short | 66.1% [62.8, 69.3] | 66.0% [62.6, 69.2] | reported |
| L5 +1, Standard | 77.6% [74.6, 80.4] | **71.4%** [68.3, 74.5] | about 70% [66, 74] |
| L5 +2, Standard | 86.7% [84.2, 89.0] | **82.6%** [79.8, 85.2] | ≤ 85% |
| L3 +1, Standard | 75.9% [72.8, 78.8] | 71.3% [68.0, 74.3] | reported |
| L8 +1, Standard | 71.1% [67.9, 74.2] | 70.0% [66.7, 73.1] | reported |
| The edge, every cell pooled | 165 [156, 173] points a level | 132 [125, 140] | reported |

The rule: keep the step whose worse format at L5 +1 is closer to 70%. +3.5%: Standard 77.6%, 7.6 points off. +3%:
Short 65.1%, 4.9 points off. **+3% is kept**: `levelStepBp: DEPTH_B_LIVE ? 300 : 500`, the patch
`tools/patches/item58-change5.json` now holds 300 (a test keeps the two equal), and +3.5% stays measurable as
`item58-change5-350.json`. +3% is not inside 66-74% everywhere either: Short at L5 +1 is just under (65.1%, the interval
reaches 68.3), Standard and the +2 cells pass. A step between the two (about 325) would likely centre both formats; I
did not measure it, as the brief names only these two.

**Rerun with +3%** (the criteria that read the level step):

- The rating refit (`rating --mode full --ai-rules depth-b,floor-home,floor-counter --patch
  tools/patches/item58-change5.json`, 7,600 matches, 0 crashed):

  | Measure | +3.5% (round 1) | **+3%** [95%] |
  |---|---|---|
  | Level edge, L3 / L5 / L8 | 177 / 182 / 147 | **165** [145, 187] / **139** [120, 159] / **155** [135, 176] |
  | Pairs (points): 0-I, I-II, II-III, III-IV, IV-V | 69, 74, 346, 72, 230 | 65 [30, 100], 72 [38, 107], **308** [260, 356], 72 [38, 107], **189** [149, 228] |
  | Pairs: V-VI, VI-VII, VII-VIII, VIII-IX, IX-X | 17, 33, 23, −3, −10 | 23 [−11, 58], 28 [−6, 62], 61 [27, 96], 26 [−8, 60], 3 [−31, 37] |
  | Anchors (tier V at 1,300, never falling) | 509, 577, 651, 998, 1070, 1300, 1317, 1350, 1366, 1366, 1366 | **594, 659, 731, 1039, 1111, 1300, 1323, 1351, 1413, 1439, 1442** |
  | `levelPoints` by arena level | L1-L6 180, L7-L10 150 | L1-L4 170, L5-L6 140, L7-L10 150 |

  Stored in `src/content/levelStep.ts`. A smaller step narrows the gaps below tier V (each level now moves less), and
  VII-VIII now measures 61 points apart, so VIII-X no longer pool flat.
- **The ranks P0 criterion 3** on the new anchors and edges (200 model players of 1,300 a case, 600 battles,
  L3/L5/L8 × card edge −1 to +2):

  | Rules | Cases at 1,300 ± 40 and 60 ± 3% | Win rates | Sweep 900-1,700 (L5, edge 0) |
  |---|---|---|---|
  | 2b, the nearest anchor without the level step | 9 of 12 | +2 cases 68.9-74.9% | 56.3-81.3% |
  | **The level step ±2, lift cost 30, K 48 while settling** | **12 of 12** | **59.8-60.7%**, finals 1,297-1,309 | 59.9-60.9% |
  | The same with K 32 throughout | **12 of 12** | 59.8-60.7% | 59.9-61.0% |

  How often the bot steps (same 12 cases, after the climb): with the lift cost its level differs from the arena's in
  43% of battles, by two in 1.1%, above it (VS shows "Cards Lv +n") in 29%; without the cost 76%, 27% and 44%.
- SK7, SK9/SK9b, the Home-cast trace and the bait guards play both sides at one level, so the level step does not enter
  them; they stand as measured.

### O2: phase B for the Ladder only

- `botProfileFor` (`src/app/matchSetup.ts`) sets `arena` and `matchesPlayed` for `mode === 'ladder'` only.
- `liveBot` (`src/ai/createBot.ts`) plays phase B's bot with the switch on only for a profile with `arena`
  (`isDepthBMatch`). The contract's comment on the two fields says so. Every other profile plays today's bot.
- Tests: `src/app/test/matchSetup.test.ts` builds each mode's setup from one save and plays the opponent's bot with the
  switch on and off. War Path, Skirmish, the Daily and Conquest give one hash; the Ladder gives two. The profiles of
  those four modes carry neither field. `src/ai/test/depthB.test.ts`: a profile without `arena` plays today's bot with
  the switch on.
- The skill tier keeps A6.8's mapping: it serves only the War Path, Conquest and the Daily. Section 6 of the request
  is marked on hold; `skillTierFromAnchors` and its test stay in `meta/levelStep.ts` for when those modes move.
- Section W's War Path rows no longer describe the switched game: the War Path keeps today's bots. One phase B number
  still reaches every mode: `levelStepBp` is hashed battle content, so with the switch on a card level is worth +3%
  everywhere. Where the player's cards match the level's bot level nothing changes; where they are above or below it,
  each level counts a little less than today (SK10: one level up wins about 65-71% instead of about 76-80%). Keeping
  the War Path wholly unchanged would mean a per-mode level step in the match config, a sim change I have not made
  (question R5).

### Questions

- **R5 (orchestrator).** Should the War Path keep +5% a level while the Ladder plays +3%? That needs the level step in
  `MatchConfig` (a sim and contract change, new goldens behind the switch). My advice: no. Levels count for the player
  and the War Path's bots alike, and R2F tuned the War Path with both sides at the level's bot level, where the step
  cancels out.

Checks: typecheck, `npm run lint`, the whole vitest suite (562 files, 11,109 tests) and `npm run build` before the
merge; after merging main-ipy06f d410a4a9 (one UI file), typecheck and `src/app`, the touched suites, the goldens and
`tests/integrity` (72 files, 644 tests).

## Round 3 (2026-12-26)

Round 3 closed with DONE (2026-12-26): REV-DEPTH-B passed rounds 2 and 3 (merge-ready aa38e774cbd649113b0d06bdef328fabe60da1d4); no
review or feedback arrived in the 4 hours after round 3. Everything is behind `DEPTH_B_LIVE` (`src/core/depthB.ts`,
off). Open: the owner's O1 (+3.5% or +3% a level) and O2 (phase B's bots outside the Ladder), and the level step's call
sites in `docs/requests/depth-b-level-step.md` (P5, WP8, WP11). Change 4, change 6 and phase C wait. Round 4 reopened it (above).

READY FOR REVIEW: aa38e774cbd649113b0d06bdef328fabe60da1d4 round 2's four nits (REV-DEPTH-B round 2 PASS at fdb001f4); main-ipy06f merged in.

1. The skill tier's tie rule: the doc comment, the request and the report now say it equals A6.8's formula except at
   exact half steps (MMR 920, ..., 1,820), where it takes the lower tier; the test compares with `roundDiv` at every
   MMR from 0 to 2,500 and counts the 10 ties.
2. O2 tells the owner what the switched skill tier changes (800 → II, 1,000 → III, 1,200 → IV, from 1,500 VIII).
3. The lift direction at card edge −1 reads "mostly down" (L8: 13 of the 23% go up).
4. R2 points to its answer (S2-2 and (d)).

Code changes: `src/meta/levelStep.ts` (comment only) and `src/meta/test/levelStep.test.ts`. Checks after merging main-ipy06f (`docs/decisions.md` and `src/content/index.ts` conflicts, both sides kept): typecheck, eslint, the touched suites with neighbours, goldens and `tests/integrity` (182 files, 2,561 tests).

## Round 2 (2026-12-25)

READY FOR REVIEW: fdb001f45f3dae9f8575221b3eddf01fa2a8ccb3 the answers to REV-DEPTH-B round 1 (S1-1, S2-1, S2-2 and the nits); main-ipy06f merged in.

| Item | What changed | Where |
|---|---|---|
| **S1-1** War Path intro row | `warPathJobs` gives the arm's AI rules only to a utility General (a scripted one plays its script, as `liveBot` does); `runArms` fails on a crashed match (`crashCheck`). Rerun: 0 of 6,400 crashed, every role 160 seeds; intro is live 37.5% [30.8, 44.2] → phase B 36.6% [29.7, 43.4], paired −0.9 [−5.0, +3.1] (it read 27.5% before). The other nine rows are unchanged. | `tools/arms.ts`, `tools/test/depthB.test.ts`; section W |
| **S2-1** change 5's target | The summary, (c), "What is not done" and O1 now say that SK10's target names Short and Standard: Short and the pooled edge pass, Standard fails both cells. O1 is a neutral choice between keeping +3.5% and measuring +3%. `levelStepBp` stays 350. | summary, (c), O1 |
| **S2-2** skill tier on the anchors | `skillTierFromAnchors(table, mmr)` in `src/meta/levelStep.ts` (nearest anchor to MMR − 70, ties down): MMR 1,370 gives tier V, the flat VIII-X anchors give VIII, MMR 900 gives III, monotone over 0-2,500, and on A6.8's even anchors it equals today's formula except at exact half steps (MMR 920, ..., 1,820), where it takes the lower tier (round 3: the test now compares with `roundDiv`). Section 6 of the request has the switched diffs for `meta/warChest.ts` and `ui/screens/model/progress.ts` (the UI repeats the loop, since it may not import `meta`) and a test that keeps the two equal. I applied the diff locally: typecheck, lint, `supplyWarChest`, `a15` and `tests/integrity` (layers included) passed, and the UI loop equalled the meta function at every MMR from 0 to 2,500 in steps of 7; then I reverted it. | `src/meta/levelStep.ts`, its test, `docs/requests/depth-b-level-step.md` §6 |
| Nit: R1, how often the bot steps | The model now counts it (`liftShare`, `lift2Share`, `liftUpShare`). Over the 12 criterion 3 cases, after the climb: with the lift cost of 30 the bot's level differs from the arena's in 54% of battles, by two levels in 8.6%, and is above it (VS shows "Cards Lv +n") in 42%; without the cost 77%, 30.7% and 59%. Win rates 59.5-61.7% against 60.0-60.4%. At card edge −1 the steps go mostly down (at L8 13 of the 23% go up), at +1 and +2 up, at 0 about half each way; at edge +2 the bot steps up in 97-100% of battles either way. | `tools/rating.ts` |
| Nit: Home-cast row on III-VI | `punish --trace-tiers` (default 0,1,2). Tiers III-VI at L4 with the floor: 87.5-97.1% of threatened-gate moments end in a cast (live 11.5-46.6%). | `tools/punish.ts`, `tools/sim-cli.ts`; (b) |
| Nit: anchors and Arena 1 | Written on the table's comment and in (d): fitted with the whole floor on every seat, while Arena 1's tiers 0-II play `depth-b-a1`; not measured. | `src/content/levelStep.ts`, (d) |
| Nit: Arena 2 bait guards | The reviewer's run is in (b)'s table (`bait_switch` −0.7 [−6.2, 4.8]; `bait_wave` − `plain_wave` −3.9 [−8.6, 0.7] against live's −4.6); the "not run" line is gone. | (b) |
| Nit: R4 and O2 | O2 now says the phase-in reaches every labelled-AI mode (Skirmish, War Path, Daily), since `botProfileFor` fills the fields for all of them. | O2, R4 |

`docs/decisions.md` gains three bullets: `depth-b-a1`, the skill tier on the anchors, and the War Path rows' rules.

Checks before this push: typecheck, eslint on the changed files, and the touched suites with their neighbours, the goldens and `tests/integrity` (179 files, 2,528 tests), and again after the merge (181 files, 2,550 tests).

## Round 1 (2026-12-25)

READY FOR REVIEW: bdbcef62972667e0a2f65f00f23bc77d42f738f3 phase B steps (a)-(e) behind `DEPTH_B_LIVE` (off): step
4a's tiers, the floor phase-in on the live path, change 5, the measured anchors, the level step's base functions and
its request, the SK8 paired script; main-ipy06f merged in (bd123bd5).

**Summary.** Five of SK7's seven pairs from 0 to VII are now in 55-65% (four before); III v II and V v IV stay wide
for reasons outside the counter depth (phase C). The floor phase-in passes every row on the live path (SK9b 65.8%,
SK9, the Home-cast row, both bait guards), with Arena 1's tiers 0-II kept at today's counter depth. Change 5's SK10
target names Short and Standard: Short passes (+1 level 71.9%, +2 84.6%) and so does the pooled edge (165 points,
about 72% for one level), but Standard fails both cells (77.6%, 86.7%). The anchors are refitted on the
shipped tiers and levels, and the ranks P0 criterion 3 passes 12 of 12 with the level step (59.5-61.7%). Checks
before the push: typecheck, lint, the whole vitest suite (533 files, 10,810 tests) and the build on the branch before
the last merge; after it, typecheck and the touched suites with their neighbours and the goldens (153 files, 2,306
tests).

### The switch

Everything in phase B sits behind one constant, **`DEPTH_B_LIVE` in `src/core/depthB.ts`, `false`**. Turning it on is
that one line. What it changes when on:

| Where | Off (today) | On |
|---|---|---|
| `ai/createBot.ts` `createBot` | the A7.3 bot | in a Ladder match (round 4), the same bot with `depthBRules(profile)`: step 4a's tiers and the floor phased in by the player's arena and matches; every other mode keeps the A7.3 bot |
| `content/raw/economy.ts` `levelStepBp` | 500 | 300 (change 5; 350 until round 4) |
| `meta/levelStep.ts` (called from matchmaking and rewards once the request is applied) | not called | the level step and MMR against the shown rating |

With the switch off the goldens, SIM_VERSION and the content hash are unchanged (the golden suite passes; a test
plays `createBot`, `liveBot(..., false)` with the new profile fields and `createBotWithRules([])` and gets the same
hash and commands).

### (a) Step 4a: tier VIII's one turret and the counter depth spread

Built: the AI rule `depth-b` (`ai/tiers.ts` `depthBTier`, the table `STEP_4A_COUNTER`). Tier VIII builds one base turret
(the lead's decision 4, as `step-4a`), and each whole tier gets a counter depth; a tier with two depths draws one per
decision from the bot's own rules stream (as phase A's `ab-counter` did). No tier's depth is below today's.

| Tier | 0 | I | II | III | IV | V | VI | VII-X |
|---|---|---|---|---|---|---|---|---|
| Today (A7.3, the lower listed row) | 0 | 0 | 0 | 1 | 1 | 3 | 3 | all |
| `depth-b` | 0 | 0 | 0 or 1 (half) | 1 | 3 | 3 | 5 or all (half) | all |
| `depth-b` in Arena 1 (`depth-b-a1`) | 0 | 0 | 0 | as above | | | | |

SK7 at L7, Short, 800 matches a pair, every bot with the whole phased floor (Home defence and the counter floor, the
path of a player past Arena 1). "Floor" is today's tiers with the same floor, on the same seeds; the paired column is
B − A per seed.

| Pair | Floor, today's tiers | `depth-b` | Paired B − A | Target 55-65% |
|---|---|---|---|---|
| I v 0 | 56.8% [53.3, 60.1] | 56.8% [53.3, 60.1] | 0 (same tiers) | in |
| II v I | 54.1% [50.7, 57.6] | **56.6%** [53.2, 60.0] | +2.5 [−2.3, +7.3] | in (was just under) |
| III v II | 79.1% [76.2, 81.9] | 78.4% [75.4, 81.4] | −0.8 [−4.8, +3.3] | out (no lever) |
| IV v III | 54.3% [50.8, 57.9] | **61.9%** [58.5, 65.2] | **+7.6** [+3.2, +11.9] | in |
| V v IV | 80.9% [78.0, 83.7] | **71.3%** [68.0, 74.4] | **−9.6** [−13.6, −5.7] | out, narrower |
| VI v V | 50.5% [46.9, 54.1] | **53.6%** [50.1, 57.2] | +3.1 [−0.8, +7.0] | out, closer |
| VII v VI | 60.3% [56.8, 63.7] | 57.1% [53.7, 60.5] | −3.1 [−7.1, +0.9] | in |
| VIII v VII | 45.6% [42.2, 49.1] | **51.9%** [48.3, 55.4] | +6.3 [+1.6, +10.9] | (VIII is phase C's) |
| VII v V | 57.5% [54.0, 61.0] | 57.5% [54.0, 61.0] | 0 | ≥ 65% after phase C |

Five of the seven pairs from 0 to VII are in the band (four before). The two that are not:
- **III over II (78%) and V over IV (71%)** are wide because of the tiers' other numbers (decision time, mistakes,
  actions, aim), not the counter depth: giving tier II tier III's whole depth moved III v II only to 77.8%, and giving
  tier IV tier V's depth (the table above) took V v IV from 80.9% to 71.3%. Closing them needs tier II and IV's other
  columns raised, which is step 4b's job with the reads (phase C); I did not do it here because it would move SK9b and
  the War Path, and the lead's list scoped step 4a to the counter depth.
- **VI over V (53.6%)**: VII over V spans only 57.5% (about 52 Elo points), so VI cannot be 55% over V and VII 55%
  over VI at once without a stronger VII. I split it 53.6 / 57.1. Tier VI with "all" instead gives VI v V about 56
  and VII v VI about 52 (estimated from the runs, not run as the final table).

Tried and measured on the way (same seeds): v1 (II half, IV 2, VI 3 or all) 2v1 56.6, 4v3 58.1, 5v4 77.3, 6v5 51.6;
v2 (II 1, IV 2 or 3, VI 5 or all) 2v1 58.4, 3v2 77.8, 4v3 59.0, 5v4 74.1, 6v5 53.6, 7v6 57.1; v3 (IV 3) 4v3 61.9, 5v4
71.3. The table above is one final paired run of the shipped rows (`arms --rows SK7 --sk7-tiers 0,...,8`, 14,400
matches); every cell equals the tuning run that had the same two tier rows, as determinism says it must.

**Tier II in Arena 1.** With tier II at depth 1, SK9b failed: the new player won 34% against tier II (61% today) and
56.8% pooled; with the half draw, 43% and 59.8% pooled [55.9, 63.7], still under 60. So Arena 1 keeps today's depth
for the tiers below III (`depth-b-a1`, which `depthBRules` adds while the counter floor is off). From Arena 2 the
counter floor gives those tiers counters anyway, and there step 4a's tier II plays as in the table.

### (b) The floor phase-in on the live path

Built: `BotProfile.arena` (1-based) and `BotProfile.matchesPlayed`, both optional (the approved contract change; a
contract test shows a profile without them still type-checks). `ai/rules.ts` `depthBRules(profile)` is what the game
plays with the switch on: `depth-b`; `floor-home` once `matchesPlayed` ≥ 2 (the player's match 3); `floor-counter`
from Arena 2, else `depth-b-a1`. A profile without the fields gets the whole phased floor, so tools and tests that do
not fill them measure a player past both. `app/matchSetup.ts` `botProfileFor` fills both from the save (a file outside
my core area, two lines; inert while the switch is off). A test plays `liveBot(profile, …, true)` against
`createBotWithRules(profile, depthBRules(profile))` and gets the same hash, so the tools' rows below are the game's
bots. Decision record: `docs/decisions.md` (item 58 phase B).

All rows with `depth-b`, the board's `--floor phase-in` (Arena 1: Home defence and `depth-b-a1`; Arena 2: Home
defence and the counter floor), 200 matches a cell unless said otherwise.

| Row | Phase A (today's tiers, phase-in) | `depth-b` | Target | Verdict |
|---|---|---|---|---|
| SK9b, Arena 1 (L1), new player vs 0-II, pooled (n 600) | 65.8% [61.9, 69.5] | **65.8%** [61.9, 69.5] (0: 69.5, I: 67.0, II: 61.0) | 60-70% | pass |
| SK9, Arena 1: new player minus spam, tiers 0 and II | +9.2 [2.5, 16.0] | **+9.2** [2.5, 16.0] | ≥ +5 | pass (point; as phase A) |
| SK9, Arena 2 (L2): spam vs tier 0 | 33.0% [26.6, 39.8] | **33.0%** [26.6, 39.8] | ≤ 40% | pass |
| SK9, Arena 2 (L2): spam vs tier II | 34.0% [27.8, 40.8] | **24.0%** [18.2, 30.4] | ≤ 40% | pass, better |
| Home power cast at a threatened gate, tiers 0-II, both scripts (n 100 a cell) | live 52.3-64.8%; phase A's whole floor 87.9-97.6% | **81.6-98.4%** (0: 86.7 / 81.6; I: 93.0 / 95.3; II: 97.5 / 98.4) | ≥ 80% | pass |
| Bait guard: `bait_wave` − `plain_wave` vs 0-II (L1) | live −0.4 [−6.0, 5.1] | **−2.8** [−8.0, 2.5] | no better than live | pass |
| Bait guard: `bait_switch`, floor bots − live bots, 0-II (L1) | | **+2.7** [−3.1, 8.5] | ≤ +5 | pass (point) |
| Bait guard: `bait_wave` − `plain_wave` vs tier VII | 0.0 | **0.0** (both scripts 0% in 200) | no better than today | empty, as phase A |
| Home power cast at a threatened gate, tiers III-VI at L4, both scripts (n 100 matches a cell) | live 11.5-46.6% | **87.5-97.1%** (III: 92.6 / 93.1; IV: 92.0 / 92.2; V: 97.1 / 87.5; VI: 90.3 / 89.6) | ≥ 80% | pass (V's spam cell has only 16 moments) |
| Bait guard, Arena 2 path (L2, `floor-counter`): `bait_wave` − `plain_wave` vs 0-II | live −4.6 [−10.0, 0.8] | **−3.9** [−8.6, 0.7] | no better than live | pass (reviewer's run, round 1) |
| Bait guard, Arena 2 path: `bait_switch`, floor bots − live bots, 0-II | | **−0.7** [−6.2, 4.8] | ≤ +5 | pass (reviewer's run, round 1) |

Arena 1's rows are exactly phase A's because tiers 0-II in Arena 1 are today's rows (`depth-b-a1`) and step 4a's turret
change is tier VIII's. The punish run used the rules `depth-b,depth-b-a1,floor-home` (the Arena 1 path; on tier VII
`depth-b-a1` and the counter floor do nothing). The Arena 2 path's bait guards (`punish --parts floor --ai-rules
depth-b,floor-home,floor-counter --floor-level 2`, 200 a cell) are the reviewer's round 1 run. The design's Home-cast
row names tiers 0-VI: 0-II are measured at L1 above, and III-VI at L4 in the row below (round 2, `punish --parts trace
--trace-tiers 3,4,5,6 --floor-level 4`).

### (c) Change 5: +3.5% a level

(Round 4 replaced +3.5% with +3%; the new table is in round 4. This section records the +3.5% read.)

Built: `economy.levelStepBp: DEPTH_B_LIVE ? 350 : 500` (hashed content, so it changes only with the switch). The tools
measure it with `tools/patches/item58-change5.json`, and a tools test keeps the patch and the switched value equal.

SK10, the tier V mirror with one side's cards +1 or +2 levels, 800 matches a cell, both bots `depth-b` with the whole
floor (at tier V the floor's Home defence is on and the counter depth is today's), with the patch:

| Cell | Today (board, live) | +3.5% a level | Target |
|---|---|---|---|
| L5 +1, Short | 76-80% | **71.9%** [68.7, 75.0] | about 70% [66, 74]: pass |
| L5 +2, Short | 90% | **84.6%** [82.0, 87.1] | ≤ 85%: pass (point) |
| L3 +1, Short | | 75.0% [71.9, 77.9] | over by 1 |
| L8 +1, Short | | 66.1% [62.8, 69.3] | pass |
| L5 +1, Standard | | 77.6% [74.6, 80.4] | over |
| L5 +2, Standard | | 86.7% [84.2, 89.0] | over (> 85) |
| L3 +1, Standard | | 75.9% [72.8, 78.8] | over |
| L8 +1, Standard | | 71.1% [67.9, 74.2] | pass |
| The edge, every cell pooled | 213 [204, 223] points a level | **165** [156, 173] | reported |

The design's target (item 58 3.2, change 5) names Short and Standard. Short passes at L5 for +1 and +2, and the
pooled edge (165 points, about 72% for one level) is inside 66-74%. Standard fails both cells: a longer match lets the
stronger cards add up, so +1 is 77.6% and +2 86.7% there. The owner's choice is between keeping +3.5% with Standard
over the band and +3% (`levelStepBp` 300, to be measured first). The owner's 350 stays until the owner answers. The War Path rows are
below (section W).

### (d) Step 5: the measured anchors

(Round 4 refitted the anchors and the level edge for +3%; the stored values are round 4's.)

Built: `tools/rating.ts` takes `--ai-rules` (every bot seat), `--patch` and `--lift-cost`. The anchors are measured on
what ships: `rating --mode full --ai-rules depth-b,floor-home,floor-counter --patch tools/patches/item58-change5.json`
(7,600 matches: the level edge at L3, L5 and L8, +0/+1/+2, Short and Standard, 200 a cell; adjacent tiers at L7, 400 a
pair over both formats). Stored as content: `src/content/levelStep.ts` `LEVEL_STEP_LADDER` (outside the compiled
content, so no hash changes; nothing reads it while the switch is off).

| Measure | Value [95%] |
|---|---|
| Level edge, L3 / L5 / L8 | 177 [155, 199] / 182 [161, 205] / 147 [127, 167] points a level (today's: 213 pooled) |
| Pairs (points): 0-I, I-II, II-III, III-IV, IV-V | 69 [34, 103], 74 [39, 109], **346** [294, 398], 72 [38, 107], **230** [188, 272] |
| Pairs: V-VI, VI-VII, VII-VIII, VIII-IX, IX-X | 17 [−18, 51], 33 [−1, 67], 23 [−11, 57], −3 [−37, 31], −10 [−44, 24] |
| Anchors stored (tier V kept at 1,300, never falling) | 509, 577, 651, 998, 1070, **1300**, 1317, 1350, 1366, 1366, 1366 |
| `levelPoints` by arena level (nearest measured level, rounded to 10) | L1-L6 180, L7-L10 150 |

The pairs pool Short and Standard, so they are wider than SK7's Short-only rows (II-III 88% here, 78% in SK7). Tiers
VIII to X measure no stronger than VII (the isotonic refit pools them); that is phase C's step 4b. The choice reads
the anchors as the design says: the tier (and level, step 6) nearest rating + edge − 70 (`meta/levelStep.ts`
`pickTierAndLevel`). The skill tier (A15.9) reads the same anchors with the switch on (round 2, S2-2). The anchors
were fitted with the whole floor on every seat; in the game Arena 1's tiers 0-II play `depth-b-a1` (today's counter
depth, no counter floor), so their strength there may sit a little below their anchors. Bot against bot the
difference is probably small; it is not measured, and the table's comment says so.

### (e) Step 6: the level step (±2)

Built in my own module: `src/meta/levelStep.ts` (`pickTierAndLevel`, `opponentRating`, `updateMmrVsRating`,
`cardEdgePoints`, `levelPointsAt`, `levelStepArena`) with `src/meta/test/levelStep.test.ts` (12 tests). The choice:
inside the arena's tier range and ±2 levels of the arena's bot level (never below L1 or above `economy.maxLevel`),
the tier and level whose strength (anchor + lift × levelPoints) is nearest rating + card edge − 70, each level of
step counting 30 points against it. I added the lift cost (not in the design) because the bare nearest choice with
ties to the lower tier picks a weak tier two levels up over a matching tier at the arena's level; with the cost the
bot plays at the arena's level unless a step brings it clearly nearer. MMR then moves against the opponent's shown
rating, the anchor less the player's card edge over the bot's actual level. `tools/rating.ts` `tierAndLevel` takes the
same cost, and a tools test checks that the model and the meta function pick the same tier and level over 105 cases.

The call sites are a request, as the brief says: `docs/requests/depth-b-level-step.md` has the exact diffs for
`meta/matchmaking.ts` and `ui/screens/vs/VsScreen.tsx` (P5's), `meta/rewards.ts`, the Settings › About line and the
two i18n strings ("Cards Lv +{n}"; "Opponents' card levels can differ from your arena's to keep matches even."). All
of it is behind the switch.

**The ranks P0 criterion 3** (200 model players of strength 1,300 per case, 600 battles, L3/L5/L8 × card edge −1, 0,
+1, +2, the measured tiers and edges above as the truth):

| Rules | Cases at 1,300 ± 40 and 60 ± 3% wins | Win rates | Strength sweep 900-1,700 (L5, edge 0) |
|---|---|---|---|
| 2b, the nearest anchor without the level step | 5 of 12 | 57.9-84.6% (+2: 78.7-84.6%) | 54.2-86.9% |
| **Phase B: the level step ±2, lift cost 30, K 48 while settling** | **12 of 12** | **59.5-61.7%**, final ratings 1,292-1,309 | 59.6-61.4% |
| The same with K 32 throughout (the live MMR has no settling K) | **12 of 12** | 59.5-61.8%, 1,292-1,310 | 59.6-61.4% |
| (For comparison) the level step without the lift cost | 12 of 12 | 60.0-60.4% | 59.9-60.7% |

Criterion 3 passes with the level step as it ships, with or without the settling K, so the request needs no MMR rule
change beyond moving against the shown rating. The lift cost costs about a point of precision (61.7% at worst against
60.4%) for bots that keep the arena's level when a tier fits.

### W. The War Path role bands

(Since round 4 the War Path keeps today's bots with the switch on, so these rows describe phase B's bots, not the switched War Path.)

Built: War Path role rows in `tools/arms.ts` (`--wp-seeds`). No War Path band tool existed (`tools/warPath.ts`, named
in DESIGN, is not in the repo), so the rows reuse the board's War Path stand-in (`tools/signatures/rows.ts`: proxy
`balanced` on the new-player plan, against each level's General at its Normal tier with the General's plan, both
sides at the level's bot level). Modifiers and the boss's extra HP and turret are not played (the job format carries
neither). A scripted General (Old Grogg, the first Stone level) plays its script without the arm's rules, as the
game's `liveBot` does, and a crashed match fails the run (round 2, S1-1; 0 of 6,400 crashed). Every War Path level with a sawtooth role, 20 seeds × 2 seats a level (160 seeds a role); arm A live, arm B
`depth-b,floor-home,floor-counter` with change 5's patch; paired per seed.

| Role (A18.7.2 band) | Live | Phase B | B − A, paired [95%] |
|---|---|---|---|
| Intro (85-95%) | 37.5% [30.8, 44.2] | 36.6% [29.7, 43.4] | −0.9 [−5.0, +3.1] |
| Practice (65-80%) | 50.8% [44.2, 57.3] | 45.3% [38.8, 51.8] | **−5.5** [−10.1, −0.9] |
| Mix (65-80%) | 25.0% [19.2, 30.8] | 20.6% [15.0, 26.2] | **−4.4** [−8.7, −0.1] |
| Feature (60-75%) | 40.3% [33.8, 46.8] | 38.9% [32.5, 45.4] | −1.4 [−4.8, +1.9] |
| Lieutenant (40-55%) | 25.0% [19.3, 30.7] | 21.9% [16.6, 27.1] | −3.1 [−7.7, +1.4] |
| Relief (80-90%) | 43.1% [36.1, 50.2] | 43.0% [36.1, 49.9] | −0.2 [−2.9, +2.6] |
| Ramp (60-75%) | 32.5% [26.4, 38.6] | 27.8% [22.4, 33.2] | −4.7 [−9.8, +0.4] |
| Puzzle (50-65%) | 28.9% [22.7, 35.1] | 27.7% [21.7, 33.6] | −1.3 [−5.8, +3.3] |
| Spike (35-50%) | 23.8% [18.4, 29.1] | 20.5% [15.4, 25.5] | −3.3 [−7.8, +1.3] |
| Boss (25-40%) | 16.4% [11.5, 21.4] | 14.4% [9.8, 18.9] | −2.0 [−5.4, +1.3] |

The stand-in is far weaker than the player the bands describe: it misses every band already on live (intro 37.5%
against 85-95%), so the absolute rows do not judge the bands. The paired column is what phase B changes: every role
gets 0 to 5.5 points harder (the floor's Home defence and the counter depth; with both sides at one level change 5
moves little here), two roles by more than their interval's noise. The sawtooth's shape (relief over its neighbours,
the boss lowest) is kept. If the War Path should not get harder, the clean lever is the War Path's own difficulty
offset or `depthBRules` leaving the War Path's bots without the floor (question O2).

### SK8 paired interval (REVIEW-3 nit)

`tools/arms.ts` is the committed paired script: `npx tsx tools/sim-cli.ts arms --mode full --rows SK8 --a-name live
--b-name change1 --b-patch tools/patches/item58-change1.json`. 800 matches a cell and arm, paired per seed (400 seeds):

| Cell | Live | Change 1 | B − A, paired [95%] |
|---|---|---|---|
| Two-rule script vs VII, Short | 45.1% [41.5, 48.7] | 49.3% [45.8, 52.8] | +4.2 [−1.0, +9.4] |
| vs X, Short | 43.8% [40.2, 47.4] | 46.9% [43.4, 50.5] | +3.1 [−1.8, +8.0] |
| vs VII, Standard | 44.4% [41.0, 48.0] | 52.1% [48.5, 55.6] | **+7.6** [+2.6, +12.7] |
| vs X, Standard | 36.8% [33.5, 40.1] | 39.2% [35.8, 42.7] | +2.4 [−2.1, +7.0] |

It reproduces the board's Standard row exactly (+7.6 [2.6, 12.7]). Change 1 is not part of phase B; the script is
here so the row can be rerun.


### What is not done

- **The level step's call sites** (matchmaking, rewards, VS chip, Settings › About, two strings) are a request, not
  code: P5 owns matchmaking and VS (`docs/requests/depth-b-level-step.md`). Until they land, switching
  `DEPTH_B_LIVE` on gives step 4a, the floor phase-in and change 5, but matchmaking still picks tiers by the A6.8
  formula and the ±1 roll.
- **SK7's III v II and V v IV** stay outside 55-65% (78% and 71%); they need tier II's and IV's other columns, phase
  C's step 4b. VI v V is 53.6%, VII v V only 57.5%.
- **Change 5 in Standard War**: the target names both formats, and Standard fails both cells (+1 level 77.6%, +2
  86.7%); Short and the pooled edge pass. Owner's question O1.
- **The War Path bands** are measured only as paired changes; the stand-in misses every band on live.
- Change 6 and change 4 wait, as the brief says.

### Questions

For the owner (plain words):
- **O1.** The goal was that one card level up wins about 70% of matches in both Short and Standard War. With +3.5%
  a level it is about 72% in Short (in the goal) and about 78% in Standard (over it). Keep +3.5% and accept that
  levels count a bit more in Standard, or try +3%, which I would measure first? (Answered in round 4: +3%.)
- **O2.** With the new rules the computer opponents get a little harder outside the Ladder too: the War Path by 0 to
  5.5 points of win rate a level, and Skirmish and the Daily in the same way, since all of them use the same bots.
  Is that fine, or should these modes keep today's bots? (Answered in round 4: the Ladder only.) One more thing changes with the switch: the skill tier
  (which General a War Path or Conquest win must beat to count towards the War Chest, and the Daily's default
  difficulty) is read from the measured strengths. It reads higher at low ratings and stops at VIII: rating 800
  gives II (today 0), 1,000 gives III (today 1), 1,200 gives IV (today 3), and from 1,500 it is VIII (today 6 to 10).
  So counting wins ask for a stronger General early on, and the Daily never defaults to IX or X until phase C.

For the reviewer:
- **R1.** The level step's lift cost (30 points a level) is mine, not the design's (see (e)). Criterion 3 passes with
  it; without it a weak tier two levels up wins near ties. Keep?
- **R2.** The brief's "the skill tier reads the same anchors": I found nothing in code that this names. What is it?
  (Answered: DESIGN A15.9's `skillTier`; done in round 2, S2-2, and in (d).)
- **R3.** `depth-b-a1`: Arena 1's tiers 0-II keep today's counter depth (SK9b failed at 59.8% otherwise). Fine as
  the Arena 1 exception, or should tier II stay at depth 0 everywhere (2v1 back to 54%)?
- **R4.** `src/app/matchSetup.ts` (`botProfileFor`) fills the two profile fields: two lines in a file outside my core
  area, inert while the switch is off. It fills them for every mode (Ladder, Skirmish, War Path, Daily), so with the
  switch on the phase-in applies to all labelled-AI modes; O2 says so.

### Kort resumé til ejeren

(Runde 4.) Alt fra fase B ligger stadig bag én kontakt, der står på "fra". Ét kortniveau er nu +3 % værd i stedet for
+5 %, fordi +3 % kom tættest på målet om cirka 70 % sejre for ét niveau højere i både Short og Standard. De nye bots
gælder kun på Ladder: War Path, Skirmish, Daily og Conquest beholder dagens bots, også når kontakten slås til.

Tidligere resumé:

Alt fra fase B ligger bag én kontakt, der står på "fra", så spillet er uændret, til den slås til. Med kontakten slået
til får de svageste niveauer mere modspil, nye spillere i Arena 1 møder de samme bots som i dag, ét kortniveau giver
+3,5 % i stedet for +5 %, og matchmakingen kan hæve eller sænke bottens kortniveau med op til 2 for at holde
kampene lige (de sidste kodeændringer i matchmaking og VS-skærmen ligger som en anmodning til den pakke, der ejer de
filer). Der er to spørgsmål til dig ovenfor (O1 og O2).


