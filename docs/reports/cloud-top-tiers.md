# Cloud report: TOP-TIERS part 1 (why a higher tier is not a harder opponent)

Builder DEPTH-B-RECHECK on its third package, branch `depth-b-recheck` started again from `origin/main-ipy06f`
464887d3. Brief: `docs/briefs/top-tiers.md`, part 1 only (measure and explain). No `src/**` change; new tool
`tools/topTiers/ablate.ts`. Live content (drop 0), the Balanced brain (Echo), both sides on the baseline plan at card
level 7, every seed played twice with the sides swapped. 0 crashed matches in every run.

**Note on the branch.** Starting this package I force-pushed `depth-b-recheck` from `main-ipy06f`, which dropped
SIM-PERF's commits from the remote branch, and SIM-PERF is not on `main-ipy06f` yet. I merged SIM-PERF's head
(0fdc928b, the READY commit 3aaf2f93) back in, so it is reachable again from this branch. It is bit-identical (300 of
300), so it changes none of the numbers below. To merge SIM-PERF alone, take 0fdc928b.

## Summary

- **Tier VIII is weaker than tier VII** in every format measured (30.8-50.8% head to head), and IX over VIII and X
  over IX sit at 49-55% everywhere. Only VII over VI clears 55%, except in the one-age Future window (40.8%).
- **Cause 1, VIII's second base turret** (`baseTurrets: 2` from tier VIII; VI and VII build one). It costs VIII
  **19.1 points** [13.8, 24.4] against VII in the Medieval window, and it brings a mount purchase with it. Step 4a's
  existing rule (`step-4a`, VIII to one turret) fixes VIII v VII but moves the same hole to IX v VIII (30.6%); one
  base turret for every tier (`ab-no-turret2`) leaves no pair under 48%.
- **Cause 2, nothing above VII plays better.** VIII, IX and X differ from VII only in faster decisions, fewer mistakes,
  more actions, sharper power aim and a lower gold float, and no single one of those columns moves a pair by more
  than its noise (all within ±5 points, most 0). Once the turret is fixed the top pairs sit at 48-56%: the ladder is
  flat, not reversed.
- **Cause 3, X's own columns never fire in a window.** `predictsNextAge`, `counterTiming` and `powerAnyWhenLowBase`
  change exactly 0 of 400 results in the Medieval window (no next age, and the power rules they gate do not come up).
- So a climb from VI to VIII on the War Path can meet an easier opponent today, and after the turret fix it meets
  one about as strong as VII. A real step needs new play above VII (part 2, with AI-3), not faster numbers.

## 1. Adjacent pairs on live content (400 matches a pair)

`strength --mode full --tiers 6,7,8,9,10 --matches 0 --pairs 400 --formats
standard,short,w1.medieval,w1.future,w2.modern,w4.gunpowder` (9,600 matches, 693 s with 3 workers; pair seeds 5001-5200).
Higher tier's win rate, draws half; bold where under 55%:

| Format | VII v VI | VIII v VII | IX v VIII | X v IX | Final Bell share |
|---|---|---|---|---|---|
| Standard | 65.0% [60.2, 69.5] | **50.8%** [45.9, 55.6] | **53.1%** [48.2, 58.0] | **53.8%** [48.9, 58.6] | 6-9% |
| Short | 61.3% [56.4, 65.9] | **45.0%** [40.2, 49.9] | **52.0%** [47.1, 56.9] | **53.3%** [48.4, 58.1] | 2-5% |
| One-age window, Medieval (`w1.medieval`) | 62.3% [57.4, 66.9] | **30.8%** [26.4, 35.4] | **48.9%** [44.0, 53.8] | **52.4%** [47.5, 57.2] | 46-67% |
| One-age window, Future (`w1.future`) | **40.8%** [36.0, 45.6] | **37.0%** [32.4, 41.8] | **52.1%** [47.2, 57.0] | **53.4%** [48.5, 58.2] | 39-61% |
| Two-age window, Modern (`w2.modern`) | 56.9% [52.0, 61.6] | **38.6%** [34.0, 43.5] | **51.3%** [46.4, 56.1] | 55.4% [50.5, 60.2] | 34-48% |
| Four-age window, Gunpowder (`w4.gunpowder`) | 63.4% [58.5, 67.9] | **49.0%** [44.1, 53.9] | **52.4%** [47.5, 57.2] | **53.0%** [48.1, 57.8] | 19-25% |

The one- and two-age windows are where VIII falls furthest; they are also where about half the matches go to the Final
Bell (both bases decay the same in Siege, so an untouched base ends at 55% and a small edge in damage decides).

### Which War Path levels use tiers VII to X

Tier = the region's base tier + the level's offset + the difficulty's (Easy −2, Normal 0, Hard +1, Expert +2;
Legendary plays tier X everywhere).

| Tier on Normal | Levels (format) |
|---|---|
| VII | Modern l10 boss (`w4.medieval`); Future l05 lieutenant (`short.industrial`); Future l08 puzzle, l09 spike (`w2.modern`); Cosmic l02-l04, l07 (`w2.future`) |
| VIII | Future l10 boss (`w4.gunpowder`); Cosmic l05 lieutenant (`short.modern`); Cosmic l08 puzzle, l09 spike (`w2.future`) |
| IX | Cosmic l10 boss (`w4.industrial`) |

On Normal no one-age window reaches tier VII (the highest is the Cosmic intro and relief at VI, `w1.cosmic`). On Hard
the Cosmic one-age levels play VII and on Expert VIII, as does the Future one-age window (V → VII); Hard and Expert
also lift the levels above into VIII-X; Legendary puts X into every window, one-age ones included. So on Normal the
reversal sits in the two-age windows of Future and Cosmic (VII → VIII is 38.6% in `w2.modern`) and at the bosses; on
Hard and Expert it reaches the one-age windows too.

## 2. What costs the higher tier its games

`tools/topTiers/ablate.ts`: the higher tier plays with ONE column of the lower tier's row (its copy of the row; the
brain reads it live), on the same seeds as the plain pair, and the difference is paired per seed. Arms with 0.0 never
changed a single result.

**VIII v VII, Medieval window** (seeds 7000-7199 × 2, 400 matches an arm; plain pair 31.6% [27.3, 36.3]):

| VIII with VII's value for | VIII wins | Paired change [95%] |
|---|---|---|
| **`baseTurrets` 2 → 1** | **50.8%** [45.9, 55.6] | **+19.1** [+13.8, +24.4] |
| `goldFloat` 107 → 120 | 35.6% | +4.0 [−0.4, +8.4] |
| `powerAimErrorLu` 40 → 50 | 33.3% | +1.6 [−1.1, +4.4] |
| `evolveDelayTicks`, `maxActionsPer10s`, `decisionTicks`, `mistakeBp` | 30.4-31.6% | −1.3 to 0.0 |
| `powerRoiBp` 16000 → 15000 | 29.1% | −2.5 [−4.6, −0.4] |
| `snapshotDelayTicks` 9 → 10 | 26.5% | −5.1 [−10.6, +0.4] |

**IX v VIII** (same seeds; plain 54.9%): every column within ±3.4 points, none outside its noise. **X v IX** (plain
49.8%): every column within ±2.5; `predictsNextAge`, `counterTiming`, `powerAnyWhenLowBase`, `maxActionsPer10s` and
`evolveDelayTicks` exactly 0.0. **VII v VI, Future window** (100 seeds × 2, 200 an arm; plain 45.0%): none of VII's 23
differing columns explains it alone (largest: `researchGapTicks` +5.5 [−2.2, +13.2], `goldFloat` +2.8, `powerAimErrorLu`
+2.8; twelve columns exactly 0.0). This one stays open: it may need two columns together or a larger run.

**By hand.** Seed 7001, VIII (side 0) v VII, Medieval: VIII builds two turrets (the first at 58 s) and buys a mount,
trains 36 troops against VII's 40 and loses its base at 5:36. With one turret on the same seed it trains 53, still
loses (5:56), closer. Seed 7002: the plain pair ends level at the Final Bell (55% / 55%, draw); with one turret VIII
trains 42 against 45, VII builds the second turret and a mount this time, and VIII wins at the Bell with 55% to 6.8%.
Against VI (seed 7001): VIII with two turrets and a mount loses at the Bell 30.3% to 55%; with one turret it wins
55% to 42.7%. The pattern in each: the second turret and its mount are gold not spent on troops in a short war, and
the side that spends them loses the lane.

**The fixes measured on the whole ladder** (`strength --tiers 7,8,9,10 --matches 0 --pairs 400 --formats
standard,w1.medieval`, 2,400 matches each):

| Rule | VIII v VII Std / Med | IX v VIII Std / Med | X v IX Std / Med |
|---|---|---|---|
| none (today) | 50.8% / 30.8% | 53.1% / 48.9% | 53.8% / 52.4% |
| `step-4a` (VIII one turret, IX and X two) | 53.9% / 48.4% | 56.3% / **30.6%** | 53.8% / 52.4% |
| `ab-no-turret2` (every tier one base turret) | 53.9% / 48.4% | 54.5% / 53.3% | 50.8% / 53.9% |

## 3. Causes and proposals, the smallest first

| # | Cause | Evidence | Proposal |
|---|---|---|---|
| 1 | VIII-X build a second base turret on spare gold (`baseTurrets: 2` from 800), which buys a mount and costs troops in a short war | +19.1 points for VIII v VII with one; `step-4a` moves the hole to IX v VIII (30.6%) | Give every tier at most one *spare-gold* base turret (the `ab-no-turret2` row: one line in `tierParams`, `t >= 800 ? 2` → 1). The brain can still build a second turret by its other rules (VII, with one spare-gold turret, built two on seed 7002); which rule that was is not traced here. No pair under 48% in the two formats measured. |
| 2 | Tiers VIII-X differ from VII only in reaction, mistakes, action cap, power aim and gold float, and these do not turn into wins | every such column within noise on VIII v VII, IX v VIII, X v IX | Give VIII-X real play of their own (part 2, after AI-3): for instance step 4b's reads (phase C), or VII's later-game columns moved up a tier so VIII has something VII lacks. Not a handicap: nothing here touches gold, speed or sight. |
| 3 | X's columns (`predictsNextAge`, `counterTiming`, `powerAnyWhenLowBase`) never fire in a window | exactly 0.0 of 400 each in the Medieval window | Part of 2: X needs a column that acts in a one-age window (Legendary plays X in every window). |
| 4 | VII loses to VI in the one-age Future window (40.8%) | no single column explains it (n 100 an arm) | Open: a two-column ablation or a larger run first, before any change. |

What proposal 1 would move (for part 2): `tierParams` feeds every bot at tier VIII and up, so live War Path levels at
VIII-X, the Ladder's top tiers, the Daily and the goldens that play those tiers would change, and replays of such
matches would no longer replay (a new golden or a switch, as part 2 decides). Tiers 0-VII are untouched by it.

## Runs

| Run | Matches | Wall |
|---|---|---|
| Adjacent pairs VI-X, six formats | 9,600 | 693 s (3 workers) |
| Ablation VIII v VII, IX v VIII, X v IX (Medieval), VII v VI (Future), four processes in parallel | 4,000 + 3,600 + 4,800 + 4,800 | 417 / 389 / 529 / 444 s |
| `step-4a` and `ab-no-turret2` ladders (two processes in parallel) | 2 × 2,400 | about 15 min |

Outputs stay in `reports/tt/` (ignored by git).


## Part 2a (2027-01-02): one base turret on spare gold at every tier

Branch `depth-b-recheck` started again from `origin/main-ipy06f` 7c1a0b29 (AI-3, DROP2-BOTS and the Sally Port fix
merged). **The change, live:** `src/ai/tiers.ts` `baseTurrets: t >= CRAFT_FROM * 100 ? 1 : 0` (was 2 from tier VIII).
Tiers 0-VII are unchanged (VI and VII already had 1, 0-V 0). `step-4a`'s turret part and `ab-no-turret2` now change
nothing; their tests say so. "Before" is a worktree at 7c1a0b29, "after" this branch, on the same seeds.

### Which rule gave tier VII a second turret on seed 7002

`tools/topTiers/turretTrace.ts --lo 7 --hi 8 --hi-base 1 --format w1.medieval --seeds 7002` (VII on side 1):

| Time | Action | Turret pressure | Turrets up |
|---|---|---|---|
| 0:35 | builds a Crossbow Nest (its one spare-gold turret) | 0 | 0 |
| 3:56 | buys a second mount | 3,750 bp | 1 |
| 5:10 | builds a Pitch Cauldron on it | 1,250 bp | 1 |

The mount comes from the **pressure rule** (`wantTurret`, `brain.ts`: turrets wanted by age and the General's turret
weight, scored when the base's turret pressure is 2,500 bp or more), not from `baseTurrets`; the turret then fills the
empty mount. It is a defence against a wave at the base, and rare: over 40 seeds (7000-7039) VII built 44 turrets, 40
of them its first, 4 onto a base that had one (2 under pressure ≥ 2,500, 2 below, which are fills of a mount bought
under pressure), and bought 8 mounts. **It should stay:** it is what a player does when the base is hit, and it is not
the spare-gold spend that cost VIII its games. 2a does not touch it.

### The ladder VI-X, before and after (400 matches a pair, fresh seeds 35001-35200, both sides)

`strength --mode full --tiers 6,7,8,9,10 --matches 0 --pairs 400 --formats standard,short,w1.medieval,w2.modern,w2.future
--seed 30001` (8,000 matches an arm, 0 crashed). Higher tier's win rate; bold under 48%:

| Format | VII v VI | VIII v VII before → after | IX v VIII before → after | X v IX before → after |
|---|---|---|---|---|
| Standard | 67.6% (unchanged) | **47.3%** → **46.0%** [41.2, 50.9] | 55.0% → 52.5% | 54.3% → 54.0% |
| Short | 53.9% (unchanged) | **46.3%** → 49.6% | 54.4% → **46.5%** [41.7, 51.4] | 55.8% → 48.8% |
| `w1.medieval` | 66.1% (unchanged) | **30.8%** → 48.1% | 52.8% → 51.3% | 48.9% → 51.8% |
| `w2.modern` | 56.5% (unchanged) | **43.4%** → 54.5% | 53.8% → 49.8% | 54.4% → 55.5% |
| `w2.future` | **44.9%** (unchanged) | **32.8%** → 49.1% | **45.3%** → 52.5% | **44.9%** → **42.3%** [37.5, 47.1] |

- The two deep holes are gone: VIII v VII rises by 17.3 points in the Medieval window and 16.3 in the Future one, and
  the lowest upper cell rises from 30.8% to 42.3%. Cells under 48% fall from 7 to 3 (of the 15 upper cells).
- **The target "nothing under 48%" is not met.** Three cells stay under it: VIII v VII Standard 46.0% (before 47.3%,
  inside noise of 50%), IX v VIII Short 46.5% (before 54.4%: IX and VIII now both build one turret, so the pair
  shows how little IX's faster numbers buy) and X v IX in the two-age Future window 42.3% (before 44.9%, the one cell
  under 48% on both sides of its interval). VII v VI in `w2.future` (44.9%) is 2b's, untouched here.
- What this shows is part 1's cause 2: without the turret the upper ladder is flat around 50%. 2a removes the
  reversal; only 2b's reads can make VIII-X climb.

### The turtle and cover rows (`exploits`, tiers VIII and X, 400 matches a proxy and format)

`exploits --mode full --tier 8|10 --proxies <the 8 turtles>,cover_ball,balanced --formats short,standard --no-a18
--no-power-rows --no-lane` (default seeds, 8,000 matches a run, 0 crashed). Proxy win rate, before → after:

| Proxy | VIII Short | VIII Standard | X Short | X Standard |
|---|---|---|---|---|
| The eight turtles (turret, tech, fall-back, home, long range, siege, turret rank, keep) | 0.0% → 0.0% | 0.0% → 0.0% | 0.0% → 0.0% | 0.0% → 0.0% |
| `cover_ball` | 52.5% → 47.8% | 52.5% → 51.8% | 71.3% → **56.9%** | 53.0% → 51.0% |
| `balanced` | 3.5% → 3.5% | 3.0% → 4.3% (+1.3) | 2.5% → 1.9% | 1.3% → 3.6% (+2.3) |

No row is worse for the bot by more than 3 points (the largest is `balanced` at X Standard, +2.3, at 1-4%). The cover
ball gets harder to win with, most at X in Short (−14.4 points): the gold of the second turret, out of the ball's
reach, goes into the army. The Final Bell shares fall or stay (cover ball 7-8% → 3-5% in Short).

### Ten War Path levels at VIII-X (`tools/topTiers/warPath.ts`, 120 matches a cell, seeds 61000-61599)

Every Normal level whose General plays VIII or IX, and the same five on Hard (one tier up). Stand-ins on the
new-player plan at the level's bot level: a tier V bot (Echo) and the two-rule script (`steady_ctrbank`). Modifiers
and a boss's extra HP and turret are not played. Stand-in win rate, before → after:

| Level (format) | General (tier) | Tier V stand-in | Two-rule stand-in |
|---|---|---|---|
| Future l10 boss (`w4.gunpowder`), Normal | Tempest (VIII) | 34.2% → 35.0% | 25.8% → 30.8% |
| Cosmic l05 lieutenant (`short.modern`), Normal | Tempest (VIII) | 70.8% → 61.7% | 42.5% → 39.2% |
| Cosmic l08 puzzle (`w2.future`), Normal | Twins (VIII) | 60.8% → **43.8%** | 33.8% → **17.1%** |
| Cosmic l09 spike (`w2.future`), Normal | Tempest (VIII) | 76.3% → 66.7% | 35.4% → 27.1% |
| Cosmic l10 boss (`w4.industrial`), Normal | Warden (IX) | 76.3% → 67.5% | 19.2% → 21.7% |
| Future l10 boss, Hard | Tempest (IX) | 35.0% → 35.8% | 15.0% → 27.5% |
| Cosmic l05, Hard | Tempest (IX) | 64.2% → 60.0% | 36.7% → 34.2% |
| Cosmic l08, Hard | Twins (IX) | 59.2% → 53.3% | 28.3% → 20.4% |
| Cosmic l09, Hard | Tempest (IX) | 73.3% → 67.1% | 28.3% → 23.3% |
| Cosmic l10, Hard | Warden (X) | 65.8% → 62.5% | 17.5% → 29.2% |

Intervals are about ±9 points a cell. Against the tier V stand-in eight of ten levels get harder (by 3-17 points; the
largest is the Cosmic puzzle, the Twins in the two-age Future window) and two stay level. Against the two-rule script
the picture is mixed: five levels get harder by 3-17 points (Cosmic l05 Normal, l08 and l09 on both difficulties),
the Future boss (Normal +5.0, Hard +12.5) and the Cosmic boss on Hard (+11.7) get easier (the two-rule script banks
and counters; a General with one turret less is easier for it to break). The
sawtooth's roles against these stand-ins are not A18.7.2's bands (the stand-ins are not the player the bands describe),
so the rows read as the change, not as a verdict on the bands.

### What it does to replays, goldens and players

- **Stored replays:** unchanged. A replay stores the commands both sides gave (`ReplayDoc.commands`) and
  re-simulates them; the sim, `SIM_VERSION` (10.1.0) and the content hash are untouched, so every stored replay plays
  as before, including ones with a tier VIII-X bot.
- **Goldens:** `src/sim`'s goldens pass unchanged (they play recorded commands). The AI's recorded bot-vs-bot
  matches move where a tier VIII-X bot reached a second spare-gold turret, as an intended live change, re-recorded
  with the old values in comments: `signatures.live.test.ts` 5 of 12 fixed cases and fuzz cases 1, 3 and 4 (winners
  change in five: `short warden X vs echo V` now tier X, fuzz 1 now tier IX over VIII, `short rook VIII vs tempest VIII`
  between equals, and `w2.stone tempest IX vs ledger VI` and fuzz 3, X v VI, which the lower tier now wins);
  `signatures3.identity.test.ts` 3 of 7 (same winners).
- **How a player meets it:** an opponent at tier VIII, IX or X keeps one turret at its base instead of two and puts
  that gold into troops. On the War Path that is Normal's Future boss and Cosmic l05, l08, l09 and l10, more levels
  on Hard and Expert, and every level on Legendary; on the Ladder the top tiers; and any Daily or Skirmish opponent set to VIII-X. The player sees one turret fewer and a larger army, and most of these levels play a little harder
  (the table above).

- **The Daily leaderboard's game version:** `BOARD_RULES_VERSION` goes from 2 to 3 (`src/meta/board.ts`), as its
  pin test demands: two of the six pinned board runs play against a tier VIII-X opponent and score differently (382 →
  429 and 22 → 0 points), the setups do not move. Runs now name `ae96420f.10.1.0.b3`; a tab still open on b2 plays
  b2's rules, as the version exists for. The board server (`server/`) is local only, not deployed, so nothing needs
  redeploying.

### Checks

Typecheck, lint, the whole vitest suite (652 files, 12,460 tests; the one failure was the board pin above, fixed by
the version raise and rerun with `src/meta` and the board test: 45 files, 513 tests) and `npm run build`. Before the
re-recording, `npx vitest run src/ai src/sim tests/integrity` showed exactly the 9 recorded-match tests above failing
and nothing else.

After merging main-ipy06f (scripted.ts, two tests, one CSS file): typecheck and `npx vitest run src/ai src/meta` with the board
and teach-lesson tests (83 files, 968 tests) pass.

READY FOR REVIEW a6637bd28ec69ab4b7288a7f5842ce17326d1a6a

## Part 2b (2027-01-02): reads of their own for VIII-X — none of the buildable candidates passes

On top of 2a (b7ff9b3e), main-ipy06f merged. `tools/topTiers/reads.ts`: tier VII (Echo) with one experiment rule
against plain tier VII, same plan and card level 7, every seed twice with the sides swapped (the plain mirror is 50%),
400 matches a format in Standard, `w1.medieval` and `w2.future`, 0 crashed. The bar: +5 points or more somewhere, no
worse than −2 anywhere. Each run takes about 75 s with 3 workers.

| Read (rule) | Seeds | Standard | `w1.medieval` | `w2.future` | Verdict |
|---|---|---|---|---|---|
| Age window (`age-window`, exists) | 81000-81199 | 56.3% [51.4, 61.0] (+6.3) | 50.0% (0.0) | 48.5% (−1.5) | passes on these seeds |
| Age window, second fresh set | 82000-82199 | 45.4% [40.6, 50.3] (**−4.6**) | 50.0% (0.0) | 49.4% (−0.6) | fails |
| Age window, both sets pooled (800 a format) | | 50.9% [47.4, 54.3] | 50.0% | 49.0% | **fails** |
| One strong wave (`strong-wave`, new: a new wave waits for 1.40× the push gate instead of 1.15×) | 81000-81199 | 48.8% (−1.3) | 51.1% (+1.1) | 49.3% (−0.8) | fails |
| The same at 1.70× | 81000-81199 | 51.3% (+1.3) | 52.6% (+2.6) | 48.4% (−1.6) | fails |
| Muster read (`muster-read`, new: a foe holding every troop on its own half is hit at army parity) | 81000-81199 | 40.4% (**−9.6**) | 48.0% (−2.0) | 49.0% (−1.0) | fails |

- **The age window** looked like a pass on the first 400 and reversed on a second fresh 400; pooled it is +0.9
  points in Standard. I checked the second set because the first result sat just over the bar with an interval of ±5;
  a read that lands on players should not rest on one draw. In the one-age window it changes exactly nothing (50.0%
  on both sets: there is no age to be ahead in), which also shows the experiment kit itself is neutral.
- **One strong wave** moves nothing at either margin: the wave commit already waits for a margin and keeps going
  until the wave has lost half its value, so a wider start margin only delays the same wave.
- **The muster read**, as a general "hit the gathering army" rule, attacks into the foe's turrets at parity and loses
  9.6 points in Standard.
- **The caught read and the Legendary muster read cannot be built yet.** Both answer sim rules of item 58 that are not
  in the game: change 8 (a power on troops that are charging or aiming deals ×1.5, `committedBp`) and change 9 (a
  fallen Legendary musters for 30 s). Neither exists in `src/sim` or the content, and on live content the observation
  carries no aim or charge state to read (`charging` is a signature field). Without the payoff a "caught" cast is an
  ordinary cast.

**So 2b stops here without a read to send in.** Proposals, the smallest first:
1. Build change 8's sim rule (caught ×1.5, judged at the cast) behind a switch, then the caught read on top: it is the
   one candidate the design gives a payoff that faster numbers cannot buy, and it works in a one-age window (what X
   needs for Legendary).
2. If the sim rule is not wanted now: look for reads in what VII already does badly rather than new terms; part 1's
   by-hand matches point at gold timing in short wars (the second turret was one case). A trace of VII v VII losses
   by cause (where the gold went, which wave lost the lane) would name the next candidate.
3. The age window stays an experiment rule: it is neutral over 800 matches a format.

**What a player sees:** nothing; no rule here is on in the game. The three rules (`age-window`, `strong-wave`,
`muster-read`) are experiment rules in `AI_RULES`, off everywhere, live-neutral (the live and identity recordings
pass unchanged). `strong-wave` and `muster-read` can be deleted if the orchestrator prefers; they are kept so the rows
above can be rerun.

Checks: typecheck, eslint on the changed files, and `npx vitest run` on `rules`, `brain` and the live recordings
(99 tests).

READY FOR REVIEW 8b2aed4a167dcc532a010aa4addb4ddd22243317
