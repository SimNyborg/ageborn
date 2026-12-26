# Drop 2, F2 cloud round 3: the gate table (2026-12-26)

GATES-F2R3. Round 3 measures commit `a89f0b8`: SIG-LEAD's round-3 candidate (f2-lead dd86bede) merged with
`f2-gates` on `main-ipy06f`. The go file is `tools/gates/f2-round-3.json`. Drop 2 content is `8fd22de2` with the
matrix `sig2-902857be`, measured against drop 1 `d20a3fe7`. Round 3's changes (PLAN-2 8.7):
- the Powder Monkey and the Dispatch Rider held back (today's cards under the Raider chip);
- the Steam Golem's Momentum at today's pace;
- the Iron Mantlet at HP 380;
- the War Cry every 7 s;
- the Armoured Car at Hardened 11.

## The run

- **The shards.** Five cloud shards ran at 4 workers. Each branch is `a89f0b8` with only `reports/` added, and none
  holds a `FAILED-shard-N.md`:
  - `gates-f2r3-1` 701d6f72 (committed 2026-12-25 21:32 UTC);
  - `-2` 8ef0967f, `-3` beac7d1f, `-4` 80bddcea and `-5` 963f4179 (committed 2026-12-26 09:09-09:20 UTC).
- **The merge** is round 2's (`tools/gates/README.md`, "Drop 2, F2 cloud round 3"):
  - each shard's `reports/sig2-release` and `reports/sig2-release-live` extracted into `reports/f2r3`, with no batch
    output edited;
  - then `gates --signatures 2 ... --no-gate`, run on a checkout of `a89f0b8`.

  The table is `reports/f2r3/reports/sig2-release/gates.md`, with its `gates.json` (both force-added).
- **All 52 batches are present.** The completeness check prints nothing.
  - Every drop report plays `8fd22de2` (signatures 2), and the 7 reference batches play `d20a3fe7` (signatures 1).
  - 206,800 matches, none crashed.
  - Every batch played round 2's match count, except G5's four formats: 4,400 instead of 4,000, because `tunnel_stack`
    now rides in them.

| Batches | Matches each |
|---|---|
| G1: 14 rows | 4,000 (2,000 on drop 2, 2,000 on drop 1) |
| G1P: 6 probes | 4,000; the Carbineer's self probe 2,000 (it has no drop-1 row) |
| G5: `short`, `standard`, `full`, `short.medieval` | 4,400 (11 rows × 400) |
| G5's live rules (4) | 800 |
| G6 (8) | 4,000; the three forced-row batches (both Wedges, the Phalanx) 8,000 |
| G7 mirrors (3), and their references | 2,000 |
| G7 Standard B12 (`.a`) and A18 and power rows (`.b`), and their references | 10,400 and 4,800 |
| G7 lane, and its reference | 6,800 |
| G7 camps, and its reference | 4,000 |
| `duels`, `kinds` | fixed scenarios (34 pairs; 4 ages × 5 seeds) |

## The table

Values are drop 2's. "Against drop 1" is the paired drop 2 − drop 1 difference that G1 judges. Round 2 is
`reports/f2r2/reports/sig2-release/gates.md` (f2-gates d9980c5).

| Gate | Round 3 | Round 2 | What moved, and the rows outside their bands |
|---|---|---|---|
| G1 | FAIL, 13 of 14 | 11 of 16 | **Out:** Iron Mantlet −7.3 (drop 1 +3.0): −10.3 [−13.2, −7.5] against drop 1. In round 2 it read +4.3, so HP 420 → 380 moved it 14.6 points. **Now landing:** Grand Marshal −2.4 [−5.3, 0.4] against drop 1 (round 2 −3.8); Armoured Car +2.3 [−0.6, 5.1] (+3.1). **Moved, still passing:** Steam Tractor +2.0 (−0.8), Steam Driller −1.0 (+1.4), Sapper −0.9 (−1.4). Wall Gunner, Dragoon, Voltigeurs, Highlander, Bronze Cannon, Lindworm, Hydra and Matriarch are identical to round 2. The two held-back raiders have no row (today's cards) |
| G1P | FAIL, 4 of 5, one reported | 4 of 5 | **Out:** the Carbineer's self probe, today − drop −3.1 [−5.0, −1.1] (round 2 −0.3), 0.1 over ±3; the Carbineer itself did not change. **Now landing:** today's Steam Tractor for the Steam Golem 0.0 [−2.8, 2.8] against drop 1 (−4.8). Coal Miners −1.8 (+2.3); Blunderbuss −1.1 and today's Dragoon +2.7, both as in round 2. Reported: the Bomb Bowler +8.1 (+9.0) |
| G2 | FAIL, 240 of 267 | 241 (243 on round 2's tree after 4af66c7) | **Out, from the hold-back:** the held-back raiders' three named counters (Highlander against the Powder Monkey; Riveter and Coal Miners against the Dispatch Rider). With no raid, no raider scenario judges them, and the matrix reads 40.4, 52.0 and 37.4. **Now passing:** the Sapper's two answers (raid kept 0%, 4af66c7's scenario). The other 24 fails are round 2's |
| G3 | FAIL, 35 of 40 | 35 | **Out:** the Riveter. Its only answer at 50 gold or less was the Dispatch Rider's raid (61.9), and held back it reads under 55. **Now passing:** the Sapper. Still failing: Powder Monkey, Hussar, Land Dreadnought, Dispatch Rider |
| G4 | FAIL, 5 pairs at r ≥ 0.92 | 4 | **New:** the Corsair and the Powder Monkey, 0.943 (in drop 2 both play today's rules). Coal Miners and Iron Mantlet 0.980 (0.982), Coehorn Crew and Rocket Cart 0.977, Steam Golem and Steam Tractor 0.974 (0.965), Iron Mantlet and Riveter 0.927 (0.950) |
| SIG | PASS | PASS | |
| G5 | FAIL, 58 of 64, 40 reported | 47 of 52 | `raider_rush` in `short.medieval` 14.0% [10.9, 17.7] (24.5%; ceiling 25%), now fielding today's two raiders. `tunnel_stack` (new) passes in all four formats (0.8-5.5%, Final Bell 0%). **New fail:** `line_ball` in Full 13.0% [10.1, 16.7] against `formation_ball`'s 6.5% + 5 (round 2 9.3% against 6.3%), under its 45% ceiling. **Still failing:** `line_ball` in Short against its control, 26.3% against 20.5% + 5 (drop 1's row: Short War has no drop-2 age, identical to round 2); `siege_turtle` 0% in all four formats (live debt, 8.1 item 7). `cover_ball` against drop 1's rules −12.0 to +0.0 |
| LEG | PASS, 9 of 9 | same | |
| G6 | FAIL; members 2 of 8, breakers 13 of 24 | 1 of 8; 14 of 24 | **Now landing:** the Carbineer's Firing Line +3.0 [0.7, 5.3] (−0.1). **Under +2:** the Wedge forced in threes +0.8 (Cuirassier) and +0.1 (Steam Golem); the Drillers' Phalanx +0.9 (+0.4); the Square +0.6 (Fusilier) and +1.6 (Carbineer; +1.1); the Mantlet's Shield Wall +1.4 (−1.1). **Breakers:** the Bomb Bowler now reads the Industrial Square ahead (value 17.5, cut −17.7; round 2 0.0, a pass). That joins the Square's other breakers (Spark Scientist 34.4, Harpoon Gunner 17.4, Trench Mortar 13.6, Grenadier 12.7). The other failing breakers are as in round 2 |
| G7 | FAIL, 187 pass, 7 fail | 189 pass, 7 fail | **Industrial camp Bell Δ** −7.4 [−11.0, −3.8] against ±5 (round 2 −13.0; drop 1 −4.7): 2.4 over. **`shield_ball` Standard** 38.3% against drop 1's 24.9%: +13.4 (+18.4), under its 45% ceiling. **Full War casts per stay:** median 1.0 against 1.5-3.5, mean 2.11 (drop 1 2.10). **No research against research, Standard:** 30.9% against ≤ 30% (drop 1 29.5%). **Three A2.14 duels** at 85.8-87.0%, the same on drop 1. The Gunpowder lane (75.0%) and the Gunpowder camp pass as before. The two fewer passes are the raiders' G1 crash rows |
| G8 | PASS, 22 of 22 | 22 of 22 | Mono Heavy against tier VII in Industrial 0.3% (1.5%) |
| G9 | pending (not in this round) | pending | run 1: +7.2% per unit-tick (8783233) |
| G10, WP, RAID | pending | pending | SIG-VIEW's captures; `sigrows` was not in this round |

## The read

- **The hold-back did what round 2's local read said.**
  - `raider_rush` in `short.medieval` reads 14.0%. The local read was 15.0%; round 2 with the raids read 24.5%.
  - Neither raider has a G1 row now.
  - What it leaves is SIG-CONTENT's job 3 (8.7) on the final matrix: the two cards' named counters. That covers G2's
    three rows, the Riveter's G3 row (it lost its cheap answer) and G4's new Corsair–Powder Monkey pair. Both cards of
    that pair play today's rules, so item 13's rule decides whether it goes on the owner's list.
- **Three of round 3's levers land.** The Grand Marshal (War Cry every 7 s) lands, and so does the Armoured Car
  (Hardened 11). The Steam Golem at today's pace lands its probe at 0.0.
- **Not every changed card lands, so by 8.7 the matrix is not final yet:**
  - **The Iron Mantlet overshot.** HP 420 → 380 took its row from 4.3 over drop 1 to 10.3 under: 14.6 points for
    40 HP. That is far steeper than the lever was sized for. The matrix was regenerated in the same step, and 8.5 saw
    regeneration swing the raiders' rows the same way. The band lies between the two HPs measured. The next number is
    the lead's to pick, best read locally on its own regenerated matrix before a cloud round.
  - **The Carbineer's self probe** reads −3.1 [−5.0, −1.1], 0.1 outside ±3. The Carbineer did not change; the
    Industrial cards and the matrix around it did. It moves with the Iron Mantlet's next number, so it is re-read in
    the same round.
- **Outside their bands, for the lead's reading or the owner's list (no lever in round 3):**
  - **G6:** six of eight formation rows are still under +2: both forced Wedges, the Phalanx, both Squares and the
    Shield Wall. Items 6 and 10 send these to the owner under drop 1's Wedge decision.
  - **The Industrial camp's Bell:** −7.4, 2.4 over ±5. 8.6 expected about 1.5 over at the Golem's today pace, with the
    Riveter's Shatter as the remainder (8.7: the owner's list unless round 3 closed it; it did not). The row's CI is
    ±3.6.
  - **`line_ball` in Full:** 1.5 over its control, new this round. It is a 400-match row, and its own value went from
    9.3% to 13.0%.
  - **Reported, not tuned:** `shield_ball` Standard (+13.4, the live game's level per 8.5). The Full War casts-per-stay
    median and the no-research row (both noise per 8.5).
  - **Live or drop-1 debt:** `siege_turtle` 0%, `line_ball` Short and the three A2.14 duels.
- **Next.** Drop 2's release run 2 (F2e) waits until the Iron Mantlet lands, with the Carbineer's probe re-read beside
  it. Then SIG-CONTENT's renames on the final matrix, and the owner's list above.
