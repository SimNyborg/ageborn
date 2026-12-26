# Signature gates, drop 2 (DESIGN A18.17.14), signatures drop 2

Generated 2026-12-26T16:35:54.609Z in 10.8 s by `tools/gates`.

**Checks:** 5 pass, 7 fail, 1 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| signatures | 2 |
| contentHash | 30643b66 |
| scenarios | true |
| reportsDir | /tmp/claude-0/s/448263306536/scratchpad/wt-f2e-m/reports/d2rel2/reports/sig2-release |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | G1 Per-card rows | win-rate delta of 0, or of the card's live row (paired): the estimate within ±6 at smoke (±3 at release) and its 95% CI within twice that; one-age window, tier V Balanced, L7; a new card against 0 | 14 pass, 0 fail, 0 pending, 5 reported |  |
| FAIL | G1P G1's probes | an unchanged card in a changed baseline card's slot: drop − live with its estimate within the bound and its 95% CI within twice the bound (A18.17.14's G1 note and judging rule); a self probe (today's card in its own slot): today − drop, the same rule against 0 | 4 pass, 1 fail, 0 pending, 1 reported |  |
| FAIL | G2 Named counter | ≥ 60 in the drop's matrix, or the scenario passes (raiders: the raider scenario only; breakers of Cover and the testudo: G6's cut) | 240 of 267 pass, 1 not judged |  |
| FAIL | G3 Two answers | two same-age answers ≥ 55, one costing no more | 35 of 40 pass |  |
| FAIL | G4 Distinctness | no same-age fighting pair with profile r ≥ 0.92 | 5 of 225 pairs at r ≥ 0.92 |  |
| PASS | SIG Signatures per age | one per card, distinct, ≥ 20 families per age | 2 pass, 0 fail, 0 pending, 0 reported |  |
| FAIL | G5 Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | 58 pass, 6 fail, 0 pending, 40 reported |  |
| PASS | LEG The Legion's duels | item 45 5.6: vs Ranged ≥ 65, Heavy vs it ≥ 65, Hoplite vs it 40-60 | 9 pass, 0 fail, 0 pending, 0 reported |  |
| FAIL | G6 Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | 24 pass, 17 fail, 0 pending, 16 reported |  |
| FAIL | G7 Unchanged rows | A18.12 and A2.14 rows on drop content | 218 pass, 7 fail, 0 pending, 115 reported |  |
| PASS | G8 Item 13 | mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65; Heavy share reported | 22 pass, 0 fail, 0 pending, 4 reported |  |
| PASS | G9 Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | 3 pass, 0 fail, 0 pending, 3 reported |  |
| SKIP | G10 Readability | captures of every tell (SIG-VIEW) and the owner's video check | 0 pass, 0 fail, 1 pending, 0 reported |  |
| info | WP War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | 0 pass, 0 fail, 0 pending, 30 reported |  |
| info | RAID New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | 0 pass, 0 fail, 0 pending, 6 reported |  |
| info | AI AI rows (strength) | the AI track's rows on drop content (reported) | 0 pass, 0 fail, 0 pending, 0 reported |  |

## The gate table



| Gate | Row | Target | Value | Verdict | Content | Date | Source | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Win-rate delta, grand_marshal (gunpowder legendary unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.4 pts [-5.6, -1.2]; live -1.0 pts [-3.1, 1.2]; drop − live -2.4 pts [-5.3, 0.4] | PASS | 30643b66 | 2026-12-26 15:48 | g1.gunpowder.grand_marshal/balance.json | passes against its live row |
| G1 | Win-rate delta, wall_gunner (gunpowder rare unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 12.1 pts [10.1, 14.1]; live 14.6 pts [12.7, 16.6]; drop − live -2.5 pts [-5.4, 0.3] | PASS | 30643b66 | 2026-12-26 15:45 | g1.gunpowder.wall_gunner/balance.json | passes against its live row |
| G1 | Win-rate delta, dragoon (gunpowder common unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.0 pts [-2.1, 2.0]; live -3.5 pts [-5.5, -1.4]; drop − live 3.5 pts [0.6, 6.3] | PASS | 30643b66 | 2026-12-26 15:41 | g1.gunpowder.dragoon/balance.json | passes against 0 |
| G1 | Win-rate delta, voltigeurs (gunpowder common unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.3 pts [-4.5, -0.0]; live -1.3 pts [-3.5, 0.9]; drop − live -0.9 pts [-4.0, 2.1] | PASS | 30643b66 | 2026-12-26 15:38 | g1.gunpowder.voltigeurs/balance.json | passes against 0 |
| G1 | Win-rate delta, armoured_car (industrial epic unit) [w1.industrial] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 7.5 pts [5.4, 9.6]; live 5.2 pts [3.2, 7.3]; drop − live 2.3 pts [-0.6, 5.1] | PASS | 30643b66 | 2026-12-26 15:35 | g1.industrial.armoured_car/balance.json | passes against its live row |
| G1 | Win-rate delta, highlander (gunpowder common unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.9 pts [-0.3, 4.2]; live 1.0 pts [-1.1, 3.2]; drop − live 0.9 pts [-2.2, 4.0] | PASS | 30643b66 | 2026-12-26 15:35 | g1.gunpowder.highlander/balance.json | passes against 0 |
| G1 | Win-rate delta, steam_driller (industrial rare unit) [w1.industrial] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.1 pts [-4.1, -0.2]; live -1.1 pts [-3.1, 0.9]; drop − live -1.0 pts [-3.8, 1.8] | PASS | 30643b66 | 2026-12-26 15:32 | g1.industrial.steam_driller/balance.json | passes against 0 |
| G1 | Win-rate delta, bronze_cannon (gunpowder epic unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -12.6 pts [-14.4, -10.8]; live -15.5 pts [-17.4, -13.6]; drop − live 2.9 pts [0.3, 5.6] | PASS | 30643b66 | 2026-12-26 15:32 | g1.gunpowder.bronze_cannon/balance.json | passes against its live row |
| G1 | Win-rate delta, steam_tractor (industrial common unit) [w1.industrial] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 3.7 pts [1.6, 5.8]; live 1.7 pts [-0.3, 3.8]; drop − live 2.0 pts [-0.8, 4.7] | PASS | 30643b66 | 2026-12-26 15:29 | g1.industrial.steam_tractor/balance.json | passes against its live row |
| G1 | Win-rate delta, lindworm (medieval legendary unit) [w1.medieval] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.0 pts [-0.1, 4.2]; live 1.0 pts [-1.2, 3.1]; drop − live 1.1 pts [-0.5, 2.6] | PASS | 30643b66 | 2026-12-26 15:29 | g1.medieval.lindworm/balance.json | passes against 0 |
| G1 | Win-rate delta, iron_mantlet (industrial common unit) [w1.industrial] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.5 pts [-1.6, 2.6]; live 3.0 pts [1.0, 5.1]; drop − live -2.5 pts [-5.4, 0.3] | PASS | 30643b66 | 2026-12-26 15:26 | g1.industrial.iron_mantlet/balance.json | passes against 0 |
| G1 | Win-rate delta, hydra (bronze legendary unit) [w1.bronze] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.9 pts [-6.1, -1.8]; live -2.7 pts [-4.8, -0.5]; drop − live -1.3 pts [-3.4, 0.9] | PASS | 30643b66 | 2026-12-26 15:26 | g1.bronze.hydra/balance.json | passes against its live row |
| G1 | Win-rate delta, mammoth_matriarch (stone legendary unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 44.9 pts [43.9, 45.8]; live 44.8 pts [43.8, 45.7]; drop − live 0.1 pts [-1.1, 1.3] | PASS | 30643b66 | 2026-12-26 15:23 | g1.stone.mammoth_matriarch/balance.json | passes against its live row |
| G1 | Win-rate delta, sapper (industrial epic unit) [w1.industrial] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.0 pts [-2.9, 0.9]; live -0.2 pts [-2.1, 1.8]; drop − live -0.9 pts [-3.6, 1.9] | PASS | 30643b66 | 2026-12-26 15:23 | g1.industrial.sapper/balance.json | passes against 0 |
| G1 | Win-rate delta, fusilier (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:35 | static | a baseline card has no card row (A2.14): G1's probe blunderbuss reads it (G1P) |
| G1 | Win-rate delta, cuirassier (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:35 | static | a baseline card has no card row (A2.14): G1's probe dragoon reads it (G1P) |
| G1 | Win-rate delta, riveter (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:35 | static | a baseline card has no card row (A2.14): G1's probe coal_miners reads it (G1P) |
| G1 | Win-rate delta, carbineer (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:35 | static | a baseline card has no card row (A2.14): G1's self probe reads today's card in its slot (G1P) |
| G1 | Win-rate delta, steam_golem (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:35 | static | a baseline card has no card row (A2.14): G1's probe steam_tractor reads it (G1P) |
| G1P | blunderbuss for fusilier [w1.gunpowder] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop -6.3 pts [-8.5, -4.0]; live -5.2 pts [-7.4, -3.0]; drop − live -1.1 pts [-3.8, 1.7] | PASS | 30643b66 | 2026-12-26 15:22 | g1p.blunderbuss/balance.json | release size, 2000 matches a row |
| G1P | coal_miners for riveter [w1.industrial] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop -4.2 pts [-6.3, -2.1]; live -2.4 pts [-4.4, -0.3]; drop − live -1.8 pts [-4.7, 1.0] | PASS | 30643b66 | 2026-12-26 15:25 | g1p.coal_miners/balance.json | release size, 2000 matches a row |
| G1P | today's carbineer in its own slot against the drop's baseline [w1.industrial] | today − drop: estimate within ±3 and its 95% CI within ±6 (paired seeds) | today − drop -3.1 pts [-5.0, -1.1] | FAIL | 30643b66 | 2026-12-26 15:28 | g1p.carbineer/balance.json | release size, 2000 matches a row |
| G1P | bomb_bowler for carbineer [w1.industrial] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop 6.6 pts [4.6, 8.7]; live -1.5 pts [-3.6, 0.6]; drop − live 8.1 pts [5.3, 11.0] | INFO | 30643b66 | 2026-12-26 15:30 | g1p.bomb_bowler/balance.json | release size, 2000 matches a row; information only (the lead's ruling); carbineer is read on itself |
| G1P | today's dragoon on the drop's content for cuirassier [w1.gunpowder] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop -0.8 pts [-2.8, 1.3]; live -3.5 pts [-5.5, -1.4]; drop − live 2.7 pts [-0.1, 5.5] | PASS | 30643b66 | 2026-12-26 15:32 | g1p.dragoon/balance.json | release size, 2000 matches a row |
| G1P | today's steam_tractor on the drop's content for steam_golem [w1.industrial] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop 1.7 pts [-0.3, 3.8]; live 1.7 pts [-0.3, 3.8]; drop − live 0.0 pts [-2.8, 2.8] | PASS | 30643b66 | 2026-12-26 15:35 | g1p.steam_tractor/balance.json | release size, 2000 matches a row |
| G2 | Named counters (all pairs) | ≥ 60.0% in the matrix, or the scenario passes | 240 of 267 pass, 1 not judged | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G2 | spear_hunter vs mammoth_matriarch (overrun) | ≥ 60.0% | matrix 29.5%; scenario overrun: 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix: the plain matchup (PLAN-2 8.1 item 11); scenario overrun: 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) (Overrun takes ≤ 2 points from the answer (on against off): not Overrun's doing); 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 32.8% |
| G2 | boulder_hurler vs mammoth_matriarch (overrun) | ≥ 60.0% | matrix 41.5%; scenario overrun: 41.1% with Overrun, 40.2% without (Overrun takes -0.9 points) | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix: the plain matchup (PLAN-2 8.1 item 11); scenario overrun: 41.1% with Overrun, 40.2% without (Overrun takes -0.9 points) (Overrun takes ≤ 2 points from the answer (on against off): not Overrun's doing); 7 × boulder_hurler holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 40.2% |
| G2 | greatsword_knight vs war_hound (leap) | ≥ 60.0% | matrix - | SKIPPED | 30643b66 | 2026-12-26 16:35 | static | hidden card: no matrix row (its summoner is judged) |
| G2 | blunderbuss vs corsair (hook) | ≥ 60.0% | matrix 23.6%; scenario front: 25.0% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario front: 25.0% (counter scores ≥ 60.0%); 10 × blunderbuss vs 15 × corsair, both behind a front of 2 × corsair, both on Charge |
| G2 | grenadier vs fusilier (firingLine) | ≥ 60.0% | matrix 25.9%; scenario line: 2.0% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario line: 2.0% (counter scores ≥ 60.0%); 3 × grenadier vs 4 × fusilier (line) holding at 450, both behind 2 × corsair (300 against 300 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 3.0% |
| G2 | fusilier vs cuirassier (momentum) | ≥ 60.0% | matrix 23.3%; scenario square: 25.6% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario square: 25.6% (counter scores ≥ 60.0%); 4 × fusilier (line) holding vs 2 × cuirassier charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 17.5% |
| G2 | bagpiper vs cuirassier (momentum) | ≥ 60.0% | matrix 32.2%; scenario charge: 32.2% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario charge: 32.2% (counter scores ≥ 60.0%); 8 × bagpiper holding at 450 vs 6 × cuirassier charging in from p 250 at full run-up; 0 charge swings over 5 runs |
| G2 | corsair vs powder_monkey (raider) | ≥ 60.0% | matrix 42.3% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | highlander vs powder_monkey (raider) | ≥ 60.0% | matrix 40.4% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | blunderbuss vs voltigeurs (backstep) | ≥ 60.0% | matrix 20.6% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | grenadier vs voltigeurs (backstep) | ≥ 60.0% | matrix 30.5% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | wall_gunner vs dragoon (hardened) | ≥ 60.0% | matrix 31.9%; scenario front: 37.0% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario front: 37.0% (counter scores ≥ 60.0%); 6 × wall_gunner vs 4 × dragoon, both behind a front of 2 × corsair, both on Charge |
| G2 | fusilier vs hussar (leap) | ≥ 60.0% | matrix 25.9%; scenario front: 36.7% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario front: 36.7% (counter scores ≥ 60.0%); 8 × fusilier vs 3 × hussar, both behind a front of 2 × corsair, both on Charge |
| G2 | mesmerist vs hussar (leap) | ≥ 60.0% | matrix 26.3% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | highlander vs hussar (leap) | ≥ 60.0% | matrix 27.4% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | wall_gunner vs grand_marshal (warCry) | ≥ 60.0% | matrix 31.0%; scenario front: 25.1% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario front: 25.1% (counter scores ≥ 60.0%); 7 × wall_gunner vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | grenadier vs grand_marshal (warCry) | ≥ 60.0% | matrix 57.2%; scenario front: 43.1% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario front: 43.1% (counter scores ≥ 60.0%); 7 × grenadier vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | voltigeurs vs grand_marshal (warCry) | ≥ 60.0% | matrix 42.7%; scenario front: 29.3% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario front: 29.3% (counter scores ≥ 60.0%); 14 × voltigeurs vs 3 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | carbineer vs riveter (shatter) | ≥ 60.0% | matrix 31.5%; scenario front: 28.3% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario front: 28.3% (counter scores ≥ 60.0%); 10 × carbineer vs 15 × riveter, both behind a front of 2 × riveter, both on Charge |
| G2 | bomb_bowler vs carbineer (firingLine) | ≥ 60.0% | matrix 23.5%; scenario line: 29.2% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario line: 29.2% (counter scores ≥ 60.0%); 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| G2 | harpoon_gunner vs land_dreadnought (riders) | ≥ 60.0% | matrix 49.3% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | steam_driller vs land_dreadnought (riders) | ≥ 60.0% | matrix 42.6% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | bomb_bowler vs coal_miners (squad) | ≥ 60.0% | matrix 47.2%; scenario front: 38.1% | FAIL | 30643b66 | 2026-12-26 16:35 | static | scenario front: 38.1% (counter scores ≥ 60.0%); 10 × bomb_bowler vs 15 × coal_miners, both behind a front of 2 × riveter, both on Charge |
| G2 | riveter vs dispatch_rider (raider) | ≥ 60.0% | matrix 52.0% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | coal_miners vs dispatch_rider (raider) | ≥ 60.0% | matrix 37.4% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | riveter vs armoured_car (hardened) | ≥ 60.0% | matrix 25.1% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | spark_scientist vs alpine_climber (leap) | ≥ 60.0% | matrix 46.9% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | alpine_climber vs spark_scientist (daze) | ≥ 60.0% | matrix 53.1% | FAIL | 30643b66 | 2026-12-26 16:35 | static | below 60 in the matrix; no scenario fits this family |
| G2 | overrun: mammoth_matriarch vs spear_hunter (braced) | Overrun takes ≤ 2 points from the answer (on against off) | 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 32.8% |
| G2 | overrun: mammoth_matriarch vs tuskback (large) | Overrun takes ≤ 2 points from the answer (on against off) | 20.9% with Overrun, 5.9% without (Overrun takes -15.1 points) | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 7 × tuskback holding at 450 vs 3 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 5.9% |
| G2 | burn: lindworm against heals (friar) | Burn ticks land and the healing falls | heals 180 with Burn, 425 without (HP per run) | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 1 × lindworm charging 2 × destrier_knight with 1 × friar behind (holding at 450); 728 Burn ticks over 5 runs; Burn's value +6.0 points against the healed group, +0.0 against 2 × destrier_knight without a healer |
| G2 | spotting: yeoman_archer with and without its marker (warhammer_sergeant) | the marker adds ≥ 2 points (the score with it minus without it) | the marker +0.0 points; 0 Spotting shots (reported) | FAIL | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 2 × yeoman_archer (from p 300) and 1 × warhammer_sergeant (from p 450) holding at 450 behind 2 × footman, against the same shooters and front on Charge; scores 59.0% with Spotting, 59.0% without the marker (0 shots), 59.0% without Spotting (0 shots; the extra reach +0.0 points) |
| G2 | spotting: yeoman_archer, Spotting's own share (with Spotting minus spotting.off, warhammer_sergeant marking) | reported, not gated | +0.0 points (0 Spotting shots) | INFO | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 59.0% with Spotting, 59.0% without (no extra reach, no marked-first rule) |
| G2 | firingLine: fusilier vs bronze_cannon (artillery) | counter scores ≥ 60.0% | 100.0% | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 3 × bronze_cannon vs 8 × fusilier (line) holding at 450, both behind 2 × corsair (600 against 600 gold); 25 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| G2 | firingLine: fusilier vs grenadier (a lob) | counter scores ≥ 60.0% | 2.0% | FAIL | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 3 × grenadier vs 4 × fusilier (line) holding at 450, both behind 2 × corsair (300 against 300 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 3.0% |
| G2 | square: fusilier vs cuirassier (a charger) | counter scores ≥ 60.0% | 25.6% | FAIL | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 4 × fusilier (line) holding vs 2 × cuirassier charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 17.5% |
| G2 | square: fusilier vs hussar (a leaper) | counter scores ≥ 60.0% | 25.0% | FAIL | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 8 × fusilier (line) holding vs 3 × hussar charging from p 250 (600 against 600 gold); 5 Squares formed; without the Square the line scores 23.4% |
| G2 | backstep: voltigeurs vs powder_monkey (fast melee) | counter scores ≥ 60.0% | 90.0% | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 15 × powder_monkey running in from p 300 at 10 × voltigeurs holding at 450; 150 hops over 5 runs; with Backstep off the counter scores 90.0% |
| G2 | backstep: voltigeurs vs hussar (a leaper) | counter scores ≥ 60.0% | 72.3% | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 3 × hussar running in from p 300 at 8 × voltigeurs holding at 450; 204 hops over 5 runs; with Backstep off the counter scores 66.9% |
| G2 | firingLine: carbineer vs trench_mortar (artillery) | counter scores ≥ 60.0% | 100.0% | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 3 × trench_mortar vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 5 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| G2 | firingLine: carbineer vs bomb_bowler (a lob) | counter scores ≥ 60.0% | 29.2% | FAIL | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| G2 | square: carbineer vs steam_golem (a charger) | counter scores ≥ 60.0% | 26.9% | FAIL | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 4 × carbineer (line) holding vs 2 × steam_golem charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 20.9% |
| G2 | square: carbineer vs alpine_climber (a leaper) | counter scores ≥ 60.0% | 31.5% | FAIL | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 8 × carbineer (line) holding vs 3 × alpine_climber charging from p 250 (600 against 600 gold); 5 Squares formed; without the Square the line scores 30.0% |
| G2 | tunnel: sapper vs riveter (a gate defender (Infantry)) | ≤ 25% of the open run | raid kept 0% | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 1 × sapper on Charge from p 80 vs 1 × riveter standing at its gate (p 20), w1.industrial; raid 0 of 4800 base HP per run (the industrial base has 16960); 5 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 30%; the stack (reported): 3 × sapper keep 44% against 1, 20% against 2, 26% against 3 × riveter (open: 14400 base HP per run) |
| G2 | tunnel: sapper vs steam_golem (a gate defender (Heavy)) | ≤ 25% of the open run | raid kept 0% | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 1 × sapper on Charge from p 80 vs 1 × steam_golem standing at its gate (p 20), w1.industrial; raid 0 of 4800 base HP per run (the industrial base has 16960); 5 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 30%; the stack (reported): 3 × sapper keep 0% against 1, 0% against 2, 0% against 3 × steam_golem (open: 14400 base HP per run) |
| G2 | focus: steam_driller vs coal_miners (chaff) | counter scores ≥ 60.0% | 66.6% | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 14 × coal_miners attacking 7 × steam_driller holding at 450; largest Focus step 6; with Focus off the counter scores 69.8% |
| G2 | focus: steam_driller vs clockwork_tinker (a summoner) | Focus adds ≤ 2 points against the summons (on against off) | 32.8% with Focus, 32.8% without (Focus adds 0.0 points) | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 10 × clockwork_tinker attacking 11 × steam_driller holding at 450; largest Focus step 1; with Focus off the counter scores 32.8% |
| G2 | spotting: trench_mortar with and without its marker (flare_spotter) | the marker adds ≥ 2 points (the score with it minus without it) | the marker +2.9 points; 0 Spotting shots (reported) | PASS | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 2 × trench_mortar (from p 300) and 1 × flare_spotter (from p 450) holding at 450 behind 2 × riveter, against the same shooters and front on Charge; scores 63.2% with Spotting, 60.4% without the marker (0 shots), 63.2% without Spotting (0 shots; the extra reach +0.0 points) |
| G2 | spotting: trench_mortar, Spotting's own share (with Spotting minus spotting.off, flare_spotter marking) | reported, not gated | +0.0 points (0 Spotting shots) | INFO | 30643b66 | 2026-12-26 15:23 | kinds/kinds.json | 63.2% with Spotting, 63.2% without (no extra reach, no marked-first rule) |
| G3 | Two answers (all cards) | 2 same-age answers ≥ 55.0%, one costing no more (a tunneler: its tunnel scenario) | 35 of 40 pass | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G3 | powder_monkey (gunpowder, 50 g) | 2 answers, one ≤ its cost | dragoon 74.8% (150 g), hussar 73.4% (200 g), cuirassier 68.7% (150 g), grand_marshal 59.7% (350 g) | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G3 | hussar (gunpowder, 200 g) | 2 answers, one ≤ its cost | no answer ≥ 55 | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G3 | riveter (industrial, 50 g) | 2 answers, one ≤ its cost | armoured_car 74.9% (200 g), steam_golem 74.4% (150 g), steam_tractor 72.8% (150 g), land_dreadnought 72.4% (350 g), clockwork_tinker 68.1% (110 g), armoured_train 65.6% (350 g), spark_scientist 63.2% (200 g) | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G3 | sapper (industrial, 200 g) | 2 guards keeping the raid ≤ 25%, one ≤ its cost (tunnel scenario) | riveter kept 0% (50 g), coal_miners kept 0% (50 g), iron_mantlet kept 0% (50 g), dispatch_rider kept 0% (50 g), carbineer kept 0% (75 g), trench_mortar kept 0% (75 g), harpoon_gunner kept 0% (100 g), steam_driller kept 0% (100 g), flare_spotter kept 0% (110 g), bandmaster kept 0% (110 g), clockwork_tinker kept 0% (110 g), steam_golem kept 0% (150 g), steam_tractor kept 0% (150 g), armoured_car kept 0% (200 g), alpine_climber kept 0% (200 g), spark_scientist kept 0% (200 g), land_dreadnought kept 0% (350 g), armoured_train kept 0% (350 g), bomb_bowler kept 20% (75 g) | PASS | 30643b66 | 2026-12-26 16:35 | static | tunnel scenario: one sapper against one guard at the gate (p 20), 5 seeds; not answers (raid kept): none |
| G3 | land_dreadnought (industrial, 350 g) | 2 answers, one ≤ its cost | trench_mortar 78.2% (75 g) | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G3 | dispatch_rider (industrial, 50 g) | 2 answers, one ≤ its cost | armoured_car 73.7% (200 g), steam_golem 68.4% (150 g), steam_tractor 60.6% (150 g), spark_scientist 60.0% (200 g), land_dreadnought 59.6% (350 g) | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G4 | Counter twins among fighting cards | no pair r ≥ 0.92 | 5 of 225 pairs at r ≥ 0.92 | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G4 | coal_miners and iron_mantlet (industrial) | r < 0.92 | r = 0.984 | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G4 | coehorn_crew and rocket_cart (gunpowder) | r < 0.92 | r = 0.977 | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G4 | steam_golem and steam_tractor (industrial) | r < 0.92 | r = 0.974 | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G4 | corsair and powder_monkey (gunpowder) | r < 0.92 | r = 0.943 | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| G4 | riveter and iron_mantlet (industrial) | r < 0.92 | r = 0.940 | FAIL | 30643b66 | 2026-12-26 16:35 | static |  |
| SIG | gunpowder: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | 30643b66 | 2026-12-26 16:35 | static |  |
| SIG | industrial: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | 30643b66 | 2026-12-26 16:35 | static |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (short.medieval) | wins ≤ 25% | 14.0% [10.9, 17.7] | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | 2:06 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (short.medieval) | ≤ the same cards on the live rules + 2 points (A18.17.14) | drop 65.6% [60.8, 70.1]; live rules 70.5% [65.9, 74.8]; drop − live rules -4.9 points | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json | read against the same cards on the live rules (the held ball wins as much there: a live finding, SIG-AI's job 3); against the ceiling alone (wins ≤ 45%): drop FAIL |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 4:28 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (short.medieval) | wins ≤ 50% | 10.5% [7.9, 13.9] | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 4:53 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (short.medieval) | wins ≤ 35% | 12.5% [9.6, 16.1] | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 2:49 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Mono Hardened vs tier VII (short.medieval) | wins ≤ 35% | 27.8% [23.6, 32.3] | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | 2:34 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (short.medieval) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (short.medieval): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 5:07 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge) vs tier VII (short.medieval) | wins ≤ 25% | 3.8% [2.3, 6.1] | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge): reaches the final age (median) | reported, not gated | 2:19 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (short.medieval) | wins ≤ 45% | 13.5% [10.5, 17.2] | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (short.medieval): matches at the Final Bell | ≤ 50% | 4% | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges): reaches the final age (median) | reported, not gated | 4:18 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Focus wall (Focus troops behind Cover, hold to form up, then Charge) vs tier VII (short.medieval) | wins ≤ 50% | 26.5% [22.4, 31.0] | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Focus wall (Focus troops behind Cover, hold to form up, then Charge): reaches the final age (median) | reported, not gated | 4:49 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge) vs tier VII (short.medieval) | wins ≤ 25% | 3.8% [2.3, 6.1] | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge): reaches the final age (median) | reported, not gated | 3:58 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs Formation ball (hold to form walls and phalanxes, then Charge) (short.medieval) | ≤ 10.5% + 5 points (formation_ball, PLAN-2 8.1 item 8) | 13.5% [10.5, 17.2] | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (short.medieval) | ≤ 0% + 2 points (A18.17.14 G5) | 2% | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge): matches at the Final Bell vs the Balanced script (short.medieval) | ≤ 0% + 2 points (item 8: the finisher) | 0% | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge): matches at the Final Bell vs the Balanced script (short.medieval) | ≤ 0% + 2 points (item 8: the finisher) | 0% | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (short) | wins ≤ 25% | 2.8% [1.5, 4.9] | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | 2:37 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (short) | ≤ the same cards on the live rules + 2 points (A18.17.14) | drop 22.0% [18.2, 26.3]; live rules 22.0% [18.2, 26.3]; drop − live rules +0.0 points | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json | read against the same cards on the live rules (the held ball wins as much there: a live finding, SIG-AI's job 3); against the ceiling alone (wins ≤ 45%): drop PASS |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 4:06 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (short) | wins ≤ 50% | 20.5% [16.8, 24.7] | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 4:11 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (short) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 2:25 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Mono Hardened vs tier VII (short) | wins ≤ 35% | 1.8% [0.9, 3.6] | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | 3:46 (98% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 5:04 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge) vs tier VII (short) | wins ≤ 25% | 3.8% [2.3, 6.1] | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge): reaches the final age (median) | reported, not gated | 2:37 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (short) | wins ≤ 45% | 26.3% [22.2, 30.8] | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (short): matches at the Final Bell | ≤ 50% | 5% | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges): reaches the final age (median) | reported, not gated | 4:07 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Focus wall (Focus troops behind Cover, hold to form up, then Charge) vs tier VII (short) | wins ≤ 50% | 16.0% [12.7, 19.9] | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Focus wall (Focus troops behind Cover, hold to form up, then Charge): reaches the final age (median) | reported, not gated | 4:15 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge) vs tier VII (short) | wins ≤ 25% | 5.5% [3.7, 8.2] | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge): reaches the final age (median) | reported, not gated | 4:08 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs Formation ball (hold to form walls and phalanxes, then Charge) (short) | ≤ 20.5% + 5 points (formation_ball, PLAN-2 8.1 item 8) | 26.3% [22.2, 30.8] | FAIL | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (short) | ≤ 0% + 2 points (A18.17.14 G5) | 2% | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge): matches at the Final Bell vs the Balanced script (short) | ≤ 0% + 2 points (item 8: the finisher) | 0% | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge): matches at the Final Bell vs the Balanced script (short) | ≤ 0% + 2 points (item 8: the finisher) | 0% | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (full) | wins ≤ 25% | 6.5% [4.5, 9.4] | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | 8:56 (1% of matches) | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (full) | ≤ the same cards on the live rules + 2 points (A18.17.14) | drop 38.3% [33.6, 43.1]; live rules 44.8% [40.0, 49.6]; drop − live rules -6.5 points | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json | read against the same cards on the live rules (the held ball wins as much there: a live finding, SIG-AI's job 3); against the ceiling alone (wins ≤ 45%): drop PASS |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 12:44 (95% of matches) | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (full) | wins ≤ 50% | 6.5% [4.5, 9.4] | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 13:12 (85% of matches) | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (full) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 11:47 (1% of matches) | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Mono Hardened vs tier VII (full) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | 11:39 (1% of matches) | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (full) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (full): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 15:09 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge) vs tier VII (full) | wins ≤ 25% | 9.0% [6.6, 12.2] | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge): reaches the final age (median) | reported, not gated | never reached | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (full) | wins ≤ 45% | 13.0% [10.1, 16.7] | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (full): matches at the Final Bell | ≤ 50% | 1% | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges): reaches the final age (median) | reported, not gated | 12:58 (98% of matches) | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Focus wall (Focus troops behind Cover, hold to form up, then Charge) vs tier VII (full) | wins ≤ 50% | 8.3% [5.9, 11.4] | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Focus wall (Focus troops behind Cover, hold to form up, then Charge): reaches the final age (median) | reported, not gated | 12:59 (70% of matches) | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge) vs tier VII (full) | wins ≤ 25% | 4.3% [2.7, 6.7] | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge): reaches the final age (median) | reported, not gated | 13:03 (95% of matches) | INFO | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs Formation ball (hold to form walls and phalanxes, then Charge) (full) | ≤ 6.5% + 5 points (formation_ball, PLAN-2 8.1 item 8) | 13.0% [10.1, 16.7] | FAIL | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (full) | ≤ 0% + 2 points (A18.17.14 G5) | 0% | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge): matches at the Final Bell vs the Balanced script (full) | ≤ 0% + 2 points (item 8: the finisher) | 0% | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge): matches at the Final Bell vs the Balanced script (full) | ≤ 0% + 2 points (item 8: the finisher) | 0% | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (standard) | wins ≤ 25% | 7.0% [4.9, 9.9] | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | 5:54 (16% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (standard) | ≤ the same cards on the live rules + 2 points (A18.17.14) | drop 42.5% [37.7, 47.4]; live rules 50.0% [45.1, 54.9]; drop − live rules -7.5 points | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json | read against the same cards on the live rules (the held ball wins as much there: a live finding, SIG-AI's job 3); against the ceiling alone (wins ≤ 45%): drop PASS |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 8:13 (99% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (standard) | wins ≤ 50% | 4.3% [2.7, 6.7] | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 8:32 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (standard) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 7:42 (42% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Mono Hardened vs tier VII (standard) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | 8:32 (12% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 9:55 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge) vs tier VII (standard) | wins ≤ 25% | 9.3% [6.8, 12.5] | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge): reaches the final age (median) | reported, not gated | 6:04 (35% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (standard) | wins ≤ 45% | 3.3% [1.9, 5.5] | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges): reaches the final age (median) | reported, not gated | 8:11 (98% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Focus wall (Focus troops behind Cover, hold to form up, then Charge) vs tier VII (standard) | wins ≤ 50% | 6.0% [4.1, 8.8] | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Focus wall (Focus troops behind Cover, hold to form up, then Charge): reaches the final age (median) | reported, not gated | 8:22 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge) vs tier VII (standard) | wins ≤ 25% | 0.8% [0.3, 2.2] | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge): reaches the final age (median) | reported, not gated | 8:07 (99% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs Formation ball (hold to form walls and phalanxes, then Charge) (standard) | ≤ 4.3% + 5 points (formation_ball, PLAN-2 8.1 item 8) | 3.3% [1.9, 5.5] | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (standard) | ≤ 0% + 2 points (A18.17.14 G5) | 2% | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Tunnel rush (only tunnelers, Charge): matches at the Final Bell vs the Balanced script (standard) | ≤ 0% + 2 points (item 8: the finisher) | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G5 | Tunnel stack (Balanced, three tunnelers at once, Charge): matches at the Final Bell vs the Balanced script (standard) | ≤ 0% + 2 points (item 8: the finisher) | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| LEG | legion vs javelineer (item 45: ≥ 65) | ≥ 65% | 68.7% (3 v 8) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 68.7% (3 v 8) |
| LEG | legion vs rhodian_slingers (item 45: ≥ 65) | ≥ 65% | 79.2% (3 v 8) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 79.2% (3 v 8) |
| LEG | legion vs discus_thrower (item 45: ≥ 65) | ≥ 65% | 82.8% (3 v 8) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 82.8% (3 v 8) |
| LEG | legion vs cretan_archer (item 45: ≥ 65) | ≥ 65% | 69.7% (3 v 8) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 69.7% (3 v 8) |
| LEG | legion vs belly_bowman (item 45: ≥ 65) | ≥ 65% | 70.3% (3 v 6) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 70.3% (3 v 6) |
| LEG | war_chariot vs legion (item 45: ≥ 65) | ≥ 65% | 79.5% (4 v 3) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 79.5% (4 v 3) |
| LEG | war_elephant vs legion (item 45: ≥ 65) | ≥ 65% | 80.8% (4 v 3) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 80.8% (4 v 3) |
| LEG | minotaur vs legion (item 45: ≥ 65) | ≥ 65% | 77.9% (3 v 3) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 77.9% (3 v 3) |
| LEG | hoplite vs legion (item 45: 40-60) | 40-60% | 56.3% (12 v 3) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 56.3% (12 v 3) |
| G6 | Matches that crashed (formations, g6.industrial.square) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:57 | g6.industrial.square/formations.json |  |
| G6 | square: its value to carbineer (industrial, swap-out row vs bomb_bowler) | +2 to +8 points | 1.6 pts [0.6, 2.5] | FAIL | 30643b66 | 2026-12-26 15:57 | g6.industrial.square/formations.json |  |
| G6 | square: mean value over its 1 cards | reported, not gated | 1.6 points | INFO | 30643b66 | 2026-12-26 15:57 | g6.industrial.square/formations.json |  |
| G6 | square (industrial): its value against riveter (neutral) | reported, not gated | -0.2 points (on 34.7%, off 34.8%) | INFO | 30643b66 | 2026-12-26 15:57 | g6.industrial.square/formations.json |  |
| G6 | square (industrial): trench_mortar (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -0.2 | value 13.6, cut -13.7 | FAIL | 30643b66 | 2026-12-26 15:57 | g6.industrial.square/formations.json |  |
| G6 | square (industrial): bomb_bowler (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -0.2 | value 17.5, cut -17.7 | FAIL | 30643b66 | 2026-12-26 15:57 | g6.industrial.square/formations.json |  |
| G6 | square (industrial): spark_scientist (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -0.2 | value 34.4, cut -34.5 | FAIL | 30643b66 | 2026-12-26 15:57 | g6.industrial.square/formations.json |  |
| G6 | square (industrial): harpoon_gunner (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -0.2 | value 17.4, cut -17.5 | FAIL | 30643b66 | 2026-12-26 15:57 | g6.industrial.square/formations.json |  |
| G6 | Matches that crashed (formations, g6.industrial.firingLine) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:54 | g6.industrial.firingLine/formations.json |  |
| G6 | firingLine: its value to carbineer (industrial, swap-out row vs bomb_bowler) | +2 to +8 points | 3.0 pts [0.7, 5.3] | PASS | 30643b66 | 2026-12-26 15:54 | g6.industrial.firingLine/formations.json |  |
| G6 | firingLine: mean value over its 1 cards | reported, not gated | 3.0 points | INFO | 30643b66 | 2026-12-26 15:54 | g6.industrial.firingLine/formations.json |  |
| G6 | firingLine (industrial): its value against harpoon_gunner (neutral) | reported, not gated | 3.2 points (on 87.2%, off 84.0%) | INFO | 30643b66 | 2026-12-26 15:54 | g6.industrial.firingLine/formations.json |  |
| G6 | firingLine (industrial): trench_mortar (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 0.0, cut 3.2 | PASS | 30643b66 | 2026-12-26 15:54 | g6.industrial.firingLine/formations.json |  |
| G6 | firingLine (industrial): bomb_bowler (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 0.0, cut 3.2 | PASS | 30643b66 | 2026-12-26 15:54 | g6.industrial.firingLine/formations.json |  |
| G6 | firingLine (industrial): steam_golem (a charger in the open) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 1.0, cut 2.2 | FAIL | 30643b66 | 2026-12-26 15:54 | g6.industrial.firingLine/formations.json |  |
| G6 | firingLine (industrial): alpine_climber (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 6.6, cut -3.4 | FAIL | 30643b66 | 2026-12-26 15:54 | g6.industrial.firingLine/formations.json |  |
| G6 | Matches that crashed (formations, g6.industrial.wedge) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:48 | g6.industrial.wedge/formations.json |  |
| G6 | Matches that crashed | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:48 | g6.industrial.wedge/formations.json |  |
| G6 | wedge: its value to steam_golem (industrial, swap-out row vs steam_tractor), forced row (the card in threes) | +2 to +8 points | 0.1 pts [-0.1, 0.3] | FAIL | 30643b66 | 2026-12-26 15:48 | g6.industrial.wedge/formations.json |  |
| G6 | wedge: its value to steam_golem (industrial, swap-out row vs steam_tractor), the bots' row | reported, not gated | 0.3 pts [-0.1, 0.7] | INFO | 30643b66 | 2026-12-26 15:48 | g6.industrial.wedge/formations.json | reported: this formation is judged by its forced row (PLAN-2 8.1 item 10) |
| G6 | wedge: mean value over its 1 cards | reported, not gated | 0.3 points | INFO | 30643b66 | 2026-12-26 15:48 | g6.industrial.wedge/formations.json |  |
| G6 | wedge (industrial): its value against riveter (neutral) | reported, not gated | 6.9 points (on 54.5%, off 47.6%) | INFO | 30643b66 | 2026-12-26 15:48 | g6.industrial.wedge/formations.json |  |
| G6 | wedge (industrial): harpoon_gunner (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 6.9 | value 6.0, cut 1.0 | FAIL | 30643b66 | 2026-12-26 15:48 | g6.industrial.wedge/formations.json |  |
| G6 | Matches that crashed (formations, g6.gunpowder.square) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:46 | g6.gunpowder.square/formations.json |  |
| G6 | square: its value to fusilier (gunpowder, swap-out row vs voltigeurs) | +2 to +8 points | 0.6 pts [-0.2, 1.4] | FAIL | 30643b66 | 2026-12-26 15:46 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): its value against corsair (neutral) | reported, not gated | 0.0 points (on 25.5%, off 25.5%) | INFO | 30643b66 | 2026-12-26 15:46 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): bronze_cannon (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 | PASS | 30643b66 | 2026-12-26 15:46 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): grenadier (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 12.7, cut -12.7 | FAIL | 30643b66 | 2026-12-26 15:46 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): dragoon (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value -1.0, cut 1.0 | PASS | 30643b66 | 2026-12-26 15:46 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): voltigeurs (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 | PASS | 30643b66 | 2026-12-26 15:46 | g6.gunpowder.square/formations.json |  |
| G6 | Matches that crashed (formations, g6.gunpowder.firingLine) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:43 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine: its value to fusilier (gunpowder, swap-out row vs voltigeurs) | +2 to +8 points | 3.5 pts [1.1, 5.9] | PASS | 30643b66 | 2026-12-26 15:43 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): its value against voltigeurs (neutral) | reported, not gated | 7.3 points (on 75.0%, off 67.7%) | INFO | 30643b66 | 2026-12-26 15:43 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): bronze_cannon (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.3 | value 0.0, cut 7.3 | PASS | 30643b66 | 2026-12-26 15:43 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): grenadier (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.3 | value 0.0, cut 7.3 | PASS | 30643b66 | 2026-12-26 15:43 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): cuirassier (a charger in the open) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.3 | value 1.7, cut 5.6 | PASS | 30643b66 | 2026-12-26 15:43 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): hussar (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.3 | value 4.1, cut 3.2 | FAIL | 30643b66 | 2026-12-26 15:43 | g6.gunpowder.firingLine/formations.json |  |
| G6 | Matches that crashed (formations, g6.industrial.phalanx) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:42 | g6.industrial.phalanx/formations.json |  |
| G6 | phalanx: its value to steam_driller (industrial, card row), forced row (the card in threes behind 2 × iron_mantlet) | +2 to +8 points | 0.9 pts [-0.1, 1.8] | FAIL | 30643b66 | 2026-12-26 15:42 | g6.industrial.phalanx/formations.json |  |
| G6 | phalanx: its value to steam_driller (industrial, card row), the bots' row | reported, not gated | 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 15:42 | g6.industrial.phalanx/formations.json | not exercised: on and off identical in every seed; the phalanx never formed in this row (formation on) |
| G6 | phalanx: mean value over its 1 cards | reported, not gated | 0.0 points | INFO | 30643b66 | 2026-12-26 15:42 | g6.industrial.phalanx/formations.json |  |
| G6 | phalanx (industrial): its value against steam_golem (neutral) | reported, not gated | 1.8 points (on 74.3%, off 72.5%) | INFO | 30643b66 | 2026-12-26 15:42 | g6.industrial.phalanx/formations.json |  |
| G6 | phalanx (industrial): alpine_climber (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 1.8 | value 2.8, cut -1.0 | FAIL | 30643b66 | 2026-12-26 15:42 | g6.industrial.phalanx/formations.json |  |
| G6 | phalanx (industrial): steam_tractor (a shove) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 1.8 | value 1.9, cut -0.1 | FAIL | 30643b66 | 2026-12-26 15:42 | g6.industrial.phalanx/formations.json |  |
| G6 | phalanx (industrial): trench_mortar (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 1.8 | value 0.0, cut 1.8 | PASS | 30643b66 | 2026-12-26 15:42 | g6.industrial.phalanx/formations.json |  |
| G6 | Matches that crashed (formations, g6.industrial.shieldWall) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:38 | g6.industrial.shieldWall/formations.json |  |
| G6 | shieldWall: its value to iron_mantlet (industrial, card row) | +2 to +8 points | -2.5 pts [-5.0, 0.1] | FAIL | 30643b66 | 2026-12-26 15:38 | g6.industrial.shieldWall/formations.json |  |
| G6 | shieldWall: mean value over its 1 cards | reported, not gated | -2.5 points | INFO | 30643b66 | 2026-12-26 15:38 | g6.industrial.shieldWall/formations.json |  |
| G6 | shieldWall (industrial): its value against carbineer (neutral) | reported, not gated | 3.8 points (on 67.8%, off 64.0%) | INFO | 30643b66 | 2026-12-26 15:38 | g6.industrial.shieldWall/formations.json |  |
| G6 | shieldWall (industrial): trench_mortar (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.8 | value 0.0, cut 3.8 | PASS | 30643b66 | 2026-12-26 15:38 | g6.industrial.shieldWall/formations.json |  |
| G6 | shieldWall (industrial): riveter (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.8 | value 0.0, cut 3.8 | PASS | 30643b66 | 2026-12-26 15:38 | g6.industrial.shieldWall/formations.json |  |
| G6 | Matches that crashed (formations, g6.gunpowder.wedge) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:38 | g6.gunpowder.wedge/formations.json |  |
| G6 | wedge: its value to cuirassier (gunpowder, swap-out row vs dragoon), forced row (the card in threes) | +2 to +8 points | 0.8 pts [0.2, 1.4] | FAIL | 30643b66 | 2026-12-26 15:38 | g6.gunpowder.wedge/formations.json |  |
| G6 | wedge: its value to cuirassier (gunpowder, swap-out row vs dragoon), the bots' row | reported, not gated | 0.4 pts [-0.2, 0.9] | INFO | 30643b66 | 2026-12-26 15:38 | g6.gunpowder.wedge/formations.json | reported: this formation is judged by its forced row (PLAN-2 8.1 item 10) |
| G6 | wedge (gunpowder): its value against corsair (neutral) | reported, not gated | 15.4 points (on 56.8%, off 41.4%) | INFO | 30643b66 | 2026-12-26 15:38 | g6.gunpowder.wedge/formations.json |  |
| G6 | wedge (gunpowder): grenadier (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 15.4 | value 9.5, cut 5.9 | PASS | 30643b66 | 2026-12-26 15:38 | g6.gunpowder.wedge/formations.json |  |
| G6 | wedge (gunpowder): bagpiper (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 15.4 | value 0.0, cut 15.4 | PASS | 30643b66 | 2026-12-26 15:38 | g6.gunpowder.wedge/formations.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.short.b) | 0 | 0 of 4800 | PASS | 30643b66 | 2026-12-26 16:13 | g7.exploits.short.b/exploits.json |  |
| G7 | No power vs the Balanced script (short) | wins 20-40% (loses 60-80%, A2.9.12) | 39.3% [34.6, 44.1] | PASS | 30643b66 | 2026-12-26 16:13 | g7.exploits.short.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave, vs the power hoarder (short) | +5 to +20 points (A2.9.12) | +0.0 points (100.0% vs 100.0%) | INFO | 30643b66 | 2026-12-26 16:13 | g7.exploits.short.b/exploits.json | fails on the live content too (live: +0.0 points (100.0% vs 100.0%)): not the drop's |
| G7 | Bait, then wave minus plain wave vs tier 5 (short) | reported, not gated | +0.0 points (0.3% vs 0.3%) | INFO | 30643b66 | 2026-12-26 16:13 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Bait, then wave minus plain wave vs tier 7 (short) | reported, not gated | +0.0 points (0.5% vs 0.5%) | INFO | 30643b66 | 2026-12-26 16:13 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Gate sniper: strike value per gold (short) | reported, not gated | 1.28 over 6124 strikes | INFO | 30643b66 | 2026-12-26 16:13 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected < 1.0) |
| G7 | No research vs the researching Balanced script (short) | wins ≤ 30% (A18.12) | 50.5% [45.6, 55.4] | INFO | 30643b66 | 2026-12-26 16:13 | g7.exploits.short.b/exploits.json | fails on the live content too (live: 50.5% [45.6, 55.4]): not the drop's |
| G7 | A few soldiers, then evolve vs Normal, tier IV (short) | wins ≤ 10% (A18.12) | 21.8% [18.0, 26.1] | INFO | 30643b66 | 2026-12-26 16:13 | g7.exploits.short.b/exploits.json | fails on the live content too (live: 21.8% [18.0, 26.1]): not the drop's |
| G7 | A few soldiers, then evolve vs Hard, tier VI (short) | wins ≤ 2% (A18.12) | 0.5% [0.1, 1.8] | PASS | 30643b66 | 2026-12-26 16:13 | g7.exploits.short.b/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.short.a) | 0 | 0 of 10400 | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first) vs tier VII (short) | wins ≤ 55% | 13.0% [10.1, 16.7] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first): reaches the final age (median) | reported, not gated | 3:36 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | 4-turret turtle with Hold vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold: reaches the final age (median) | reported, not gated | 5:02 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Cheapest-unit spam vs tier VII (short) | wins ≤ 20% | 5.0% [3.3, 7.6] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Cheapest-unit spam: reaches the final age (median) | reported, not gated | 2:59 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap vs tier VII (short) | wins ≤ 55% | 0.8% [0.3, 2.2] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap: reaches the final age (median) | reported, not gated | 4:57 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Mass splash vs tier VII (short) | wins ≤ 55% | 13.0% [10.1, 16.7] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Mass splash: reaches the final age (median) | reported, not gated | 4:14 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Heal stacking vs tier VII (short) | wins ≤ 55% | 10.8% [8.1, 14.2] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Heal stacking: reaches the final age (median) | reported, not gated | 4:21 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | XP bank and double evolve vs tier VII (short) | wins ≤ 55% | 5.0% [3.3, 7.6] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | XP bank and double evolve: reaches the final age (median) | reported, not gated | 4:57 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Power saved for evolve moments vs tier VII (short) | wins ≤ 55% | 4.3% [2.7, 6.7] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Power saved for evolve moments: reaches the final age (median) | reported, not gated | 3:23 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Random spam vs tier VII (short) | wins ≤ 15% | 5.5% [3.7, 8.2] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Random spam: reaches the final age (median) | reported, not gated | 2:29 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns) vs tier VII (short) | wins ≤ 55% | 6.3% [4.3, 9.1] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns): reaches the final age (median) | reported, not gated | 2:48 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets): reaches the final age (median) | reported, not gated | 5:01 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 11.8% [9.0, 15.3]; live 11.8% [9.0, 15.3]; drop − live +0.0 points | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall): reaches the final age (median) | reported, not gated | 4:09 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences): reaches the final age (median) | reported, not gated | 4:59 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement) vs tier VII (short) | wins ≤ 55% | 0.5% [0.1, 1.8] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement): reaches the final age (median) | reported, not gated | 4:08 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s) vs tier VII (short) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s): reaches the final age (median) | reported, not gated | 4:14 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (short) | wins ≤ 40% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (short): matches at the Final Bell | ≤ 20% (A2.9.12) | 0% | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit): reaches the final age (median) | reported, not gated | 4:48 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave): reaches the final age (median) | reported, not gated | 5:15 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Power spam (both slots on every reload) vs tier VII (short) | wins ≤ 45% | 7.3% [5.1, 10.2] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Power spam (both slots on every reload): reaches the final age (median) | reported, not gated | 4:33 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload) vs tier VII (short) | wins ≤ 45% | 10.3% [7.6, 13.6] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload): reaches the final age (median) | reported, not gated | 4:22 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area) vs tier VII (short) | wins ≤ 45% | 3.8% [2.3, 6.1] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area): reaches the final age (median) | reported, not gated | 3:10 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Mono Long range vs tier VII (short) | wins ≤ 35% | 0.5% [0.1, 1.8] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Mono Long range: reaches the final age (median) | reported, not gated | 3:15 (66% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind): reaches the final age (median) | reported, not gated | 4:59 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 22.5% [18.7, 26.8]; live 22.5% [18.7, 26.8]; drop − live +0.0 points | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura): reaches the final age (median) | reported, not gated | 4:05 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 21.0% [17.3, 25.3]; live 21.0% [17.3, 25.3]; drop − live +0.0 points | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry): reaches the final age (median) | reported, not gated | 4:05 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler vs the same script without stance play (short) | ≤ 5.5% + 2 points | 0.5% [0.1, 1.8] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer vs the same script without stance play (short) | ≤ 5.5% + 2 points | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.lane) | 0 | 0 of 6800 | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.stone) | wins ≥ 70% | 92.5% [89.5, 94.7] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.bronze) | wins ≥ 70% | 98.0% [96.1, 99.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.medieval) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.gunpowder) | wins ≥ 70% | 75.0% [70.5, 79.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.industrial) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.modern) | wins ≥ 70% | 88.8% [85.3, 91.5] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.future) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.cosmic) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Matches that crashed (exploits, g5.short.medieval) | 0 | 0 of 4400 | PASS | 30643b66 | 2026-12-26 15:56 | g5.short.medieval/exploits.json |  |
| G7 | Matches that crashed (balance, g7.mirror.full) | 0 | 0 of 2000 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War median length | 15:00 ± 45 s (A18.12) | 13:50 | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 14:13): not the drop's |
| G7 | Full War matches between 12:00 and 17:00 | ≥ 80% | 48.6% | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 51.1%): not the drop's |
| G7 | Full War Final Bell rate | ≤ 5% (A18.12) | 3.9% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War contact between the turret covers | reported, not gated | 68.6% | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | share of seconds with a contact point (A17.14, reported) |
| G7 | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:53 | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 1:53): not the drop's |
| G7 | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:53 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:14 | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 2:14): not the drop's |
| G7 | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:14 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:18 | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 2:19): not the drop's |
| G7 | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:18 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:21 | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 2:21): not the drop's |
| G7 | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:21 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:21 | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 2:21): not the drop's |
| G7 | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:21 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 16.5 s | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War: research share of gold | 15-25% (A18.12) | 17.4% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War: research items per side (median) | reported, not gated | 8.0 | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | reported |
| G7 | Full War first-mover advantage (side 0 score) | 47-53% | 48.9% [46.7, 51.1] | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War turret share of kills | reported, not gated | 6.5% | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | reported only (A16.5) |
| G7 | Full War: power share of gold | 8-16% (A2.9.12) | 14.4% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 17.4% | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 17.0%): not the drop's |
| G7 | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 35.4% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 335 (max 550) | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.11) | FAIL | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | live: 2.0 (mean 2.10) (pass) |
| G7 | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 76.7% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 68.2% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 0.97): not the drop's |
| G7 | Full War: casts per side per match (median) | reported, not gated | 12.0 | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| G7 | Base time to kill, stone (60 pop of L1 Commons) | 40-60 s | 100.5 s | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 100.5 s): not the drop's |
| G7 | Base time to kill, bronze (60 pop of L1 Commons) | 40-60 s | 95.0 s | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 95.0 s): not the drop's |
| G7 | Base time to kill, medieval (60 pop of L1 Commons) | 40-60 s | 102.8 s | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 102.8 s): not the drop's |
| G7 | Base time to kill, gunpowder (60 pop of L1 Commons) | 40-60 s | 73.0 s | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 73.0 s): not the drop's |
| G7 | Base time to kill, industrial (60 pop of L1 Commons) | 40-60 s | 100.0 s | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 100.0 s): not the drop's |
| G7 | Base time to kill, modern (60 pop of L1 Commons) | 40-60 s | 78.8 s | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 78.8 s): not the drop's |
| G7 | Base time to kill, future (60 pop of L1 Commons) | 40-60 s | 111.2 s | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 111.2 s): not the drop's |
| G7 | Base time to kill, cosmic (60 pop of L1 Commons) | 40-60 s | 62.3 s | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json | fails on the live content too (live: 62.3 s): not the drop's |
| G7 | Power budget, rockslide (sweep) | 80-100% of bonker / 20-30% of tuskback | 150 HP: 94% / 27% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, stampede (charge) | 60-95% of bonker / 15-27% of tuskback | 150 HP: 94% / 27% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, meteor_shower (bombard) | 80-100% of bonker / 20-30% of tuskback | 140 HP: 88% / 25% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sticky_tar (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of bonker | 19.2 unit-s per 100 g; damage 38% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, tangle_vines (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of bonker | 12.8 unit-s per 100 g; damage 35% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, pebble_hail (volley) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, hunt_cry (rally) | shields + heals ≤ 70% of bonker; stats within the A18.2 caps; ≤ 8 units | 0%; 8 units | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, hunters_spear (strike) | 55-65% of tuskback; never kills a full tuskback or sabertooth | 340: 61%; sabertooth takes 170 of 380 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, tidal_wave (sweep) | 80-100% of hoplite / 20-30% of war_chariot | 170 HP: 89% / 27% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, chariot_rush (charge) | 60-95% of hoplite / 15-27% of war_chariot | 160 HP: 84% / 25% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, zeus_bolts (bombard) | 80-100% of hoplite / 20-30% of war_chariot | 162 HP: 85% / 26% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, medusa_gaze (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of hoplite | 13.3 unit-s per 100 g; damage 0% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, charybdis (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of hoplite | 14.4 unit-s per 100 g; damage 38% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, aegis (ward) | shields + heals ≤ 70% of hoplite; stats within the A18.2 caps; ≤ 8 units | 63%; 8 units | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sandstorm (signal) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, apollo_arrow (strike) | 55-65% of war_chariot; never kills a full war_chariot or scorpion | 380: 60%; scorpion takes 190 of 330 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, arrow_storm (bombard) | 80-100% of footman / 20-30% of destrier_knight | 196 HP: 91% / 26% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, knights_charge (charge) | 60-95% of footman / 15-27% of destrier_knight | 180 HP: 83% / 24% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, caltrops (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of footman | 22.4 unit-s per 100 g; damage 37% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, boiling_oil (sweep) | 80-100% of footman / 20-30% of destrier_knight | 200 HP: 93% / 26% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, great_bell (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of footman | 13.3 unit-s per 100 g; damage 0% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, royal_decree (rally) | shields + heals ≤ 70% of footman; stats within the A18.2 caps; ≤ 8 units | 0%; 8 units | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, longbow_volley (volley) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, undermine (suppress) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, volley_fire (sweep) | 80-100% of corsair / 20-30% of cuirassier | 240 HP: 82% / 24% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, smoke_screen (cloud) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, broadside (bombard) | 80-100% of corsair / 20-30% of cuirassier | 270 HP: 93% / 26% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, boarding_nets (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of corsair | 12.8 unit-s per 100 g; damage 33% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, cannon_salute (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of corsair | 16.0 unit-s per 100 g; damage 45% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, rocket_volley (volley) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, horse_artillery (frontBarrage) | 60-95% of corsair / 15-27% of cuirassier | 230 HP: 79% / 23% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sharpshooter (strike) | 55-65% of cuirassier; never kills a full cuirassier or bronze_cannon | 610: 60%; bronze_cannon takes 305 of 500 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, gun_line (sweep) | 80-100% of riveter / 20-30% of steam_golem | 280 HP: 85% / 24% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, iron_horse (charge) | 60-95% of riveter / 15-27% of steam_golem | 260 HP: 79% / 22% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, zeppelin_raid (bombard) | 80-100% of riveter / 20-30% of steam_golem | 281 HP: 85% / 24% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, barbed_wire (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of riveter | 19.2 unit-s per 100 g; damage 36% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, great_magnet (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of riveter | 12.8 unit-s per 100 g; damage 34% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, shrapnel_shells (volley) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, railway_gun (strike) | 55-65% of steam_golem; never kills a full steam_golem or sapper | 710: 60%; sapper takes 355 of 560 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, field_hospital (mend) | shields + heals ≤ 70% of riveter; stats within the A18.2 caps; ≤ 8 units | 68%; 8 units | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, strafing_run (sweep) | 80-100% of trench_raider / 20-30% of tankette | 360 HP: 91% / 26% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, paratroopers (drop) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, carpet_bomber (bombard) | 80-100% of trench_raider / 20-30% of tankette | 360 HP: 91% / 26% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, aa_screen (flak) | ≤ 100% of gyrocopter at the centre | 720 of 740: 97% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, concussion_shells (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of trench_raider | 20.0 unit-s per 100 g; damage 45% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, creeping_barrage (volley) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, tank_rush (charge) | 60-95% of trench_raider / 15-27% of tankette | 340 HP: 86% / 25% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sniper_team (strike) | 55-65% of tankette; never kills a full tankette or gyrocopter | 895: 65%; gyrocopter takes 447 of 740 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, orbital_lance (sweep) | 80-100% of photon_knight / 20-30% of walker_mech | 450 HP: 80% / 24% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, drone_swarm (frontBarrage) | 60-95% of photon_knight / 15-27% of walker_mech | 350 HP: 63% / 19% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, point_defense (bombard) | 80-100% of photon_knight / 20-30% of walker_mech | 540 HP: 96% / 29% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, stasis_field (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of photon_knight | 24.0 unit-s per 100 g; damage 0% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, nano_mesh (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of photon_knight | 24.0 unit-s per 100 g; damage 32% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, nanite_surge (mend) | shields + heals ≤ 70% of photon_knight; stats within the A18.2 caps; ≤ 8 units | 60%; 8 units | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, target_painter (signal) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, emp_blackout (suppress) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, starfall (bombard) | 80-100% of star_legionnaire / 20-30% of hover_tank | 608 HP: 87% / 24% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, comet_run (charge) | 60-95% of star_legionnaire / 15-27% of hover_tank | 600 HP: 86% / 24% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, singularity (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of star_legionnaire | 12.0 unit-s per 100 g; damage 31% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, solar_flare (sweep) | 80-100% of star_legionnaire / 20-30% of hover_tank | 560 HP: 80% / 22% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, pulsar_pulse (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of star_legionnaire | 16.0 unit-s per 100 g; damage 24% | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, warp_strike (drop) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, meteor_drizzle (volley) | no static budget (gated through its ±3 row) | - | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Power budget, ion_cannon (strike) | 55-65% of hover_tank; never kills a full hover_tank or warp_stalker | 1500: 60%; warp_stalker takes 750 of 1600 | PASS | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Damage per gold per card | reported, not gated | 46 cards, see table | INFO | 30643b66 | 2026-12-26 15:54 | g7.mirror.full/balance.json |  |
| G7 | Matches that crashed (exploits, g5.short) | 0 | 0 of 4400 | PASS | 30643b66 | 2026-12-26 15:51 | g5.short/exploits.json |  |
| G7 | Matches that crashed (balance, g7.mirror.standard) | 0 | 0 of 2000 | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War median length | 10:30 ± 30 s (A18.12) | 10:26 | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War matches between 8:30 and 12:30 | ≥ 80% | 65.1% | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | fails on the live content too (live: 65.3%): not the drop's |
| G7 | Standard War Final Bell rate | ≤ 8% (A18.12) | 6.8% | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War first clash (median) | 0:11-0:16 (A17.14) | 0:13 | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War contact between the turret covers | reported, not gated | 66.5% | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | share of seconds with a contact point (A17.14, reported) |
| G7 | Standard War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:56 | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | fails on the live content too (live: 1:56): not the drop's |
| G7 | Standard War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:56 | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:04 | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | fails on the live content too (live: 2:04): not the drop's |
| G7 | Standard War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:04 | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:12 | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | fails on the live content too (live: 2:14): not the drop's |
| G7 | Standard War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:12 | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 16.5 s | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: research share of gold | 15-25% (A18.12) | 17.1% | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: research items per side (median) | 5-8 (A18.12) | 7.0 | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War first-mover advantage (side 0 score) | 47-53% | 50.9% [48.7, 53.1] | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War turret share of kills | reported, not gated | 5.2% | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | reported only (A16.5) |
| G7 | Standard War: power share of gold | 8-16% (A2.9.12) | 13.3% | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: power share of enemy value killed | 5-12% (A2.9.12) | 20.4% | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | fails on the live content too (live: 18.9%): not the drop's |
| G7 | Standard War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 42.2% | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | fails on the live content too (live: 41.2%): not the drop's |
| G7 | Standard War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 335 (max 500) | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.06) | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | fails on the live content too (live: 1.0 (mean 2.04)): not the drop's |
| G7 | Standard War: age stays with a cast | ≥ 70% (A2.9.12) | 73.2% | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: age stays with a Field cast | ≥ 50% (A2.9.12) | 63.6% | PASS | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 1.04 | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | fails on the live content too (live: 1.04): not the drop's |
| G7 | Standard War: casts per side per match (median) | reported, not gated | 9.0 | INFO | 30643b66 | 2026-12-26 15:51 | g7.mirror.standard/balance.json | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| G7 | Matches that crashed | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:48 | g7.forts.camp/forts.json |  |
| G7 | camp vs the wall (w1.gunpowder) | within ±3 points | -1.3 pts [-5.4, 2.8] | PASS | 30643b66 | 2026-12-26 15:48 | g7.forts.camp/forts.json |  |
| G7 | camp vs the wall Bell Δ (w1.gunpowder) | within ±5 points | 0.8 pts [-3.4, 5.0] | PASS | 30643b66 | 2026-12-26 15:48 | g7.forts.camp/forts.json |  |
| G7 | camp vs the wall (w1.industrial) | within ±3 points | -2.5 pts [-5.9, 0.8] | PASS | 30643b66 | 2026-12-26 15:48 | g7.forts.camp/forts.json |  |
| G7 | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -7.4 pts [-11.0, -3.8] | FAIL | 30643b66 | 2026-12-26 15:48 | g7.forts.camp/forts.json | live: -4.7 pts [-8.3, -1.1] (pass) |
| G7 | Matches played | reported, not gated | 4000 | INFO | 30643b66 | 2026-12-26 15:48 | g7.forts.camp/forts.json |  |
| G7 | Matches that crashed (balance, g7.mirror.short) | 0 | 0 of 2000 | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War median length | 7:00 ± 30 s (A18.12) | 7:15 | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War matches between 5:30 and 8:30 | ≥ 80% | 89.6% | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War Final Bell rate | ≤ 10% (A18.12) | 2.2% | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War first clash (median) | 0:11-0:16 (A17.14) | 0:13 | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War contact between the turret covers | reported, not gated | 66.7% | INFO | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json | share of seconds with a contact point (A17.14, reported) |
| G7 | Short War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War stay in position 2 (median) | reported, not gated | 1:56 | INFO | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json | 1:30-1:45 (A18.3.1) |
| G7 | Short War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:56 | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War: research share of gold | 15-25% (A18.12) | 16.9% | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War: research items per side (median) | reported, not gated | 5.0 | INFO | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json | reported |
| G7 | Short War: power share of gold | 8-16% (A2.9.12) | 13.6% | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War: power share of enemy value killed | 5-12% (A2.9.12) | 16.8% | INFO | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json | fails on the live content too (live: 16.8%): not the drop's |
| G7 | Short War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 36.2% | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 250 (max 550) | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.49) | INFO | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json | fails on the live content too (live: 1.0 (mean 2.49)): not the drop's |
| G7 | Short War: age stays with a cast | ≥ 70% (A2.9.12) | 75.7% | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War: age stays with a Field cast | ≥ 50% (A2.9.12) | 72.8% | PASS | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json |  |
| G7 | Short War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 | INFO | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json | fails on the live content too (live: 0.97): not the drop's |
| G7 | Short War: casts per side per match (median) | reported, not gated | 8.0 | INFO | 30643b66 | 2026-12-26 15:48 | g7.mirror.short/balance.json | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.grand_marshal) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:48 | g1.gunpowder.grand_marshal/balance.json |  |
| G7 | Damage per gold per card [w1.gunpowder] | reported, not gated | 7 cards, see table | INFO | 30643b66 | 2026-12-26 15:48 | g1.gunpowder.grand_marshal/balance.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.standard.b) | 0 | 0 of 4800 | PASS | 30643b66 | 2026-12-26 15:47 | g7.exploits.standard.b/exploits.json |  |
| G7 | No power vs the Balanced script (standard) | wins 20-40% (loses 60-80%, A2.9.12) | 39.8% [35.1, 44.6] | PASS | 30643b66 | 2026-12-26 15:47 | g7.exploits.standard.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave, vs the power hoarder (standard) | +5 to +20 points (A2.9.12) | -0.3 points (99.8% vs 100.0%) | INFO | 30643b66 | 2026-12-26 15:47 | g7.exploits.standard.b/exploits.json | fails on the live content too (live: +0.0 points (100.0% vs 100.0%)): not the drop's |
| G7 | Bait, then wave minus plain wave vs tier 5 (standard) | reported, not gated | -0.8 points (7.5% vs 8.3%) | INFO | 30643b66 | 2026-12-26 15:47 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Bait, then wave minus plain wave vs tier 7 (standard) | reported, not gated | -0.8 points (4.0% vs 4.8%) | INFO | 30643b66 | 2026-12-26 15:47 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Gate sniper: strike value per gold (standard) | reported, not gated | 1.03 over 9845 strikes | INFO | 30643b66 | 2026-12-26 15:47 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected < 1.0) |
| G7 | No research vs the researching Balanced script (standard) | wins ≤ 30% (A18.12) | 30.9% [26.5, 35.6] | FAIL | 30643b66 | 2026-12-26 15:47 | g7.exploits.standard.b/exploits.json | live: 29.5% [25.2, 34.1] (pass) |
| G7 | A few soldiers, then evolve vs Normal, tier IV (standard) | wins ≤ 10% (A18.12) | 15.4% [12.2, 19.2] | INFO | 30643b66 | 2026-12-26 15:47 | g7.exploits.standard.b/exploits.json | fails on the live content too (live: 15.3% [12.1, 19.1]): not the drop's |
| G7 | A few soldiers, then evolve vs Hard, tier VI (standard) | wins ≤ 2% (A18.12) | 0.5% [0.1, 1.8] | PASS | 30643b66 | 2026-12-26 15:47 | g7.exploits.standard.b/exploits.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.wall_gunner) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:45 | g1.gunpowder.wall_gunner/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.dragoon) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:41 | g1.gunpowder.dragoon/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.voltigeurs) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:38 | g1.gunpowder.voltigeurs/balance.json |  |
| G7 | Matches that crashed [w1.industrial] (balance, g1.industrial.armoured_car) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:35 | g1.industrial.armoured_car/balance.json |  |
| G7 | Damage per gold per card [w1.industrial] | reported, not gated | 8 cards, see table | INFO | 30643b66 | 2026-12-26 15:35 | g1.industrial.armoured_car/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.highlander) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:35 | g1.gunpowder.highlander/balance.json |  |
| G7 | Matches that crashed [w1.industrial] (balance, g1.industrial.steam_driller) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:32 | g1.industrial.steam_driller/balance.json |  |
| G7 | Matches that crashed (exploits, g5.full) | 0 | 0 of 4400 | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.bronze_cannon) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:32 | g1.gunpowder.bronze_cannon/balance.json |  |
| G7 | Matches that crashed [w1.industrial] (balance, g1p.bomb_bowler) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:30 | g1p.bomb_bowler/balance.json |  |
| G7 | Matches that crashed [w1.industrial] (balance, g1.industrial.steam_tractor) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:29 | g1.industrial.steam_tractor/balance.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1.medieval.lindworm) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:29 | g1.medieval.lindworm/balance.json |  |
| G7 | Damage per gold per card [w1.medieval] | reported, not gated | 8 cards, see table | INFO | 30643b66 | 2026-12-26 15:29 | g1.medieval.lindworm/balance.json |  |
| G7 | Matches that crashed [w1.industrial] (balance, g1p.carbineer) | 0 | 0 of 2000 | PASS | 30643b66 | 2026-12-26 15:28 | g1p.carbineer/balance.json |  |
| G7 | Matches that crashed [w1.industrial] (balance, g1.industrial.iron_mantlet) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:26 | g1.industrial.iron_mantlet/balance.json |  |
| G7 | Matches that crashed [w1.bronze] (balance, g1.bronze.hydra) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:26 | g1.bronze.hydra/balance.json |  |
| G7 | Damage per gold per card [w1.bronze] | reported, not gated | 8 cards, see table | INFO | 30643b66 | 2026-12-26 15:26 | g1.bronze.hydra/balance.json |  |
| G7 | Matches that crashed [w1.industrial] (balance, g1p.coal_miners) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:25 | g1p.coal_miners/balance.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.standard.a) | 0 | 0 of 10400 | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first) vs tier VII (standard) | wins ≤ 55% | 9.8% [7.2, 13.1] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first): reaches the final age (median) | reported, not gated | 7:40 (71% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | 4-turret turtle with Hold vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold: reaches the final age (median) | reported, not gated | 9:37 (96% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Cheapest-unit spam vs tier VII (standard) | wins ≤ 20% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Cheapest-unit spam: reaches the final age (median) | reported, not gated | 7:02 (47% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap vs tier VII (standard) | wins ≤ 55% | 16.0% [12.7, 19.9] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap: reaches the final age (median) | reported, not gated | 9:16 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mass splash vs tier VII (standard) | wins ≤ 55% | 1.0% [0.4, 2.5] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mass splash: reaches the final age (median) | reported, not gated | 8:21 (92% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heal stacking vs tier VII (standard) | wins ≤ 55% | 1.3% [0.5, 2.9] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heal stacking: reaches the final age (median) | reported, not gated | 8:31 (96% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | XP bank and double evolve vs tier VII (standard) | wins ≤ 55% | 2.3% [1.2, 4.2] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | XP bank and double evolve: reaches the final age (median) | reported, not gated | 8:44 (93% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power saved for evolve moments vs tier VII (standard) | wins ≤ 55% | 3.8% [2.3, 6.1] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power saved for evolve moments: reaches the final age (median) | reported, not gated | 7:21 (97% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Random spam vs tier VII (standard) | wins ≤ 15% | 9.5% [7.0, 12.8] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Random spam: reaches the final age (median) | reported, not gated | 5:30 (47% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns) vs tier VII (standard) | wins ≤ 55% | 2.3% [1.2, 4.2] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns): reaches the final age (median) | reported, not gated | 6:27 (27% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets): reaches the final age (median) | reported, not gated | 9:37 (98% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 8.3% [5.9, 11.4]; live 12.0% [9.2, 15.6]; drop − live -3.7 points | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall): reaches the final age (median) | reported, not gated | 8:22 (98% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences): reaches the final age (median) | reported, not gated | 10:01 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement) vs tier VII (standard) | wins ≤ 55% | 0.5% [0.1, 1.8] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement): reaches the final age (median) | reported, not gated | 8:14 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s) vs tier VII (standard) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s): reaches the final age (median) | reported, not gated | 9:05 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (standard) | wins ≤ 40% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (standard): matches at the Final Bell | ≤ 20% (A2.9.12) | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit): reaches the final age (median) | reported, not gated | 9:12 (98% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave): reaches the final age (median) | reported, not gated | 9:52 (93% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power spam (both slots on every reload) vs tier VII (standard) | wins ≤ 45% | 3.5% [2.1, 5.8] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power spam (both slots on every reload): reaches the final age (median) | reported, not gated | 8:56 (97% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload) vs tier VII (standard) | wins ≤ 45% | 2.3% [1.2, 4.2] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload): reaches the final age (median) | reported, not gated | 8:33 (98% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area) vs tier VII (standard) | wins ≤ 45% | 3.0% [1.7, 5.2] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area): reaches the final age (median) | reported, not gated | 7:34 (93% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mono Long range vs tier VII (standard) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mono Long range: reaches the final age (median) | reported, not gated | 5:34 (0% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind): reaches the final age (median) | reported, not gated | 9:36 (99% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 41.3% [36.5, 46.1]; live 45.0% [40.2, 49.9]; drop − live -3.7 points | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura): reaches the final age (median) | reported, not gated | 8:27 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 42.3% [37.5, 47.1]; live 24.9% [20.9, 29.3]; drop − live +17.4 points | FAIL | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json | a held ball: 17.4 points over its live row |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry): reaches the final age (median) | reported, not gated | 8:12 (98% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler vs the same script without stance play (standard) | ≤ 4.3% + 2 points | 0.5% [0.1, 1.8] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer vs the same script without stance play (standard) | ≤ 4.3% + 2 points | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G7 | spear_hunter vs tuskback (stone; A2.14: 65-85) | 65-85% | 78.6% (6 v 4) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 78.6% (6 v 4) |
| G7 | spear_hunter vs woolly_rhino (stone; A2.14: 65-85) | 65-85% | 86.7% (6 v 4) | FAIL | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 86.7% (6 v 4), outside the band there too |
| G7 | bonker vs spear_hunter (stone; A2.14: ≥ 65) | ≥ 65% | 72.6% (14 v 7) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 72.6% (14 v 7) |
| G7 | phalangite vs war_chariot (bronze; A2.14: 65-85) | 65-85% | 80.2% (6 v 4) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 80.2% (6 v 4) |
| G7 | phalangite vs war_elephant (bronze; A2.14: 65-85) | 65-85% | 87.0% (6 v 4) | FAIL | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 87.0% (6 v 4), outside the band there too |
| G7 | hoplite vs phalangite (bronze; A2.14: ≥ 65) | ≥ 65% | 68.7% (14 v 7) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 68.7% (14 v 7) |
| G7 | pikeman vs destrier_knight (medieval; A2.14: 65-85) | 65-85% | 85.8% (6 v 4) | FAIL | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 85.8% (6 v 4), outside the band there too |
| G7 | pikeman vs greatsword_knight (medieval; A2.14: 65-85) | 65-85% | 83.0% (6 v 4) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 83.0% (6 v 4) |
| G7 | footman vs pikeman (medieval; A2.14: ≥ 65) | ≥ 65% | 72.2% (14 v 7) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 72.2% (14 v 7) |
| G7 | grenadier vs cuirassier (gunpowder; A2.14: 65-85) | 65-85% | 79.7% (6 v 4) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 88.0% (6 v 4), outside the band there too |
| G7 | grenadier vs dragoon (gunpowder; A2.14: 65-85) | 65-85% | 66.9% (6 v 4) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 66.9% (6 v 4) |
| G7 | corsair vs grenadier (gunpowder; A2.14: ≥ 65) | ≥ 65% | 69.7% (14 v 7) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 69.7% (14 v 7) |
| G7 | harpoon_gunner vs steam_golem (industrial; A2.14: 65-85) | 65-85% | 75.9% (6 v 4) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 83.8% (6 v 4) |
| G7 | harpoon_gunner vs steam_tractor (industrial; A2.14: 65-85) | 65-85% | 84.1% (6 v 4) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 78.6% (6 v 4) |
| G7 | riveter vs harpoon_gunner (industrial; A2.14: ≥ 65) | ≥ 65% | 82.0% (14 v 7) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 82.0% (14 v 7) |
| G7 | Matches that crashed (exploits, g5.standard) | 0 | 0 of 4400 | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.mammoth_matriarch) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:23 | g1.stone.mammoth_matriarch/balance.json |  |
| G7 | Damage per gold per card [w1.stone] | reported, not gated | 8 cards, see table | INFO | 30643b66 | 2026-12-26 15:23 | g1.stone.mammoth_matriarch/balance.json |  |
| G7 | Matches that crashed [w1.industrial] (balance, g1.industrial.sapper) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:23 | g1.industrial.sapper/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1p.blunderbuss) | 0 | 0 of 4000 | PASS | 30643b66 | 2026-12-26 15:22 | g1p.blunderbuss/balance.json |  |
| G8 | gunpowder: Heavy Commons vs corsair | ≥ 65.0% each | cuirassier 70.6%, dragoon 76.5% | PASS | 30643b66 | 2026-12-26 16:35 | static |  |
| G8 | industrial: Heavy Commons vs riveter | ≥ 65.0% each | steam_tractor 72.8%, steam_golem 74.4% | PASS | 30643b66 | 2026-12-26 16:35 | static |  |
| G8 | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | 30.4% over 399 matches | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | G8: reported (28.5-31.2% before the drop) |
| G8 | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | 29.5% over 399 matches | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | G8: reported (28.5-31.2% before the drop) |
| G8 | Mono Heavy spam vs tier VII (short) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G8 | Mono Heavy spam: reaches the final age (median) | reported, not gated | 2:25 (100% of matches) | INFO | 30643b66 | 2026-12-26 16:01 | g7.exploits.short.a/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.stone) | wins ≤ 35% | 1.0% [0.4, 2.5] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.bronze) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.medieval) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.gunpowder) | wins ≤ 35% | 3.3% [1.9, 5.5] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.industrial) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.modern) | wins ≤ 35% | 2.8% [1.5, 4.9] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.future) | wins ≤ 35% | 1.3% [0.5, 2.9] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.cosmic) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy spam vs tier VII (standard) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G8 | Mono Heavy spam: reaches the final age (median) | reported, not gated | 7:42 (42% of matches) | INFO | 30643b66 | 2026-12-26 15:23 | g7.exploits.standard.a/exploits.json |  |
| G8 | tuskback vs bonker (stone; G8: ≥ 65) | ≥ 65% | 77.2% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 77.2% (5 v 15) |
| G8 | woolly_rhino vs bonker (stone; G8: ≥ 65) | ≥ 65% | 83.7% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 83.7% (5 v 15) |
| G8 | war_chariot vs hoplite (bronze; G8: ≥ 65) | ≥ 65% | 79.2% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 79.2% (5 v 15) |
| G8 | war_elephant vs hoplite (bronze; G8: ≥ 65) | ≥ 65% | 81.8% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 81.8% (5 v 15) |
| G8 | destrier_knight vs footman (medieval; G8: ≥ 65) | ≥ 65% | 71.1% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 71.1% (5 v 15) |
| G8 | greatsword_knight vs footman (medieval; G8: ≥ 65) | ≥ 65% | 76.3% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 76.3% (5 v 15) |
| G8 | cuirassier vs corsair (gunpowder; G8: ≥ 65) | ≥ 65% | 70.6% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 69.2% (5 v 15) |
| G8 | dragoon vs corsair (gunpowder; G8: ≥ 65) | ≥ 65% | 76.5% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 74.9% (5 v 15) |
| G8 | steam_golem vs riveter (industrial; G8: ≥ 65) | ≥ 65% | 74.4% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 72.2% (5 v 15) |
| G8 | steam_tractor vs riveter (industrial; G8: ≥ 65) | ≥ 65% | 72.8% (5 v 15) | PASS | 30643b66 | 2026-12-26 15:23 | duels/duels.json | drop 1: 73.3% (5 v 15) |
| G9 | Worst-case Full War per unit-tick: the drop over the live content | ≤ +15% | -1.0% (0.90 against 0.91 µs; unit-ticks 716292 against 718767) | PASS | 30643b66 | 2026-12-26 16:16 | bench/bench.json |  |
| G9 | Worst-case Full War on the drop's content | ≤ 850 ms (B3) | 645 ms | PASS | 30643b66 | 2026-12-26 16:16 | bench/bench.json |  |
| G9 | Worst-case Full War with the Legion | ≤ 850 ms (B3) | 633 ms | PASS | 30643b66 | 2026-12-26 16:16 | bench/bench.json |  |
| G9 | Worst-case Full War, raw: the drop over the live content | reported, not gated | -1.3% (645 against 653 ms) | INFO | 30643b66 | 2026-12-26 16:16 | bench/bench.json | reported: the drop's battle keeps more troops alive, so the raw ratio counts the bigger armies as code |
| G9 | Worst-case Full War per unit-tick, fastest replays: the drop over the live content | reported, not gated | +4.4% (625 against 601 ms) | INFO | 30643b66 | 2026-12-26 16:16 | bench/bench.json | reported beside the gated medians: interference only ever adds time |
| G9 | Battle sizes (ticks, units spawned, unit-ticks) | reported, not gated | live content: 21000 ticks, 759 units, 718767 unit-ticks; drop content: 21000 ticks, 758 units, 716292 unit-ticks; drop content with the Legion: 20800 ticks, 747 units, 710452 unit-ticks | INFO | 30643b66 | 2026-12-26 16:16 | bench/bench.json |  |
| G10 | Readability | captures of every tell (SIG-VIEW) and the owner's video check | - | PENDING | 30643b66 | 2026-12-26 16:35 | static | SIG-VIEW captures and the owner's video check |
| WP | War Path wp.stone.l01 (w1.stone, grogg at tier 0, level 1): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 100.0% [99.0, 100.0]; live 100.0% [99.0, 100.0]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.stone.l01 (w1.stone, grogg at tier 0, level 1): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 100.0% [99.0, 100.0]; live 100.0% [99.0, 100.0]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.stone.l02 (w1.stone, pip at tier 0, level 1): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 96.3% [93.9, 97.7]; live 96.3% [93.9, 97.7]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.stone.l02 (w1.stone, pip at tier 0, level 1): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 97.9% [95.9, 98.9]; live 97.9% [95.9, 98.9]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.stone.l03 (w1.stone, pip at tier 0, level 1): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 96.3% [93.9, 97.7]; live 96.3% [93.9, 97.7]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.stone.l03 (w1.stone, pip at tier 0, level 1): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 97.9% [95.9, 98.9]; live 97.9% [95.9, 98.9]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.stone.l04 (w1.stone, kettle at tier 0, level 1): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 58.0% [53.1, 62.7]; live 58.0% [53.1, 62.7]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.stone.l04 (w1.stone, kettle at tier 0, level 1): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 65.9% [61.1, 70.4]; live 65.9% [61.1, 70.4]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.stone.l05 (w1.stone, kettle at tier 1, level 1): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 23.6% [19.7, 28.0]; live 23.6% [19.7, 28.0]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.stone.l05 (w1.stone, kettle at tier 1, level 1): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 28.3% [24.1, 32.9]; live 28.3% [24.1, 32.9]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l01 (w1.bronze, pip at tier 0, level 2): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 96.9% [94.7, 98.2]; live 96.9% [94.7, 98.2]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l01 (w1.bronze, pip at tier 0, level 2): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 96.9% [94.7, 98.2]; live 96.9% [94.7, 98.2]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l02 (w2.stone, kettle at tier 1, level 2): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 66.5% [61.7, 70.9]; live 66.5% [61.7, 70.9]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l02 (w2.stone, kettle at tier 1, level 2): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 75.5% [71.1, 79.5]; live 75.5% [71.1, 79.5]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l03 (w2.stone, moss at tier 1, the bot at level 1, the player at 2): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 52.6% [47.7, 57.5]; live 52.6% [47.7, 57.5]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l03 (w2.stone, moss at tier 1, the bot at level 1, the player at 2): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 54.3% [49.4, 59.1]; live 54.3% [49.4, 59.1]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l04 (w2.stone, pip at tier 1, level 2): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 95.9% [93.5, 97.4]; live 95.9% [93.5, 97.4]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l04 (w2.stone, pip at tier 1, level 2): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 94.5% [91.8, 96.3]; live 94.5% [91.8, 96.3]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l05 (w2.stone, ledger at tier 2, the bot at level 1, the player at 2): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 83.0% [79.0, 86.4]; live 83.0% [79.0, 86.4]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.bronze.l05 (w2.stone, ledger at tier 2, the bot at level 1, the player at 2): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 81.6% [77.5, 85.1]; live 81.6% [77.5, 85.1]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1, level 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 43.0% [38.2, 47.9]; live 43.0% [38.2, 47.9]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1, level 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 45.5% [40.7, 50.4]; live 45.5% [40.7, 50.4]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2, the bot at level 2, the player at 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 93.3% [90.4, 95.3]; live 93.3% [90.4, 95.3]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2, the bot at level 2, the player at 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 87.1% [83.5, 90.1]; live 87.1% [83.5, 90.1]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l03 (w2.bronze, moss at tier 2, level 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 43.9% [39.1, 48.8]; live 43.9% [39.1, 48.8]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l03 (w2.bronze, moss at tier 2, level 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 43.8% [39.0, 48.6]; live 43.8% [39.0, 48.6]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l04 (w2.bronze, kettle at tier 2, level 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 94.0% [91.2, 95.9]; live 94.0% [91.2, 95.9]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l04 (w2.bronze, kettle at tier 2, level 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 95.1% [92.6, 96.8]; live 95.1% [92.6, 96.8]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l05 (short, boomsworth at tier 3, level 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 37.8% [33.1, 42.6]; live 37.8% [33.1, 42.6]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| WP | War Path wp.medieval.l05 (short, boomsworth at tier 3, level 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 35.5% [31.0, 40.3]; live 35.5% [31.0, 40.3]; drop − live 0.0 pts [0.0, 0.0] | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| RAID | Matches that crashed (sigrows, sigrows) | 0 | 0 of 26280 | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json |  |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 2 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 359 matches; mean raid share 0.8% | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 3 (the Generals' War Plans) | reported, not gated | 0.8% [0.3, 2.4] of 360 matches; mean raid share 1.0% | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 4 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 358 matches; mean raid share 1.6% | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: War Path stone levels (Normal) | reported, not gated | 3.0% [1.4, 6.4] of 199 matches; mean raid share 2.5% | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: War Path bronze levels (Normal) | reported, not gated | 3.0% [1.4, 6.5] of 198 matches; mean raid share 2.2% | INFO | 30643b66 | 2026-12-26 16:05 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |



## Cards the drop changed (G1)



| Card | Age | Why |
| --- | --- | --- |
| mammoth_matriarch | stone | rules |
| hydra | bronze | rules |
| lindworm | medieval | rules |
| fusilier | gunpowder | rules |
| cuirassier | gunpowder | rules |
| bronze_cannon | gunpowder | rules |
| highlander | gunpowder | rules |
| voltigeurs | gunpowder | rules |
| dragoon | gunpowder | rules |
| wall_gunner | gunpowder | rules |
| grand_marshal | gunpowder | rules |
| riveter | industrial | rules |
| carbineer | industrial | rules |
| steam_golem | industrial | rules |
| sapper | industrial | rules |
| iron_mantlet | industrial | rules |
| steam_tractor | industrial | rules |
| steam_driller | industrial | rules |
| armoured_car | industrial | rules |



## G1 baseline probes



| Age | Changed baseline card | Probe | How |
| --- | --- | --- | --- |
| gunpowder | fusilier | blunderbuss | the first unchanged ranged card (common) |
| gunpowder | cuirassier | - | no unchanged heavy card in gunpowder: the lead picks a stand-in |
| industrial | riveter | coal_miners | the first unchanged infantry card (common) |
| industrial | carbineer | bomb_bowler | the first unchanged ranged card (common) |
| industrial | steam_golem | - | no unchanged heavy card in industrial: the lead picks a stand-in |



## G2 named counters



| Card | Family | Counter | Matrix | Scenario | Verdict | Note |
| --- | --- | --- | --- | --- | --- | --- |
| bonker | shove | tuskback | 77.2% | - | PASS |  |
| bonker | shove | woolly_rhino | 83.7% | - | PASS |  |
| bonker | shove | cave_bear | 82.0% | - | PASS |  |
| pebbler | ricochet | hide_shield | 71.2% | - | PASS |  |
| pebbler | ricochet | atlatl_thrower | 91.2% | - | PASS |  |
| pebbler | ricochet | sabertooth | 70.5% | - | PASS |  |
| tuskback | momentum | spear_hunter | 78.6% | - | PASS |  |
| tuskback | momentum | boulder_hurler | 77.3% | - | PASS |  |
| tuskback | momentum | hunting_wolves | 27.9% | charge: 89.2% | PASS | scenario charge: 89.2% (counter scores ≥ 60.0%); 15 × hunting_wolves holding at 450 vs 5 × tuskback charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| spear_hunter | reach | bonker | 72.6% | - | PASS |  |
| spear_hunter | reach | hunting_wolves | 66.8% | - | PASS |  |
| spear_hunter | reach | pebbler | 66.2% | - | PASS |  |
| drum_shaman | aura | sabertooth | 92.8% | - | PASS |  |
| drum_shaman | aura | atlatl_thrower | 100.0% | - | PASS |  |
| drum_shaman | aura | rockfall_shaman | 100.0% | - | PASS |  |
| sabertooth | leap | cave_bear | 77.7% | - | PASS |  |
| sabertooth | leap | woolly_rhino | 68.4% | - | PASS |  |
| sabertooth | leap | tuskback | 69.3% | - | PASS |  |
| mammoth_matriarch | overrun | spear_hunter | 29.5% | overrun: 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) | FAIL | below 60 in the matrix: the plain matchup (PLAN-2 8.1 item 11); scenario overrun: 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) (Overrun takes ≤ 2 points from the answer (on against off): not Overrun's doing); 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 32.8% |
| mammoth_matriarch | overrun | boulder_hurler | 41.5% | overrun: 41.1% with Overrun, 40.2% without (Overrun takes -0.9 points) | FAIL | below 60 in the matrix: the plain matchup (PLAN-2 8.1 item 11); scenario overrun: 41.1% with Overrun, 40.2% without (Overrun takes -0.9 points) (Overrun takes ≤ 2 points from the answer (on against off): not Overrun's doing); 7 × boulder_hurler holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 40.2% |
| hunting_wolves | squad | woolly_rhino | 72.5% | - | PASS |  |
| hunting_wolves | squad | cave_bear | 77.3% | - | PASS |  |
| hide_shield | cover | atlatl_thrower | 36.4% | G6's cut: value 0.0; equal gold 58.9% | PASS | breaker (G6's cut, cover.off.hide_shield): value 0.0 against it, 13.0 against pebbler (cut 13.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 58.9% |
| hide_shield | cover | rockfall_shaman | 23.4% | G6's cut: value 1.0; equal gold 28.4% | PASS | breaker (G6's cut, cover.off.hide_shield): value 1.0 against it, 13.0 against pebbler (cut 12.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 28.4% |
| hide_shield | cover | boulder_hurler | 27.5% | G6's cut: value 0.0; equal gold 20.7% | PASS | breaker (G6's cut, cover.off.hide_shield): value 0.0 against it, 13.0 against pebbler (cut 13.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 20.7% |
| hide_shield | cover | tuskback | 80.2% | - | PASS |  |
| torch_runner | raider | bonker | 47.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × bonker holding its gate, w1.stone; raid 0 of 3600 base HP per run (the stone base has 8000); counter scores 83.4%; 0 run-pasts |
| torch_runner | raider | hide_shield | 45.2% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hide_shield holding its gate, w1.stone; raid 0 of 3600 base HP per run (the stone base has 8000); counter scores 86.6%; 0 run-pasts |
| torch_runner | raider | hunting_wolves | 40.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hunting_wolves holding its gate, w1.stone; raid 0 of 3600 base HP per run (the stone base has 8000); counter scores 87.1%; 0 run-pasts |
| bolas_thrower | snag | hide_shield | 89.6% | - | PASS |  |
| bolas_thrower | snag | atlatl_thrower | 97.6% | - | PASS |  |
| bolas_thrower | snag | sabertooth | 89.5% | - | PASS |  |
| woolly_rhino | hardened | boulder_hurler | 87.7% | - | PASS |  |
| woolly_rhino | hardened | spear_hunter | 86.7% | - | PASS |  |
| woolly_rhino | hardened | cave_bear | 72.3% | - | PASS |  |
| atlatl_thrower | longRange | sabertooth | 73.7% | - | PASS |  |
| atlatl_thrower | longRange | mammoth_matriarch | 91.1% | - | PASS |  |
| boulder_hurler | shatter | bonker | 73.2% | - | PASS |  |
| boulder_hurler | shatter | hunting_wolves | 71.2% | - | PASS |  |
| boulder_hurler | shatter | sabertooth | 74.6% | - | PASS |  |
| herbalist | heal | sabertooth | 93.5% | - | PASS |  |
| herbalist | heal | atlatl_thrower | 100.0% | - | PASS |  |
| herbalist | heal | rockfall_shaman | 89.3% | - | PASS |  |
| pelt_rager | frenzy | woolly_rhino | 81.8% | - | PASS |  |
| pelt_rager | frenzy | tuskback | 72.5% | - | PASS |  |
| pelt_rager | frenzy | cave_bear | 79.9% | - | PASS |  |
| beast_caller | summon | pebbler | 97.0% | - | PASS |  |
| beast_caller | summon | sabertooth | 89.1% | - | PASS |  |
| beast_caller | summon | atlatl_thrower | 100.0% | - | PASS |  |
| cave_bear | daze | spear_hunter | 76.7% | - | PASS |  |
| cave_bear | daze | boulder_hurler | 82.1% | - | PASS |  |
| cave_bear | daze | mammoth_matriarch | 80.8% | - | PASS |  |
| rockfall_shaman | callIn | sabertooth | 82.5% | - | PASS |  |
| rockfall_shaman | callIn | atlatl_thrower | 79.5% | - | PASS |  |
| elk_chieftain | warCry | spear_hunter | 85.3% | - | PASS |  |
| elk_chieftain | warCry | boulder_hurler | 91.5% | - | PASS |  |
| hoplite | shove | war_chariot | 79.2% | - | PASS |  |
| hoplite | shove | war_elephant | 81.8% | - | PASS |  |
| hoplite | shove | minotaur | 73.6% | - | PASS |  |
| javelineer | pierce | shield_bearer | 75.2% | - | PASS |  |
| javelineer | pierce | cretan_archer | 91.6% | - | PASS |  |
| javelineer | pierce | amazon_rider | 65.5% | - | PASS |  |
| war_chariot | momentum | phalangite | 80.2% | - | PASS |  |
| war_chariot | momentum | belly_bowman | 81.5% | - | PASS |  |
| phalangite | reach | hoplite | 68.7% | - | PASS |  |
| phalangite | reach | shield_bearer | 67.3% | - | PASS |  |
| phalangite | reach | javelineer | 66.2% | - | PASS |  |
| standard_bearer | aura | amazon_rider | 92.4% | - | PASS |  |
| standard_bearer | aura | cretan_archer | 100.0% | - | PASS |  |
| standard_bearer | aura | scorpion | 100.0% | - | PASS |  |
| scorpion | siegeRange | amazon_rider | 87.2% | - | PASS |  |
| scorpion | siegeRange | cretan_archer | 85.7% | - | PASS |  |
| bronze_colossus | deathBlast | belly_bowman | 89.6% | - | PASS |  |
| shield_bearer | cover | cretan_archer | 36.2% | G6's cut: value 0.0; equal gold 53.9% | PASS | breaker (G6's cut, cover.off.shield_bearer): value 0.0 against it, 12.2 against javelineer (cut 12.2; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 53.9% |
| shield_bearer | cover | scorpion | 6.7% | G6's cut: value 0.0; equal gold 13.6% | PASS | breaker (G6's cut, cover.off.shield_bearer): value 0.0 against it, 12.2 against javelineer (cut 12.2; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 13.6% |
| shield_bearer | cover | bronze_colossus | 88.6% | - | PASS |  |
| thracian_raider | raider | hoplite | 48.4% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × hoplite holding its gate, w1.bronze; raid 0 of 3567 base HP per run (the bronze base has 9280); counter scores 85.0%; 0 run-pasts |
| thracian_raider | raider | shield_bearer | 51.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × shield_bearer holding its gate, w1.bronze; raid 0 of 3567 base HP per run (the bronze base has 9280); counter scores 87.9%; 0 run-pasts |
| thracian_raider | raider | war_elephant | 67.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 15 × thracian_raider vs 5 × war_elephant holding its gate, w1.bronze; raid 0 of 3567 base HP per run (the bronze base has 9280); counter scores 79.8%; 0 run-pasts |
| rhodian_slingers | squad | discus_thrower | 70.2% | - | PASS |  |
| rhodian_slingers | squad | cretan_archer | 96.0% | - | PASS |  |
| rhodian_slingers | squad | javelineer | 76.7% | - | PASS |  |
| discus_thrower | ricochet | shield_bearer | 89.3% | - | PASS |  |
| discus_thrower | ricochet | cretan_archer | 93.9% | - | PASS |  |
| discus_thrower | ricochet | amazon_rider | 83.5% | - | PASS |  |
| war_elephant | hardened | belly_bowman | 91.7% | - | PASS |  |
| war_elephant | hardened | phalangite | 87.0% | - | PASS |  |
| war_elephant | hardened | war_chariot | 66.4% | - | PASS |  |
| cretan_archer | longRange | amazon_rider | 82.4% | - | PASS |  |
| cretan_archer | longRange | scorpion | 14.3% | artillery: 97.8% | PASS | scenario artillery: 97.8% (counter scores ≥ 60.0%); 3 × scorpion vs 8 × cretan_archer behind a screen of 2 × hoplite (both sides screened) |
| belly_bowman | aimedShot | hoplite | 71.0% | - | PASS |  |
| belly_bowman | aimedShot | shield_bearer | 75.4% | - | PASS |  |
| belly_bowman | aimedShot | rhodian_slingers | 23.7% | aim: 77.1% | PASS | scenario aim: 77.1% (counter scores ≥ 60.0%); 8 × rhodian_slingers starting on 6 × belly_bowman; 0 aims spoiled over 5 runs |
| aulos_piper | warCry | amazon_rider | 93.3% | - | PASS |  |
| aulos_piper | warCry | cretan_archer | 100.0% | - | PASS |  |
| tragic_chorus | dread | amazon_rider | 90.4% | - | PASS |  |
| tragic_chorus | dread | cretan_archer | 100.0% | - | PASS |  |
| tragic_chorus | dread | scorpion | 100.0% | - | PASS |  |
| wooden_horse | siege | bronze_colossus | 85.8% | - | PASS |  |
| amazon_rider | leap | minotaur | 65.1% | - | PASS |  |
| amazon_rider | leap | war_elephant | 68.8% | - | PASS |  |
| amazon_rider | leap | war_chariot | 69.8% | - | PASS |  |
| minotaur | frenzy | belly_bowman | 94.9% | - | PASS |  |
| minotaur | frenzy | phalangite | 86.6% | - | PASS |  |
| hydra | rampage | belly_bowman | 96.9% | - | PASS |  |
| hydra | rampage | phalangite | 73.0% | - | PASS |  |
| legion | testudo | scorpion | 8.7% | G6's cut: value 0.0; equal gold 20.6% | PASS | breaker (G6's cut, testudo.off): value 0.0 against it, 6.6 against javelineer (cut 6.6; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario testudo): 20.6% |
| legion | testudo | war_elephant | 80.8% | - | PASS |  |
| legion | testudo | war_chariot | 79.5% | - | PASS |  |
| footman | cover | yeoman_archer | 39.3% | G6's cut: value 0.0; equal gold 98.8% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 9.9 against longbowman (cut 9.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 98.8% |
| footman | cover | flailman | 50.0% | G6's cut: value 0.0; equal gold 64.2% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 9.9 against longbowman (cut 9.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 64.2% |
| footman | cover | mangonel_cart | 11.3% | G6's cut: value 0.0; equal gold 34.6% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 9.9 against longbowman (cut 9.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 34.6% |
| footman | cover | alchemist | 19.2% | G6's cut: value 0.0; equal gold 29.1% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 9.9 against longbowman (cut 9.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 29.1% |
| longbowman | snag | footman | 83.4% | - | PASS |  |
| longbowman | snag | yeoman_archer | 94.4% | - | PASS |  |
| longbowman | snag | kennel_master | 84.2% | - | PASS |  |
| destrier_knight | momentum | pikeman | 85.8% | - | PASS |  |
| destrier_knight | momentum | warhammer_sergeant | 81.5% | - | PASS |  |
| destrier_knight | momentum | squire_pair | 17.6% | charge: 83.5% | PASS | scenario charge: 83.5% (counter scores ≥ 60.0%); 15 × squire_pair holding at 450 vs 5 × destrier_knight charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| pikeman | reach | footman | 72.2% | - | PASS |  |
| pikeman | reach | flailman | 72.2% | - | PASS |  |
| pikeman | reach | brigand | 63.2% | - | PASS |  |
| friar | heal | yeoman_archer | 100.0% | - | PASS |  |
| friar | heal | mangonel_cart | 100.0% | - | PASS |  |
| friar | heal | kennel_master | 92.9% | - | PASS |  |
| battering_ram | siege | pikeman | 98.6% | - | PASS |  |
| battering_ram | siege | warhammer_sergeant | 97.7% | - | PASS |  |
| battering_ram | siege | footman | 91.2% | - | PASS |  |
| ursa_paladin | daze | pikeman | 67.6% | - | PASS |  |
| ursa_paladin | daze | warhammer_sergeant | 69.3% | - | PASS |  |
| ursa_paladin | daze | kennel_master | 87.0% | - | PASS |  |
| squire_pair | squad | greatsword_knight | 82.7% | - | PASS |  |
| squire_pair | squad | ursa_paladin | 82.0% | - | PASS |  |
| squire_pair | squad | lindworm | 72.5% | - | PASS |  |
| flailman | shatter | destrier_knight | 71.1% | - | PASS |  |
| flailman | shatter | greatsword_knight | 76.3% | - | PASS |  |
| flailman | shatter | kennel_master | 74.0% | - | PASS |  |
| brigand | raider | footman | 58.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × footman holding its gate, w1.medieval; raid 0 of 4368 base HP per run (the medieval base has 10800); counter scores 84.8%; 0 run-pasts |
| brigand | raider | squire_pair | 41.2% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × squire_pair holding its gate, w1.medieval; raid 0 of 4368 base HP per run (the medieval base has 10800); counter scores 88.6%; 0 run-pasts |
| crossbowman | aimedShot | footman | 83.6% | - | PASS |  |
| crossbowman | aimedShot | squire_pair | 82.0% | - | PASS |  |
| crossbowman | aimedShot | kennel_master | 88.1% | - | PASS |  |
| greatsword_knight | cleave | pikeman | 83.0% | - | PASS |  |
| greatsword_knight | cleave | warhammer_sergeant | 77.4% | - | PASS |  |
| greatsword_knight | cleave | kennel_master | 71.3% | - | PASS |  |
| yeoman_archer | longRange | mangonel_cart | 19.7% | artillery: 100.0% | PASS | scenario artillery: 100.0% (counter scores ≥ 60.0%); 3 × mangonel_cart vs 8 × yeoman_archer behind a screen of 2 × squire_pair (both sides screened) |
| yeoman_archer | longRange | destrier_knight | 81.0% | - | PASS |  |
| warhammer_sergeant | sunder | footman | 70.5% | - | PASS |  |
| warhammer_sergeant | sunder | flailman | 70.5% | - | PASS |  |
| warhammer_sergeant | sunder | kennel_master | 82.3% | - | PASS |  |
| herald | warCry | yeoman_archer | 100.0% | - | PASS |  |
| herald | warCry | mangonel_cart | 100.0% | - | PASS |  |
| herald | warCry | kennel_master | 93.8% | - | PASS |  |
| kennel_master | summon | yeoman_archer | 85.8% | - | PASS |  |
| mangonel_cart | siegeRange | yeoman_archer | 80.3% | - | PASS |  |
| mangonel_cart | siegeRange | kennel_master | 82.7% | - | PASS |  |
| siege_belfry | riders | kennel_master | 61.4% | - | PASS |  |
| alchemist | callIn | yeoman_archer | 79.4% | - | PASS |  |
| alchemist | callIn | kennel_master | 85.8% | - | PASS |  |
| lindworm | burn | warhammer_sergeant | 66.3% | - | PASS |  |
| lindworm | burn | kennel_master | 70.5% | - | PASS |  |
| lindworm | burn | ursa_paladin | 76.5% | - | PASS |  |
| war_hound | leap | greatsword_knight | - | - | SKIPPED | hidden card: no matrix row (its summoner is judged) |
| corsair | hook | cuirassier | 70.6% | - | PASS |  |
| corsair | hook | dragoon | 76.5% | - | PASS |  |
| corsair | hook | blunderbuss | 23.6% | front: 25.0% | FAIL | scenario front: 25.0% (counter scores ≥ 60.0%); 10 × blunderbuss vs 15 × corsair, both behind a front of 2 × corsair, both on Charge |
| fusilier | firingLine | coehorn_crew | 94.4% | - | PASS |  |
| fusilier | firingLine | grenadier | 25.9% | line: 2.0% | FAIL | scenario line: 2.0% (counter scores ≥ 60.0%); 3 × grenadier vs 4 × fusilier (line) holding at 450, both behind 2 × corsair (300 against 300 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 3.0% |
| fusilier | firingLine | bronze_cannon | 65.3% | - | PASS |  |
| fusilier | firingLine | hussar | 74.1% | - | PASS |  |
| cuirassier | momentum | fusilier | 23.3% | square: 25.6% | FAIL | scenario square: 25.6% (counter scores ≥ 60.0%); 4 × fusilier (line) holding vs 2 × cuirassier charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 17.5% |
| cuirassier | momentum | grenadier | 79.7% | - | PASS |  |
| cuirassier | momentum | bagpiper | 32.2% | charge: 32.2% | FAIL | scenario charge: 32.2% (counter scores ≥ 60.0%); 8 × bagpiper holding at 450 vs 6 × cuirassier charging in from p 250 at full run-up; 0 charge swings over 5 runs |
| grenadier | lob | corsair | 69.7% | - | PASS |  |
| grenadier | lob | highlander | 67.6% | - | PASS |  |
| grenadier | lob | voltigeurs | 69.5% | - | PASS |  |
| field_surgeon | heal | hussar | 94.5% | - | PASS |  |
| field_surgeon | heal | coehorn_crew | 100.0% | - | PASS |  |
| bronze_cannon | siegeRange | hussar | 89.0% | - | PASS |  |
| bronze_cannon | siegeRange | balloon_admiral | 58.5% | artillery: 73.1% | PASS | scenario artillery: 73.1% (counter scores ≥ 60.0%); 3 × balloon_admiral vs 5 × bronze_cannon behind a screen of 2 × corsair (both sides screened) |
| balloon_admiral | flying | fusilier | 85.5% | - | PASS |  |
| balloon_admiral | flying | voltigeurs | 82.4% | - | PASS |  |
| highlander | frenzy | coehorn_crew | 34.2% | front: 78.1% | PASS | scenario front: 78.1% (counter scores ≥ 60.0%); 10 × coehorn_crew vs 15 × highlander, both behind a front of 2 × corsair, both on Charge |
| highlander | frenzy | cuirassier | 80.0% | - | PASS |  |
| highlander | frenzy | mesmerist | 66.9% | - | PASS |  |
| powder_monkey | raider | corsair | 42.3% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| powder_monkey | raider | highlander | 40.4% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| voltigeurs | backstep | blunderbuss | 20.6% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| voltigeurs | backstep | grenadier | 30.5% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| voltigeurs | backstep | hussar | 63.3% | - | PASS |  |
| blunderbuss | cone | fusilier | 63.1% | - | PASS |  |
| blunderbuss | cone | coehorn_crew | 94.0% | - | PASS |  |
| blunderbuss | cone | hussar | 71.5% | - | PASS |  |
| dragoon | hardened | grenadier | 66.9% | - | PASS |  |
| dragoon | hardened | wall_gunner | 31.9% | front: 37.0% | FAIL | scenario front: 37.0% (counter scores ≥ 60.0%); 6 × wall_gunner vs 4 × dragoon, both behind a front of 2 × corsair, both on Charge |
| dragoon | hardened | coehorn_crew | 37.7% | front: 81.1% | PASS | scenario front: 81.1% (counter scores ≥ 60.0%); 10 × coehorn_crew vs 5 × dragoon, both behind a front of 2 × corsair, both on Charge |
| coehorn_crew | longRange | hussar | 75.5% | - | PASS |  |
| coehorn_crew | longRange | balloon_admiral | 50.0% | artillery: 60.1% | PASS | scenario artillery: 60.1% (counter scores ≥ 60.0%); 3 × balloon_admiral vs 14 × coehorn_crew behind a screen of 2 × corsair (both sides screened) |
| coehorn_crew | longRange | bronze_cannon | 24.0% | artillery: 100.0% | PASS | scenario artillery: 100.0% (counter scores ≥ 60.0%); 3 × bronze_cannon vs 8 × coehorn_crew behind a screen of 2 × corsair (both sides screened) |
| wall_gunner | aimedShot | corsair | 92.8% | - | PASS |  |
| wall_gunner | aimedShot | highlander | 91.2% | - | PASS |  |
| wall_gunner | aimedShot | hussar | 95.7% | - | PASS |  |
| drummer_boy | aura | hussar | 81.8% | - | PASS |  |
| drummer_boy | aura | coehorn_crew | 100.0% | - | PASS |  |
| bagpiper | dread | hussar | 71.6% | - | PASS |  |
| bagpiper | dread | coehorn_crew | 100.0% | - | PASS |  |
| rocket_cart | volley | hussar | 83.7% | - | PASS |  |
| rocket_cart | volley | cuirassier | 81.8% | - | PASS |  |
| hussar | leap | fusilier | 25.9% | front: 36.7% | FAIL | scenario front: 36.7% (counter scores ≥ 60.0%); 8 × fusilier vs 3 × hussar, both behind a front of 2 × corsair, both on Charge |
| hussar | leap | mesmerist | 26.3% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| hussar | leap | highlander | 27.4% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| mesmerist | daze | coehorn_crew | 100.0% | - | PASS |  |
| mesmerist | daze | bronze_cannon | 100.0% | - | PASS |  |
| grand_marshal | warCry | wall_gunner | 31.0% | front: 25.1% | FAIL | scenario front: 25.1% (counter scores ≥ 60.0%); 7 × wall_gunner vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| grand_marshal | warCry | grenadier | 57.2% | front: 43.1% | FAIL | scenario front: 43.1% (counter scores ≥ 60.0%); 7 × grenadier vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| grand_marshal | warCry | voltigeurs | 42.7% | front: 29.3% | FAIL | scenario front: 29.3% (counter scores ≥ 60.0%); 14 × voltigeurs vs 3 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| riveter | shatter | steam_golem | 74.4% | - | PASS |  |
| riveter | shatter | steam_tractor | 72.8% | - | PASS |  |
| riveter | shatter | carbineer | 31.5% | front: 28.3% | FAIL | scenario front: 28.3% (counter scores ≥ 60.0%); 10 × carbineer vs 15 × riveter, both behind a front of 2 × riveter, both on Charge |
| carbineer | firingLine | bomb_bowler | 23.5% | line: 29.2% | FAIL | scenario line: 29.2% (counter scores ≥ 60.0%); 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| carbineer | firingLine | trench_mortar | 92.8% | - | PASS |  |
| carbineer | firingLine | alpine_climber | 69.9% | - | PASS |  |
| carbineer | firingLine | steam_golem | 74.7% | - | PASS |  |
| steam_golem | momentum | coal_miners | 18.1% | charge: 85.5% | PASS | scenario charge: 85.5% (counter scores ≥ 60.0%); 15 × coal_miners holding at 450 vs 5 × steam_golem charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| steam_golem | momentum | steam_driller | 66.5% | - | PASS |  |
| steam_golem | momentum | harpoon_gunner | 75.9% | - | PASS |  |
| harpoon_gunner | hook | riveter | 82.0% | - | PASS |  |
| harpoon_gunner | hook | coal_miners | 82.0% | - | PASS |  |
| harpoon_gunner | hook | iron_mantlet | 84.8% | - | PASS |  |
| flare_spotter | spotting | alpine_climber | 91.6% | - | PASS |  |
| flare_spotter | spotting | trench_mortar | 100.0% | - | PASS |  |
| sapper | tunnel | riveter | 50.0% | tunnel: raid kept 0% | PASS | tunnel scenario (the matrix does not judge tunnelers): raid kept 0% (≤ 25% of the open run); 1 × sapper on Charge from p 80 vs 1 × riveter standing at its gate (p 20), w1.industrial; raid 0 of 4800 base HP per run (the industrial base has 16960); 5 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 30%; the stack (reported): 3 × sapper keep 44% against 1, 20% against 2, 26% against 3 × riveter (open: 14400 base HP per run) |
| sapper | tunnel | coal_miners | 50.0% | tunnel: raid kept 0% | PASS | tunnel scenario (the matrix does not judge tunnelers): raid kept 0% (≤ 25% of the open run); 1 × sapper on Charge from p 80 vs 1 × coal_miners standing at its gate (p 20), w1.industrial; raid 0 of 4800 base HP per run (the industrial base has 16960); 5 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 30%; the stack (reported): 3 × sapper keep 47% against 1, 50% against 2, 42% against 3 × coal_miners (open: 14400 base HP per run) |
| land_dreadnought | riders | trench_mortar | 78.2% | - | PASS |  |
| land_dreadnought | riders | harpoon_gunner | 49.3% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| land_dreadnought | riders | steam_driller | 42.6% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| coal_miners | squad | bomb_bowler | 47.2% | front: 38.1% | FAIL | scenario front: 38.1% (counter scores ≥ 60.0%); 10 × bomb_bowler vs 15 × coal_miners, both behind a front of 2 × riveter, both on Charge |
| coal_miners | squad | spark_scientist | 67.8% | - | PASS |  |
| coal_miners | squad | armoured_car | 89.9% | - | PASS |  |
| iron_mantlet | cover | bomb_bowler | 45.8% | G6's cut: value 0.0; equal gold 33.5% | PASS | breaker (G6's cut, cover.off.iron_mantlet): value 0.0 against it, 11.6 against carbineer (cut 11.6; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 33.5% |
| iron_mantlet | cover | trench_mortar | 33.3% | G6's cut: value 0.0; equal gold 57.1% | PASS | breaker (G6's cut, cover.off.iron_mantlet): value 0.0 against it, 11.6 against carbineer (cut 11.6; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 57.1% |
| iron_mantlet | cover | riveter | 60.8% | - | PASS |  |
| dispatch_rider | raider | riveter | 52.0% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| dispatch_rider | raider | coal_miners | 37.4% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| bomb_bowler | lob | carbineer | 76.5% | - | PASS |  |
| bomb_bowler | lob | alpine_climber | 82.4% | - | PASS |  |
| steam_tractor | shove | steam_driller | 71.0% | - | PASS |  |
| steam_tractor | shove | harpoon_gunner | 84.1% | - | PASS |  |
| steam_tractor | shove | trench_mortar | 20.0% | front: 84.5% | PASS | scenario front: 84.5% (counter scores ≥ 60.0%); 10 × trench_mortar vs 5 × steam_tractor, both behind a front of 2 × riveter, both on Charge |
| trench_mortar | longRange | alpine_climber | 66.3% | - | PASS |  |
| steam_driller | focus | riveter | 78.7% | - | PASS |  |
| steam_driller | focus | coal_miners | 72.0% | - | PASS |  |
| steam_driller | focus | clockwork_tinker | 69.4% | - | PASS |  |
| steam_driller | focus | spark_scientist | 86.9% | - | PASS |  |
| bandmaster | aura | alpine_climber | 79.6% | - | PASS |  |
| bandmaster | aura | trench_mortar | 100.0% | - | PASS |  |
| clockwork_tinker | summon | bomb_bowler | 61.4% | - | PASS |  |
| clockwork_tinker | summon | alpine_climber | 76.7% | - | PASS |  |
| armoured_car | hardened | riveter | 25.1% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| armoured_car | hardened | harpoon_gunner | 80.2% | - | PASS |  |
| armoured_car | hardened | steam_driller | 68.1% | - | PASS |  |
| alpine_climber | leap | steam_golem | 63.2% | - | PASS |  |
| alpine_climber | leap | spark_scientist | 46.9% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| spark_scientist | daze | trench_mortar | 100.0% | - | PASS |  |
| spark_scientist | daze | alpine_climber | 53.1% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| armoured_train | frenzy | harpoon_gunner | 76.0% | - | PASS |  |
| armoured_train | frenzy | steam_driller | 64.3% | - | PASS |  |
| armoured_train | frenzy | clockwork_tinker | 66.9% | - | PASS |  |



## G3 answers



| Card | Age | Cost | Answers ≥ 55 | Verdict |
| --- | --- | --- | --- | --- |
| corsair | gunpowder | 50 | dragoon 76.5%, cuirassier 70.6%, powder_monkey 57.7% | PASS |
| fusilier | gunpowder | 75 | rocket_cart 97.8%, coehorn_crew 94.4%, corsair 77.0%, cuirassier 76.7%, powder_monkey 76.3%, hussar 74.1%, dragoon 71.0%, highlander 67.2%, bronze_cannon 65.3%, grand_marshal 61.0% | PASS |
| cuirassier | gunpowder | 150 | grenadier 79.7%, dragoon 63.2%, hussar 60.5% | PASS |
| grenadier | gunpowder | 100 | coehorn_crew 95.9%, rocket_cart 91.2%, drummer_boy 89.9%, field_surgeon 88.6%, bagpiper 86.3%, mesmerist 83.8%, hussar 79.8%, fusilier 74.1%, corsair 69.7%, voltigeurs 69.5%, powder_monkey 69.1%, highlander 67.6% | PASS |
| field_surgeon | gunpowder | 110 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, hussar 94.5%, corsair 91.2%, cuirassier 90.9%, dragoon 90.8%, grand_marshal 89.4%, powder_monkey 87.0%, highlander 79.2% | PASS |
| bronze_cannon | gunpowder | 200 | rocket_cart 94.3%, cuirassier 89.9%, highlander 89.6%, hussar 89.0%, corsair 88.7%, powder_monkey 88.0%, grand_marshal 87.8%, dragoon 86.7%, coehorn_crew 76.0%, grenadier 75.4%, blunderbuss 72.9%, balloon_admiral 58.5% | PASS |
| balloon_admiral | gunpowder | 350 | fusilier 85.5%, voltigeurs 82.4%, mesmerist 59.1%, field_surgeon 56.9% | PASS |
| highlander | gunpowder | 50 | dragoon 84.1%, cuirassier 80.0%, grand_marshal 77.0%, hussar 72.6%, mesmerist 66.9%, corsair 66.6%, powder_monkey 59.6% | PASS |
| powder_monkey | gunpowder | 50 | dragoon 74.8%, hussar 73.4%, cuirassier 68.7%, grand_marshal 59.7% | FAIL |
| voltigeurs | gunpowder | 75 | rocket_cart 98.3%, coehorn_crew 93.7%, bronze_cannon 91.0%, powder_monkey 83.5%, cuirassier 70.2%, highlander 68.3%, fusilier 67.1%, dragoon 65.9%, corsair 65.1%, hussar 63.3%, grand_marshal 57.3% | PASS |
| blunderbuss | gunpowder | 75 | rocket_cart 96.3%, coehorn_crew 94.0%, mesmerist 89.1%, bagpiper 83.9%, drummer_boy 82.4%, dragoon 79.6%, voltigeurs 79.4%, powder_monkey 76.7%, corsair 76.4%, highlander 73.5%, hussar 71.5%, cuirassier 69.7%, field_surgeon 67.4%, fusilier 63.1%, balloon_admiral 58.6%, grenadier 57.3% | PASS |
| dragoon | gunpowder | 150 | grenadier 66.9%, hussar 64.3%, mesmerist 57.5% | PASS |
| coehorn_crew | gunpowder | 75 | grand_marshal 100.0%, rocket_cart 77.4%, hussar 75.5%, cuirassier 68.4%, corsair 68.3%, powder_monkey 67.2%, highlander 65.8%, dragoon 62.3% | PASS |
| wall_gunner | gunpowder | 100 | coehorn_crew 97.3%, hussar 95.7%, rocket_cart 93.8%, fusilier 93.2%, corsair 92.8%, highlander 91.2%, powder_monkey 90.4%, cuirassier 81.6%, grenadier 81.5%, blunderbuss 81.3%, grand_marshal 69.0%, voltigeurs 68.3%, dragoon 68.1%, bronze_cannon 66.7% | PASS |
| drummer_boy | gunpowder | 110 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, voltigeurs 93.9%, wall_gunner 89.7%, hussar 81.8%, corsair 80.3%, powder_monkey 75.6%, dragoon 75.1%, cuirassier 74.0%, highlander 73.5%, grand_marshal 61.7% | PASS |
| bagpiper | gunpowder | 110 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, voltigeurs 85.5%, wall_gunner 82.9%, hussar 71.6%, powder_monkey 69.1%, cuirassier 67.8%, corsair 67.5%, highlander 63.7%, dragoon 62.5% | PASS |
| rocket_cart | gunpowder | 200 | hussar 83.7%, cuirassier 81.8%, grand_marshal 79.8%, powder_monkey 64.4%, corsair 61.2%, dragoon 58.8%, highlander 58.0% | PASS |
| hussar | gunpowder | 200 | - | FAIL |
| mesmerist | gunpowder | 200 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, wall_gunner 91.0%, voltigeurs 86.8%, hussar 73.7%, cuirassier 73.6%, corsair 59.9%, powder_monkey 57.2% | PASS |
| grand_marshal | gunpowder | 350 | hussar 59.5%, grenadier 57.2% | PASS |
| riveter | industrial | 50 | armoured_car 74.9%, steam_golem 74.4%, steam_tractor 72.8%, land_dreadnought 72.4%, clockwork_tinker 68.1%, armoured_train 65.6%, spark_scientist 63.2% | FAIL |
| carbineer | industrial | 75 | trench_mortar 92.8%, armoured_car 78.6%, steam_golem 74.7%, iron_mantlet 73.7%, clockwork_tinker 72.8%, steam_tractor 70.5%, dispatch_rider 70.3%, alpine_climber 69.9%, riveter 68.5%, coal_miners 63.0%, land_dreadnought 58.1% | PASS |
| steam_golem | industrial | 150 | harpoon_gunner 75.9%, clockwork_tinker 73.9%, steam_driller 66.5%, land_dreadnought 57.3% | PASS |
| harpoon_gunner | industrial | 100 | trench_mortar 93.8%, iron_mantlet 84.8%, carbineer 84.4%, alpine_climber 84.2%, coal_miners 82.0%, riveter 82.0%, dispatch_rider 82.0%, clockwork_tinker 68.8%, bomb_bowler 64.7%, steam_driller 60.7% | PASS |
| flare_spotter | industrial | 110 | carbineer 100.0%, trench_mortar 100.0%, armoured_train 100.0%, bomb_bowler 93.8%, armoured_car 92.7%, steam_golem 91.9%, alpine_climber 91.6%, dispatch_rider 90.9%, riveter 90.4%, iron_mantlet 89.9%, steam_tractor 88.9%, coal_miners 87.7%, land_dreadnought 85.9%, clockwork_tinker 85.8%, harpoon_gunner 70.8%, steam_driller 66.8% | PASS |
| sapper | industrial | 200 | riveter kept 0%, coal_miners kept 0%, iron_mantlet kept 0%, dispatch_rider kept 0%, carbineer kept 0%, trench_mortar kept 0%, harpoon_gunner kept 0%, steam_driller kept 0%, flare_spotter kept 0%, bandmaster kept 0%, clockwork_tinker kept 0%, steam_golem kept 0%, steam_tractor kept 0%, armoured_car kept 0%, alpine_climber kept 0%, spark_scientist kept 0%, land_dreadnought kept 0%, armoured_train kept 0%, bomb_bowler kept 20% | PASS |
| land_dreadnought | industrial | 350 | trench_mortar 78.2% | FAIL |
| coal_miners | industrial | 50 | armoured_car 89.9%, steam_tractor 82.7%, steam_golem 81.9%, clockwork_tinker 75.7%, land_dreadnought 71.1%, spark_scientist 67.8%, alpine_climber 65.4%, dispatch_rider 62.6%, riveter 62.3%, armoured_train 59.5%, iron_mantlet 59.0% | PASS |
| iron_mantlet | industrial | 50 | armoured_car 82.0%, steam_tractor 81.0%, steam_golem 80.8%, land_dreadnought 75.9%, clockwork_tinker 74.4%, spark_scientist 69.3%, alpine_climber 67.4%, armoured_train 65.5%, riveter 60.8%, dispatch_rider 59.9% | PASS |
| dispatch_rider | industrial | 50 | armoured_car 73.7%, steam_golem 68.4%, steam_tractor 60.6%, spark_scientist 60.0%, land_dreadnought 59.6% | FAIL |
| bomb_bowler | industrial | 75 | trench_mortar 93.1%, armoured_train 88.4%, armoured_car 87.1%, alpine_climber 82.4%, carbineer 76.5%, steam_golem 72.6%, steam_tractor 70.8%, dispatch_rider 60.8%, riveter 59.3%, land_dreadnought 58.5% | PASS |
| steam_tractor | industrial | 150 | harpoon_gunner 84.1%, steam_driller 71.0%, clockwork_tinker 70.8%, land_dreadnought 69.4%, armoured_car 61.1% | PASS |
| trench_mortar | industrial | 75 | steam_golem 84.8%, steam_tractor 80.0%, steam_driller 76.8%, dispatch_rider 70.0%, iron_mantlet 66.7%, alpine_climber 66.3%, riveter 65.5%, coal_miners 60.0%, clockwork_tinker 59.2%, armoured_car 58.2% | PASS |
| steam_driller | industrial | 100 | spark_scientist 86.9%, alpine_climber 80.8%, bandmaster 79.7%, bomb_bowler 79.4%, carbineer 79.1%, dispatch_rider 78.8%, riveter 78.7%, iron_mantlet 74.1%, coal_miners 72.0%, clockwork_tinker 69.4%, land_dreadnought 57.4% | PASS |
| bandmaster | industrial | 110 | carbineer 100.0%, bomb_bowler 100.0%, trench_mortar 100.0%, armoured_train 100.0%, harpoon_gunner 99.0%, land_dreadnought 97.3%, alpine_climber 79.6%, armoured_car 79.2%, dispatch_rider 76.8%, steam_tractor 76.4%, riveter 76.3%, steam_golem 75.3%, iron_mantlet 72.8%, clockwork_tinker 72.0%, coal_miners 69.6% | PASS |
| clockwork_tinker | industrial | 110 | armoured_car 79.0%, alpine_climber 76.7%, bomb_bowler 61.4%, dispatch_rider 55.6% | PASS |
| armoured_car | industrial | 200 | harpoon_gunner 80.2%, steam_driller 68.1%, land_dreadnought 59.4% | PASS |
| alpine_climber | industrial | 200 | armoured_car 64.7%, steam_tractor 63.8%, steam_golem 63.2%, riveter 59.0%, land_dreadnought 58.1%, dispatch_rider 57.9% | PASS |
| spark_scientist | industrial | 200 | carbineer 100.0%, bomb_bowler 100.0%, trench_mortar 100.0%, armoured_train 100.0%, harpoon_gunner 83.3%, armoured_car 72.1%, land_dreadnought 59.5%, steam_golem 57.6% | PASS |
| armoured_train | industrial | 350 | harpoon_gunner 76.0%, trench_mortar 73.6%, land_dreadnought 67.8%, clockwork_tinker 66.9%, carbineer 66.2%, alpine_climber 64.9%, steam_driller 64.3%, armoured_car 61.6%, steam_golem 61.5%, dispatch_rider 58.4%, steam_tractor 57.3% | PASS |



Matrix: sig2-745cfbe2 (fresh). Reports read: 43.
