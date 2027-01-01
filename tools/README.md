# Headless tools (DESIGN B12)

Node tools that play the real simulation without a browser. They run with `tsx`:

```sh
npx tsx tools/sim-cli.ts help
```

| Command | Does | Targets |
|---|---|---|
| `balance [--mode smoke\|full]` | Balanced mirror in Full, Standard and Short War (length and window per format, Final Bell ≤ 10% Short / ≤ 5% Full, Standard reported, evolves, first-mover, first clash 0:11-0:16, contact between the turret covers), then mirrored-seed matches of every non-baseline card's test plan vs the baseline plan (tier V Balanced, L7), plus the base time-to-kill and power-damage scenarios. Power rework: per format the power share of gold (8-16%) and of enemy value killed (5-12%), the per-cast army share (p50 ≤ 40% of an army worth ≥ 750), the largest cast (p99 ≤ 350), casts per age (median 1.5-3.5), value per gold, the static family budgets (`powerBudget`), and situational setups for Flak (vs an air Epic plan) and Suppress (vs `turret_turtle`). `--deck 7` (A18.9 seven troops, 2026-10-07) fills the baseline's two empty troop slots with the age's next Commons (then Rares, Epics; never a Legendary) so the mirror and the card tests play full decks; the default `--deck 5` is the A2.14 baseline | A2.14, A16.5, A17.14, A2.9.12 |
| `exploits [--mode smoke\|full] [--formats short,full]` | The scripted exploit proxies (`proxies.ts`: the eight B12 ones plus random spam and mono Heavy spam, and the H6 Long range pair `mono_longrange` (mono ≤ 35%) and `longrange_turtle` (the turtle band; both built 2026-10-07); `mono_ranged` and `mono_antiair` on request) vs the tier VII Balanced bot at L7, in Short and Full War, with the Final Bell share per row. Gates: cheapest spam ≤ 20%, random spam ≤ 15%, mono ≤ 35%, turtle 35-45% and ≤ 50% at the Bell, others ≤ 55% | A2.14, A16.5 |
| `exploits` power rows (power rework, A2.9.12) | Also plays the power proxies: `power_hoarder` (holds both slots for a big clump; ≤ 40%, ≤ 20% at the Bell), `home_turtle` (turtles behind its Home power; turtle band), `power_spam`, `drop_spam`, `runner_reach` (≤ 45%), and the paired rows `no_power` vs a Balanced player (loses 60-80%), `bait_wave` minus `plain_wave` vs `power_hoarder` (+5 to +20 points) and vs tiers V and VII (reported), and `gate_sniper` (reported). `--no-power-rows` skips the paired rows | A2.9.12 |
| `exploits` per-age lane gate (Heavy counter review, 2026-09-30) | In every one-age window `w1.<age>`: `mono_heavy` wins ≤ 35% vs tier VII and `mono_antiheavy` wins ≥ 70% vs `mono_heavy` (40 matches per row and age in smoke, 80 in full). The aggregate rows and the counter-matrix duels passed while Industrial failed on the lane, so the lane is gated per age. `--no-lane` skips it, `--lane-matches N` sizes it | A2.6, A7.2 |
| `strength [--mode smoke\|full] [--tiers 2,4,6,8,10] [--proxies a,b] [--pairs N] [--ai-rules a,b]` | AI tiers vs the human-like scripted strategies (cheapest spam, a few soldiers then evolve, balanced, turtle, rush, and the skilled Save-and-counter) in Short, Standard and Full War, plus adjacent tiers head to head. Gates: tiers VIII+ beat every simple strategy ≥ 80%, tier II loses to Save-and-counter, the mean rises with every tier, the higher tier of each pair wins ≥ 60%. `--ai-rules` puts AI rules on every bot seat (item 15 4d: `first-cut-off` for the rows without the First Cut hints). | owner feedback 2026-09-28 |
| `rating [--mode smoke\|full] [--levels 3,5,8] [--offsets 1,2] [--pair-tiers 0,...,10] [--level-points N]` | Items 1 and 9, P0 (design `docs/design-history/item9-item1-ranks-and-rating.md` 7.1): the card-level edge (tier V Balanced against itself, one side +1/+2 levels, at each base level; a maximum-likelihood Elo edge per level with a profile 95% interval), adjacent AI tiers head to head at L7 (points per tier, refitted anchors), and the level-fair rating model (model players of fixed strength through the 6.4 rules), then the design's fallbacks in order on the measured data. Gates: the edge's interval within ±30%, tiers ordered at 60-140 points each, the model within ±40 of its strength at 60 ± 3% wins  Item 58 phase B: `--ai-rules depth-b,...` puts AI rules on every bot seat, `--patch` measures a content change (change 5), and the gated `phase B` fallback rows play `src/meta/levelStep.ts`'s choice (±2 levels, `--lift-cost 30`) with and without K 48 while settling | item 1 P0, item 58 |
| `arms --rows SK7,SK8,... [--wp-seeds N] [--a-rules a,b] [--b-rules a,b] [--a-patch f.json] [--b-patch f.json] [--sk7-tiers 0,...,8]` | Item 58 phase B (`docs/reports/cloud-depth-b.md`): the same skill-board cells and seeds under two arms, each with its own AI rules and content patch, with each arm's rate and the paired difference B − A per seed (95% interval). `--wp-seeds N` adds War Path role rows (the new-player stand-in against each level's General at its Normal tier, `--wp-regions` to narrow) against A18.7.2's role bands. Also the SK8 paired script (`--rows SK8 --b-patch tools/patches/item58-change1.json`). Reported, not gated | item 58 |
| `economy [--formats mixed\|short,full,...] [--plan-days 548]` | 365-day engaged-player model through the meta rules (7 ladder matches a day at 60%, each claiming a ready Sundial Capsule; a casual 3-match player reported; road, quests claimed through the meta package's `claimQuest`). The Amber gate (2026-10-07): at the end of each day, the Amber every copy-ready upgrade would cost; gates the share of Amber-blocked days, the day-7 backlog, the first War Plan's day-7 level, the whole collection at about 3.5 years (projected past the run from the last 60 days of income) and Amber finishing at least 30 days after the copies. The years-long curve (2026-10-07) adds a War-Plan-only player (levels only its War Plan, 548 days; `--plan-days N`, 0 skips): Amber-blocked on at least 75% of days 10-364, an upgrade to L10 at least 3 days of income, no upgrade above 14 days, the whole War Plan at L10 in 12-18 months; its casual twin is reported. Dust (2026-10-07, spare copies turn into Dust at reveal): about 470 a day in days 11-120 (± 20%, gated), the run's total reported. Service ranks (item 9): the day each army starts for the engaged and casual player from their counting wins a day, against design 6.2's table (± 20%) and the P0 go/no-go rows. `--formats mixed` cycles 3 Short, 2 Standard, 1 Long and 1 No clock a day | A6.9 |
| `drops [--mode smoke\|full]` | Capsule openings through the meta rules: bag totals, chi-square of the published odds, pity boundaries | A6.4, A6.5, C4.5 |
| `replay-verify <file\|dir>...` | Re-simulates replays and compares hashes (the golden replays live in `src/sim/test/golden`) | B3 |
| `csv export\|import [--dry-run]` | Unit, turret and power numbers as CSV in `reports/csv/`; import writes changed numbers back into `src/content/raw` | B4 |
| `match [--p0 bot:echo:5] [--p1 proxy:turret_turtle] [--replay out.json]` | One match with a printed summary, for debugging | - |
| `tools/counters.ts` (WP1) | Regenerates the counter matrix (`--signatures n`: a drop's own matrix, `generated/counters.sig<n>.json`) | B4 |
| `gates --signatures n [--no-scenarios] [--seeds N]` | The signature gate table of a drop (DESIGN A18.17.14 G1-G10) in `reports/sig<n>/gates.md`: G2 (named counters ≥ 60 in the drop's matrix, else the family's lane scenario: raider vs blocker, cover vs arcs, artillery vs leap, aim vs shove, testudo vs bolts and melee, the Square vs a charge), G3 (two answers), G4 (no counter twins, r ≥ 0.92), one signature per card per age and G8's Heavy vs Infantry from the matrix now; every other gate from the drop's reports under `reports/sig<n>/` (any depth, the newest wins) | A18.17.14 |
| `formations --signatures n [--mode smoke\|full] [--formations a,b] [--ages a,b]` | G6: each formation's member cards in their one-age window with the formation on and off on paired seeds (`MatchJob.variant`), and each named breaker's lane scenario | A18.17.14 G6 |
| `cutbait --signatures 2 --shogun [--matches 200]` | Item 15 4.8's bait train firing rows: the Balanced brain on the deck-7 baseline with `first-cut-bait` off and on, tiers V and VII, against mono_draw, random_spam, draw_hold and balanced in w1.shogun; the proxy's win rate, the bait episodes a match and how they ended. Reported; the bar is judged after the A2.7 fix | item 15 4.8 |
| `sigrows --signatures n` | The new-player raid report (A18.17.12: Short Wars vs tiers II-IV, War Path Stone and Bronze levels) and G8's Heavy share of winning armies | A18.17.12, G8 |
| `bench --signatures n [--runs N] [--rounds N] [--in-process]` | G9's headless part: a worst-case Full War on live and drop content, timed replays in rotating rounds, each battle in its own worker thread so no content's JIT state times another's; gates the time per unit-tick (through `S/bin/quiet.sh`) | A18.17.14 G9 |

- **Reports.** Every command writes `reports/<tool>.md` (read this) and `reports/<tool>.json`
  (`--out <dir>` to change). `balance` also writes `reports/balance-cards.csv`. `reports/` is git-ignored.
- **Gate.** A command exits 1 when a DESIGN target fails, 0 otherwise (`--no-gate` always exits 0).
  Statistical checks (medians, rates, CIs, evolve and Future times) need at least 30 samples to pass,
  so quick debug runs never look green. Unknown flags are refused, so a typo never starts a
  default-sized run.
- **Sizes.** `--mode smoke` is the CI size (400 matches per card, CI within ±6); `--mode full` is the
  A2.14 size (2,000 per card, ±3; about 2-3 hours on 4 cores). `--matches`, `--mirror`, `--cards a,b`
  and `--proxies a,b` narrow a run.
- **Patches.** `--patch file.json` (balance, exploits) deep-merges a JSON object over the compiled content
  for data-only experiments (A16.4 step 1), for example `{"economy":{"siege":{"ropeDecayBpPerSec":100}}}`.
  Workers inherit it through `AGEBORN_PATCH`; the report's `contentHash` ends in `+<file name>` so a patched
  run never passes for the game.
- **Signature drops.** `--signatures <n>` (balance, exploits, strength, forts, lbs, match and the drop commands
  above) plays drop n's content, `contentFor({ signatures: n })`; workers inherit it through `AGEBORN_SIGNATURES`.
  A drop run's report names its drop and content hash and goes to `reports/sig<n>/` unless `--out`; `exploits`
  adds the drops' proxies (A18.17.14 G5) to its default list. Without the flag every tool plays the live content
  exactly as before. The drop's exploit proxies read card roles from content fields (`tools/signatures/roles.ts`).
  `tools/gates/run.sh` plays every gate batch of a drop at smoke or release size and rebuilds the gate table; its
  sizes, run times and the release plan are in `tools/gates/README.md`.
- **Workers.** Matches run on `worker_threads` (`--workers N`, default cores - 1). Results do not depend on
  the worker count.
- **Packages.** The tools use the contracts only. Without `src/ai` a scripted stand-in bot plays (the
  report says so); without `src/meta`, `economy` and `drops` report "skipped".
- **Browsers.** `tests/e2e/determinism.spec.ts` re-simulates the golden replays in each Playwright
  browser and in Node from one Vite bundle and compares every hash (C4.3: Chromium and WebKit).

Library code lives in `tools/lib/` and tests in `tools/test/` (run with `npx vitest run tools`).
