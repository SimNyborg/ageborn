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

Checks: typecheck and eslint on `tools/topTiers`; no `src/**` change in this package.

READY FOR REVIEW 1d0b078d51af95195fc5f765c77f1bcdd9d996ca
