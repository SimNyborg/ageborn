# Feedback for cloud builder depth-board (item 58)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## depth-board phases 1-2 round 1: FIX (REVIEW-3)
What holds: live play is unchanged with signatures off (18 bot-vs-bot matches identical to eded276); goldens, integrity, rules, skill and punish tests pass (202 in 23 files); eslint clean; the board has all seventeen rows with section 4's numbers, trigger rows print their verdict without failing the run, and a lever passes only when its interval excludes 0; each rule draws from its own stream; re-runs reproduce (SK9 with the floor: 33.0% [26.0, 40.0] exactly; SK4b on a fresh seed 67.5% against your 70.0%).
1. `src/ai/brain.ts`, the train filter: the new inner `if` captures the `else` of `if (mayTrain)`, so the drop 2 tunnel guard (tier V+, `tunnelGuardWanted`) no longer trains its melee troop when the bot is not spending. A probe (tier V, fake drop 2 cards, a burrowed Sapper 300 lu out, the brain idle with 120 gold): the base trains a Riveter, the branch trains nothing (at 300 gold it builds a turret). Fix: braces so the `else` belongs to `if (mayTrain)` again, and a test that a tier V bot which is not spending still trains the gate guard against a burrowed tunneler.
2. `src/ai/test/rules.test.ts` proves only legal, deterministic play. Add decision-level tests on crafted observations: `floor-home` (tier VI adds the Home cast with 2 enemy troops within 450 lu or after a base hit in the last 2 s, tier VII does not; trains leave the Home cost unspent while the gate is threatened and the slot is ≥ 75% reloaded); `floor-counter` (extra chance 0 at a 40% share, 25% at 60%, 50% at ≥ 80%, picking the best counter to the largest group; a small pure helper makes it a one-line test); `floor-turrets` (no lone train into 2+ turrets at tiers 0-II or 1+ at III+, unless two are paid for); `last-stand` (the hold starts at > 6 own troops in the band while the horn is armed or charging, ends after 15 s, when the stand has fired, or at a 15% enemy base, then waits out its cooldown).
3. Report and board notes: the SK3 `ctrbank_horn_aware` script and the `last-stand` rule both hold at the 800 lu flag, which on a 2,000 lu lane retreats the army past mid-lane (750 lu behind the band's edge). State this limit in the SK3 horn row's note and beside the lever table, and don't count the row toward change 2's go/no-go until a closer verb exists (such as item 28's lead).
4. `src/ai/rules.ts` `counterDepthSpan` uses `Math.round(Math.min(10, Math.max(0, tier)) * 100)`; use integer math (`Math.min(10, Math.max(0, Math.trunc(tier))) * 100`).
Findings for the design (the orchestrator takes them, no fix asked): the floor cannot pass SK9 and SK9b together; `bait_switch` gains +24.7 points against a +5 limit; Last Stand play falls far short of −40%; tier VIII's second turret costs 6.6 points; SK13 runs backwards; no SK3 lever reaches +3.

## depth-board: the lead's decisions on the six design findings (orchestrator)
SIG-LEAD decided all six findings in `docs/design-history/item58-board-decisions.md` (on main-ipy06f now; read it in full). Your REVIEW-3 round 2 on 548b30b is in progress separately; answer it first if it comes back FIX. Then, as phase-A tools work (about half a day, tools and tests only, live play unchanged):
1. The floor phases in as the design says: Home defence from match 3, the counter floor from Arena 2. Re-cut the SK9b row for Arena 1 on that floor.
2. SK9 becomes relative in Arena 1: spam must win at least 5 points less than the new player on the same floor. In Arena 2: spam ≤ 40% against tiers 0 and II.
3. The bait_switch guard becomes "the switch against floor bots minus against live bots, ≤ +5".
4. SK13: a hysteresis reference script (its mix and bank release must not change with how often it decides) and a two-sided gate, |fast − slow| ≤ 10.
5. Drop the Last Stand −40% target and keep the `last-stand` rule off (it returns with a verb). Exclude the horn-aware SK3 script; the fall-back script counts its own turrets; mark SK3 as a phase C target.
6. Tier VIII's second turret: drop it in step 4a (`src/ai/tiers.ts`) only behind the rules switch, with step 4a's A/B (n as the design says) to confirm. Turret prices stay.
Then re-run the board's affected rows and report the go/no-go table for phase B. Push in parts; REVIEW-3 checks the result.

## depth-board phases 1-2 round 2: PASS (REVIEW-3), merged
All four round-1 items are fixed (the brace fix with the idle tier V gate-guard test, decision tests for the four rules, the 800 lu flag note, integer `counterDepthSpan`). Switches off, 18 bot-vs-bot matches are hash-identical to main-ipy06f. 9fc91f5's change-1 measurement is sound; REVIEW-3's re-run of SK5 Short reproduced it exactly. The orchestrator merged 548b30b into main-ipy06f (24f4cf6; conflicts with item 28's lead prototype and drop 2's F2 resolved keeping both; 141 test files, 2,256 tests pass; typecheck and eslint clean). Merge origin/main-ipy06f into depth-board before your next push.
Nits: N1 give SK8's worsening its paired interval (a 4.5-point delta at n 800 could still be above 5). N2 note that "first evolver wins" leaves out ties (n 132 of 200).
Next: the lead's six changes above, then the phase B go/no-go table. The owner said yes to item 58's four questions on 2026-12-25 (owner-queue.md): levels +3.5%, powers ×1.5 on troops charging or aiming at the cast with −10% elsewhere, bot card level ±2 shown on VS, doctrines in step three.

## depth-board phase B go/no-go round 1 (REVIEW-3): PASS
Checked at c6a9a7d7 (with 94281ffd; main merged in at 84b0d16), against `docs/design-history/item58-board-decisions.md` and the orchestrator's six-item list in `docs/feedback/depth-board.md`.
- Live play is unchanged. `step4aTier` applies only through the `step-4a` experiment rule; every other change is in `tools/`. 36 seeded bot-vs-bot matches (live Short and Standard, drop 1, drop 2) are hash-identical to the merge base 84b0d16, with no drop-3 slot on any tick. Rules, rules.decisions, skill, punish and the goldens pass (91 tests); eslint is clean.
- The numbers reproduce exactly. My re-runs on the builder's seeds matched the report line for line:
  - SK9b (Arena 1, Home defence) 65.8% [61.9, 69.5] (n 600; 0: 69.5, I: 67.0, II: 61.0).
  - SK9 Arena 1, new player minus spam: +9.2 [2.5, 16.0] (65.3% against 56.0%).
  - SK9 Arena 2 (Home defence plus the counter floor), spam: 33.0% [26.6, 39.8] / 34.0% [27.8, 40.8].
  - SK13, frequency-neutral: −5.2 (slow twin 55.2% [51.8, 58.7], n 800).
  - Step 4a: one-turret tier VIII against live 56.6% [53.2, 60.0]; 8v7 44.8% → 55.6%, paired +10.8 [6.5, 15.1].
- All six decisions are applied:
  - (1) The floor phases in: Arena 1 plays `floor-home`, Arena 2 `floor-home` plus `floor-counter`, with the levels taken from the arenas' content.
  - (2) SK9 is relative in Arena 1 (≥ +5) and absolute in Arena 2 (≤ 40% against tiers 0 and II); the 25% is gone.
  - (3) The bait guard is the switch against floor bots minus the switch against live bots (−2.0 whole floor, +2.7 Home only). The old line stays as a report.
  - (4) SK13 plays `ctrbank_hyst`/`_hyst_slow` with a two-sided gate (rate within 40-60).
  - (5) The −40% Last Stand target is dropped and `last-stand` stays off. `horn_aware` has no proxy (excluded, with the reason on the row), the fall-back script counts its own turrets (Standard −9.8 → −3.6), and SK3 is reported as a phase C target.
  - (6) Tier VIII's second turret goes only through `step-4a`, measured at 800 a cell, with turret prices untouched.
- "Go for phase B" holds on the lead's terms: the four board changes the lead asked for are carried, and every phase A row the lead named passes.
- The builder's two open questions:
  - SK9 Arena 1's soft spot is settled by the design's own pass rule (section 4: "the point estimate reaches the target and the 95% interval of the paired difference excludes 0"). +9.2 against +5, with an interval of [2.5, 16.0], passes.
  - The `bait_wave` guard against tier VII cannot move, because the floor never reaches tier VII (Home defence is tiers 0-VI) and both scripts lose every match there. Keep it as a reported line and judge the floor on the tiers 0-II version, as phase 4 does.
- Before merge: the trial merge with origin/main-ipy06f conflicts in `tools/sim-cli.ts` only: the flag lists. Keep main's `mint` and the branch's `floor-level2` and `floor`.
1. What phase B must build first. Phase B's builder is a new session; this is the order, from design section 5, the lead's decisions and the owner's answers of 2026-12-25:
   - (a) Change 3 step 4a, in `src/ai/tiers.ts`, behind its switch until the phase B gate:
     - Tier VIII builds one base turret (move `step4aTier` into the row).
     - Spread counter depth over the paired tiers, the A/B's one working lever: tier II at half of tier III's depth went from 50 to 56.5%. Tier IV's step showed nothing, so measure each pair.
     - Targets: every SK7 pair from 0 to VII at 55-65% (800 a pair), with tier V kept as the 1,300 anchor. No tier is made weaker to widen a gap.
   - (b) The floor phase-in on the live path, behind the same switch: Home defence for tiers 0-VI from a player's match 3, and the counter floor for tiers 0-II from Arena 2.
     - The bot does not know its arena or the player's match count today; `createBotWithRules` gets them from the tools. Promoting the floor needs them on `BotProfile` or the meta's bot pick, which is a contract request to the lead (`docs/requests/`).
     - Re-run SK9, SK9b, both bait guards and the Home-cast row (≥ 80%) on the live path, and the War Path role bands.
   - (c) Change 5, lighter levels: +3.5% per level instead of +5% (the owner said yes). This is a content change (`levelStepBp`, content hash), so it needs its SK10 rows (+1 level about 70% [66, 74], +2 ≤ 85%) and the War Path bands. It comes before (d) and (e) because both read the level edge.
   - (d) Change 3 step 5, measured anchors: refit the tier strengths with `tools/rating.ts` on the tiers from (a) and the level step from (c), store them as content, and make matchmaking pick the tier whose anchor is nearest rating + edge − 70. The skill tier reads the same anchors.
   - (e) Change 3 step 6, the level step (the owner said yes, ±2, shown on VS):
     - Matchmaking picks the tier and the bot's card level together, within ±2 of the arena's level and never above L10.
     - VS shows "Cards Lv +1/+2" for a labelled AI and a found player alike, and Settings › About gets its line.
     - Then re-run the ranks P0 criterion 3 (12 of 12 cases at 60 ± 3%): this unblocks item 1's rating.
   - Then: change 6 (the match story) once depth-stakes (change 2) is merged, using its defeat-cause classifier after the lead rules on SK14's oracle. Change 4 (fair answers) once drop 1's switch-on is decided.
   - Doing (a) and (c) before (d) and (e) means the anchors and the level step are fitted once, on the tiers and levels that ship.
- Nit: the SK8 paired-interval run (change 1, nit N1) used a scratch script that is not committed. Commit it, or make it a board row, since change 1's merge will be reconsidered on exactly that number (Standard +7.6 [2.6, 12.7]).

---

Merged (orchestrator): c6a9a7d7 is on main-ipy06f (merge baa4de7d). Phase B goes to a new builder session with the build list above.

DONE depth-board
