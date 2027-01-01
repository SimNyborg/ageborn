# Drop 2 release run 2 (F2e): the gate table (2026-12-26)

GATES-F2E. Release run 2 is the re-check that closes fix round F2 (PLAN-2 8.2 F2e, 8.8). It measures commit
`42707f3`: SIG-LEAD's round-3 reading (`f2-lead-r3` on `f2-gates` 488579e5). That is round 3's tree with one number
changed: the Iron Mantlet at HP 410 (round 3: 380), on its own matrix `sig2-745cfbe2`. The go file is
`tools/gates/release-run-d2-2.json` on `main-ipy06f`. Drop 2 content is `30643b66`, measured against drop 1
`d20a3fe7`. Round 3 is `docs/signatures/reports/f2r3-gates.md`, with its table in `reports/f2r3/reports/sig2-release/`.
Nothing was retuned for this report.

## The run

- **The shards.** Five cloud shards ran at 4 workers. Each branch is `42707f3` with only `reports/sig2-release` and
  `reports/sig2-release-live` added, and none holds a `FAILED-shard-N.md`:
  - `gates-d2r2-1` ae5bcd41, `-2` 5d969ae3, `-3` eeac49ca, `-4` d6873cf7, `-5` 4ae2eec6;
  - all five were committed 2026-12-26 between 16:15 and 16:33 UTC.
- **The merge** follows `tools/gates/README.md`, "Drop 2 release run 2 (F2e): five machines", on a detached checkout
  of `42707f3`:
  - each shard's two folders were extracted into `reports/d2rel2` (from the five commits above), with no batch output
    edited;
  - then `gates --signatures 2 ... --no-gate` ran with the go file's environment.

  The table is `reports/d2rel2/reports/sig2-release/gates.md`, with its `gates.json`. Both are force-added, as in
  round 3. The batch outputs stay on the five shard branches.
- **All 58 batches are present.** The completeness check prints nothing, and the five expressions cover the 58
  batches of `run.sh list` exactly once.
  - The 49 drop batches play `30643b66` (signatures 2). The 9 reference batches play `d20a3fe7` (signatures 1). The
    bench plays both.
  - 263,480 matches, none crashed. That total is round 3's 206,800, plus the four Short B12 batches and `sigrows`.
  - Every batch round 3 also played kept its match count.

| Batches | Matches each |
|---|---|
| G1: 14 rows | 4,000 (2,000 on drop 2, 2,000 on drop 1) |
| G1P: 6 probes | 4,000; the Carbineer's self probe 2,000 |
| G5: `short`, `standard`, `full`, `short.medieval` | 4,400 (11 rows × 400) |
| G5's live rules (4) | 800 |
| G6 (8) | 4,000; the three forced-row batches (both Wedges, the Phalanx) 8,000 |
| G7 mirrors (3), and their references | 2,000 |
| G7 Standard B12 (`.a`) and A18 and power rows (`.b`), and their references | 10,400 and 4,800 |
| G7 Short B12 (`.a`) and A18 and power rows (`.b`), and their references (new) | 10,400 and 4,800 |
| G7 lane, and its reference | 6,800 |
| G7 camps, and its reference | 4,000 |
| `sigrows` (new) | 26,280 |
| `duels`, `kinds` | fixed scenarios (34 pairs; 4 ages × 5 seeds) |
| `bench` (new) | 3 battles × 9 replays |

**Missing or failed batches: none.** No batch is missing or has a failure file, and no match crashed.

## The table

Values are drop 2's. "Against drop 1" is the paired drop 2 − drop 1 difference that G1 judges. Round 3's values are in
brackets.

| Gate | F2e | Round 3 | What moved, and the rows outside their bands |
|---|---|---|---|
| G1 | **PASS, 14 of 14** | FAIL, 13 of 14 | **Now landing:** the Iron Mantlet +0.5 [−1.6, 2.6] (drop 1 +3.0; against drop 1 −2.5 [−5.4, 0.3]). It passes against 0. Round 3 read −7.3 (−10.3 against drop 1) at HP 380, so HP 380 → 410 moved the row 7.8 points. The other 13 rows are identical to round 3. Nearest their edges: Dragoon against drop 1 +3.5 [0.6, 6.3], passing against 0 at −0.0; Bronze Cannon +2.9 [0.3, 5.6], Wall Gunner −2.5 [−5.4, 0.3] and Grand Marshal −2.4 [−5.3, 0.4], all against drop 1 |
| G1P | FAIL, 4 of 5, one reported | same | Identical to round 3, bit for bit. **Out:** the Carbineer's self probe, today − drop −3.1 [−5.0, −1.1], 0.1 over ±3. The Mantlet's HP did not move it. Coal Miners −1.8, Blunderbuss −1.1, today's Dragoon +2.7, today's Steam Tractor 0.0. Reported: the Bomb Bowler +8.1 |
| G2 | FAIL, 240 of 267, 1 not judged | same | No verdict changed, and no failing pair's value moved. The Mantlet's own Cover pairs (Bomb Bowler, Trench Mortar) still pass on G6's cut, which is 11.6 against the Carbineer (14.5) |
| G3 | FAIL, 35 of 40 | same | Unchanged: Powder Monkey, Hussar, Riveter, Land Dreadnought, Dispatch Rider |
| G4 | FAIL, 5 pairs at r ≥ 0.92 | 5 | The same pairs. Coal Miners and Iron Mantlet 0.984 (0.980), Iron Mantlet and Riveter 0.940 (0.927). Coehorn Crew and Rocket Cart 0.977, Steam Golem and Steam Tractor 0.974, and Corsair and Powder Monkey 0.943 are unchanged |
| SIG | PASS | PASS | |
| G5 | FAIL, 58 of 64, 40 reported | same | The same six fails, at round 3's values: `siege_turtle` 0% in all four formats; `line_ball` against its `formation_ball` control in Short (26.3% against 20.5% + 5; drop 1's row) and in Full (13.0% against 6.5% + 5). **Moved, still passing:** `cover_ball` against drop 1's rules −7.5 in Standard (−12.0), −4.9 in `short.medieval` (−7.5) and −6.5 in Full (−6.3); `formation_ball` in `short.medieval` 10.5% (8.8%). `raider_rush` in `short.medieval` 14.0% and `tunnel_stack` 0.8-5.5% are unchanged |
| LEG | PASS, 9 of 9 | same | |
| G6 | FAIL; members 2 of 8, breakers 13 of 24 | same counts | **Moved:** the Mantlet's Shield Wall −2.5 [−5.0, 0.1] (+1.4), further under +2. Its neutral value against the Carbineer is 3.8 (5.1), and its two breakers (Trench Mortar, Riveter) still pass at value 0.0. The Drillers' forced Phalanx +0.9 [−0.1, 1.8] ([0.1, 1.8]). The rest is identical: both forced Wedges +0.8 and +0.1, both Squares +0.6 and +1.6. The failing breakers are round 3's, among them the Industrial Square's (Spark Scientist 34.4, Bomb Bowler 17.5, Harpoon Gunner 17.4, Trench Mortar 13.6) and Grenadier 12.7 against the Gunpowder Square |
| G7 | FAIL, 218 pass, 7 fail | 187 pass, 7 fail | The 31 new passes and 35 new reported rows are the Short B12, A18 and power rows, new this run. None fails, and the paired ones read drop = drop 1 (Short War has no drop-2 age). The same 7 fails: **`shield_ball` Standard** 42.3% against drop 1's 24.9%, +17.4 (+13.4), 2.7 under its 45% ceiling; the **Industrial camp Bell Δ** −7.4 [−11.0, −3.8] against ±5 (identical); **Full War casts per stay** median 1.0, mean 2.11; **no research against research, Standard** 30.9% against ≤ 30%; the **three A2.14 duels** at 85.8-87.0%, the same on drop 1 |
| G8 | PASS, 22 of 22 | 22 of 22 | `sigrows` adds the Heavy share of winning armies, tier VII mirror: Short 30.4%, Standard 29.5% (reported). Mono Heavy against tier VII in Industrial 0.3% (unchanged) |
| G9 | **PASS, 3 of 3** | pending (not in round 3) | Shard 5's bench: per unit-tick −1.0% (0.90 against 0.91 µs) against ≤ +15%. Full War takes 645 ms on the drop and 633 ms with the Legion, against 850 ms. Run 1 (8783233) read +7.2%, 756 ms and 658 ms |
| G10 | pending | pending | SIG-VIEW's captures and the owner's video check |
| WP | reported, 30 rows | pending | The War Path's Stone, Bronze and Medieval levels 1-5, with GATES' stand-in and the starter deck: drop − live 0.0 on every row |
| RAID | reported, 5 rows | pending | Raids dealing more than 30% of the loser's base damage: 1.1%, 0.8% and 1.1% in Short War against tiers 2-4; 3.0% on the Stone and on the Bronze War Path levels (Normal) |

## The bench (G9)

Shard 5 ran the bench last, after its final batch (`live.g7.lane`), as the go file asks (`GATES_QUIET` unset). It took
41.4 s.

| Battle | Content | Unit-ticks | Median | Fastest | Per unit-tick |
|---|---|---|---|---|---|
| live content | d20a3fe7 | 718,767 | 653 ms | 601 ms | 0.91 µs |
| drop content | 30643b66 | 716,292 | 645 ms | 625 ms | 0.90 µs |
| drop content with the Legion | 30643b66 | 710,452 | 633 ms | 587 ms | 0.89 µs |

- **Gated:** the per unit-tick median ratio is −1.0%, against ≤ +15%. The drop's Full War takes 645 ms and the Legion's
  633 ms, both against the 850 ms budget.
- **Reported:** the raw ratio is −1.3% (645 against 653 ms), and the fastest-replay ratio +4.4% (625 against 601 ms).
- **Noise.** Each battle's nine replays spread from 587 to 852 ms, so the cloud machine adds noise. Even so, every
  reading passes with room. Run 1's +7.2% was measured on another machine and tree (8783233).

## The read

- **The Iron Mantlet lands.** At HP 410 its row reads +0.5 against 0 (−2.5 against drop 1), so G1 passes all 14 rows.
  No earlier drop-2 release or cloud round passed G1. The other 13 G1 rows, all of G1P, G2's verdicts and G3 came out
  as in round 3. The rows that moved (G4's Mantlet pairs, G5's Cover and formation rows, G6's Shield Wall and Phalanx,
  `shield_ball`) are ones the Mantlet can play in.
- **The Carbineer's self probe did not move.** It reads −3.1 [−5.0, −1.1], bit for bit as in round 3 and as SIG-LEAD's
  local read found. Round 3 expected it to move with the Mantlet's next number, but it is untouched. That leaves it the
  only G1 or G1P row outside its band, 0.1 over ±3. It is the lead's to rule on, not a number to tune here.
- **Two rows moved for the worse, both outside their bands already:**
  - **The Mantlet's Shield Wall** went from +1.4 to −2.5. A tougher Mantlet gains less from the wall. The row was
    already one of the six G6 members under +2 that items 6 and 10 send to the owner.
  - **`shield_ball` in Standard** went from +13.4 to +17.4 over drop 1. At 42.3% it is now 2.7 under its 45% ceiling.
    Round 3 reported it as the live game's level (8.5); it is closer to the ceiling now.
- **The six batches new to drop 2's cloud rounds** all pass or report:
  - the Short B12, A18 and power rows pass, at drop 1's values;
  - `sigrows` gives G8's Heavy share at about 30%, raids over 30% of base damage in at most 3.0% of matches, and War
    Path rows equal to the live game's;
  - G9 passes at −1.0% per unit-tick.
- **Still outside their bands, all as in round 3:**
  - G1P: the Carbineer's self probe;
  - G2: 27 pairs, the held-back raiders' three named counters and round 2's 24;
  - G3: five cards;
  - G4: five pairs;
  - G5: `siege_turtle` in all four formats, and `line_ball` against its control in Short and Full;
  - G6: six members and eleven breakers;
  - G7: the seven rows above.

  These rows are for the lead's reading and the owner's list (PLAN-2 8.7 and 8.8).
