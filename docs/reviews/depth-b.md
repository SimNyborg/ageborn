# Review: DEPTH-B (item 58 phase B)

Reviewer REV-DEPTH-B. Builder branch `depth-b`, report `docs/reports/cloud-depth-b.md`. Checked against
`docs/design-history/item58-strategic-depth.md` (changes 3 and 5, section 4), `docs/design-history/item58-board-decisions.md`
and the build list in `docs/feedback/depth-board.md` ("phase B go/no-go round 1", items (a) to (e)).

## depth-b round 1: FIX

Reviewed `bdbcef62972667e0a2f65f00f23bc77d42f738f3`.

### How I checked

- **Trial merge** onto origin/main-ipy06f at `e7ef80bb`: clean, no conflicts.
- **Typecheck** (both configs) and **eslint** on src, tools and tests: clean.
- **Tests**: `vitest run src/ai src/meta src/contracts src/content src/core src/app src/sim tests/integrity tools/test`
  on the merge: 288 files passed, 1 skipped; 3,807 tests passed, 3 skipped. That covers the touched suites and their
  neighbours, the sim and content goldens, the import-graph and determinism tests and `tests/integrity`.
- **Switch off, live unchanged**: 36 seeded bot-vs-bot matches through `sim-cli match` (live, drop 1 and drop 2; Short,
  Standard and Full; four matches per cell, tiers 0-X and levels 1-10 spread over the seeds). All 36 hashes on the
  merge equal those on `e7ef80bb`. The content hash and SIM_VERSION are unchanged (the compile and golden suites pass).
- **Numbers re-run on the builder's seeds** (on the merge; every one matched the report to the decimal):
  - SK7, paired arms `floor-home,floor-counter` against `depth-b,floor-home,floor-counter`, 800 a pair: II v I 54.1 →
    56.6 (+2.5 [−2.3, +7.3]); IV v III 54.3 → 61.9 (+7.6 [+3.2, +11.9]); V v IV 80.9 → 71.3 (−9.6 [−13.6, −5.7]).
  - SK9 and SK9b (`skill --rows SK9,SK9b --ai-rules depth-b --floor phase-in`): SK9b 65.8% [61.9, 69.5] (0: 69.5,
    I: 67.0, II: 61.0); Arena 1 relative +9.2 [2.5, 16.0]; Arena 2 spam vs 0 33.0%, vs II 24.0% [18.2, 30.4].
  - SK10 (`skill --rows SK10 --formats short,standard` with the change 5 patch): all eight cells and the pooled edge
    165 [156, 173] as reported.
  - The ranks P0 criterion 3: I ran `ratingModel` on the stored `LEVEL_STEP_LADDER` anchors and the reported edges
    (177 / 182 / 147) with my own seeds. Lift cost 30, K 48: 12 of 12, 59.5-61.7%, finals 1,289-1,307. K 32: 12 of
    12. Lift cost 0: 12 of 12, 60.0-60.4%. Without the level step: 5 of 12 (+2 cases 78.7-84.7%). This matches the
    report's table.
  - War Path role rows (`arms --wp-seeds 20`, live against phase B with the patch): all ten rows as reported, but see
    S1 below.
- **Gaps I closed myself**: the bait guards on the Arena 2 path, which the report lists as not run (`punish --parts
  floor --ai-rules depth-b,floor-home,floor-counter --floor-level 2`, 200 a cell): `bait_switch` floor minus live
  **−0.7** [−6.2, 4.8] (≤ +5: pass); `bait_wave` − `plain_wave` vs 0-II −3.9 [−8.6, 0.7] against live's −4.6
  [−10.0, 0.8] (no better than live within noise); vs tier VII 0.0 (both scripts 0%).

### What holds

- **The switch** (`DEPTH_B_LIVE` in `src/core/depthB.ts`, false) is the one place that turns phase B on, and with it off
  the game is byte-identical (above). `createBot` with the switch off returns the same controller as before;
  `createBotWithRules(profile, …, [])` still is today's bot; the new test plays all three and gets one hash.
- **(a) Step 4a** is done as listed: tier VIII builds one base turret, counter depth is spread over the paired tiers,
  no tier's depth falls below today's (a test checks it), and the per-decision draw uses the rules stream. Five of the
  seven pairs from 0 to VII are in 55-65%. The two that stay wide (III v II 78%, V v IV 71%) and VI v V at 53.6% are
  explained with measurements: the counter depth moved V v IV by −9.6 and could not do more, and VII v V spans only
  57.5%. The design scopes step 4a's target to the pairs "where step 3 found a lever", and the other columns are step
  4b's. I accept the reason.
- **(b) The floor phase-in** reads two optional `BotProfile` fields (`arena`, `matchesPlayed`). The contract change is
  minimal (two optional numbers, documented on the interface and in `docs/decisions.md`), a contract test shows a
  profile without them still type-checks, and absent fields mean "past both", which keeps the tools' rows on the whole
  floor. `botProfileFor` fills them correctly: `arenaIndex` is 0-based, so `+ 1` gives `ArenaDef.index`; match 3 is
  `matchesPlayed ≥ 2`. A test shows the switched-on game bot and the tools' `depthBRules` bot are the same bot. SK9,
  SK9b, the Home-cast row and the bait guards pass on that path (my Arena 2 rows above included).
- **(c) Change 5** is `levelStepBp: DEPTH_B_LIVE ? 350 : 500`, measured with a patch that a test keeps equal to the
  switched value.
- **(d) The anchors** are refitted with `tools/rating.ts` on the step 4a tiers and the +3.5% step, as the list asks
  (a and c before d and e), and stored in `src/content/levelStep.ts`.
- **(e) The level step** is a base module (`src/meta/levelStep.ts`, integer math, 12 tests) with a tools test that the
  rating model and the meta function pick the same tier and level. The request `docs/requests/depth-b-level-step.md`
  has concrete diffs for matchmaking, rewards, VS, Settings › About and the two strings, all behind the switch. I
  checked that its references exist (`SpecParts.level`, `planAverageLevelCenti`, `arenaOf` in both places) and that
  the commander's level roll keeps its draw. Criterion 3 passes 12 of 12.
- The SK8 paired script (REVIEW-3 nit) is committed as `tools/arms.ts` and reproduces +7.6 [2.6, 12.7].

### FIX items

**S1-1. The War Path intro row compares two different sets of levels, and `arms` drops crashed matches silently.**
- Evidence: in my re-run (and the report), intro reads live 37.5% → phase B 27.5%, which looks like −10 points, while
  the paired column says −1.1. In `arms.json` the intro cell has n 320 under arm A and n **280** under arm B. Every
  other role has 320 / 320 and its two rates differ by exactly its paired value.
- Cause: the first Stone level (`wp.stone.l01`) is Old Grogg, a scripted General. `warPathJobs` gives the bot seat
  the arm's AI rules, `utilityWithRules` throws "AI rules apply to the utility brain only", and `playArm` keeps only
  `playedResults`, so those 40 matches vanish from arm B. `runArms` has no crash check (skill, punish and rating all
  print "Matches that crashed"), so nothing showed it. In the game nothing crashes: `liveBot` plays the script for a
  scripted General whatever the switch says. So phase B does not change that level, and the right B for it equals A.
- Fix:
  - In `warPathJobs`, give the rules only to a utility General (skip them when
    `personalityFor(content, l.general).scripted`), as the game's `liveBot` does.
  - Add `crashCheck` to `runArms` so a dropped job fails the run.
  - Re-run the War Path rows and correct the table (the intro row and the "140 for intro" note).

**S2-1. The report misstates change 5's target as "Short only", and the owner's question O1 rests on that.**
- Evidence: the design's change 5 says "SK10: +1 level 66-74% at L5 (about 70%), +2 levels ≤ 85%, **Short and
  Standard**" (section 3.2, change 5, "Measurement and target"). Section 4's SK10 row adds "the edge pooled over L3,
  L5 and L8". The report says "Short War, the format the design's target names, passes" and asks the owner in O1
  "Keep +3.5% (my advice: yes, the target named Short)".
- Measured (confirmed): Short L5 +1 71.9%, +2 84.6% (pass); Standard L5 +1 **77.6%**, +2 **86.7%** (fail both); the
  pooled edge 165 points, about 72% expected for +1 level, is inside 66-74%.
- Fix: no code change. In the summary, (c), "What is not done" and O1, say that the target names both formats, that
  Short and the pooled edge pass, and that Standard fails both cells. Give the owner a neutral choice: keep +3.5%
  with Standard over the band, or +3% (`levelStepBp` 300, to be measured first). Do not advise on the basis that only
  Short counts. Keep the owner's 350 until the owner answers.

**S2-2. "The skill tier reads the same anchors" (build list (d); the report's R2) is not done.**
- What it names: DESIGN A15.9's skill tier, `src/meta/warChest.ts` `skillTier` (and `src/ui/screens/model/progress.ts`
  `skillTier`): `clamp(round((MMR − 870) / 100), 0, 10)`. It decides counting wins (a War Path or Conquest win counts
  when the General's tier is at least skill tier − 2) and the Daily's default difficulty. It is the A6.8 formula
  without the arena clamp, so with the switch on it would read a different tier ladder than matchmaking. For example,
  an MMR of 900 gives skill tier 0 by the formula, while the nearest anchor to 900 − 70 is tier III (998). Design
  change 3 step 5: "the skill tier (A15.9) reads the same anchors".
- Fix:
  - Add `skillTierFromAnchors(table, mmr)` to `src/meta/levelStep.ts`: the tier whose anchor is nearest
    `mmr − aim`, ties to the lower tier, clamped 0-10, with tests (tier V at MMR 1,370; monotone in MMR; the flat
    VIII-X anchors give VIII).
  - Add a section to `docs/requests/depth-b-level-step.md` with the diff for both `skillTier` functions behind
    `DEPTH_B_LIVE`. They are outside your area; the warChest owner is in the request's "To" line.

### Nits and answers to the builder's questions

- **R1 (lift cost 30):** keep it. It is recorded in `docs/decisions.md`, criterion 3 still passes 12 of 12, and it costs
  about 1.3 points of precision (worst 61.7% against 60.4%). It also keeps "Cards Lv +n" off VS when a tier at the
  arena's level fits. Suggestion: report how often the bot steps its level with and without the cost (one model run),
  so the lead sees what it buys.
- **R2:** see S2-2.
- **R3 (`depth-b-a1`):** fine. It follows the lead's decision 1 (Arena 1 has Home defence only), and SK9b would
  otherwise fail (59.8%).
- **R4 (`matchSetup.ts`):** fine and inert. Note that `botProfileFor` fills the fields for every mode (Skirmish, War
  Path, Daily too), so with the switch on the phase-in applies there as well. That is what makes the War Path harder
  (O2). Say so in O2, so the owner knows the choice covers all labelled-AI modes, not only the War Path.
- **Home-cast row:** the design's row is tiers 0-VI, but the report (like phase A) measures 0-II, and one of tier
  0's two script cells reads 81.6% (n 100), close to the 80% floor. Either run the trace on III-VI or say in the report that
  the row is measured on 0-II.
- **Anchors and Arena 1:** the anchors were fitted with the whole floor on every seat, while Arena 1's tiers 0-II play
  `depth-b-a1` without the counter floor. Bot against bot the difference is probably small, but write it on the
  anchors' comment and in the report.
- **Arena 2 bait guards:** add my numbers above (or your own run) to the report's (b) table and drop the "not run"
  line.

### Not checked

- No Playwright review: no UI ships in this round (the VS chip and the About line are a request).
- I did not re-run the full rating refit (7,600 matches) or the SK7 pairs 0-I, II-III, VI-VIII and VII v V.
  Determinism and the seven exact matches above make a mismatch unlikely.

## depth-b round 2: PASS (merge-ready fdb001f45f3dae9f8575221b3eddf01fa2a8ccb3)

Reviewed `fdb001f4` (READY FOR REVIEW line of round 2; the tip `bda370d7` only edits the report). This round answers
round 1's S1-1, S2-1, S2-2 and the nits, and merges `main-ipy06f`.

### How I checked

- Trial merge of `fdb001f4` onto the current `origin/main-ipy06f` `e698c8bf` (main moved after the builder's merge).
  Two conflicts, both append-only one-liners: `docs/decisions.md` (the builder's phase B bullets and main's new
  section) and `src/content/index.ts` (`LEVEL_STEP_LADDER` and main's new `freeLooks` export). I kept both sides in
  each; every check below ran on that merge.
- `tsc --noEmit`: pass. `eslint src tools tests`: clean.
- `vitest run src/ai src/meta src/contracts src/content src/core src/app src/sim tests/integrity tools/test`: 291
  files passed, 1 skipped; 3,838 tests passed, 3 skipped (goldens and the layer test included).
- Switch off: the same 36 seeded bot-vs-bot matches as round 1 (drops 0, 1 and 2 × Short, Standard, Full × 4, tiers
  0-X, levels 1-10) hash the same on the merge as on main `e698c8bf`.
- Re-ran, same seeds: the whole War Path section (`arms --mode full --wp-seeds 20 --b-rules
  depth-b,floor-home,floor-counter --b-patch tools/patches/item58-change5.json`, 6,400 matches); the Home-cast trace
  on tiers III and V at L4 (`punish --mode full --parts trace --trace-tiers 3,5 --floor-level 4`); criterion 3 and the
  new lift shares through `ratingModel` on the stored anchors (12 cases, lift cost 30 and 0). A probe of
  `skillTierFromAnchors` against A6.8's `roundDiv` formula over MMR 0-2,500.

### What holds

- **S1-1 fixed.** `warPathJobs` gives no rules to a scripted General (`personalityFor(...).scripted`, the same test
  `createBot` uses), and `runArms` now starts its checks with `crashCheck`. My rerun: 0 of 6,400 crashed, and all ten
  rows match the report to the decimal, intro included (37.5% [30.8, 44.2] → 36.6% [29.7, 43.4], −0.9 [−5.0, +3.1],
  160 seeds). The tools test now asserts that the job list holds a scripted General and that it carries no rules.
- **S2-1 fixed.** The summary, (c), "What is not done" and O1 say the target names Short and Standard, that Short
  and the pooled edge pass and that Standard fails both cells. O1 is now a neutral choice. `levelStepBp` stays 350.
- **S2-2 fixed.** `skillTierFromAnchors` is in `src/meta/levelStep.ts` with a test (V at 1,370, VIII on the flat top,
  monotone over 0-2,500); my probe agrees and finds it monotone up to 5,000. Section 6 of the request has both switched
  diffs and a test that keeps the UI copy equal to meta's. Nothing reads it while the switch is off.
- **Nits:** the lift shares reproduce (lift cost 30: the level moves in 54.1% of battles, by two in 8.7%, up in
  42.0%; without the cost 77.3%, 30.7%, 58.9%; win rates 59.5-61.7% against 60.0-60.4%). The Home-cast row on III-VI
  reproduces exactly for III (92.6 / 93.1%) and V (97.1 / 87.5%), and live's 11.5% and 46.6% ends. The anchors'
  comment, the Arena 2 bait-guard rows and O2's "every labelled-AI mode" are in.
- Every step (a)-(e) is either built or has a stated reason (the call sites are P5's, as the brief says). The contract
  change is still the two optional `BotProfile` fields, documented.

### Notes for the merge

- The two conflicts above must be resolved when `depth-b` lands on `main-ipy06f`: keep both sides in each file. Nothing
  else conflicts.

### Nits (no fix needed before merge)

1. **"On A6.8's even anchors it equals today's formula" is not quite true.** A6.8's `roundDiv` rounds a half step up,
   while `skillTierFromAnchors` takes the lower tier on a tie. On A6.8's anchors they differ at exactly the half steps,
   MMR 920, 1,020, …, 1,820 (10 values in 0-2,500). The test hides this with `Math.round(x − 0.001)` instead of
   comparing with `roundDiv`. No effect with the switch off, and with it on the anchors are uneven. Fix: say "except at
   exact half steps, where it takes the lower tier" in the doc comment, the request and the test, or compare with
   `roundDiv` and skip the ties.
2. **Tell the owner what the switched skill tier changes.** On the stored anchors it reads higher at low MMR and stops at
   VIII: MMR 800 gives II (today 0), 1,000 gives III (today 1), 1,200 gives IV (today 3), and from 1,500 up it is VIII
   (today 6 up to 10). So counting wins ask for a higher General tier at low MMR, and the Daily's default difficulty is
   never IX or X until phase C separates the top anchors. This is what step 5 asks for, but one line in the report (or
   O2) would let the owner see it.
3. **Lift direction at card edge −1.** The report says that at edge −1 the steps go down. At L3 and L5 that holds (1 of
   16-17% up), but at L8 with the cost 13 of the 23% of steps go up. Write "mostly down".
4. R2 in the round 1 question list still reads "I found nothing in code that this names". It is answered in (d) and
   by S2-2; a pointer there would help a later reader.

### Not checked

- No Playwright review: no UI ships (the VS chip, the About line and the UI skill tier are requests).
- I did not re-run the full rating refit, SK7, SK9/SK9b or SK10 this round (round 1 reproduced them on the same code,
  which round 2 does not change), nor the Home-cast trace on IV and VI.

## depth-b round 3: PASS (merge-ready aa38e774cbd649113b0d06bdef328fabe60da1d4)

Reviewed `aa38e774` (round 3's READY line; the tip `cadf88f5` only edits the report). It answers round 2's four nits
and merges `main-ipy06f` `e698c8bf`, so this round has no merge conflicts left.

### How I checked

- Trial merge onto the current `origin/main-ipy06f` `e698c8bf`: already contained, so the merge is `aa38e774` itself.
  The builder resolved the two conflicts from round 2 by keeping both sides. Its `docs/decisions.md` holds the same
  lines as my resolution (sorted diff: one blank line), and there are no conflict markers left.
- `tsc --noEmit`: pass. `eslint src tools tests`: clean.
- `vitest run src/meta src/ai src/content src/core src/contracts tests/integrity tools/test`: 173 files, 2,623 tests
  passed, 2 skipped (goldens and the layer test included).
- Switch off: the same 36 seeded matches as rounds 1 and 2 hash the same as on main `e698c8bf`.
- Code since round 2 (`fdb001f4..0351e25e`): a doc comment in `src/meta/levelStep.ts` and its test; no rule, tool
  or number changes, so round 2's reproductions still hold.

### What holds

1. Tie rule: the comment, the request and the report say "except at exact half steps", and the test now compares with
   `roundDiv` at every MMR from 0 to 2,500 and counts the 10 ties. This matches my round 2 probe exactly.
2. O2 tells the owner what the switched skill tier changes, with my numbers (800 → II, 1,000 → III, 1,200 → IV, from
   1,500 VIII) and what that means for counting wins and the Daily.
3. The lift direction reads "mostly down", with the L8 exception.
4. R2 points to its answer.

No FIX items and no new nits.

### Not checked

- As in round 2: no Playwright review (no UI ships), and no rerun of the heavy measurements, since no code they depend
  on changed.

## depth-b round 4: PASS (merge-ready 8c725699f0ce0b0ed14287ea183035494cc27ae7)

Reviewed `8c725699` (round 4's READY line; the tip `1b7b704b` only edits the report). This round carries out the
orchestrator's answers in `docs/feedback/depth-b.md`: O1 (measure +3% against +3.5%, keep the closer) and O2 (phase B's
bots and the measured skill tier on the Ladder only, with a test that War Path, Skirmish and Daily profiles are today's).

### How I checked

- Trial merge onto the current `origin/main-ipy06f` `d410a4a9`: already contained, so the merge is `8c725699`.
- `tsc --noEmit`: pass. `eslint src tools tests`: clean.
- `vitest run src/ai src/meta src/contracts src/content src/core src/app src/sim tests/integrity tools/test`: 3,862
  passed, 3 skipped, 3 timed out while my rating run shared the CPU (`matchSetup` round 4 test, `foundPlayer`, `sim/paths`).
  Rerun alone: all 63 tests of those three files pass (see nit 2).
- Switch off: the same 36 seeded matches hash the same on the merge as on main `d410a4a9` (and main's hashes are
  unchanged since `e698c8bf`).
- Re-ran, same seeds: SK10 at +3% (`skill --mode full --rows SK10 --formats short,standard --ai-rules
  depth-b,floor-home,floor-counter --floor phase-in --seed 58001 --patch tools/patches/item58-change5.json`, 6,400
  matches); the rating refit (`rating --mode full --ai-rules depth-b,floor-home,floor-counter --patch
  tools/patches/item58-change5.json`, 7,600 matches); criterion 3 and the lift shares through `ratingModel` on the
  stored table.
- Read the code: `botProfileFor` is the only place the game builds a General's profile (`matchSetupFor` and the dev
  replay page), and `battle.ts` passes that profile to `createBot`; the autopilot and tutorial paths build their own
  profiles without `arena`.

### What holds

- **O1.** All eight SK10 cells reproduce to the decimal (L5 +1 65.1% Short, 71.4% Standard; L5 +2 80.6% / 82.6%; the
  pooled edge 132 [125, 140]), with 0 of 6,400 crashed. The choice follows the orchestrator's rule: +3% misses 70% by 4.9
  points in its worse format (Short), +3.5% by 7.6 (Standard). The report says openly that Short at L5 +1 sits just
  under 66%. `levelStepBp: DEPTH_B_LIVE ? 300 : 500`, the patch holds 300, a test keeps them equal, and +3.5% stays
  measurable as `item58-change5-350.json`.
- **The refit.** Anchors (594 … 1,442), all ten pair rows with their intervals and the three level-edge intervals
  reproduce exactly; 0 of 7,600 crashed. The stored `levelPoints` (L1-L4 170, L5-L6 140, L7-L10 150) follow from the
  fits by the table's nearest-level rule.
- **Criterion 3.** On the stored table: 12 of 12, win rates 59.8-60.7%, finals 1,297-1,309; the bot's level moves in
  43.4% of battles, by two in 1.1%, up in 29.5% (without the cost 75.8%, 27.1%, 44.4%). The rating tool's own phase B
  rows agree (12 of 12, worst 1,309 and 60.7%). The 2b row (9 of 12) also matches.
- **O2.** `botProfileFor` sets `arena` and `matchesPlayed` for `mode === 'ladder'` only, and `liveBot` plays phase B
  only for a profile with `arena`, so a profile from any other mode is today's bot whatever the switch says. The new
  `matchSetup` test builds each mode from one save and plays the opponent with the switch on and off: War Path,
  Skirmish, the Daily and Conquest give one hash, the Ladder two; their profiles carry neither field. The AI test adds
  the same check at the `liveBot` level. This is the test the orchestrator asked for, and it is meaningful (the Ladder
  case proves the switch does something).
- The skill tier keeps A6.8's mapping (it serves only War Path, Conquest and the Daily); the request's section 6 is on
  hold and says so; `skillTierFromAnchors` stays with its test (now tier X at the top, since VIII-X no longer pool).
- The report is honest about what O2 cannot cover: `levelStepBp` is battle content, so with the switch on a card level
  is worth +3% in every mode (question R5).

### Nits (no fix needed before merge)

1. **Two level edges are rounded up by one.** The fits are L3 165.46, L5 139.48, L8 154.85 (`reports/rating.json`),
   which the tool prints as 165, 139 and 155. The report's refit table and the comment in `src/content/levelStep.ts`
   say 166 and 140. Nothing derived changes (170, 140 and 150 are right), but write 165 and 139.
2. **The new `matchSetup` test is slow for the default 5 s timeout.** It plays ten 6,000-tick matches: 3.5 s alone, and
   it timed out at 10.5 s in my loaded run. Main had the same problem with whole-match AI tests and gave them 60 s
   (`2ff566bb`). Give this test an explicit timeout so it cannot flake in CI.

### For the orchestrator (R5, not a FIX)

The builder's advice is to keep one level step for all modes. Its reason ("R2F tuned the War Path with both sides at
the level's bot level, where the step cancels out") holds only for a player whose cards match the level's bot level.
A player one level above it wins a tier V mirror about 65-71% at +3% instead of about 76-80% at +5% (SK10), and one
level below gains the same. So with the switch on, the War Path does move for players whose card levels differ from
the level's, which is what O2 wanted to avoid. Whether that matters depends on how far real War Path players sit from
the bot level, which nobody has measured. Either accept it (one rule for levels is easier to explain), or put the step
in `MatchConfig` before the switch goes on. That choice is yours; the code here is correct for the brief as written.

### Not checked

- No Playwright review: no UI ships (the VS chip and About line are still a request).
- SK7, SK9/SK9b, the Home-cast trace and the bait guards: not rerun; both sides play at one level there, so the step
  does not enter, and the AI code they measure is unchanged since round 3.

## R5: the owner's answer (2027-01-01)

The owner confirms one level step for every mode: +3% a level (`levelStepBp: DEPTH_B_LIVE ? 300 : 500`) in the
Ladder, War Path, Skirmish, the Daily and Conquest alike, with no per-mode step in `MatchConfig`. This matches the
orchestrator's ruling of 2026-12-28 in `docs/feedback/depth-b.md`, and `main-ipy06f` (`1b9ea9ca`) already ships it, so
no code changes. My round 4 note stands as the known cost: with the switch on, a War Path player whose card level
differs from the level's bot level feels each level at +3% instead of +5%. The owner accepts that. Worth recording in
`docs/decisions.md` by whoever owns it.
