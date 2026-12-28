## MATCH-STORY round 1 (122c2fc9): FIX

Reviewer REV-MATCH-STORY, 2026-12-28. Branch `origin/match-story` at its head 122c2fc9 (the report commit on top of
READY FOR REVIEW 2c9387a9; the code is the same), against its merge-base 2b943a5a with `origin/main-ipy06f`.

**Summary.** The package is safe and well built. It keeps to its paths, the switch is off, nothing new runs in a battle
while it is off, the recorder reads the observation only and costs about 5 µs a tick in the production build, and SK14
part 1 reproduces on a fresh seed range (96.5% of mirrors, 100% of decisive pairs). Three things need fixing before
merge. Two are test gaps: two mutants survive the suite. One is in the turning-point rule itself and one in the
public-state guard. The third is the report's explanation of why SK14 part 2 fails. I tested that claim on my own and
it does not hold. Under a really small change, the counterfactual oracle agrees with itself 88-92% of the time, not
about 75%, and its ceiling is above the 80% bar. Part 2 fails because the Result's facts do not carry the answer, not
because the oracle is noisy. The conclusion stays the same (no blame sentence reaches the bar), but the reasoning in
the report and in `docs/decisions.md` is wrong and would mislead the lead. My SK14 part 2 recommendation is **(b)**:
show the story (leader, turning point, numbers) and the rope as a measured fact, with no blame sentence. Numbers below.

### FIX

1. **The turning point's bound is untested (mutant survives).** `src/app/matchStory.ts` `turningPoint`: "the last
   army-lead change *at or before* the decisive base lead" is change 6's core rule. Replacing
   `for (const c of changes) if (c.tick <= decisive) last = c;` with `for (const c of changes) last = c;` (the last
   change of the whole match) leaves all 25 tests in `src/app/test/matchStory.test.ts` and
   `tools/test/matchStory.test.ts` green. It is not a corner case. On 200 fresh mirrors, "the last army-lead taker" and
   the turning point's leader differ in 7 points of win prediction (89.5% against 96.5%), and their timing differs in
   most matches. **Fix:** add a unit test in `src/app/test/matchStory.test.ts` where the winner takes the army lead,
   its base lead becomes decisive at tick T, and the loser then retakes the army lead after T (a late surge). Assert
   that `turningPoint.atMs` is the winner's change, `leader` is the winner and `by` is `'army'`. The other turning-point
   mutants I tried are caught: first change instead of last (the Last Stand test fails) and the decisive floor at 0
   (the decisive-lead test fails).

2. **The public-state guard does not check the seat (mutant survives).** In `MatchStoryRecorder.update`, replacing
   `sim.observe(this.side)` with `sim.observe(other(this.side))` keeps every test green. That reads the opponent's
   observation, whose `me` block holds their gold and queue (hidden from the player; DESIGN A7.1), and the story's
   idle gold would then report the opponent's hoard. The real-match proxy test counts the `observe` calls but not
   their argument. Reading hidden sim state is caught: adding a read of `sim.state.sides` makes the proxy test fail.
   **Fix:** in the real-match test (`reads only the tick and the observation ...`), record the `side` argument of
   every `observe` call per recorder and assert that it always equals that recorder's seat. Add one unit assertion
   that idle gold follows the recorder's own seat: two recorders on seats 0 and 1, fed observations whose `me.gold`
   differs, report different `idle`.

3. **SK14 part 2's explanation is wrong; correct the report and the decisions entry.** The report
   (`docs/reports/cloud-match-story.md`, "Why it fails, and why no threshold fixes it"), `docs/reports/match-story-sk14.md`
   and the new `docs/decisions.md` entry say that "the oracle itself is the limit": two near-identical replays agree
   in about 75%, so no deterministic reason can do much better. Measured independently (finding 7), that is not so:
   - The 73-76% figure compares the rope-off replay with the `ropeBlind` replay. That is not a small change: the AI
     stages forward in the last 30 s of Overdrive only when it sees a rope (`src/ai/brain.ts:625`, `ROPE_STAGE_TICKS`),
     so the `ropeBlind` replay is a different match before the first crumble. In 39 of 57 rope losses (68%) its state
     hash differs from the original before the first crumble, a median 600 ticks (30 s) earlier.
   - "Five replays unanimous in 57-62%" is not a self-agreement rate. The builder's own five-replay ensemble on seed
     91,000 gives a pairwise agreement of 81.1% and a ceiling of 88.8%.
   - Self-agreement is not the ceiling either. A deterministic rule scored against one replay can reach
     E[max(p, 1 − p)], where p is a loss's chance of being saved. That is always at least p² + (1 − p)².

   The part that is true, and the actual reason the bar fails, is the builder's sweep: no rule over the facts the
   Result has (share, HP left, projection, army and base gap at the rope) gets past about 72-74%. **Fix:** rewrite
   that section and its bullet in the Danish summary to say that the oracle is stable (cite finding 7). Say that the
   failure is the classifier's information, and drop or re-base proposal 1, which rests on the instability argument.
   Append a short correction to `docs/decisions.md` (append only; do not edit the earlier entry), and add a note at
   the top of `docs/reports/match-story-sk14.md` pointing to the correction.

### Checked and fine

4. **Scope and safety.** `git diff 2b943a5a 122c2fc9 --stat` touches only the brief's paths: `src/app/matchStory.ts`,
   `src/app/matchStorySwitch.ts`, `src/content/matchStory.ts`, the battle.ts hook, `tools/matchStory.ts`, two new
   tests, the report, the SK14 output and an append to `docs/decisions.md` (0 removed lines). The diff is empty for
   `src/sim`, `src/ai`, `src/content/schema.ts`, `src/content/compile.ts`, `src/ui`, `src/app/ui`, `src/app/metaUi.ts`,
   `src/app/controller.ts`, `src/i18n`, `tools/skill.ts` and `tools/proxies.ts`. The data file is not re-exported from
   `src/content/index.ts` and is not in `hashedSlice`. Pins and goldens: `npx vitest run src/content
   src/sim/test/replay.test.ts tests` gives 65 files and 1,296 tests passed, and `src/sim/test/golden.test.ts` plus
   `goldenFixtures.test.ts` give 26 of 26. `MATCH_STORY_RELEASED = false`. With the switch off, `createBattle` makes
   no recorder (`story` is null), and the only per-tick cost is `story?.update(...)`, an optional-chain check: no
   sampler, no allocation. `matchStoryHere()` parses the URL once per battle. Flipping the release switch to true
   makes the switch and hook tests fail, as it should.

5. **The recorder.** It reads `sim.observe(side)` and `state.tick` only (the type and the proxy test enforce it, apart
   from finding 2). It is integer math with no clock or randomness. The real-match test plays seeds 3 and 11 twice and
   gets identical stories, and my oracle run reproduced all 1,880 replay outcomes exactly on a second run. The events
   are not filtered by side, so the opponent's research, bounty and Mint returns enter the story from events. All of
   that is public today: research owned and in progress is in `foe.research` (`ResearchView`), the Mint purse is on
   the lane, and bounty follows from public kills and public research. So it is not a leak. Part b should still show
   only the player's own economy rows, or say why the opponent's are public. A one-line comment in `event()` would
   keep the next editor honest.

6. **Frame cost (production build, switch off and on).** `npm run build` and `vite preview`, then headless Chromium at
   1280x720 on `/ageborn/?dev=1&autopilot=1&quick=short&story=0|1`, 180 s of a real Short War at speed 1, four runs in
   the order off, on, on, off. With the recorder's `update` wrapped in `performance.now()` inside the page: **17.7 and
   17.9 ms over 3,603 ticks (4.9 µs a tick, 0.01% of a 50 ms tick)**, the slowest single call 0.2-0.3 ms (a sample
   tick), and `finish` 0.5-0.6 ms. The frame intervals are the same with it off and on: p50 50 ms, p95 100 ms, p99
   100-117 ms off against 117 ms on, max 217-233 off against 233-300 on. Headless software rendering is GPU-bound at
   about 18 fps, so these frame numbers measure the renderer, not the recorder. The in-page timing is the evidence:
   no measurable cost.

7. **SK14, reproduced on a fresh seed range** (`npx tsx tools/matchStory.ts --seed 91000 --workers 3`: 200 mirrors,
   200 pair matches, 200 replayed losses, 172 s).
   - **Part 1 holds.** Turning-point leader wins **96.5% [93.0, 98.3]** of tier VII mirrors and **100.0% [98.1,
     100.0]** of decisive pairs (builder: 96.5% and 99.5%). All 200 + 200 turning points come from an army-lead change.
     The rule uses the winner to place the decisive lead, so I checked that it is not circular. Fed the *loser* as
     winner, it names the loser only 10.5% (mirror) and 1.5% (pair) of the time. An outcome-blind version, "the side
     that took the army lead last", wins 89.5% and 98.5%, and the army-lead holder at half time wins only 64.0% and
     3.5%. So the leader carries real information, and the turning point (a median 303 s into a 452 s mirror) gives it
     a readable moment. The design's own outcome-blind candidates still fail, as the builder reported: "longer army
     lead" wins 79.0% of mirrors but **2.0%** of pairs, and "more troop value killed" wins 70.0% and 98.5%. Part b must
     show "Army lead held ..." as a fact, never as the reason.
   - **Part 2 fails on the fresh seeds too**, and a little worse: agreement **69.5% [62.8, 75.5]** (n = 200), rope recall
     **79.0% [70.3, 85.7]** (n = 105), 39 false positives (builder: 69.0% and 87.2%).
   - **The oracle's self-agreement, measured independently.** My own script (not the builder's jitter) replays every
     rope loss among those 200 decided mirrors (188 of 200) once with the rope off as ruled, and 10 more times with
     one tiny change: from the first crumble, the n-th non-empty command batch of one bot (n = 1-5, each side) lands
     one tick late, and every other command is unchanged. Every replay's state hashes match the original up to the
     first crumble (188 of 188). 966 of the 1,880 changed replays actually diverge from the plain replay (the rest
     were a delayed command that changed nothing), and 238 end on a different tick.
     - Over the replays that diverged, the plain replay and a perturbed one agree on "saved" in **91.9% [90.0, 93.5]**
       (n = 966), and pairwise agreement among the plain and diverged replays of a loss is **88.5%**.
     - Over all 11 replays, 169 of 188 rope losses (90%) are at least 10-to-1 (137 unanimous).
     - the ceiling for any deterministic rule against one replay, E[max(p, 1 − p)], is **93-96%** (96.5% over all 200
       losses, counting the non-rope losses, which are always right);
     - for comparison, the factual match with the same nudge (rope on) changes its outcome in 6.4% of replays. So
       matches are mildly chaotic, but far from a coin flip.

     So the oracle can measure an 80% bar. The classifier cannot reach it. On the 169 losses where the oracle is
     confident, it agrees **70.4% [63.1, 76.8]** (recall 78.8%), the same as on all of them. The best two-feature
     threshold rule over the Result's facts (share of damage, share of HP left, projection, army and base gap at the
     rope, time lasted, rope start), fitted on half the losses and scored on the other half (5 random splits × 2),
     agrees **66%** on rope losses held out (72% when fitted and scored on all of them, which is optimistic).
     Calibration of today's 40% rule: named, mean save 67.4% (n = 122); not named, 33.6% (n = 66).

### SK14 part 2: recommendation

**(b): ship the story without a blame sentence.** Show the leader, the turning point with its moment, and the three
numbers. Show the rope as a measured fact on the card ("The rope took 62% of your walls" style, from
`DefeatCauseTracker`, which REVIEW-3 found exact). Show no "because of the rope" line. Reasons, with the numbers above:

- (a) Lowering the bar to what the oracle can measure does not help: the oracle can measure about 93%. Lowering it to
  what the classifier reaches (about 70%) means a blame line that is wrong in 3 of 10 losses (39 false positives in
  200). That is exactly "a number that disagrees with the result teaches the wrong lesson" (change 6). The builder's
  proposal 1 (calibration ≥ 55% and a 25-point gap) passes on my data too (67.4% against 33.6%), but it still means
  one named loss in three is wrong.
- (c) A blame sentence only where it is confident. The Result cannot run the oracle, so "confident" has to come from
  the facts the Result has. Naming the rope only at a high share gives a majority-oracle precision of 81.2% [68.1,
  89.8] at share ≥ 80% (39 of 48), 80.6% [63.7, 90.8] at ≥ 90% (25 of 31), and 83.3% [60.8, 94.2] at 100% (15 of 18).
  That covers only 10-26% of the rope losses, its lower bound is under 70%, and it never reaches the 90% rope bar.
  Not worth the copy and the risk.
- (b) is true by construction. Part 1's leader holds at 96.5% and 100%, the facts are exact measurements, and the
  rope marker on the line plus its share tell the player what happened without claiming what would have happened.
  This is the builder's proposal 2. It needs copy in part b (through `docs/copy-guide.md`), and the stakes line
  already live behind its switch ("Siege began with the fight in your half.") is already worded as a fact. If the
  lead still wants a causal line later, it needs new inputs to the classifier, not a new threshold: the sweep and my
  cross-validated rules show that the Result's current facts cap it at about 66-74%.

### Tests run

- `npm run typecheck`: clean. `npm run lint`: clean.
- `npx vitest run src/app tools/test tests/integrity`: 130 files passed, 1 skipped; 1,311 tests passed, 2 skipped.
- Mutants on `src/app/matchStory.ts` and the switch (each run against both matchStory test files, then reverted):

  | Mutant | Result |
  | --- | --- |
  | First army-lead change instead of the last before decisive | red (the Last Stand turning point) |
  | Last change of the whole match (decisive bound ignored) | **green: FIX 1** |
  | Decisive floor 5 points changed to 0 | red (the decisive base lead) |
  | Read hidden state (`sim.state.sides`) in `update` | red (the real-match proxy test) |
  | Observe the opponent's seat | **green: FIX 2** |
  | `MATCH_STORY_RELEASED = true` | red (the switch test and the battle hook test) |

- Reproduction: the fresh SK14 run is the tool as shipped with `--seed 91000`. The oracle-stability, outcome-blind and
  `ropeBlind`-prefix scripts were scratch files outside the repo, built on `tools/matchStory.ts`'s exports
  (`storyJobs`, `playStoryJob`, `ropeOffContent`, `survives`, `samePrefix`) and the driver. The perturbation is
  exactly as described in finding 7.
