# A27-CONFIRM-B: the eight "look real" cards at full size

**Kort på dansk (til ejeren):** Af de otte kort, der så ud til at flytte sig meget i A2.7's lille måling, holder kun ét
op ved den store måling: Mammoth Matriarch vinder reelt oftere med den nye regel (cirka +5 point, før 40 %, nu 45 %).
Elk Chieftain flytter sig måske lidt (+3 point), men det er på grænsen af støj. De andre seks flytter sig under 2 point
og ligger inden for støjen. Ingen af de tre kort, der i den lille måling gik fra "bestået" til "dumpet", skyldes
reglen: ved fuld størrelse dumper de på både før og efter. Du skal ikke gøre noget.

Question: are the eight per-card moves larger than 6.4 points in the A2.7 balance smoke
(`docs/reports/cloud-a2-7-retarget.md`, the "look real" table) real or noise? Nothing in the game was changed or retuned.

- **Base** = merge-base of `origin/a2-7-retarget` and `origin/main-ipy06f`: `01189a3` (content hash `7261ed9b`).
- **After** = head of `origin/a2-7-retarget`: `4dcab79` (content hash `ae96420f`, `battle.reachRetarget` 1).
- Both hashes match the report's live row (7261ed9b → ae96420f).

## Setup and exact commands

Same configuration as the smoke (tier V Balanced bots on both sides, every card L7, 5-troop baseline plan, each card's
Standard window, seed 1, each seed played twice with the test plan once on each side). Only the sample was raised:
1,000 seeds per card (2,000 matches), the tool's full-mode count, judged against the full-mode ±3-point bar.

```sh
git worktree add --detach ../wt/base  01189a3
git worktree add --detach ../wt/after origin/a2-7-retarget     # 4dcab79
(cd ../wt/base && npm ci); (cd ../wt/after && npm ci)
CARDS=mammoth_matriarch,squire_pair,antimatter_rifler,greatsword_knight,charybdis,elk_chieftain,rhodian_slingers,discus_thrower
# run concurrently, 2 workers each (4 cores); about 47 min each
(cd ../wt/base  && npx tsx ../wt/driver/cardrows.mts ../wt/base  base.json  $CARDS 1000 1 2)
(cd ../wt/after && npx tsx ../wt/driver/cardrows.mts ../wt/after after.json $CARDS 1000 1 2)
python3 -I ../wt/driver/analyse.py base.json after.json compare.json
```

`balance.ts` reports each card's win rate and the delta's interval, but not the per-seed scores, which a paired
base-vs-after interval needs. So `cardrows.mts` (a scratch driver outside the repository; copy in
`a27-confirm/cardrows.mts.txt`) calls the tool's own library: `balanceDefaults('full')`, `selectTests`, `balanceJobs`,
`runJobs`, `playedResults`, `pairScores` and `pairedDelta`, with the mirror and scenarios off, and also writes the
per-seed pair scores. It is equivalent to

```sh
npx tsx tools/sim-cli.ts balance --mode full --cards $CARDS --no-mirror --no-scenarios --no-gate
```

Checks that it is the same measurement:

- On a 16-match run of two cards (squire_pair, charybdis) the driver and that CLI command gave identical win rates,
  deltas and intervals to the last digit; the driver also asserts its per-seed scores equal `pairScores`.
- Card seeds are `seed + k` whatever the card list, so the smoke's 200 seeds are seeds 1-200 of this run. Re-reading
  only those seeds reproduces the report's smoke win rates exactly for all 16 base and after values
  (e.g. mammoth_matriarch 36.4 → 47.5, discus_thrower 50.9 → 57.4).
- 0 crashed matches on either side; bots from `src/ai`.

## Results

Win rate is the tested card's plan against the baseline plan. The tool's verdict passes when the 95% interval of the
delta (win rate − 50) lies within ±3 points. "Diff" is after − base, paired by seed (1,000 seed pairs), with its 95%
interval. "Fresh" is the same difference on seeds 201-1,000 only, which exclude the smoke seeds that picked these eight
cards, so it is free of that selection bias.

| Card | Smoke win % (report, 400 matches) base → after | Full base win % (delta [95% CI], verdict) | Full after win % (delta [95% CI], verdict) | Diff after − base, 2,000 matches a side | Diff, fresh seeds 201-1,000 |
|---|---|---|---|---|---|
| mammoth_matriarch | 36.4 → 47.5 | 40.4 (-9.6 [-11.8, -7.5], fail) | 45.2 (-4.8 [-7.0, -2.6], fail) | **+4.9 [+2.0, +7.7]** | +3.3 [+0.1, +6.4] |
| squire_pair | 44.5 → 52.3 | 47.3 (-2.7 [-4.6, -0.7], fail) | 47.6 (-2.4 [-4.3, -0.4], fail) | +0.3 [-2.4, +3.1] | -1.5 [-4.6, +1.5] |
| antimatter_rifler | 54.0 → 46.8 | 50.8 (+0.8 [-0.7, +2.4], pass) | 50.9 (+0.9 [-0.6, +2.4], pass) | +0.1 [-1.9, +2.0] | +1.9 [-0.3, +4.0] |
| greatsword_knight | 55.0 → 47.9 | 50.2 (+0.2 [-1.7, +2.2], pass) | 50.5 (+0.5 [-1.5, +2.5], pass) | +0.2 [-2.5, +3.0] | +2.1 [-1.0, +5.2] |
| charybdis | 48.5 → 55.5 | 51.2 (+1.2 [-0.8, +3.3], fail) | 51.5 (+1.5 [-0.6, +3.5], fail) | +0.2 [-2.6, +3.1] | -1.5 [-4.7, +1.7] |
| elk_chieftain | 41.9 → 48.6 | 43.8 (-6.2 [-8.4, -4.1], fail) | 46.9 (-3.1 [-5.2, -0.9], fail) | **+3.2 [+0.3, +6.1]** | +2.3 [-1.0, +5.5] |
| rhodian_slingers | 49.5 → 56.0 | 51.7 (+1.7 [-0.2, +3.7], fail) | 53.3 (+3.3 [+1.3, +5.3], fail) | +1.6 [-1.2, +4.4] | +0.4 [-2.7, +3.4] |
| discus_thrower | 50.9 → 57.4 | 52.3 (+2.3 [+0.3, +4.3], fail) | 53.0 (+3.0 [+0.9, +5.0], fail) | +0.7 [-2.1, +3.4] | -0.8 [-3.8, +2.3] |

Bar for every row: the delta's 95% interval within ±3 points (full size; the smoke's bar was ±6).

One-line readings:

- **mammoth_matriarch:** real move, smaller than the smoke said: about +5 points (fresh seeds +3.3), toward 50. It
  survives a correction for testing eight cards (z ≈ 3.4). Still fails the bar after, by less.
- **squire_pair:** inside noise (+0.3). Fails narrowly on both base and after.
- **antimatter_rifler:** inside noise (+0.1). Passes on both.
- **greatsword_knight:** inside noise (+0.2). Passes on both.
- **charybdis:** inside noise (+0.2). The smoke's pass → fail is not the rule: at full size it fails narrowly (upper
  end 3.3 and 3.5) on both base and after.
- **elk_chieftain:** borderline: +3.2 with an interval just clear of 0, but z ≈ 2.2 does not survive the
  eight-card correction and the fresh seeds include 0. Probably a small real improvement toward 50; not proven. Fails
  the bar on both.
- **rhodian_slingers:** inside noise (+1.6). The smoke's pass → fail is not the rule: it fails on base too (upper end
  3.7).
- **discus_thrower:** inside noise (+0.7). Same as rhodian_slingers: fails on base too (lower end above 0, upper 4.3).

Paired and unpaired intervals are almost the same (seed correlation between base and after 0.02-0.20), so pairing
by seed buys little here; the unpaired intervals are in `a27-confirm/cards-compare.json`.

## Summary

At 2,000 matches a card, one of the eight moves holds up: **mammoth_matriarch** gains about 5 win-rate points with the
rule (40.4% → 45.2%), a real move that brings an underpowered card closer to 50 rather than pushing a card out of line.
**elk_chieftain** may gain about 3 points in the same direction, but that is at the edge of noise. The other six moves
(squire_pair, antimatter_rifler, greatsword_knight, charybdis, rhodian_slingers, discus_thrower) are under 2 points
and inside noise; the smoke's 6.5-7.8-point swings were sampling noise amplified by picking the largest movers.

None of the three smoke verdict flips from pass to fail (charybdis, rhodian_slingers, discus_thrower) is caused by the
rule: at full size each fails the ±3 bar on base as well as after. No card crosses the bar because of A2.7. The two
cards that move both move toward balance (stone-age troops, which fits the rule unblocking melee that used to stand
idle).

Raw outputs in `docs/reports/a27-confirm/`: `cards-base.json` and `cards-after.json` (per-card win rate, delta and the
1,000 per-seed pair scores), `cards-compare.json` (all windows: smoke seeds, full, fresh seeds, paired and unpaired),
and the two scratch scripts as `.txt`.
