# Cloud builder DEPTH-BOARD: item 58 phase A, tools and AI

Branch `depth-board`, from `origin/main-ipy06f` at `eded276a`. Design: `docs/design-history/item58-strategic-depth.md`
(3.1 the skill board, section 4 the rows and targets, change 3 "Opponents that punish", change 1 the XP split).

Status: all three phases done and measured at full size, REVIEW-3 round 2 PASS (merged as 24f4cf6). Phase 1: the skill
board (smoke and full). Phase 2: change 3 steps 1-3 (trace, floor, Last Stand, tier A/B) as AI rules that are off in the
game. Phase 3: change 1 as a patch with its age-window AI term in three formats; by the design's merge rule it waits
(SK8 worsens 8-9 points in Standard and Full). Phase 4: the lead's six decisions built into the board and re-measured;
the go/no-go table says **go for phase B** (see "Phase 4" below).

Headline findings:

1. Today's game (full board): decisions matter against a plain script (SK1 99%), but one line, counter-pick plus bank,
   beats everything (SK2 91%); the AI ladder is flat from tier VII up (V → X is 31 rating points, one card level is 213);
   spam beats tiers 0-II 62-73%; the age race does not follow the fights (SK5 41.5%).
2. Change 3's trace: the unused Home power is a gold problem. Home defence fixes it (casts at 88-98% of eligible
   moments). The counter floor stops spam vs tier 0 but makes the new player lose (47%) and is beaten by `bait_switch`
   (+25 points). Last Stand play does too little (−0 to −13% losses).
3. The tier A/B: counter depth carries the paired tiers; the even-tier switches are worth nothing, and tier VIII's
   second base turret costs 6.6 points.
4. Change 1 makes the better trader evolve first (95%) but lifts the two-rule script against tier VII by 8-9 points in
   Standard and Full War, so by the merge rule it waits.

Live-neutral throughout: no change to the goldens, `SIM_VERSION`, saves or `src/content`. Phase 1 touched only `tools/`. Phase 2 adds
`src/ai/rules.ts` and small blocks in `src/ai/brain.ts` and `src/ai/controller.ts` that run only when a tool asks for a
rule through `createBotWithRules`; `createBot` (the game's path) never sets one. A test plays the same match with the live
bot, with `createBotWithRules` and no rules, and with only the trace rule: commands and final hash are identical.

## Phase 4: the lead's decisions on the six findings, and the phase B go/no-go

Source: `docs/design-history/item58-board-decisions.md` (SIG-LEAD) and the orchestrator's list in the feedback file.
REVIEW-3 round 2 on 548b30b came back PASS and is merged into `main-ipy06f` (24f4cf6); this branch merged
`origin/main-ipy06f` (ee8cd338) before this push. Tools and tests only: live play is unchanged, no golden, `SIM_VERSION`,
save or content change. Every number below was re-run after the merge where the merge touched the code it measures:
the board rows are line-for-line identical before and after.

### What changed (commit 94281ffd and this push)

1. **The floor phases in** (finding 1). The board's floor rows play `--floor phase-in` by default: Arena 1 bots get
   `floor-home` (Home defence, tiers 0-VI), Arena 2 bots get `floor-home` and `floor-counter` (the counter floor
   applies at counter depth 0, tiers 0-II). `--floor whole` and `--floor live` keep the old arms. The levels come from
   the arenas' content (Arena 1 L1, Arena 2 L2; a test pins this).
2. **SK9 is relative in Arena 1** (cheap spam ≥ 5 points under the new player against tiers 0 and II, a two-rate gap
   with its interval) and absolute in Arena 2 (≤ 40% against tier 0 and against tier II). **SK9b** is gated in Arena 1
   with Home defence on (60-70%). The 25% target is gone.
3. **The bait guard** (finding 2) is now the switch against floor bots minus the switch against live bots, same
   seeds, ≤ +5. The old switch-minus-spam number stays as a reported line. The `bait_wave` guard against tier VII turned
   out empty (both scripts lose every match against tier VII, and the floor does not reach tier VII at all), so the
   same comparison now also runs against tiers 0-II in Arena 1, where Home defence is on and the scripts win.
4. **SK13** (finding 5) plays `ctrbank_hyst` and `ctrbank_hyst_slow`: the counter pick changes only when the largest
   visible enemy group (by value) changes; a released bank spends at most its 400 gold, then banks again, however often
   the script looks. The gate is two-sided, |fast − slow| ≤ 10. Tests pin both properties against the old reference.
5. **Last Stand and SK3** (findings 3 and 6): the −40% target is dropped (the `stand` part is reported only) and the
   `last-stand` rule stays off. `horn_aware` leaves SK3's lever list until a verb exists. The fall-back script adds its
   own turrets' value to its side before it compares. SK3's rows say "a phase C target" and are reported, not gated.
6. **Step 4a** (finding 4): a `step-4a` rule (`step4aTier` in `src/ai/tiers.ts`, applied through `tierWithSwitchesOff`)
   gives tier VIII one base turret. Off in the game; tiers IX and X keep two. Turret prices stay. The punish tool's
   `step4a` part plays its A/B at 800 a cell.

### Results (full size)

| Row | Result | Target | Verdict |
|---|---|---|---|
| SK9b, Arena 1 (L1, Home defence), new player vs tiers 0-II | 65.8% [61.9, 69.5] (0: 69.5, I: 67.0, II: 61.0; n 600) | 60-70% | Pass |
| SK9, Arena 1: new player minus spam, tiers 0 and II | +9.2 points [2.5, 16.0] (new player 65.3%, spam 56.0%: 59.5 / 52.5) | ≥ +5 | Pass (point estimate; the interval reaches below 5) |
| SK9, Arena 2 (L2, Home defence + counter floor): spam vs 0 / II | 33.0% [26.6, 39.8] / 34.0% [27.8, 40.8] (n 200 each) | ≤ 40% each | Pass (upper ends at 40) |
| The same three rows at 400 a cell | SK9b 65.1% [62.3, 67.8]; Arena 1 +7.4 [2.6, 12.2]; Arena 2 35.0% [30.4, 39.8] / 33.0% [28.5, 37.8] | as above | Pass; Arena 2 settled below 40 |
| Bait guard: switch vs floor bots minus vs live bots, tiers 0-II | whole floor −2.0 [−7.6, 3.6]; Home only +2.7 [−3.1, 8.5]; counter only −3.3; turrets 0.0 | ≤ +5 | Pass |
| Bait guard: `bait_wave` minus `plain_wave`, tiers 0-II (L1) | live −0.4 [−6.0, 5.1]; whole floor −4.3 [−10.1, 1.4] | floor arm no better than live | Pass |
| Bait guard: `bait_wave` minus `plain_wave`, tier VII | 0.0 (both 0% in both arms; tier V: 0.5-1.0%) | no better than today | Empty: the scripts lose every match |
| SK13: frequency-neutral reference, 3 s vs 0.5 s | −5.2 points (slow twin 55.2% [51.8, 58.7], n 800) | \|fast − slow\| ≤ 10 | Pass |
| SK3 `fall_back` (counts own turrets), Short / Standard | −0.1 [−3.5, 3.5] / −3.6 [−7.1, −0.1] (was −2.4 / −9.8) | phase C target | Reported |
| Step 4a: tier VIII one turret vs tier VIII live | 56.6% [53.2, 60.0] (n 800) | reported | As in phase 2 (43.4% from the other seat) |
| Step 4a: 8v7 with the rule minus 8v7 live, same seeds | +10.8 points [6.5, 15.1]; 8v7 44.8% → 55.6% [52.1, 59.0] | about +6.6 | Confirmed (6.6 is inside the interval); 8v7 lands in SK7's 55-65% band |

Notes:
- Arena 2's spam rows read 33.0 / 34.0, the same as the whole floor at L1 in phase 2. A control run at L1 gives the
  same counts with other intervals (26.0-40.0 against 26.6-39.8), so the matches differ and the level reaches the
  match (a probe confirmed other hashes at L1, L2 and L5); the equal counts are a coincidence of 200-match cells.
- SK13 passes, but the slow twin still wins (−5.2). With the pick and the bank made frequency-neutral, looking more
  often still does not pay: the lead's reading ("today's game has no verb that pays for attention") stands.
- The fall-back fix halves its Standard loss but does not make it a lever; it is change 7's to judge with item 12.

### Go/no-go for phase B

| Phase A item | Result | Verdict |
|---|---|---|
| Home casts at eligible moments, tiers 0-VI (floor on) | 88-98% (phase 2) | Go |
| SK9b, Arena 1 with Home defence | 65.8% | Go |
| SK9, Arena 1 relative | +9.2 points | Go |
| SK9, Arena 2 with the counter floor | 33.0% / 34.0% | Go |
| Bait guards (switch and wave) | −2.0 / +2.7; −4.3 | Go |
| SK13, two-sided | −5.2 | Go |
| SK1, SK4, SK6, SK12 | as in phase 1 (99 / 80.5 / 86; 95; 4 lead changes; 36.5 / 35) | Go |
| Step 4a's turret change | +10.8 points for 8v7 | Ready for step 4a |
| Last Stand −40%, horn lever | dropped until a verb exists | Not a phase A item |
| SK3 levers | reported | Phase C target |
| Open for phases B and C | SK2 (one line dominates, 91%), SK5's mirror gap, change 1's merge on SK8, SK8 vs tier X, SK7's flat top | Not blocking |

**Verdict: go for phase B** on the lead's terms. I re-ran SK9 and SK9b at 400 a cell: Arena 2's spam rows are now
clearly under 40%, and SK9b sits at 65.1%. One soft spot remains: SK9 in Arena 1 passes on its point estimate (+9.2 at
200, +7.4 at 400) but its interval reaches down to about +2.5 at both sizes. The new player does beat spam (the interval
excludes 0); whether by 5 points is not proven. The board judges on the point estimate, as for every gate row.

### Review nits (round 2)

- **N1, SK8's worsening with change 1:** paired, Short +4.2 [−1.0, +9.4] and Standard +7.6 [+2.6, +12.7]; see below.
- **N2:** the SK5 row now says that "first evolver wins" counts only decided matches where one side evolved first:
  draws, same-tick evolves and matches without an evolve are left out (the n shown, e.g. 132 of 200).

### Change 1: SK8's paired interval (nit N1)

The two-rule script against tier VII, live and with `tools/patches/item58-change1.json` (no AI term), on the same 400
seeds a format, both seats (800 matches an arm), scored per seed:

| Format | Live | Change 1 | Change 1 minus live, paired |
|---|---|---|---|
| Short | 45.1% | 49.3% | +4.2 points [−1.0, +9.4] |
| Standard | 44.4% | 52.1% | +7.6 points [+2.6, +12.7] |

The arms match phase 3's no-AI-term run exactly (49.3% and 52.1%). Short's interval includes both 0 and 5, so "within
the rule" holds for the point estimate only. Standard's rise is real (the interval excludes 0), but at this size it is
not proven above 5 either. The verdict stands on the point estimates as the merge rule reads (Standard +7.6, Full +9.4:
it waits). A 1,600-seed paired rerun of Standard would settle the 5-point line if the merge is reconsidered. (The
scratch script for this run is not committed; it reuses `skillJobs` and the patch environment.)

### Commands run (phase 4)

```
npx tsx tools/sim-cli.ts skill --mode full --rows SK9,SK9b,SK13,SK3 --levers fall_back --no-gate
npx tsx tools/sim-cli.ts skill --mode full --rows SK9 --floor-level2 1 --no-gate        # the level control
npx tsx tools/sim-cli.ts punish --mode full --parts step4a --no-gate
npx tsx tools/sim-cli.ts punish --mode full --parts floor --floor-ablation --no-gate
npx tsx tools/sim-cli.ts punish --mode full --parts floor --no-gate                    # wave guard at tiers 0-II
npx tsx tools/sim-cli.ts skill --mode full --rows SK9,SK9b --matches 400 --no-gate     # the 400-a-cell rerun
```

After the merge of `main-ipy06f` the board rows, step 4a and the floor guards (with the ablation arms) were re-run on
the merged code: identical line for line. Reports: `docs/reports/skill-board/phase4-board.md`, `phase4-sk9-400.md`,
`phase4-step4a.md`, `phase4-floor-guards.md` (every floor arm, the wave guards at tiers 0-II and VII).

## Feedback round 1 (REVIEW-3): answers

1. **The train filter's dangling `else` (fixed).** My `floor-home`/`floor-turrets` condition was a bare inner `if`, so
   the `else if (guardTrain)` belonged to it instead of to `if (mayTrain)`. When the bot was not training ordinarily
   (idle, banking, floating), the drop 2 gate guard no longer trained its melee troop against a burrowed tunneler. This
   was a live change with drop 2 cards on; with live content (no tunnelers) it never fired, which is why the
   signatures-off hashes held. Braces restore the structure. New test
   (`src/ai/test/rules.decisions.test.ts`, "the train filter keeps the drop 2 gate guard"): a tier V bot on the fake drop
   2 book, idle after a float, 120 gold, a burrowed Sapper 300 lu out, trains the Riveter, with no rules and with
   `floor`. I checked that the test fails on the old code and passes on the fix.
2. **Decision-level tests (added)**, same file, on crafted observations:
   - `floor-home`: tier VI casts with 2 enemy troops within 450 lu (the live brain does not, under its ROI bar) and after
     a base hit in the last 2 s; tier VII and a single near troop add nothing; trains leave the Home cost unspent while
     the gate is threatened and the slot is 80% reloaded, not at 70% or with a quiet gate, and tier VII is untouched.
   - `floor-counter`: the chance through a new pure helper `floorCounterChanceBp` (0 at 40%, 25% at 60%, 50% at 80% and
     100%) and the pick through `floorCounterPlan` (largest group by value, the Anti-heavy answers Heavies; no plan
     without troops or trains). `counterFloor` now calls the two helpers; its random draws are unchanged.
   - `floor-turrets`: against 2 turrets at tier I and 1 at tier III, a pot that pays for one dear troop trains only the
     cards it pays for twice; two paid for, one turret at tier I, or a troop already on the lane lift the rule.
   - `last-stand`: the hold starts at 7 own troops in the band with the horn armed or charging (not at 6, not locked,
     not at tier II, never without the rule); it holds while the troops walk back, ends after 15 s, waits out 15 s, and
     ends when the stand has fired or the enemy base is at 15%.
3. **The 800 lu flag (noted).** On the SK3 horn row (the board prints it), beside the lever tables and in the Last Stand
   section: the flag sits 750 lu behind the band's edge, past mid-lane, so neither the lever nor the rule is a hold just
   outside the band; the horn row does not count toward change 2's go/no-go until a closer verb exists.
4. **`counterDepthSpan` (fixed)**: `Math.min(10, Math.max(0, Math.trunc(tier))) * 100`, no `Math.round`.

Not rerun: none of the fixes changes a measured number (checked: `skill --mode full --rows SK9 --ai-rules floor` gives 33.0% and 34.0% again, as before). The guard fix touches only drop 2 content (the board plays live
content), and the helper split keeps the counter floor's draws and choices.

## Phase 1: change 0, the skill board

### What was built

- **`npx tsx tools/sim-cli.ts skill --mode smoke|full`** (`tools/skill.ts`), with `--patch f.json` and `--signatures n`
  (the shared flags every sim-cli command reads), `--rows SK1,SK3` for a subset, `--matches`, `--detect` and `--robin` to
  override the sample sizes, `--formats short,standard`, `--level`, `--floor-level`, `--ai-rules a,b` (AI experiment
  switches for phase 2, passed to every bot seat) and `--seed`. It prints the seventeen rows of section 4 (SK1-SK14 with
  SK4b, SK6b and SK9b) with today's value, the 95% interval, the target and a verdict, and writes `reports/skill.md` and
  `reports/skill.json`.
- **The scripts** in `tools/proxies.ts` (numbered 42-47 in its header): the steady opener `steady`; `steady_wave`,
  `steady_counter` and the two-rule reference `steady_ctrbank`; `greedy_open`; one knob variant per lever for the round
  robin (`steady_no_research`, `steady_no_turret`, `steady_two_turrets`, `steady_eco`, `steady_late_evolve`,
  `steady_no_power`); the five buildable SK3 levers on the reference (`ctrbank_age_window`, `ctrbank_horn_aware`,
  `ctrbank_siege_aware`, `ctrbank_cheap_answer`, `ctrbank_fall_back`); `ctrbank_slow` (SK13) and `new_player` (SK9b).
- **Plumbing.** `MatchSummary.timeline` (once a second: both bases in bp and both armies' card value) for the mirror rows
  SK5, SK6, SK6b and SK14; `SeatSpec.rules` and `BotRequest.rules` so a bot seat can ask `src/ai` for experiment
  switches through a separate `createBotWithRules` export (phase 2). Without rules nothing changes: the contract
  `createBot` is untouched, so live play and the goldens stay as they are.
- **Tests.** `tools/test/skill.test.ts` (33 tests): the rows, the cells and jobs (seat swap, level swap, the AI mirror's
  stream swap, AI rules only on bot seats), the verdict rules, the reducers (paired rate, Wilson floor, lead holder, winner
  evolved first), every new script's War Plan, the steady opener's research, determinism, and the slow twin's 3 s grid.

### Rebuilt from the design's text (the depth58 notes are not in the repo)

The design cites scratch policies and notes (`depth58`) that are not in the repo. I rebuilt them from 3.1 and section 4:

| Choice the design left open | What I chose | Why |
| --- | --- | --- |
| The steady opener's research | The first six picks of the Balanced research order, from 0:20, saving for a due pick before training | The first version never researched: it spent every coin on troops. Saving for the due pick fixed it; it now buys the Granary and all six picks. |
| Bank size | 400 gold | Between `save_counter`'s 300 and `plain_wave`'s 500; one Bronze wave of 4-5 troops. |
| The round robin's ten policies | The design names eight; I added `steady_two_turrets` and `steady_eco` | Both are levers the design discusses (turrets, economy) and both are plausible human lines. |
| How a lever is measured | The reference with the habit against the reference without, head to head, paired seeds, both seats | Section 4 asks "with against without"; head to head is the direct reading. |
| Cheapest answer | The cheapest unit scoring ≥ 0.55 against the nearest 8 foes; else the best score | 0.55 is just above neutral in the counter matrix. |
| The army lead (SK6, SK14) | A side leads when its army's card value is ≥ 1.25× and ≥ 100 gold above the other's for 5 s | The design does not define "lead"; the dead band and hold keep noise from counting as lead changes. |
| The new player (SK9b) | Starter loadout every age, 1 turret, no research, affordable troops only, half best answer and half random, 1.5-2.5 s between decisions | A matches 3-20 player: knows the counter idea, misses half the time, is slow. |
| SK14 | Partial: the two outcome links the timeline can measure (longer army lead wins; more value killed wins) | The Result-reason half needs change 2's reasons and change 6's classifier. |
| Intervals | Pair-level normal interval, widened to at least the Wilson interval over single games, clipped to 0-100 | The normal interval collapses to a point on a sweep (10 of 10 read [100, 100]). |

Rows that need something not yet built print as **stubs** (SKIP) with the reason: the SK4 Mint row (item 42), five SK3
levers (changes 8, 9, 11, 13 and item 28's Lead), SK12's plan families (change 4) and per-card rows (needs
`reports/balance.json` from `sim-cli balance --mode full`), and SK14's Result-reason half.

Verdicts: in **full** mode gated rows pass or fail on their band; triggers (SK4b, SK6b) and reports never fail. In
**smoke** mode a percentage row fails only when it is far from target (0% or 100% with the target between, or more than
15 points off); everything else is `info`. SK3's levers are reports until their change is built; the note says whether
the row would pass.

### Smoke board (live content, live AI)

`nice -n 19 npx tsx tools/sim-cli.ts skill --mode smoke --no-gate`: 1,580 matches in 132 s, 0 crashed.
Full output: `docs/reports/skill-board/phase1-smoke.md`. Smoke samples are 40 per row (4 per round-robin pair), so most
intervals are ±15 points: read it as a first look, not a verdict.

| Row | Today (smoke) | Target | First reading |
| --- | --- | --- | --- |
| SK1 two-rule / bank / counter vs plain | 100% / 80% / 75% | ≥ 85 / 70 / 70% | Decisions matter with the same cards. |
| SK2 best policy's mean; spread | `steady_ctrbank` 97%; 83 points | ≤ 85%; ≥ 50 | One line dominates (too strong a single answer). |
| SK3 levers (Short) | age window 0; horn +5; siege +7.5; cheapest answer −11; fall back +9 | +3 to +12, interval excludes 0 | All within noise at 40 matches. |
| SK4 two-rule vs greedy | 97.5% | ≥ 70% | Greed is punished. |
| SK4b steady vs greedy | 67.5% | ≥ 40% (trigger) | Not triggered. |
| SK5 winner evolved first (decisive pair) | 50% | ≥ 70% | **Smoke fail**: the race does not follow the fights. |
| SK5 tier VII mirror: evolve gap; first evolver wins | 0.8 s (p90 6.8 s); 52% | 5-15 s; 55-65% | The mirror evolves almost together. |
| SK6 lead changes; winner trailed | 4; 17.5% | ≥ 2; 10-30% | In band. |
| SK6b early damage; time left at 25-point lead | 0%; 60 s | ≥ 15%; ≥ 90 s (trigger) | Trigger fires: no base damage before Overdrive. |
| SK7 adjacent tiers | 1v0 55, 2v1 40, 3v2 90, 4v3 60, 5v4 70, 6v5 60, 7v6 60, 8v7 35, 9v8 60, 10v9 40 | 55-65% each | Uneven; tiers VIII and X do not beat their lower neighbour. |
| SK7 VII vs V; X vs VII | 64%; 40% | ≥ 65%; ≥ 60% | Tier X is not stronger than VII. |
| SK7 V → X | 78 points | ≥ 300 | The top of the ladder is flat (the Ranks P0 finding). |
| SK8 two-rule vs VII; vs X | 40%; 42.5% | ≤ 45%; ≤ 30% | Tier X is no harder than VII. |
| SK9 cheap spam vs tier 0; vs II (L1) | 67.5%; 57.5% | ≤ 40%; ≤ 25% | **Smoke fail**: the floor is missing (change 3's job). |
| SK9b new player vs 0-II (live AI) | 63% | 60-70% with the floor on | Already in band before the floor. |
| SK10 level edge | +1: 77.5%; +2: 87.5%; 183 points per level | reported | Levels are worth a lot. |
| SK11 X−V points ÷ one level | 0.43 | reported; ≥ 1.8 after phase C | Decisions are worth less than half a level. |
| SK12 held balls vs VII | long range 42.5%; shield 30% | ≤ 45% | In band. |
| SK13 slow twin, points lost | −3.8 | ≤ 10 | Attention does not cost the reference anything yet. |
| SK14 (partial) lead wins; value killed wins | 77.5%; 67.5% | ≥ 75% | Partly legible. |

### Full board (live content, live AI)

`nice -n 19 npx tsx tools/sim-cli.ts skill --mode full --no-gate`: 32,600 matches in 50 minutes on 3 workers, 0 crashed.
Full output: `docs/reports/skill-board/phase1-full.md`. 200 matches per guard row, 800 per detection row, 40 per round
robin pair; Short and Standard War for SK3, SK5, SK8 and SK10. Verdict: 10 pass, 10 fail, 9 stubs, 20 reports. This is
today's baseline, before any item 58 change.

| Row | Today (full) | Target | Verdict and reading |
| --- | --- | --- | --- |
| SK1 two-rule / bank / counter vs plain | 99.0% / 80.5% / 86.0% | ≥ 85 / 70 / 70% | **Pass.** Decisions matter with the same cards. |
| SK2 best policy's mean; spread | `steady_ctrbank` 91.1% [87.7, 93.6]; 71.4 points | ≤ 85%; ≥ 50 | **Fail.** One line (counter-pick plus bank) beats everything. |
| SK3 levers, Short / Standard (points) | age window −3.4 / +1.9; horn +1.6 / −2.9 (see the note below); siege +1.2 / +0.7; cheapest answer −1.8 / −4.1; fall back −2.4 / −9.8 | +3 to +12, interval excludes 0 | All would fail. No habit is worth points today; fall back costs 10 in Standard. |
| SK4 two-rule vs greedy | 95.0% | ≥ 70% | **Pass.** |
| SK4b steady vs greedy | 70.0% | ≥ 40% (trigger) | Trigger passes: change 13 not needed for this. |
| SK5 decisive pair: winner evolved first | 41.5% [34.9, 48.4] | ≥ 70% | **Fail.** The race does not follow the fights (change 1's target). |
| SK5 VII mirror: first-evolve gap, Short / Standard | 0.8 s (p90 6.8 s) both | median 5-15 s, p90 ≤ 30 s | **Fail.** Mirrors evolve within a second of each other. |
| SK5 VII mirror: first evolver wins, Short / Standard | 57.5% / 52.5% | 55-65% | Pass / fail. |
| SK6 lead changes; winner trailed ≥ 20 | 4.0; 15.0% | ≥ 2; 10-30% | **Pass.** Matches swing. |
| SK6b early damage; time left at a 25-point lead, Short / Standard | 0%; 51 s / 0%; 109 s | ≥ 15%; ≥ 90 s (trigger) | Short fails the trigger: nobody scores before Overdrive, and the decisive lead comes late. Decides change 13. |
| SK7 adjacent tiers | 1v0 60.4, 2v1 50.5, 3v2 87.5, 4v3 53.9, 5v4 78.0, 6v5 50.9, 7v6 56.8, 8v7 45.6, 9v8 50.9, 10v9 48.9 | 55-65% each | Even tiers add nothing over the odd tier below (2v1, 4v3, 6v5 at 50-54%); from VII up the ladder is flat or reversed. |
| SK7 VII vs V; X vs VII | 58.3%; 48.8% | ≥ 65%; ≥ 60% | Tier X is not stronger than VII. |
| SK7 V → X | 31 points (narrowest arena: Chrono Rift, 0) | ≥ 300; ≥ 150 | The top five tiers are one strength. |
| SK8 two-rule vs VII; vs X, Short | 45.1%; 43.8% | ≤ 45%; ≤ 30% | **Fail** (VII is at the edge, X far off). |
| SK8 two-rule vs VII; vs X, Standard | 44.4%; 36.8% | ≤ 45%; ≤ 30% | Pass / **fail**. |
| SK9 cheap spam vs tier 0; vs II (L1) | 73.0%; 62.0% | ≤ 40%; ≤ 25% | **Fail.** The floor is missing (change 3). |
| SK9b new player vs 0-II (live) | 64.3% (0: 71.5, I: 66.5, II: 55.0) | 60-70% with the floor on | In band before the floor; the floor must not push it out. |
| SK10 level edge | +1: 76-80%; +2: 90%; 213 [204, 223] points per level | reported | One card level is worth seven times tier V → X. |
| SK11 X−V ÷ one level | 0.15 | ≥ 1.8 after phase C | Decisions are worth a seventh of a level. |
| SK12 held balls vs VII | long range 36.5%; shield 35.0% | ≤ 45% | **Pass.** |
| SK13 slow twin, points lost | −5.7 (the slow twin wins 55.7%) | ≤ 10 | **Pass**, but backwards: deciding every 3 s beats every 0.5 s. |
| SK14 (partial) army-lead holder wins; trade leader wins | 81.4%; 59.3% | ≥ 75% | The army lead tells the story; the trade count does not. |

**The horn lever's limit.** `ctrbank_horn_aware` (like the `last-stand` rule in phase 2) holds at the 800 lu flag, the
farthest Hold flag the sim allows. With the enemy's Last Stand band reaching 450 lu out from its base, that pulls the
army back past mid-lane, 750 lu behind the band's edge: the row measures a retreat, not a hold just outside the band.
It does not count toward change 2's go/no-go until a closer verb exists (such as item 28's lead). The board prints the
same note on the row.

Readings for the reviewer:

- **SK13 runs backwards.** The reference does better deciding six times less often. The likely cause is in the script,
  not the game: the counter-pick re-targets on every look, so a fast decider changes its mix more often, and the bank
  releases on the first decision after it fills. The row still passes its ≤ 10 point bar; as a measure of attention it
  says nothing yet.
- **No SK3 lever shows +3.** Either the habits are not worth points in today's game (which is the item's complaint),
  or my rebuilt scripts play them badly. The Standard fall-back result (−9.8) looks like a script fault: it falls back
  whenever outvalued 1.3 to 1 near home, also when its turrets would win the fight.
- **SK5's identical Short and Standard gaps** are real: both formats play the same first minute on the same seeds, and
  the first evolve comes at about 65 s in both.

## Phase 2: change 3 steps 1-3, opponents that punish

### What was built

- **`src/ai/rules.ts`**: `createBotWithRules(profile, side, seed, content, rules)`, exported from `src/ai` beside
  `createBot`. Rules: `trace`, `floor` (= `floor-home`, `floor-counter`, `floor-turrets`), `last-stand`, `ab-counter`,
  `ab-no-forts`, `ab-no-punish`, `ab-no-craft`, `ab-no-turret2`, and for phase 3 `age-window`. Unknown names throw.
  A rule's random draws come from their own stream (`bot:<seed>:<side>:rules`), so a rule never reshuffles the brain's
  other draws. The `ab-*` rules work on a private copy of the tier row.
- **`src/ai/brain.ts`**: one marked block per rule, each guarded by `cfg.kit` (absent in the game).
- **`tools/punish.ts`**, `npx tsx tools/sim-cli.ts punish --mode smoke|full --parts trace,floor,stand,ab --ai-rules floor`:
  the trace cells, the floor guards, Last Stand play and the tier A/B, the live AI beside the rule in the same run.
- **`bait_switch`** proxy (the floor guard's script; it did not exist): cheapest-unit spam until the bot's army answers
  it, then the unit that beats the answer.
- The trace travels in `MatchSummary.homeTrace` (per bot seat: decisions by cause, and eligible "moments"), so it runs
  on the worker pool.

### Step 1: the trace found the cause

`punish --mode full` (100 matches per trace cell, Arena 1 at L1, Short War). First a 10-match run gave the share of the
threatened-gate decisions (2+ enemy troops within 450 lu of the bot's gate, or a hit in the last 2 s) by the first
reason the Home power did not go out:

| Cell (live AI, 10 matches) | Action cap | Reloading | **Too little gold** | ROI bar | Mistake | Cast |
| --- | --- | --- | --- | --- | --- | --- |
| tier 0 vs new player | 19.6% | 36.1% | **37.2%** | 0.4% | 3.6% | 2.1% |
| tier 0 vs cheap spam | 21.8% | 35.3% | **34.3%** | 0.8% | 2.7% | 2.4% |
| tier I vs new player | 9.2% | 28.6% | **58.2%** | 0.8% | 0.9% | 1.1% |
| tier I vs cheap spam | 7.5% | 31.0% | **57.6%** | 0.6% | 1.3% | 0.9% |
| tier II vs new player | 2.1% | 44.5% | **48.5%** | 1.4% | 0.9% | 1.5% |
| tier II vs cheap spam | 3.4% | 29.9% | **61.0%** | 1.3% | 0.6% | 1.3% |

The cause is **gold**: at a camped gate the bot holds about 45-60 gold against a Home cost of 125, because it spends every
coin on troops. The ROI bar almost never decides it. So, as the design prescribes for this cause, `floor-home` keeps the
Home cost back from the trains while the gate is threatened and the slot is 75% or more reloaded (tiers 0-VI), and casts
a loaded, affordable Home power on auto-aim. At full size (100 matches per cell):

| Cell | Eligible moments that ended in a cast, live → floor | Matches with no cast at a threatened gate, live → floor |
| --- | --- | --- |
| tier 0 vs new player | 64.8% (n 304) → **88.7%** (n 382) | 4.1% → 0% |
| tier 0 vs cheap spam | 58.1% (n 358) → **87.9%** (n 388) | 5.1% → 0% |
| tier I vs new player | 60.9% (n 235) → **94.3%** (n 366) | 10.5% → 0% |
| tier I vs cheap spam | 55.7% (n 264) → **93.0%** (n 417) | 14.4% → 0% |
| tier II vs new player | 59.1% (n 230) → **97.6%** (n 368) | 10.4% → 0% |
| tier II vs cheap spam | 52.3% (n 258) → **97.0%** (n 398) | 16.3% → 0% |

**The ≥ 80% cast target passes in every cell.** The "held for minutes" from the play note was real: up to 16% of live
matches against a camper had no Home cast at the gate at all.

### Step 1: the floor on the board

`skill --mode full --rows SK7,SK9,SK9b --ai-rules floor` against the full board's live numbers (same seeds):

| Row | Live | Floor on | Target |
| --- | --- | --- | --- |
| SK9 cheap spam vs tier 0 (L1) | 73.0% | **33.0%** [26.0, 40.0] | ≤ 40%: **pass** |
| SK9 cheap spam vs tier II (L1) | 62.0% | **34.0%** [27.5, 40.8] | ≤ 25%: fail |
| SK9b new player vs 0-II, pooled | 64.3% | **47.3%** [43.4, 51.3] (0: 54.0, I: 48.0, II: 40.0) | 60-70%: **fail** (too hard) |
| SK7 1v0, 2v1, 3v2, 4v3, 5v4, 6v5, 7v6 | 60.4, 50.5, 87.5, 53.9, 78.0, 50.9, 56.8 | 56.8, 54.1, 79.1, 54.3, 80.9, 50.6, 60.3 | 55-65% each (after phase B) |
| SK7 V → X | 31 points | 55 points | ≥ 300 (after phase C) |

Floor guards (`punish --mode full`, 200 matches per cell, the same 100 seeds on both seats):

| Guard | Live | Floor | Target |
| --- | --- | --- | --- |
| `bait_wave` minus `plain_wave` vs tier VII | +0.0 | +0.0 (both lose every match) | no better than today |
| `bait_switch` minus `cheap_spam` vs tiers 0-II | +3.3 [0.1, 6.6] | **+24.7** [20.1, 29.3] | ≤ +5: **fail** |

Which floor rule does what (`punish --mode full --parts floor --floor-ablation`, each rule alone):

| Arm | cheap spam wins vs 0 / I / II | bait_switch wins vs 0 / I / II | Guard gap |
| --- | --- | --- | --- |
| live | 67.0 / 62.5 / 57.0 | 70.5 / 64.5 / 61.5 | +3.3 |
| `floor-home` alone | 66.5 / 59.5 / 54.0 | 74.0 / 66.5 / 64.0 | +8.2 [4.3, 12.0] |
| `floor-counter` alone | 44.0 / 37.5 / 41.5 | 74.5 / 60.0 / 52.0 | **+21.2** [16.5, 25.8] |
| `floor-turrets` alone | identical to live | identical to live | +3.3 |
| all three (`floor`) | 41.5 / 40.5 / 34.5 | 75.5 / 58.5 / 56.5 | +24.7 |

Readings:

- **The counter floor does the work against spam, and it is what the switch exploits.** A bot that trains the counter
  to the largest group is readable: the switcher waits for the answer and then trains what beats it. Against the switch
  the floor is not worse than live (tier 0 +5 points, tiers I-II −6 and −5), so the guard fails because spam got
  answered, not because the switch got stronger. Still, the design's bar (≤ +5) fails clearly.
- **Home defence alone barely moves spam** (−0.5 to −3 points) even though it now casts at 88-98% of the moments: one
  Home cast does not stop a wave of cheap troops.
- **`floor-turrets` never fires in these cells**: every proxy here builds one turret, and tiers 0-II may take on one.
  It needs a cell against a two-turret camper; I did not add one.
- **SK9b fails with the floor on**: the new player falls from 64% to 47%. The design's own fallback is to phase the
  floor in (Home defence from match 3, the counter floor from Arena 2). With Home defence alone
  (`skill --rows SK9,SK9b --ai-rules floor-home`): the new player **65.8%** [61.9, 69.5] (0: 69.5, I: 67.0, II: 61.0),
  in band; cheap spam 59.5% vs tier 0 and 52.5% vs tier II, so SK9 fails in Arena 1. The phase-in keeps new players
  winning and leaves Arena 1 open to spam; the counter floor in Arena 2 would close it there.

### Step 2: playing around Last Stand

`punish --parts stand`: tier T with the rule against tier T without it, 200 matches each; troops lost to the enemy's
Last Stand horn, summed over the matches.

| Tier | Rule (more than 6 own troops in the band) | Variant (4 or more) | Win rate |
| --- | --- | --- | --- |
| III | 286 vs 296 lost (−3%) | 279 vs 302 (−8%) | 50.0% / 48.5% |
| V | 398 vs 399 (0%) | 392 vs 399 (−2%) | 50.0% / 49.5% |
| VII | 624 vs 711 (−12%) | 611 vs 704 (−13%) | 49.0% / 49.0% |

**Fails the −40% target.** The losses come mostly from troops already in the band when the horn goes, and the hold
only starts with a crowd there. The rule's only verb is the farthest legal Hold flag (800 lu), which on the 2,000 lu
lane retreats the army past mid-lane, 750 lu behind the band's edge (the same limit as the SK3 horn lever): it is a
retreat, not a hold outside the band, and it cannot pull troops back fast enough.
The rule costs nothing (win rate 49-50%), and does no harm. To reach −40% the bot would have to stop sending troops
into the band at all while the horn is armed, which is what the design's "1-2 cheap troops pressing" means; that needs a
per-unit order the sim does not have (the stance is army-wide). I recommend keeping the rule off until change 2's horn
band work, which owns this mechanic.

### Step 3: the tier A/B

`punish --parts ab`, 800 matches per cell, L7, Short War. "Lever" means the interval lies above 50%.

| Cell | Result | Lever? |
| --- | --- | --- |
| Tier 2 with interpolated counter depth (half the decisions at tier 3's depth) vs tier 2 live | **56.5%** [52.9, 60.1] | **yes** |
| Tier 4, the same (half at tier 5's depth) | 49.4% [45.9, 52.8] | no |
| Tier 6, the same (half at ALL) | 50.9% [47.4, 54.3] | no |
| Tier 2 live vs without II's forts | 50.0% [46.5, 53.5] | no |
| Tier 4 live vs without IV's `punishThin` | 48.8% [45.3, 52.2] | no |
| Tier 6 live vs without VI's craft (econPlan, waveCommit, readsHeldLine, a base turret) | 48.4% [45.0, 52.0] | no |
| Tier 8 live vs without VIII's second base turret | **43.4%** [40.0, 46.8] | no: the turret **costs** 6.6 points |

Adjacent pairs with the interpolation on both seats: 2v1 **58.0%** (live 50.5), 3v2 84.4 (87.5), 4v3 **57.4%**
(53.9), 5v4 73.7 (78.0), 6v5 51.1 (50.9), 7v6 56.1 (56.8).

**Verdict: what carries the paired tiers is counter depth, not the even-tier switches.** The odd tiers' step comes with
a new counter depth (tier 3: depth 1; tier 5: depth 3; tier 7: ALL), and those pairs are wide (3v2 79-88%, 5v4 74-81%).
The even tiers add a switch and no counter depth, and none of their four switches is worth anything measurable; tier
VIII's second base turret is a net loss. Interpolating the depth lifts 2v1 into the 55-65% band (the direct
cell agrees: +6.5 points). The 4v3 rise (+3.5) is within noise, since the direct tier 4 cell shows nothing: at tier 4
the step from depth 1 to 3 is worth less than tier 2's step from 0 to 1. `maxTurrets` interpolation cannot be tested: it is 4 for every tier from I up. For step 4a
this says: spread counter depth over the tiers (or make it fractional, as the A/B did), and either drop the second base
turret at VIII or make it cheaper; do not expect the switches to separate tiers.

### Decisions in phase 2

| Choice the design left open | What I chose | Why |
| --- | --- | --- |
| "Eligible moments" for the ≥ 80% cast row | A run of consecutive decisions with the Home power loaded, affordable and a target, at most 5 s apart; success if it ends in a cast | The tier's own mistakes (45% at tier 0) replace single decisions; the next decision casts. Per decision is also reported. |
| The gold fix's window | From 75% reloaded (the existing `homeReserve` threshold) while the gate is threatened | Trains wait at most until the power is ready; the same threshold the V+ gold ledger uses. |
| "Lone unit" | No own troop on the lane or queued; then a train needs gold for two of the card | Two queued at once walk together. |
| Last Stand: "keeps 1-2 cheap troops pressing" | Not built | The stance is army-wide; holding at the farthest flag (800 lu, the sim's limit) pulls every troop out of the 450 lu band. |
| Last Stand: "can take the base under 10% before the stand lands" | Charge when the enemy base is at 15% or less | The stand fires by itself at 10%; at 15% the press forces it. |
| `maxTurrets` interpolation | Not built | It is 4 from tier I to X, so it cannot move an integer tier (the design says the same). |
| A second Last Stand trigger | `last-stand-4`: the hold also starts at 4 own troops in the band | To test whether the late start explains the small effect. It does not (−2 to −13%). |
| The floor's parts | Each can be switched alone (`floor-home`, `floor-counter`, `floor-turrets`); `--floor-ablation` runs them | The guard failed; the ablation finds the rule behind it. |

## Phase 3: change 1 measured on the board (patch only)

### What was run

- The patch `tools/patches/item58-change1.json`: `economy.ownLossXpBp` 5,000 → 2,000 and `economy.bountyXpBp`
  7,000 → 9,000. Nothing in `src/content` changed.
- The age-window AI term as the rule `age-window` (`src/ai/rules.ts`, a block in `brain.ts`; off in the game): from
  tier V, for 20 s after reaching an age before the enemy, the push gate asks 0.75 of its usual army and Hold is not
  chosen; while the enemy is ahead in age, the bot holds inside its turret cover (the near flag) until its own
  Ascension. Neither applies in Overdrive or Siege.
- Three runs on the same seeds as the live board, Short, Standard and Full War:
  - live, Full War (`skill --rows SK1,SK3,SK5,SK6,SK8 --levers age_window --formats full`; Short and Standard live
    come from phase 1's full board, plus an SK5 rerun for the new guard columns);
  - change 1 with its AI term (`--patch tools/patches/item58-change1.json --ai-rules age-window`, all three formats);
  - change 1 without the AI term (SK5 and SK8, Short and Standard), to separate the two.

### Results

| Row | Format | Live | Change 1 + AI term | Change 1 alone | Target |
| --- | --- | --- | --- | --- | --- |
| SK5 decisive pair: winner evolved first | (Short) | 41.5% | **95.0%** [91.0, 97.3] | 95.0% | ≥ 70%: **pass** |
| SK5 VII mirror: first-evolve gap, median; p90 | all | 0.85 s; 6.8 s | 0.85 s; **20.4 s** | 0.85 s; 20.4 s | median 5-15 s: fail; p90 ≤ 30: pass |
| SK5 VII mirror: the first evolver wins | Short | 57.5% | 53.0% | 50.8% | 55-65% |
| | Standard | 52.5% | **59.8%** | 53.0% | |
| | Full | 50.0% | **58.3%** | not run | |
| SK3 age-window lever (points) | Short | −3.4 | +1.7 | | ≥ +5 with change 1 on: fail |
| | Standard | +1.9 | +2.1 | | fail |
| | Full | +4.1 [0.5, 7.6] | +4.9 [1.4, 8.5] | | at the bar |
| **SK8 two-rule script vs tier VII** | Short | 45.1% | 49.6% (**+4.5**) | 49.3% | ≤ 45%; merge if it worsens ≤ 5 |
| | Standard | 44.4% | 52.5% (**+8.1**) | 52.1% | |
| | Full | 22.1% | 31.5% (**+9.4**) | not run | |
| SK8 two-rule script vs tier X | Short | 43.8% | 48.4% (+4.6) | 46.9% | ≤ 30% |
| | Standard | 36.8% | 39.1% (+2.3) | 39.2% | |
| | Full | 12.4% | 17.0% (+4.6) | not run | |
| SK1 two-rule / bank / counter vs plain | | 99.0 / 80.5 / 86.0% | 95.0 / 79.8 / 89.0% | | ≥ 85 / 70 / 70%: pass |

Guards (tier VII mirror, 200 matches; live Short and Standard from the SK5 rerun, see below):

| Guard | Format | Live | Change 1 + AI term | Change 1 alone | Target |
| --- | --- | --- | --- | --- | --- |
| First evolve, median (both sides) | all | 72.8 s | **75.3 s** | 75.3 s | 60-75 s: just over |
| Winner trailed ≥ 20 base points (comebacks) | Short | 15.0% | 16.0% | 20.5% | ≥ 10%: pass |
| | Standard | 18.5% | 11.0% | 12.5% | pass, near the bar |
| | Full | 19.5% | 11.0% | | pass, near the bar |
| The army leader at 3:00 wins | Short / Standard / Full | 59.8 / 72.2 / 55.1% | 53.5 / 59.5 / 58.8% | 53.4 / 57.7% | ≤ 80%: pass |
| Final Bell | Short / Standard / Full | 4.5 / 9.5 / 4.5% | 2.5 / 7.0 / 2.5% | 1.5 / 5.5% | reported |
| Median length | Short / Standard / Full | 457 / 666 / 937 s | 453 / 669 / 929 s | 450 / 663 s | about unchanged |
| SK8's Bell vs tier VII | Short / Standard / Full | 14 / 32 / 25% | 13 / 30 / 24% | 14 / 28% | reported |

### Verdict

**By the design's merge rule, change 1 waits.** SK8 (the two-rule script against tier VII) worsens by 4.5 points in
Short War, which is within the rule, but by 8.1 in Standard and 9.4 in Full War. Under the design's section 5 it goes to
the balance window of change 3's upper-tier retune (step 4b), or ships earlier only under the release rule.

What change 1 does well: against a weaker trader with the same cards, the better trader now evolves first 95% of the time
(today 41.5%), as the design's earlier runs found (100%, n = 10). Length, Bell and comebacks hold.

What does not match the design's earlier numbers:

- **The mirror's first-evolve gap stays at 0.85 s at the median** (the design's runs: 10.2 s). In about 40% of tier VII
  mirrors today (34% with the patch) both bots press Evolve on the same 0.85 s step; only the tail grows (p90 6.8 →
  20.4 s). I listed 40 live mirrors' evolve times: the first evolve clusters at 72.8-75.35 s for both sides, so the passive XP
  sets the pace and trades only decide a few seconds. I cannot say why the depth58 runs saw 10 s; their code is not in
  the repo. A guess: they measured a different bot version or counted the gap only where it was non-zero.
- **The AI term does almost nothing to SK8** (49.6 vs 49.3% Short, 52.5 vs 52.1% Standard): the ceiling's rise comes
  from the economy patch. The term helps the first evolver win the mirror (Standard 53.0 → 59.8%), within the
  interval's width.
- **The first evolve moves to 75.3 s**, just past the 75 s top. The design's lever for that case is `WINDOW_XP[0]`
  620 → 580; not measured.
- The age-window lever (SK3) reaches +4.9 points in Full War only; ≥ +5 fails in all three formats.

### Commands run (phase 3)

| Command (each with `nice -n 19 npx tsx tools/sim-cli.ts` and `--mode full --no-gate`) | Matches, time | Output in `docs/reports/skill-board/` |
| --- | --- | --- |
| `skill --rows SK1,SK3,SK5,SK6,SK8 --levers age_window --formats full` | 3,200, 7 min | `phase3-live-full-war.md` |
| `skill --rows SK1,SK3,SK5,SK6,SK8 --levers age_window --formats short,standard,full --patch tools/patches/item58-change1.json --ai-rules age-window` | 8,400, 14 min | `phase3-change1-with-ai-term.md` |
| `skill --rows SK5,SK8 --formats short,standard --patch tools/patches/item58-change1.json` | 4,200, 6.5 min | `phase3-change1-no-ai-term.md` |
| `skill --rows SK5 --formats short,standard` (live, for the new guard columns) | 600, 1.5 min | not copied (same seeds as phase 1; only the guard columns are new) |

All runs: 0 crashed matches.

Before the final push: `npm run typecheck` and `npm run lint` clean; `npx vitest run` (the whole suite): 451 files,
9,911 tests passed, 2 skipped; `npm run build`: ok.

### Live behaviour

None. Every rule is off in the game: `createBot` never sets a rule, and the rule blocks read `cfg.kit`, which only
`createBotWithRules` sets. `src/ai/test/rules.test.ts` plays the same match with the live bot, with
`createBotWithRules` and no rules, and with the trace alone: identical commands and final hash. The goldens
(`src/sim/test/golden.test.ts`), the determinism and layering tests (`tests/integrity`) pass unchanged.

## Commands run (phase 2)

| Command | Result |
| --- | --- |
| `npm run typecheck`, `npm run lint` | clean |
| `npx vitest run src/ai src/sim/test/golden.test.ts src/session` | 26 files, 336 tests passed |
| `npx vitest run tests/integrity` | 19 files, 129 passed, 1 skipped (as before) |
| `npx vitest run` on the AI rule, punish, skill, proxy, metrics, runner and CLI tests | 9 files, 185 passed |
| `nice -n 19 npx tsx tools/sim-cli.ts skill --mode full --no-gate` | 32,600 matches, 50 min (phase 1's full board) |
| `nice -n 19 npx tsx tools/sim-cli.ts punish --mode full --no-gate` | 15,400 matches, 19 min: `docs/reports/skill-board/phase2-punish-full.md` |
| `... skill --mode full --rows SK7,SK9,SK9b --formats short --ai-rules floor --no-gate` | 10,600 matches, 12 min: `phase2-floor-board.md` |
| `... punish --mode full --parts floor,stand --floor-ablation --no-gate` | 8,000 matches, 9.5 min: `phase2-floor-ablation.md` |

## Commands run (phase 1)

| Command | Result |
| --- | --- |
| `npm ci` | ok |
| `npm run typecheck` / `npx tsc --noEmit -p .` | 0 errors |
| `npx eslint tools/` | 0 problems |
| `npx vitest run tools/test/{skill,cli,proxies,metrics,runner,driver,rating,patch}.test.ts` | 155 passed |
| `npx tsx tools/sim-cli.ts skill --mode smoke --rows SK1,SK4,SK13 --detect 10 --matches 10` | 50 matches, 5 s |
| `nice -n 19 npx tsx tools/sim-cli.ts skill --mode smoke --no-gate` | 1,580 matches, 132 s, table above |

## Not done yet

- Change 3: a `floor-turrets` cell against a two-turret camper.
- Change 1: `WINDOW_XP[0]` 580 (the design's lever when the first evolve passes 75 s; it reached 75.3 s).
- Change 1: the rank-II timing gap, A18.12's per-age rows and Long War: outside the board's rows.
- Changes 3 steps 4a-6 and every other change: not part of this job (step 4a's turret change is built behind
  `step-4a` and measured, nothing else of step 4a).

## Questions for the owner or reviewer

The six design findings of phases 1-3 (SK13 backwards, SK9 against SK9b, `bait_switch`, Last Stand, tier VIII's second
turret, SK3) are decided in `docs/design-history/item58-board-decisions.md` and built in phase 4. Open:

- SK9 in Arena 1 passes on its point estimate (+9.2 at 200 a cell, +7.4 at 400) with an interval down to about +2.5.
  Is the point estimate enough for the relative row, or should it need its lower end above 0 (it has that) or above 5?
- The `bait_wave` guard against tier VII cannot fail today (both scripts lose every match). Keep it as a reported line
  and judge the floor on the tiers 0-II version, as phase 4 does?
