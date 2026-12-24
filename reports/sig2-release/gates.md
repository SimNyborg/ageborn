# Signature gates, drop 2 (DESIGN A18.17.14), signatures drop 2

Generated 2026-12-24T23:33:28.648Z in 7.2 s by `tools/gates`.

**Checks:** 4 pass, 5 fail, 5 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| signatures | 2 |
| contentHash | 36bf1238 |
| scenarios | true |
| reportsDir | /home/user/ageborn/reports/sig2-release |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| FAIL | G1 Per-card rows | win-rate delta of 0, or of the card's live row (paired): the estimate within ±6 at smoke (±3 at release) and its 95% CI within twice that; one-age window, tier V Balanced, L7; a new card against 0 | 4 pass, 6 fail, 6 pending, 6 reported |  |
| PASS | G1P G1's probes | an unchanged card in a changed baseline card's slot: drop − live with its estimate within the bound and its 95% CI within twice the bound (A18.17.14's G1 note and judging rule) | 1 pass, 0 fail, 2 pending, 3 reported |  |
| FAIL | G2 Named counter | ≥ 60 in the drop's matrix, or the scenario passes (raiders: the raider scenario only; breakers of Cover and the testudo: G6's cut) | 241 of 265 pass, 3 not judged (matrix sig1-f8f8393c is stale: the drop's inputs are sig2-06563528) |  |
| FAIL | G3 Two answers | two same-age answers ≥ 55, one costing no more | 36 of 40 pass (matrix sig1-f8f8393c is stale: the drop's inputs are sig2-06563528) |  |
| FAIL | G4 Distinctness | no same-age fighting pair with profile r ≥ 0.92 | 6 of 225 pairs at r ≥ 0.92 (matrix sig1-f8f8393c is stale: the drop's inputs are sig2-06563528) |  |
| PASS | SIG Signatures per age | one per card, distinct, ≥ 20 families per age | 2 pass, 0 fail, 0 pending, 0 reported |  |
| SKIP | G5 Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| info | LEG The Legion's duels | item 45 5.6: vs Ranged ≥ 65, Heavy vs it ≥ 65, Hoplite vs it 40-60 | 0 pass, 0 fail, 0 pending, 0 reported |  |
| FAIL | G6 Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | 11 pass, 5 fail, 0 pending, 6 reported |  |
| PASS | G7 Unchanged rows | A18.12 and A2.14 rows on drop content | 11 pass, 0 fail, 0 pending, 4 reported |  |
| PASS | G8 Item 13 | mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65; Heavy share reported | 2 pass, 0 fail, 0 pending, 0 reported |  |
| SKIP | G9 Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| SKIP | G10 Readability | captures of every tell (SIG-VIEW) and the owner's video check | 0 pass, 0 fail, 1 pending, 0 reported |  |
| SKIP | WP War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| SKIP | RAID New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| info | AI AI rows (strength) | the AI track's rows on drop content (reported) | 0 pass, 0 fail, 0 pending, 0 reported |  |

## Notes

- The drop's counter matrix (sig1-f8f8393c) predates the current sim or content (sig2-06563528): G2, G3, G4 and G8's matrix row are read from it as it is. CONTENT regenerates it after each SIM milestone.

## The gate table



| Gate | Row | Target | Value | Verdict | Content | Date | Source | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Win-rate delta, grand_marshal (gunpowder legendary unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.1 pts [-4.3, 0.1]; live 1.2 pts [-1.0, 3.5]; drop − live -3.4 pts [-6.4, -0.3] | PASS | 36bf1238 | 2026-12-24 23:16 | g1.gunpowder.grand_marshal/balance.json | passes against 0 |
| G1 | Win-rate delta, wall_gunner (gunpowder rare unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 11.4 pts [9.4, 13.4]; live 11.0 pts [9.1, 12.9]; drop − live 0.4 pts [-2.4, 3.3] | PASS | 36bf1238 | 2026-12-24 23:12 | g1.gunpowder.wall_gunner/balance.json | passes against its live row |
| G1 | Win-rate delta, dragoon (gunpowder common unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 5.5 pts [3.4, 7.7]; live -3.9 pts [-5.9, -2.0]; drop − live 9.5 pts [6.7, 12.3] | FAIL | 36bf1238 | 2026-12-24 23:09 | g1.gunpowder.dragoon/balance.json |  |
| G1 | Win-rate delta, voltigeurs (gunpowder common unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 4.2 pts [2.0, 6.5]; live -6.2 pts [-8.4, -4.0]; drop − live 10.5 pts [7.4, 13.6] | FAIL | 36bf1238 | 2026-12-24 23:06 | g1.gunpowder.voltigeurs/balance.json |  |
| G1 | Win-rate delta, powder_monkey (gunpowder common unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -39.2 pts [-40.6, -37.8]; live -9.8 pts [-12.0, -7.6]; drop − live -29.4 pts [-31.9, -26.8] | FAIL | 36bf1238 | 2026-12-24 23:03 | g1.gunpowder.powder_monkey/balance.json |  |
| G1 | Win-rate delta, highlander (gunpowder common unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -4.4 pts [-6.5, -2.4]; live 3.5 pts [1.5, 5.5]; drop − live -8.0 pts [-10.8, -5.1] | FAIL | 36bf1238 | 2026-12-24 23:00 | g1.gunpowder.highlander/balance.json |  |
| G1 | Win-rate delta, bronze_cannon (gunpowder epic unit) [w1.gunpowder] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -10.9 pts [-12.9, -9.0]; live -14.9 pts [-16.9, -12.8]; drop − live 3.9 pts [1.0, 6.8] | FAIL | 36bf1238 | 2026-12-24 22:58 | g1.gunpowder.bronze_cannon/balance.json |  |
| G1 | Win-rate delta, lindworm (medieval legendary unit) [w1.medieval] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 9.6 pts [7.5, 11.7]; live 0.8 pts [-1.4, 3.0]; drop − live 8.8 pts [6.6, 11.0] | FAIL | 36bf1238 | 2026-12-24 22:55 | g1.medieval.lindworm/balance.json |  |
| G1 | Win-rate delta, hydra (bronze legendary unit) [w1.bronze] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.7 pts [-1.4, 2.9]; live -1.5 pts [-3.6, 0.7]; drop − live 2.2 pts [0.9, 3.5] | PASS | 36bf1238 | 2026-12-24 22:52 | g1.bronze.hydra/balance.json | passes against 0 |
| G1 | Win-rate delta, mammoth_matriarch (stone legendary unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 45.2 pts [44.3, 46.2]; live 44.5 pts [43.5, 45.5]; drop − live 0.8 pts [0.1, 1.4] | PASS | 36bf1238 | 2026-12-24 22:49 | g1.stone.mammoth_matriarch/balance.json | passes against its live row |
| G1 | Win-rate delta, corsair (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 36bf1238 | 2026-12-24 23:33 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, fusilier (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 36bf1238 | 2026-12-24 23:33 | static | a baseline card has no card row (A2.14): G1's probe blunderbuss reads it (G1P) |
| G1 | Win-rate delta, cuirassier (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 36bf1238 | 2026-12-24 23:33 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, riveter (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 36bf1238 | 2026-12-24 23:33 | static | a baseline card has no card row (A2.14): G1's probe coal_miners reads it (G1P) |
| G1 | Win-rate delta, carbineer (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 36bf1238 | 2026-12-24 23:33 | static | a baseline card has no card row (A2.14): G1's probe bomb_bowler reads it (G1P) |
| G1 | Win-rate delta, steam_golem (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 36bf1238 | 2026-12-24 23:33 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, sapper (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | not measured yet |
| G1 | Win-rate delta, iron_mantlet (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | not measured yet |
| G1 | Win-rate delta, dispatch_rider (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | not measured yet |
| G1 | Win-rate delta, steam_tractor (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | not measured yet |
| G1 | Win-rate delta, steam_driller (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | not measured yet |
| G1 | Win-rate delta, armoured_car (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | not measured yet |
| G1P | no probe for corsair (gunpowder) | an unchanged card in its slot | - | INFO | 36bf1238 | 2026-12-24 23:33 | static | no unchanged infantry card in gunpowder: the lead picks a stand-in; the lead names one by hand (G1_PROBES) |
| G1P | no probe for cuirassier (gunpowder) | an unchanged card in its slot | - | INFO | 36bf1238 | 2026-12-24 23:33 | static | no unchanged heavy card in gunpowder: the lead picks a stand-in; the lead names one by hand (G1_PROBES) |
| G1P | no probe for steam_golem (industrial) | an unchanged card in its slot | - | INFO | 36bf1238 | 2026-12-24 23:33 | static | no unchanged heavy card in industrial: the lead picks a stand-in; the lead names one by hand (G1_PROBES) |
| G1P | blunderbuss for fusilier [w1.gunpowder] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop -7.9 pts [-10.1, -5.6]; live -6.8 pts [-8.9, -4.6]; drop − live -1.1 pts [-4.1, 1.9] | PASS | 36bf1238 | 2026-12-24 23:19 | g1p.blunderbuss/balance.json | release size, 2000 matches a row |
| G1P | coal_miners for riveter | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | not measured yet |
| G1P | bomb_bowler for carbineer | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | not measured yet |
| G2 | Named counters (all pairs) | ≥ 60.0% in the matrix, or the scenario passes | 241 of 265 pass, 3 not judged (matrix sig1-f8f8393c is stale: the drop's inputs are sig2-06563528) | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G2 | spear_hunter vs mammoth_matriarch (overrun) | ≥ 60.0% | matrix 27.7%; scenario overrun: 33.8% | SKIPPED | 36bf1238 | 2026-12-24 23:33 | static | scenario overrun: 33.8% (counter scores ≥ 60.0%); 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 33.8%; not judged: the kind never fired (its sim rule is not merged yet, or the set-up never triggers it) |
| G2 | boulder_hurler vs mammoth_matriarch (overrun) | ≥ 60.0% | matrix 44.9%; scenario overrun: 44.9% | SKIPPED | 36bf1238 | 2026-12-24 23:33 | static | scenario overrun: 44.9% (counter scores ≥ 60.0%); 7 × boulder_hurler holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 43.7%; not judged: the kind never fired (its sim rule is not merged yet, or the set-up never triggers it) |
| G2 | greatsword_knight vs war_hound (leap) | ≥ 60.0% | matrix - | SKIPPED | 36bf1238 | 2026-12-24 23:33 | static | hidden card: no matrix row (its summoner is judged) |
| G2 | blunderbuss vs corsair (hook) | ≥ 60.0% | matrix 24.3%; scenario front: 25.2% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario front: 25.2% (counter scores ≥ 60.0%); 10 × blunderbuss vs 15 × corsair, both behind a front of 2 × corsair, both on Charge |
| G2 | grenadier vs fusilier (firingLine) | ≥ 60.0% | matrix 27.7%; scenario line: 0.0% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario line: 0.0% (counter scores ≥ 60.0%); 2 × grenadier vs 3 × fusilier (line) holding at 450, both behind 2 × corsair; 10 Firing Lines formed; with the Firing Line off the counter scores 0.0% |
| G2 | fusilier vs cuirassier (momentum) | ≥ 60.0% | matrix 23.0%; scenario square: 8.7% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario square: 8.7% (counter scores ≥ 60.0%); 3 × fusilier (line) holding vs 2 × cuirassier charging from p 250; 5 Squares formed; without the Square the line scores 9.7% |
| G2 | bagpiper vs cuirassier (momentum) | ≥ 60.0% | matrix 42.6%; scenario charge: 32.2% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario charge: 32.2% (counter scores ≥ 60.0%); 8 × bagpiper holding at 450 vs 6 × cuirassier charging in from p 250 at full run-up; 0 charge swings over 5 runs |
| G2 | mesmerist vs highlander (frenzy) | ≥ 60.0% | matrix 37.4% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | below 60 in the matrix; no scenario fits this family |
| G2 | corsair vs powder_monkey (raider) | ≥ 60.0% | matrix 43.8%; scenario raider: raid kept 74% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | raider scenario (the matrix does not judge raiders): raid kept 74% (≤ 25% of the open raid); 14 × powder_monkey vs 14 × corsair holding its gate; raid 4556 of 6120 base HP per run; counter scores 37.7%; 0 run-pasts |
| G2 | blunderbuss vs voltigeurs (backstep) | ≥ 60.0% | matrix 17.0% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | below 60 in the matrix; no scenario fits this family |
| G2 | grenadier vs voltigeurs (backstep) | ≥ 60.0% | matrix 16.8% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | below 60 in the matrix; no scenario fits this family |
| G2 | wall_gunner vs dragoon (hardened) | ≥ 60.0% | matrix 28.8%; scenario front: 22.7% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario front: 22.7% (counter scores ≥ 60.0%); 6 × wall_gunner vs 4 × dragoon, both behind a front of 2 × corsair, both on Charge |
| G2 | fusilier vs hussar (leap) | ≥ 60.0% | matrix 18.2%; scenario front: 28.6% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario front: 28.6% (counter scores ≥ 60.0%); 8 × fusilier vs 3 × hussar, both behind a front of 2 × corsair, both on Charge |
| G2 | mesmerist vs hussar (leap) | ≥ 60.0% | matrix 27.3% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | below 60 in the matrix; no scenario fits this family |
| G2 | highlander vs hussar (leap) | ≥ 60.0% | matrix 25.0% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | below 60 in the matrix; no scenario fits this family |
| G2 | wall_gunner vs grand_marshal (warCry) | ≥ 60.0% | matrix 35.0%; scenario front: 22.2% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario front: 22.2% (counter scores ≥ 60.0%); 7 × wall_gunner vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | grenadier vs grand_marshal (warCry) | ≥ 60.0% | matrix 58.5%; scenario front: 47.7% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario front: 47.7% (counter scores ≥ 60.0%); 7 × grenadier vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | carbineer vs riveter (shatter) | ≥ 60.0% | matrix 26.8%; scenario front: 30.3% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario front: 30.3% (counter scores ≥ 60.0%); 10 × carbineer vs 15 × riveter, both behind a front of 2 × riveter, both on Charge |
| G2 | bomb_bowler vs carbineer (firingLine) | ≥ 60.0% | matrix 23.5%; scenario line: 29.2% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario line: 29.2% (counter scores ≥ 60.0%); 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter; 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| G2 | riveter vs sapper (tunnel) | ≥ 60.0% | matrix 72.3%; scenario tunnel: raid kept 100% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | tunnel scenario (the matrix does not judge tunnelers): raid kept 100% (≤ 25% of the open run); 3 × sapper on Charge from p 80 vs 12 × riveter holding its gate; raid 8160 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| G2 | coal_miners vs sapper (tunnel) | ≥ 60.0% | matrix 77.5%; scenario tunnel: raid kept 59% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | tunnel scenario (the matrix does not judge tunnelers): raid kept 59% (≤ 25% of the open run); 3 × sapper on Charge from p 80 vs 12 × coal_miners holding its gate; raid 4800 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| G2 | steam_driller vs land_dreadnought (riders) | ≥ 60.0% | matrix 45.3% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | below 60 in the matrix; no scenario fits this family |
| G2 | bomb_bowler vs coal_miners (squad) | ≥ 60.0% | matrix 48.0%; scenario front: 33.9% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario front: 33.9% (counter scores ≥ 60.0%); 10 × bomb_bowler vs 15 × coal_miners, both behind a front of 2 × riveter, both on Charge |
| G2 | bomb_bowler vs clockwork_tinker (summon) | ≥ 60.0% | matrix 56.5%; scenario front: 27.1% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | scenario front: 27.1% (counter scores ≥ 60.0%); 13 × bomb_bowler vs 9 × clockwork_tinker, both behind a front of 2 × riveter, both on Charge |
| G2 | riveter vs armoured_car (hardened) | ≥ 60.0% | matrix 27.2% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | below 60 in the matrix; no scenario fits this family |
| G2 | spark_scientist vs alpine_climber (leap) | ≥ 60.0% | matrix 48.8% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | below 60 in the matrix; no scenario fits this family |
| G2 | alpine_climber vs spark_scientist (daze) | ≥ 60.0% | matrix 51.2% | FAIL | 36bf1238 | 2026-12-24 23:33 | static | below 60 in the matrix; no scenario fits this family |
| G2 | overrun: mammoth_matriarch vs spear_hunter (braced) | counter scores ≥ 60.0% | 33.8% | SKIPPED | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 33.8%; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it) |
| G2 | overrun: mammoth_matriarch vs tuskback (large) | counter scores ≥ 60.0% | 20.8% | SKIPPED | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 7 × tuskback holding at 450 vs 3 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 15.7%; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it) |
| G2 | burn: lindworm against heals (friar) | Burn ticks land and the healing falls | heals 180 with Burn, 425 without (HP per run) | PASS | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 1 × lindworm charging 2 × destrier_knight with 1 × friar behind (holding at 450); 630 Burn ticks over 5 runs; Burn's value +6.2 points against the healed group, +0.0 against 2 × destrier_knight without a healer |
| G2 | spotting: yeoman_archer with and without its marker (warhammer_sergeant) | Spotting shots with the marker, none without it | 0 Spotting shots; gain +0.0 points | SKIPPED | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 2 × yeoman_archer and 1 × warhammer_sergeant holding at 450 behind 2 × footman, against the same shooters and front on Charge; scores 59.0% with Spotting, 59.0% without the extra reach (0 shots), 59.0% without the marker (0 shots); not judged: no Spotting shot fired (the sim rule is not merged yet, or the set-up never triggers it) |
| G2 | firingLine: fusilier vs bronze_cannon (artillery) | counter scores ≥ 60.0% | 100.0% | PASS | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 1 × bronze_cannon vs 3 × fusilier (line) holding at 450, both behind 2 × corsair; 10 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| G2 | firingLine: fusilier vs grenadier (a lob) | counter scores ≥ 60.0% | 0.0% | FAIL | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 2 × grenadier vs 3 × fusilier (line) holding at 450, both behind 2 × corsair; 10 Firing Lines formed; with the Firing Line off the counter scores 0.0% |
| G2 | square: fusilier vs cuirassier (a charger) | counter scores ≥ 60.0% | 8.7% | FAIL | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 3 × fusilier (line) holding vs 2 × cuirassier charging from p 250; 5 Squares formed; without the Square the line scores 9.7% |
| G2 | square: fusilier vs hussar (a leaper) | counter scores ≥ 60.0% | 23.5% | FAIL | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 3 × fusilier (line) holding vs 1 × hussar charging from p 250; 5 Squares formed; without the Square the line scores 27.7% |
| G2 | backstep: voltigeurs vs corsair (fast melee) | counter scores ≥ 60.0% | 50.5% | FAIL | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 15 × corsair running in from p 300 at 10 × voltigeurs holding at 450; 565 hops over 5 runs; with Backstep off the counter scores 64.0% |
| G2 | backstep: voltigeurs vs hussar (a leaper) | counter scores ≥ 60.0% | 61.3% | PASS | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 3 × hussar running in from p 300 at 8 × voltigeurs holding at 450; 275 hops over 5 runs; with Backstep off the counter scores 64.8% |
| G2 | firingLine: carbineer vs trench_mortar (artillery) | counter scores ≥ 60.0% | 100.0% | PASS | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 3 × trench_mortar vs 3 × carbineer (line) holding at 450, both behind 2 × riveter; 5 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| G2 | firingLine: carbineer vs bomb_bowler (a lob) | counter scores ≥ 60.0% | 29.2% | FAIL | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter; 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| G2 | square: carbineer vs steam_golem (a charger) | counter scores ≥ 60.0% | 7.0% | FAIL | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 3 × carbineer (line) holding vs 2 × steam_golem charging from p 250; 5 Squares formed; without the Square the line scores 11.5% |
| G2 | square: carbineer vs alpine_climber (a leaper) | counter scores ≥ 60.0% | 30.6% | FAIL | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 3 × carbineer (line) holding vs 1 × alpine_climber charging from p 250; 5 Squares formed; without the Square the line scores 33.7% |
| G2 | tunnel: sapper vs riveter (a gate defender (Infantry)) | ≤ 25% of the open run | raid kept 100% | FAIL | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 3 × sapper on Charge from p 80 vs 12 × riveter holding its gate; raid 8160 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| G2 | tunnel: sapper vs steam_golem (a gate defender (Heavy)) | ≤ 25% of the open run | raid kept 15% | PASS | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 3 × sapper on Charge from p 80 vs 4 × steam_golem holding its gate; raid 1200 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| G2 | focus: steam_driller vs coal_miners (chaff) | counter scores ≥ 60.0% | 51.9% | FAIL | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 14 × coal_miners attacking 7 × steam_driller holding at 450; largest Focus step 4; with Focus off the counter scores 54.7% |
| G2 | focus: steam_driller vs clockwork_tinker (a summoner) | counter scores ≥ 60.0% | 29.5% | SKIPPED | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 10 × clockwork_tinker attacking 11 × steam_driller holding at 450; largest Focus step 1; with Focus off the counter scores 29.5%; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it) |
| G2 | spotting: trench_mortar with and without its marker (flare_spotter) | Spotting shots with the marker, none without it | 0 Spotting shots; gain +0.0 points | SKIPPED | 36bf1238 | 2026-12-24 23:33 | kinds/kinds.json | 2 × trench_mortar and 1 × flare_spotter holding at 450 behind 2 × riveter, against the same shooters and front on Charge; scores 63.2% with Spotting, 63.2% without the extra reach (0 shots), 63.2% without the marker (0 shots); not judged: no Spotting shot fired (the sim rule is not merged yet, or the set-up never triggers it) |
| G3 | Two answers (all cards) | 2 same-age answers ≥ 55.0%, one costing no more | 36 of 40 pass (matrix sig1-f8f8393c is stale: the drop's inputs are sig2-06563528) | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G3 | powder_monkey (gunpowder, 50 g) | 2 answers, one ≤ its cost | dragoon 77.9% (150 g), hussar 72.6% (200 g), grand_marshal 68.8% (350 g), cuirassier 61.0% (150 g) | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G3 | hussar (gunpowder, 200 g) | 2 answers, one ≤ its cost | no answer ≥ 55 | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G3 | riveter (industrial, 50 g) | 2 answers, one ≤ its cost | steam_tractor 74.7% (150 g), steam_golem 74.0% (150 g), armoured_car 72.8% (200 g), land_dreadnought 70.0% (350 g), clockwork_tinker 67.4% (110 g), spark_scientist 57.0% (200 g) | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G3 | dispatch_rider (industrial, 50 g) | 2 answers, one ≤ its cost | steam_tractor 73.2% (150 g), steam_golem 67.5% (150 g), land_dreadnought 59.1% (350 g), spark_scientist 59.1% (200 g), armoured_car 57.4% (200 g) | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G4 | Counter twins among fighting cards | no pair r ≥ 0.92 | 6 of 225 pairs at r ≥ 0.92 (matrix sig1-f8f8393c is stale: the drop's inputs are sig2-06563528) | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G4 | coehorn_crew and rocket_cart (gunpowder) | r < 0.92 | r = 0.982 | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G4 | steam_golem and steam_tractor (industrial) | r < 0.92 | r = 0.967 | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G4 | coal_miners and iron_mantlet (industrial) | r < 0.92 | r = 0.935 | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G4 | riveter and dispatch_rider (industrial) | r < 0.92 | r = 0.932 | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G4 | highlander and powder_monkey (gunpowder) | r < 0.92 | r = 0.932 | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| G4 | riveter and iron_mantlet (industrial) | r < 0.92 | r = 0.927 | FAIL | 36bf1238 | 2026-12-24 23:33 | static |  |
| SIG | gunpowder: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | 36bf1238 | 2026-12-24 23:33 | static |  |
| SIG | industrial: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | 36bf1238 | 2026-12-24 23:33 | static |  |
| G5 | Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | no drop report yet |
| G6 | Matches that crashed (formations, g6.gunpowder.square) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:29 | g6.gunpowder.square/formations.json |  |
| G6 | square: its value to fusilier (gunpowder, swap-out row vs voltigeurs) | +2 to +8 points | -0.2 pts [-0.8, 0.4] | FAIL | 36bf1238 | 2026-12-24 23:29 | g6.gunpowder.square/formations.json |  |
| G6 | square: mean value over its 1 cards | reported, not gated | -0.2 points | INFO | 36bf1238 | 2026-12-24 23:29 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): its value against corsair (neutral) | reported, not gated | -3.9 points (on 21.6%, off 25.5%) | INFO | 36bf1238 | 2026-12-24 23:29 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): bronze_cannon (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -3.9 | value 0.0, cut -3.9 | PASS | 36bf1238 | 2026-12-24 23:29 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): grenadier (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -3.9 | value 0.0, cut -3.9 | PASS | 36bf1238 | 2026-12-24 23:29 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): dragoon (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -3.9 | value -0.9, cut -3.0 | PASS | 36bf1238 | 2026-12-24 23:29 | g6.gunpowder.square/formations.json |  |
| G6 | square (gunpowder): voltigeurs (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -3.9 | value 0.0, cut -3.9 | PASS | 36bf1238 | 2026-12-24 23:29 | g6.gunpowder.square/formations.json |  |
| G6 | Matches that crashed (formations, g6.gunpowder.firingLine) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:26 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine: its value to fusilier (gunpowder, swap-out row vs voltigeurs) | +2 to +8 points | 1.9 pts [-0.3, 4.1] | FAIL | 36bf1238 | 2026-12-24 23:26 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine: mean value over its 1 cards | reported, not gated | 1.9 points | INFO | 36bf1238 | 2026-12-24 23:26 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): its value against voltigeurs (neutral) | reported, not gated | 3.3 points (on 70.2%, off 66.8%) | INFO | 36bf1238 | 2026-12-24 23:26 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): bronze_cannon (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 0.0, cut 3.3 | PASS | 36bf1238 | 2026-12-24 23:26 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): grenadier (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 0.0, cut 3.3 | PASS | 36bf1238 | 2026-12-24 23:26 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): cuirassier (a charger in the open) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 0.0, cut 3.3 | PASS | 36bf1238 | 2026-12-24 23:26 | g6.gunpowder.firingLine/formations.json |  |
| G6 | firingLine (gunpowder): hussar (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 3.8, cut -0.5 | FAIL | 36bf1238 | 2026-12-24 23:26 | g6.gunpowder.firingLine/formations.json |  |
| G6 | Matches that crashed (formations, g6.gunpowder.wedge) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:23 | g6.gunpowder.wedge/formations.json |  |
| G6 | wedge: its value to cuirassier (gunpowder, swap-out row vs dragoon) | +2 to +8 points | 0.1 pts [-0.4, 0.5] | FAIL | 36bf1238 | 2026-12-24 23:23 | g6.gunpowder.wedge/formations.json |  |
| G6 | wedge: mean value over its 1 cards | reported, not gated | 0.1 points | INFO | 36bf1238 | 2026-12-24 23:23 | g6.gunpowder.wedge/formations.json |  |
| G6 | wedge (gunpowder): its value against corsair (neutral) | reported, not gated | 0.0 points (on 33.9%, off 33.9%) | INFO | 36bf1238 | 2026-12-24 23:23 | g6.gunpowder.wedge/formations.json |  |
| G6 | wedge (gunpowder): grenadier (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 4.2, cut -4.2 | FAIL | 36bf1238 | 2026-12-24 23:23 | g6.gunpowder.wedge/formations.json |  |
| G6 | wedge (gunpowder): bagpiper (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 | PASS | 36bf1238 | 2026-12-24 23:23 | g6.gunpowder.wedge/formations.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1p.blunderbuss) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:19 | g1p.blunderbuss/balance.json |  |
| G7 | Damage per gold per card [w1.gunpowder] | reported, not gated | 7 cards, see table | INFO | 36bf1238 | 2026-12-24 23:19 | g1p.blunderbuss/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.grand_marshal) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:16 | g1.gunpowder.grand_marshal/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.wall_gunner) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:12 | g1.gunpowder.wall_gunner/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.dragoon) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:09 | g1.gunpowder.dragoon/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.voltigeurs) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:06 | g1.gunpowder.voltigeurs/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.powder_monkey) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:03 | g1.gunpowder.powder_monkey/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.highlander) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 23:00 | g1.gunpowder.highlander/balance.json |  |
| G7 | Matches that crashed [w1.gunpowder] (balance, g1.gunpowder.bronze_cannon) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 22:58 | g1.gunpowder.bronze_cannon/balance.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1.medieval.lindworm) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 22:55 | g1.medieval.lindworm/balance.json |  |
| G7 | Damage per gold per card [w1.medieval] | reported, not gated | 8 cards, see table | INFO | 36bf1238 | 2026-12-24 22:55 | g1.medieval.lindworm/balance.json |  |
| G7 | Matches that crashed [w1.bronze] (balance, g1.bronze.hydra) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 22:52 | g1.bronze.hydra/balance.json |  |
| G7 | Damage per gold per card [w1.bronze] | reported, not gated | 8 cards, see table | INFO | 36bf1238 | 2026-12-24 22:52 | g1.bronze.hydra/balance.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.mammoth_matriarch) | 0 | 0 of 4000 | PASS | 36bf1238 | 2026-12-24 22:49 | g1.stone.mammoth_matriarch/balance.json |  |
| G7 | Damage per gold per card [w1.stone] | reported, not gated | 8 cards, see table | INFO | 36bf1238 | 2026-12-24 22:49 | g1.stone.mammoth_matriarch/balance.json |  |
| G8 | gunpowder: Heavy Commons vs corsair | ≥ 65.0% each | cuirassier 69.1%, dragoon 74.3% (matrix sig1-f8f8393c is stale: the drop's inputs are sig2-06563528) | PASS | 36bf1238 | 2026-12-24 23:33 | static |  |
| G8 | industrial: Heavy Commons vs riveter | ≥ 65.0% each | steam_golem 74.0%, steam_tractor 74.7% (matrix sig1-f8f8393c is stale: the drop's inputs are sig2-06563528) | PASS | 36bf1238 | 2026-12-24 23:33 | static |  |
| G9 | Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | no drop report yet |
| G10 | Readability | captures of every tell (SIG-VIEW) and the owner's video check | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | SIG-VIEW captures and the owner's video check |
| WP | War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | no drop report yet |
| RAID | New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | - | PENDING | 36bf1238 | 2026-12-24 23:33 | static | no drop report yet |



## Cards the drop changed (G1)



| Card | Age | Why |
| --- | --- | --- |
| mammoth_matriarch | stone | rules |
| hydra | bronze | rules |
| lindworm | medieval | rules |
| corsair | gunpowder | rules |
| fusilier | gunpowder | rules |
| cuirassier | gunpowder | rules |
| bronze_cannon | gunpowder | rules |
| highlander | gunpowder | rules |
| powder_monkey | gunpowder | rules |
| voltigeurs | gunpowder | rules |
| dragoon | gunpowder | rules |
| wall_gunner | gunpowder | rules |
| grand_marshal | gunpowder | rules |
| riveter | industrial | rules |
| carbineer | industrial | rules |
| steam_golem | industrial | rules |
| sapper | industrial | rules |
| iron_mantlet | industrial | rules |
| dispatch_rider | industrial | rules |
| steam_tractor | industrial | rules |
| steam_driller | industrial | rules |
| armoured_car | industrial | rules |



## G1 baseline probes



| Age | Changed baseline card | Probe | How |
| --- | --- | --- | --- |
| gunpowder | corsair | - | no unchanged infantry card in gunpowder: the lead picks a stand-in |
| gunpowder | fusilier | blunderbuss | the first unchanged ranged card (common) |
| gunpowder | cuirassier | - | no unchanged heavy card in gunpowder: the lead picks a stand-in |
| industrial | riveter | coal_miners | the first unchanged infantry card (common) |
| industrial | carbineer | bomb_bowler | the first unchanged ranged card (common) |
| industrial | steam_golem | - | no unchanged heavy card in industrial: the lead picks a stand-in |



## G2 named counters



| Card | Family | Counter | Matrix | Scenario | Verdict | Note |
| --- | --- | --- | --- | --- | --- | --- |
| bonker | shove | tuskback | 77.5% | - | PASS |  |
| bonker | shove | woolly_rhino | 83.8% | - | PASS |  |
| bonker | shove | cave_bear | 80.2% | - | PASS |  |
| pebbler | ricochet | hide_shield | 70.9% | - | PASS |  |
| pebbler | ricochet | atlatl_thrower | 91.2% | - | PASS |  |
| pebbler | ricochet | sabertooth | 71.1% | - | PASS |  |
| tuskback | momentum | spear_hunter | 78.6% | - | PASS |  |
| tuskback | momentum | boulder_hurler | 79.3% | - | PASS |  |
| tuskback | momentum | hunting_wolves | 31.8% | charge: 91.7% | PASS | scenario charge: 91.7% (counter scores ≥ 60.0%); 15 × hunting_wolves holding at 450 vs 5 × tuskback charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| spear_hunter | reach | bonker | 72.4% | - | PASS |  |
| spear_hunter | reach | hunting_wolves | 70.9% | - | PASS |  |
| spear_hunter | reach | pebbler | 66.8% | - | PASS |  |
| drum_shaman | aura | sabertooth | 91.7% | - | PASS |  |
| drum_shaman | aura | atlatl_thrower | 100.0% | - | PASS |  |
| drum_shaman | aura | rockfall_shaman | 100.0% | - | PASS |  |
| sabertooth | leap | cave_bear | 78.0% | - | PASS |  |
| sabertooth | leap | woolly_rhino | 69.1% | - | PASS |  |
| sabertooth | leap | tuskback | 69.3% | - | PASS |  |
| mammoth_matriarch | overrun | spear_hunter | 27.7% | overrun: 33.8% | SKIPPED | scenario overrun: 33.8% (counter scores ≥ 60.0%); 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 33.8%; not judged: the kind never fired (its sim rule is not merged yet, or the set-up never triggers it) |
| mammoth_matriarch | overrun | boulder_hurler | 44.9% | overrun: 44.9% | SKIPPED | scenario overrun: 44.9% (counter scores ≥ 60.0%); 7 × boulder_hurler holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 43.7%; not judged: the kind never fired (its sim rule is not merged yet, or the set-up never triggers it) |
| hunting_wolves | squad | woolly_rhino | 65.7% | - | PASS |  |
| hunting_wolves | squad | cave_bear | 73.8% | - | PASS |  |
| hide_shield | cover | atlatl_thrower | 36.3% | G6's cut: value 0.0; equal gold 76.1% | PASS | breaker (G6's cut, cover.off.hide_shield): value 0.0 against it, 13.0 against pebbler (cut 13.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 76.1% |
| hide_shield | cover | rockfall_shaman | 23.4% | G6's cut: value 2.0; equal gold 31.2% | PASS | breaker (G6's cut, cover.off.hide_shield): value 2.0 against it, 13.0 against pebbler (cut 11.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 31.2% |
| hide_shield | cover | boulder_hurler | 26.7% | G6's cut: value 0.0; equal gold 19.1% | PASS | breaker (G6's cut, cover.off.hide_shield): value 0.0 against it, 13.0 against pebbler (cut 13.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 19.1% |
| hide_shield | cover | tuskback | 80.1% | - | PASS |  |
| torch_runner | raider | bonker | 47.2% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × bonker holding its gate; raid 0 of 3600 base HP per run; counter scores 83.0%; 0 run-pasts |
| torch_runner | raider | hide_shield | 43.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hide_shield holding its gate; raid 0 of 3600 base HP per run; counter scores 85.7%; 0 run-pasts |
| torch_runner | raider | hunting_wolves | 45.0% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hunting_wolves holding its gate; raid 0 of 3600 base HP per run; counter scores 88.6%; 0 run-pasts |
| bolas_thrower | snag | hide_shield | 89.7% | - | PASS |  |
| bolas_thrower | snag | atlatl_thrower | 97.6% | - | PASS |  |
| bolas_thrower | snag | sabertooth | 89.3% | - | PASS |  |
| woolly_rhino | hardened | boulder_hurler | 87.7% | - | PASS |  |
| woolly_rhino | hardened | spear_hunter | 86.7% | - | PASS |  |
| woolly_rhino | hardened | cave_bear | 72.7% | - | PASS |  |
| atlatl_thrower | longRange | sabertooth | 75.2% | - | PASS |  |
| atlatl_thrower | longRange | mammoth_matriarch | 91.1% | - | PASS |  |
| boulder_hurler | shatter | bonker | 74.5% | - | PASS |  |
| boulder_hurler | shatter | hunting_wolves | 77.5% | - | PASS |  |
| boulder_hurler | shatter | sabertooth | 75.9% | - | PASS |  |
| herbalist | heal | sabertooth | 92.8% | - | PASS |  |
| herbalist | heal | atlatl_thrower | 100.0% | - | PASS |  |
| herbalist | heal | rockfall_shaman | 89.3% | - | PASS |  |
| pelt_rager | frenzy | atlatl_thrower | 28.5% | front: 65.0% | PASS | scenario front: 65.0% (counter scores ≥ 60.0%); 10 × atlatl_thrower vs 15 × pelt_rager, both behind a front of 2 × bonker, both on Charge |
| pelt_rager | frenzy | tuskback | 72.7% | - | PASS |  |
| pelt_rager | frenzy | cave_bear | 80.5% | - | PASS |  |
| beast_caller | summon | pebbler | 97.9% | - | PASS |  |
| beast_caller | summon | sabertooth | 84.0% | - | PASS |  |
| beast_caller | summon | atlatl_thrower | 100.0% | - | PASS |  |
| cave_bear | daze | spear_hunter | 79.5% | - | PASS |  |
| cave_bear | daze | boulder_hurler | 82.1% | - | PASS |  |
| cave_bear | daze | mammoth_matriarch | 81.1% | - | PASS |  |
| rockfall_shaman | callIn | sabertooth | 82.2% | - | PASS |  |
| rockfall_shaman | callIn | atlatl_thrower | 79.5% | - | PASS |  |
| elk_chieftain | warCry | spear_hunter | 85.3% | - | PASS |  |
| elk_chieftain | warCry | boulder_hurler | 91.5% | - | PASS |  |
| hoplite | shove | war_chariot | 79.4% | - | PASS |  |
| hoplite | shove | war_elephant | 81.8% | - | PASS |  |
| hoplite | shove | minotaur | 71.4% | - | PASS |  |
| javelineer | pierce | shield_bearer | 74.9% | - | PASS |  |
| javelineer | pierce | cretan_archer | 91.6% | - | PASS |  |
| javelineer | pierce | amazon_rider | 64.5% | - | PASS |  |
| war_chariot | momentum | phalangite | 77.0% | - | PASS |  |
| war_chariot | momentum | belly_bowman | 81.5% | - | PASS |  |
| phalangite | reach | hoplite | 68.6% | - | PASS |  |
| phalangite | reach | shield_bearer | 66.7% | - | PASS |  |
| phalangite | reach | javelineer | 66.2% | - | PASS |  |
| standard_bearer | aura | amazon_rider | 92.4% | - | PASS |  |
| standard_bearer | aura | cretan_archer | 100.0% | - | PASS |  |
| standard_bearer | aura | scorpion | 100.0% | - | PASS |  |
| scorpion | siegeRange | amazon_rider | 87.2% | - | PASS |  |
| scorpion | siegeRange | cretan_archer | 85.7% | - | PASS |  |
| bronze_colossus | deathBlast | belly_bowman | 89.6% | - | PASS |  |
| shield_bearer | cover | cretan_archer | 36.0% | G6's cut: value 0.0; equal gold 78.9% | PASS | breaker (G6's cut, cover.off.shield_bearer): value 0.0 against it, 6.9 against javelineer (cut 6.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 78.9% |
| shield_bearer | cover | scorpion | 6.7% | G6's cut: value 0.0; equal gold 16.6% | PASS | breaker (G6's cut, cover.off.shield_bearer): value 0.0 against it, 6.9 against javelineer (cut 6.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 16.6% |
| shield_bearer | cover | bronze_colossus | 88.6% | - | PASS |  |
| thracian_raider | raider | hoplite | 53.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × hoplite holding its gate; raid 0 of 3567 base HP per run; counter scores 85.7%; 0 run-pasts |
| thracian_raider | raider | shield_bearer | 50.0% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × shield_bearer holding its gate; raid 0 of 3567 base HP per run; counter scores 88.3%; 0 run-pasts |
| thracian_raider | raider | war_elephant | 68.8% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 15 × thracian_raider vs 5 × war_elephant holding its gate; raid 0 of 3567 base HP per run; counter scores 81.3%; 0 run-pasts |
| rhodian_slingers | squad | discus_thrower | 70.4% | - | PASS |  |
| rhodian_slingers | squad | cretan_archer | 96.0% | - | PASS |  |
| rhodian_slingers | squad | javelineer | 75.5% | - | PASS |  |
| discus_thrower | ricochet | shield_bearer | 89.4% | - | PASS |  |
| discus_thrower | ricochet | cretan_archer | 93.9% | - | PASS |  |
| discus_thrower | ricochet | amazon_rider | 83.2% | - | PASS |  |
| war_elephant | hardened | belly_bowman | 91.7% | - | PASS |  |
| war_elephant | hardened | phalangite | 86.3% | - | PASS |  |
| war_elephant | hardened | war_chariot | 61.5% | - | PASS |  |
| cretan_archer | longRange | amazon_rider | 82.4% | - | PASS |  |
| cretan_archer | longRange | scorpion | 14.3% | artillery: 97.8% | PASS | scenario artillery: 97.8% (counter scores ≥ 60.0%); 3 × scorpion vs 8 × cretan_archer behind a screen of 2 × hoplite (both sides screened) |
| belly_bowman | aimedShot | hoplite | 70.5% | - | PASS |  |
| belly_bowman | aimedShot | shield_bearer | 75.0% | - | PASS |  |
| belly_bowman | aimedShot | rhodian_slingers | 25.5% | aim: 77.1% | PASS | scenario aim: 77.1% (counter scores ≥ 60.0%); 8 × rhodian_slingers starting on 6 × belly_bowman; 0 aims spoiled over 5 runs |
| aulos_piper | warCry | amazon_rider | 93.3% | - | PASS |  |
| aulos_piper | warCry | cretan_archer | 100.0% | - | PASS |  |
| tragic_chorus | dread | amazon_rider | 90.3% | - | PASS |  |
| tragic_chorus | dread | cretan_archer | 100.0% | - | PASS |  |
| tragic_chorus | dread | scorpion | 100.0% | - | PASS |  |
| wooden_horse | siege | bronze_colossus | 86.2% | - | PASS |  |
| amazon_rider | leap | minotaur | 66.7% | - | PASS |  |
| amazon_rider | leap | war_elephant | 69.4% | - | PASS |  |
| amazon_rider | leap | war_chariot | 69.4% | - | PASS |  |
| minotaur | frenzy | belly_bowman | 94.9% | - | PASS |  |
| minotaur | frenzy | phalangite | 86.4% | - | PASS |  |
| hydra | rampage | belly_bowman | 96.9% | - | PASS |  |
| hydra | rampage | phalangite | 76.4% | - | PASS |  |
| legion | testudo | scorpion | 8.7% | G6's cut: value 0.0; equal gold 22.7% | PASS | breaker (G6's cut, testudo.off): value 0.0 against it, 3.8 against javelineer (cut 3.8; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario testudo): 22.7% |
| legion | testudo | war_elephant | 81.2% | - | PASS |  |
| legion | testudo | war_chariot | 80.1% | - | PASS |  |
| footman | cover | yeoman_archer | 38.8% | G6's cut: value 0.0; equal gold 100.0% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 13.4 against longbowman (cut 13.4; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 100.0% |
| footman | cover | flailman | 50.0% | G6's cut: value 0.0; equal gold 64.6% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 13.4 against longbowman (cut 13.4; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 64.6% |
| footman | cover | mangonel_cart | 11.3% | G6's cut: value 0.0; equal gold 34.3% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 13.4 against longbowman (cut 13.4; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 34.3% |
| footman | cover | alchemist | 19.3% | G6's cut: value 0.0; equal gold 22.0% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 13.4 against longbowman (cut 13.4; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 22.0% |
| longbowman | snag | footman | 83.7% | - | PASS |  |
| longbowman | snag | yeoman_archer | 94.4% | - | PASS |  |
| longbowman | snag | kennel_master | 84.8% | - | PASS |  |
| destrier_knight | momentum | pikeman | 85.8% | - | PASS |  |
| destrier_knight | momentum | warhammer_sergeant | 80.8% | - | PASS |  |
| destrier_knight | momentum | squire_pair | 17.5% | charge: 85.3% | PASS | scenario charge: 85.3% (counter scores ≥ 60.0%); 15 × squire_pair holding at 450 vs 5 × destrier_knight charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| pikeman | reach | footman | 71.7% | - | PASS |  |
| pikeman | reach | flailman | 71.7% | - | PASS |  |
| pikeman | reach | brigand | 65.6% | - | PASS |  |
| friar | heal | yeoman_archer | 100.0% | - | PASS |  |
| friar | heal | mangonel_cart | 100.0% | - | PASS |  |
| friar | heal | kennel_master | 93.1% | - | PASS |  |
| battering_ram | siege | pikeman | 99.0% | - | PASS |  |
| battering_ram | siege | warhammer_sergeant | 97.7% | - | PASS |  |
| battering_ram | siege | footman | 91.2% | - | PASS |  |
| ursa_paladin | daze | pikeman | 69.5% | - | PASS |  |
| ursa_paladin | daze | warhammer_sergeant | 69.3% | - | PASS |  |
| ursa_paladin | daze | kennel_master | 85.4% | - | PASS |  |
| squire_pair | squad | greatsword_knight | 82.5% | - | PASS |  |
| squire_pair | squad | ursa_paladin | 86.0% | - | PASS |  |
| squire_pair | squad | lindworm | 72.6% | - | PASS |  |
| flailman | shatter | destrier_knight | 70.0% | - | PASS |  |
| flailman | shatter | greatsword_knight | 76.1% | - | PASS |  |
| flailman | shatter | kennel_master | 71.0% | - | PASS |  |
| brigand | raider | footman | 57.9% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × footman holding its gate; raid 0 of 4680 base HP per run; counter scores 84.4%; 0 run-pasts |
| brigand | raider | squire_pair | 40.3% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × squire_pair holding its gate; raid 0 of 4680 base HP per run; counter scores 88.2%; 0 run-pasts |
| crossbowman | aimedShot | footman | 83.6% | - | PASS |  |
| crossbowman | aimedShot | squire_pair | 81.7% | - | PASS |  |
| crossbowman | aimedShot | kennel_master | 88.9% | - | PASS |  |
| greatsword_knight | cleave | pikeman | 81.1% | - | PASS |  |
| greatsword_knight | cleave | warhammer_sergeant | 76.7% | - | PASS |  |
| greatsword_knight | cleave | kennel_master | 71.0% | - | PASS |  |
| yeoman_archer | longRange | mangonel_cart | 28.0% | artillery: 100.0% | PASS | scenario artillery: 100.0% (counter scores ≥ 60.0%); 3 × mangonel_cart vs 8 × yeoman_archer behind a screen of 2 × squire_pair (both sides screened) |
| yeoman_archer | longRange | destrier_knight | 80.3% | - | PASS |  |
| warhammer_sergeant | sunder | footman | 70.0% | - | PASS |  |
| warhammer_sergeant | sunder | flailman | 70.0% | - | PASS |  |
| warhammer_sergeant | sunder | kennel_master | 81.7% | - | PASS |  |
| herald | warCry | yeoman_archer | 100.0% | - | PASS |  |
| herald | warCry | mangonel_cart | 100.0% | - | PASS |  |
| herald | warCry | kennel_master | 93.8% | - | PASS |  |
| kennel_master | summon | yeoman_archer | 85.3% | - | PASS |  |
| mangonel_cart | siegeRange | yeoman_archer | 72.0% | - | PASS |  |
| mangonel_cart | siegeRange | kennel_master | 83.5% | - | PASS |  |
| siege_belfry | riders | kennel_master | 61.7% | - | PASS |  |
| alchemist | callIn | yeoman_archer | 79.4% | - | PASS |  |
| alchemist | callIn | kennel_master | 85.7% | - | PASS |  |
| lindworm | burn | warhammer_sergeant | 67.2% | - | PASS |  |
| lindworm | burn | kennel_master | 70.7% | - | PASS |  |
| lindworm | burn | ursa_paladin | 77.9% | - | PASS |  |
| war_hound | leap | greatsword_knight | - | - | SKIPPED | hidden card: no matrix row (its summoner is judged) |
| corsair | hook | cuirassier | 69.1% | - | PASS |  |
| corsair | hook | dragoon | 74.3% | - | PASS |  |
| corsair | hook | blunderbuss | 24.3% | front: 25.2% | FAIL | scenario front: 25.2% (counter scores ≥ 60.0%); 10 × blunderbuss vs 15 × corsair, both behind a front of 2 × corsair, both on Charge |
| fusilier | firingLine | coehorn_crew | 94.4% | - | PASS |  |
| fusilier | firingLine | grenadier | 27.7% | line: 0.0% | FAIL | scenario line: 0.0% (counter scores ≥ 60.0%); 2 × grenadier vs 3 × fusilier (line) holding at 450, both behind 2 × corsair; 10 Firing Lines formed; with the Firing Line off the counter scores 0.0% |
| fusilier | firingLine | bronze_cannon | 80.2% | - | PASS |  |
| fusilier | firingLine | hussar | 81.8% | - | PASS |  |
| cuirassier | momentum | fusilier | 23.0% | square: 8.7% | FAIL | scenario square: 8.7% (counter scores ≥ 60.0%); 3 × fusilier (line) holding vs 2 × cuirassier charging from p 250; 5 Squares formed; without the Square the line scores 9.7% |
| cuirassier | momentum | grenadier | 86.8% | - | PASS |  |
| cuirassier | momentum | bagpiper | 42.6% | charge: 32.2% | FAIL | scenario charge: 32.2% (counter scores ≥ 60.0%); 8 × bagpiper holding at 450 vs 6 × cuirassier charging in from p 250 at full run-up; 0 charge swings over 5 runs |
| grenadier | lob | corsair | 68.4% | - | PASS |  |
| grenadier | lob | highlander | 72.1% | - | PASS |  |
| grenadier | lob | voltigeurs | 83.2% | - | PASS |  |
| field_surgeon | heal | hussar | 94.5% | - | PASS |  |
| field_surgeon | heal | coehorn_crew | 100.0% | - | PASS |  |
| bronze_cannon | siegeRange | hussar | 89.0% | - | PASS |  |
| bronze_cannon | siegeRange | balloon_admiral | 54.3% | artillery: 73.8% | PASS | scenario artillery: 73.8% (counter scores ≥ 60.0%); 3 × balloon_admiral vs 5 × bronze_cannon behind a screen of 2 × corsair (both sides screened) |
| balloon_admiral | flying | fusilier | 83.7% | - | PASS |  |
| balloon_admiral | flying | voltigeurs | 85.0% | - | PASS |  |
| highlander | frenzy | coehorn_crew | 35.1% | front: 73.5% | PASS | scenario front: 73.5% (counter scores ≥ 60.0%); 10 × coehorn_crew vs 15 × highlander, both behind a front of 2 × corsair, both on Charge |
| highlander | frenzy | cuirassier | 79.4% | - | PASS |  |
| highlander | frenzy | mesmerist | 37.4% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| powder_monkey | raider | corsair | 43.8% | raider: raid kept 74% | FAIL | raider scenario (the matrix does not judge raiders): raid kept 74% (≤ 25% of the open raid); 14 × powder_monkey vs 14 × corsair holding its gate; raid 4556 of 6120 base HP per run; counter scores 37.7%; 0 run-pasts |
| powder_monkey | raider | highlander | 41.2% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × powder_monkey vs 14 × highlander holding its gate; raid 0 of 6120 base HP per run; counter scores 50.0%; 0 run-pasts |
| voltigeurs | backstep | blunderbuss | 17.0% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| voltigeurs | backstep | grenadier | 16.8% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| voltigeurs | backstep | hussar | 62.2% | - | PASS |  |
| blunderbuss | cone | fusilier | 63.1% | - | PASS |  |
| blunderbuss | cone | coehorn_crew | 92.5% | - | PASS |  |
| blunderbuss | cone | hussar | 71.5% | - | PASS |  |
| dragoon | hardened | grenadier | 68.8% | - | PASS |  |
| dragoon | hardened | wall_gunner | 28.8% | front: 22.7% | FAIL | scenario front: 22.7% (counter scores ≥ 60.0%); 6 × wall_gunner vs 4 × dragoon, both behind a front of 2 × corsair, both on Charge |
| dragoon | hardened | coehorn_crew | 36.1% | front: 78.3% | PASS | scenario front: 78.3% (counter scores ≥ 60.0%); 10 × coehorn_crew vs 5 × dragoon, both behind a front of 2 × corsair, both on Charge |
| coehorn_crew | longRange | hussar | 76.8% | - | PASS |  |
| coehorn_crew | longRange | balloon_admiral | 50.0% | artillery: 60.1% | PASS | scenario artillery: 60.1% (counter scores ≥ 60.0%); 3 × balloon_admiral vs 14 × coehorn_crew behind a screen of 2 × corsair (both sides screened) |
| coehorn_crew | longRange | bronze_cannon | 24.0% | artillery: 100.0% | PASS | scenario artillery: 100.0% (counter scores ≥ 60.0%); 3 × bronze_cannon vs 8 × coehorn_crew behind a screen of 2 × corsair (both sides screened) |
| wall_gunner | aimedShot | corsair | 92.8% | - | PASS |  |
| wall_gunner | aimedShot | highlander | 93.3% | - | PASS |  |
| wall_gunner | aimedShot | hussar | 95.3% | - | PASS |  |
| drummer_boy | aura | hussar | 82.2% | - | PASS |  |
| drummer_boy | aura | coehorn_crew | 100.0% | - | PASS |  |
| bagpiper | dread | hussar | 71.6% | - | PASS |  |
| bagpiper | dread | coehorn_crew | 100.0% | - | PASS |  |
| rocket_cart | volley | hussar | 83.7% | - | PASS |  |
| rocket_cart | volley | cuirassier | 81.8% | - | PASS |  |
| hussar | leap | fusilier | 18.2% | front: 28.6% | FAIL | scenario front: 28.6% (counter scores ≥ 60.0%); 8 × fusilier vs 3 × hussar, both behind a front of 2 × corsair, both on Charge |
| hussar | leap | mesmerist | 27.3% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| hussar | leap | highlander | 25.0% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| mesmerist | daze | coehorn_crew | 100.0% | - | PASS |  |
| mesmerist | daze | bronze_cannon | 100.0% | - | PASS |  |
| grand_marshal | warCry | wall_gunner | 35.0% | front: 22.2% | FAIL | scenario front: 22.2% (counter scores ≥ 60.0%); 7 × wall_gunner vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| grand_marshal | warCry | grenadier | 58.5% | front: 47.7% | FAIL | scenario front: 47.7% (counter scores ≥ 60.0%); 7 × grenadier vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| grand_marshal | warCry | voltigeurs | 76.0% | - | PASS |  |
| riveter | shatter | steam_golem | 74.0% | - | PASS |  |
| riveter | shatter | steam_tractor | 74.7% | - | PASS |  |
| riveter | shatter | carbineer | 26.8% | front: 30.3% | FAIL | scenario front: 30.3% (counter scores ≥ 60.0%); 10 × carbineer vs 15 × riveter, both behind a front of 2 × riveter, both on Charge |
| carbineer | firingLine | bomb_bowler | 23.5% | line: 29.2% | FAIL | scenario line: 29.2% (counter scores ≥ 60.0%); 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter; 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| carbineer | firingLine | trench_mortar | 94.4% | - | PASS |  |
| carbineer | firingLine | alpine_climber | 71.3% | - | PASS |  |
| carbineer | firingLine | steam_golem | 72.1% | - | PASS |  |
| steam_golem | momentum | coal_miners | 17.4% | charge: 85.0% | PASS | scenario charge: 85.0% (counter scores ≥ 60.0%); 15 × coal_miners holding at 450 vs 5 × steam_golem charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| steam_golem | momentum | steam_driller | 77.5% | - | PASS |  |
| steam_golem | momentum | harpoon_gunner | 83.3% | - | PASS |  |
| harpoon_gunner | hook | riveter | 81.7% | - | PASS |  |
| harpoon_gunner | hook | coal_miners | 82.2% | - | PASS |  |
| harpoon_gunner | hook | iron_mantlet | 83.8% | - | PASS |  |
| flare_spotter | spotting | alpine_climber | 91.7% | - | PASS |  |
| flare_spotter | spotting | trench_mortar | 100.0% | - | PASS |  |
| sapper | tunnel | riveter | 72.3% | tunnel: raid kept 100% | FAIL | tunnel scenario (the matrix does not judge tunnelers): raid kept 100% (≤ 25% of the open run); 3 × sapper on Charge from p 80 vs 12 × riveter holding its gate; raid 8160 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| sapper | tunnel | coal_miners | 77.5% | tunnel: raid kept 59% | FAIL | tunnel scenario (the matrix does not judge tunnelers): raid kept 59% (≤ 25% of the open run); 3 × sapper on Charge from p 80 vs 12 × coal_miners holding its gate; raid 4800 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| land_dreadnought | riders | trench_mortar | 83.8% | - | PASS |  |
| land_dreadnought | riders | harpoon_gunner | 63.0% | - | PASS |  |
| land_dreadnought | riders | steam_driller | 45.3% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| coal_miners | squad | bomb_bowler | 48.0% | front: 33.9% | FAIL | scenario front: 33.9% (counter scores ≥ 60.0%); 10 × bomb_bowler vs 15 × coal_miners, both behind a front of 2 × riveter, both on Charge |
| coal_miners | squad | spark_scientist | 70.0% | - | PASS |  |
| coal_miners | squad | armoured_car | 84.3% | - | PASS |  |
| iron_mantlet | cover | bomb_bowler | 31.4% | G6's cut: value 0.0; equal gold 32.6% | PASS | breaker (G6's cut, cover.off.iron_mantlet): value 0.0 against it, 13.8 against carbineer (cut 13.8; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 32.6% |
| iron_mantlet | cover | trench_mortar | 36.5% | G6's cut: value 0.0; equal gold 43.9% | PASS | breaker (G6's cut, cover.off.iron_mantlet): value 0.0 against it, 13.8 against carbineer (cut 13.8; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 43.9% |
| iron_mantlet | cover | riveter | 61.4% | - | PASS |  |
| dispatch_rider | raider | riveter | 48.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × dispatch_rider vs 14 × riveter holding its gate; raid 0 of 7812 base HP per run; counter scores 83.0%; 0 run-pasts |
| dispatch_rider | raider | coal_miners | 37.6% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × dispatch_rider vs 14 × coal_miners holding its gate; raid 0 of 7812 base HP per run; counter scores 87.7%; 0 run-pasts |
| bomb_bowler | lob | carbineer | 76.5% | - | PASS |  |
| bomb_bowler | lob | alpine_climber | 82.4% | - | PASS |  |
| steam_tractor | shove | steam_driller | 75.3% | - | PASS |  |
| steam_tractor | shove | harpoon_gunner | 78.6% | - | PASS |  |
| steam_tractor | shove | trench_mortar | 20.0% | front: 83.8% | PASS | scenario front: 83.8% (counter scores ≥ 60.0%); 10 × trench_mortar vs 5 × steam_tractor, both behind a front of 2 × riveter, both on Charge |
| trench_mortar | longRange | alpine_climber | 68.3% | - | PASS |  |
| steam_driller | focus | riveter | 73.9% | - | PASS |  |
| steam_driller | focus | coal_miners | 66.6% | - | PASS |  |
| steam_driller | focus | clockwork_tinker | 73.4% | - | PASS |  |
| steam_driller | focus | spark_scientist | 85.7% | - | PASS |  |
| bandmaster | aura | alpine_climber | 79.2% | - | PASS |  |
| bandmaster | aura | trench_mortar | 100.0% | - | PASS |  |
| clockwork_tinker | summon | bomb_bowler | 56.5% | front: 27.1% | FAIL | scenario front: 27.1% (counter scores ≥ 60.0%); 13 × bomb_bowler vs 9 × clockwork_tinker, both behind a front of 2 × riveter, both on Charge |
| clockwork_tinker | summon | alpine_climber | 80.0% | - | PASS |  |
| armoured_car | hardened | riveter | 27.2% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| armoured_car | hardened | harpoon_gunner | 82.0% | - | PASS |  |
| armoured_car | hardened | steam_driller | 74.1% | - | PASS |  |
| alpine_climber | leap | steam_golem | 63.7% | - | PASS |  |
| alpine_climber | leap | spark_scientist | 48.8% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| spark_scientist | daze | trench_mortar | 100.0% | - | PASS |  |
| spark_scientist | daze | alpine_climber | 51.2% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| armoured_train | frenzy | harpoon_gunner | 76.0% | - | PASS |  |
| armoured_train | frenzy | steam_driller | 64.8% | - | PASS |  |
| armoured_train | frenzy | clockwork_tinker | 66.4% | - | PASS |  |



## G3 answers



| Card | Age | Cost | Answers ≥ 55 | Verdict |
| --- | --- | --- | --- | --- |
| corsair | gunpowder | 50 | dragoon 74.3%, cuirassier 69.1%, powder_monkey 56.2% | PASS |
| fusilier | gunpowder | 75 | rocket_cart 97.9%, coehorn_crew 94.4%, highlander 82.7%, hussar 81.8%, bronze_cannon 80.2%, corsair 78.4%, powder_monkey 77.7%, cuirassier 77.0%, dragoon 76.0%, grand_marshal 72.6% | PASS |
| cuirassier | gunpowder | 150 | grenadier 86.8%, dragoon 65.5%, grand_marshal 62.4%, mesmerist 57.3%, hussar 56.5% | PASS |
| grenadier | gunpowder | 100 | coehorn_crew 95.9%, rocket_cart 91.2%, drummer_boy 89.9%, field_surgeon 87.9%, bagpiper 86.3%, mesmerist 83.4%, voltigeurs 83.2%, hussar 76.6%, fusilier 72.3%, highlander 72.1%, powder_monkey 68.9%, corsair 68.4% | PASS |
| field_surgeon | gunpowder | 110 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, hussar 94.5%, corsair 91.2%, grand_marshal 89.7%, dragoon 89.0%, powder_monkey 86.4%, cuirassier 82.9%, highlander 82.0% | PASS |
| bronze_cannon | gunpowder | 200 | rocket_cart 91.5%, cuirassier 89.9%, hussar 89.0%, grand_marshal 87.8%, coehorn_crew 76.0%, highlander 71.2%, corsair 70.7%, dragoon 66.5%, powder_monkey 62.3%, grenadier 58.5% | PASS |
| balloon_admiral | gunpowder | 350 | voltigeurs 85.0%, fusilier 83.7%, mesmerist 59.1%, field_surgeon 56.9% | PASS |
| highlander | gunpowder | 50 | dragoon 87.5%, grand_marshal 80.3%, cuirassier 79.4%, hussar 75.0%, corsair 67.8%, powder_monkey 58.8% | PASS |
| powder_monkey | gunpowder | 50 | dragoon 77.9%, hussar 72.6%, grand_marshal 68.8%, cuirassier 61.0% | FAIL |
| voltigeurs | gunpowder | 75 | rocket_cart 97.8%, coehorn_crew 93.7%, bronze_cannon 90.8%, powder_monkey 83.3%, highlander 73.4%, cuirassier 65.0%, corsair 63.9%, fusilier 63.9%, hussar 62.2%, dragoon 58.2% | PASS |
| blunderbuss | gunpowder | 75 | rocket_cart 97.1%, coehorn_crew 92.5%, mesmerist 89.1%, bronze_cannon 88.6%, bagpiper 85.4%, voltigeurs 83.0%, drummer_boy 82.4%, dragoon 79.6%, powder_monkey 76.7%, corsair 75.8%, hussar 71.5%, highlander 70.4%, field_surgeon 69.4%, fusilier 63.1%, cuirassier 60.9%, grenadier 58.7%, balloon_admiral 58.6% | PASS |
| dragoon | gunpowder | 150 | grenadier 68.8%, hussar 62.5%, mesmerist 55.7% | PASS |
| coehorn_crew | gunpowder | 75 | grand_marshal 100.0%, cuirassier 83.7%, rocket_cart 80.5%, hussar 76.8%, corsair 69.4%, powder_monkey 66.7%, highlander 64.8%, dragoon 63.9% | PASS |
| wall_gunner | gunpowder | 100 | coehorn_crew 97.3%, hussar 95.3%, rocket_cart 93.8%, highlander 93.3%, corsair 92.8%, powder_monkey 90.3%, fusilier 88.7%, blunderbuss 79.7%, grenadier 77.4%, voltigeurs 75.9%, dragoon 71.2%, bronze_cannon 67.0%, grand_marshal 65.0%, cuirassier 64.7% | PASS |
| drummer_boy | gunpowder | 110 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, voltigeurs 98.2%, wall_gunner 90.0%, hussar 82.2%, corsair 81.8%, highlander 76.7%, powder_monkey 75.6%, dragoon 73.2%, cuirassier 65.2%, grand_marshal 59.5% | PASS |
| bagpiper | gunpowder | 110 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, voltigeurs 85.6%, wall_gunner 83.3%, highlander 73.1%, powder_monkey 72.7%, hussar 71.6%, corsair 68.5%, dragoon 65.2%, cuirassier 57.4% | PASS |
| rocket_cart | gunpowder | 200 | hussar 83.7%, cuirassier 81.8%, grand_marshal 79.8%, powder_monkey 67.3%, corsair 60.7%, dragoon 59.6%, highlander 58.8% | PASS |
| hussar | gunpowder | 200 | - | FAIL |
| mesmerist | gunpowder | 200 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, wall_gunner 91.1%, voltigeurs 88.8%, hussar 72.7%, highlander 62.6%, corsair 59.4%, powder_monkey 55.6% | PASS |
| grand_marshal | gunpowder | 350 | voltigeurs 76.0%, grenadier 58.5%, hussar 56.4%, bagpiper 56.3% | PASS |
| riveter | industrial | 50 | steam_tractor 74.7%, steam_golem 74.0%, armoured_car 72.8%, land_dreadnought 70.0%, clockwork_tinker 67.4%, spark_scientist 57.0% | FAIL |
| carbineer | industrial | 75 | trench_mortar 94.4%, armoured_car 78.2%, steam_tractor 77.4%, dispatch_rider 74.3%, iron_mantlet 73.6%, clockwork_tinker 73.6%, riveter 73.2%, steam_golem 72.1%, alpine_climber 71.3%, coal_miners 67.1%, sapper 66.7%, land_dreadnought 66.7%, armoured_train 58.2% | PASS |
| steam_golem | industrial | 150 | harpoon_gunner 83.3%, steam_driller 77.5%, clockwork_tinker 73.6%, steam_tractor 63.7%, spark_scientist 63.3%, land_dreadnought 55.4% | PASS |
| harpoon_gunner | industrial | 100 | trench_mortar 93.8%, alpine_climber 85.0%, iron_mantlet 83.8%, dispatch_rider 82.4%, coal_miners 82.2%, riveter 81.7%, carbineer 78.7%, clockwork_tinker 69.5%, steam_driller 68.8%, bomb_bowler 62.5% | PASS |
| flare_spotter | industrial | 110 | carbineer 100.0%, trench_mortar 100.0%, armoured_train 100.0%, bomb_bowler 93.5%, alpine_climber 91.7%, iron_mantlet 91.4%, riveter 90.8%, dispatch_rider 90.7%, steam_tractor 89.8%, armoured_car 88.3%, coal_miners 87.7%, steam_golem 86.8%, clockwork_tinker 85.8%, land_dreadnought 85.0%, sapper 80.0%, steam_driller 72.6%, harpoon_gunner 71.5% | PASS |
| sapper | industrial | 200 | land_dreadnought 98.9%, armoured_train 98.7%, steam_tractor 81.8%, iron_mantlet 81.5%, steam_golem 81.4%, armoured_car 79.6%, coal_miners 77.5%, spark_scientist 76.3%, dispatch_rider 76.1%, riveter 72.3%, alpine_climber 71.2%, steam_driller 70.4% | PASS |
| land_dreadnought | industrial | 350 | trench_mortar 83.8%, harpoon_gunner 63.0% | PASS |
| coal_miners | industrial | 50 | armoured_car 84.3%, steam_tractor 83.4%, steam_golem 82.6%, clockwork_tinker 76.1%, land_dreadnought 74.0%, spark_scientist 70.0%, alpine_climber 65.4%, riveter 64.4%, dispatch_rider 62.4%, iron_mantlet 59.7%, armoured_train 57.3% | PASS |
| iron_mantlet | industrial | 50 | steam_tractor 81.7%, steam_golem 80.4%, clockwork_tinker 76.0%, armoured_car 72.6%, land_dreadnought 69.1%, alpine_climber 67.4%, riveter 61.4%, dispatch_rider 59.8%, armoured_train 57.3% | PASS |
| dispatch_rider | industrial | 50 | steam_tractor 73.2%, steam_golem 67.5%, land_dreadnought 59.1%, spark_scientist 59.1%, armoured_car 57.4% | FAIL |
| bomb_bowler | industrial | 75 | trench_mortar 91.4%, armoured_train 87.5%, alpine_climber 82.4%, armoured_car 79.6%, carbineer 76.5%, steam_golem 71.5%, steam_tractor 71.4%, iron_mantlet 68.6%, dispatch_rider 62.0%, riveter 61.3%, land_dreadnought 59.1% | PASS |
| steam_tractor | industrial | 150 | harpoon_gunner 78.6%, steam_driller 75.3%, clockwork_tinker 68.1%, land_dreadnought 63.4% | PASS |
| trench_mortar | industrial | 75 | steam_golem 87.9%, sapper 84.8%, steam_tractor 80.0%, steam_driller 76.8%, dispatch_rider 68.3%, alpine_climber 68.3%, riveter 65.4%, iron_mantlet 63.5%, coal_miners 60.2%, clockwork_tinker 59.2% | PASS |
| steam_driller | industrial | 100 | spark_scientist 85.7%, alpine_climber 78.9%, bandmaster 74.8%, dispatch_rider 74.0%, riveter 73.9%, clockwork_tinker 73.4%, iron_mantlet 71.8%, coal_miners 66.6%, bomb_bowler 61.9%, carbineer 56.7% | PASS |
| bandmaster | industrial | 110 | carbineer 100.0%, bomb_bowler 100.0%, trench_mortar 100.0%, armoured_train 100.0%, harpoon_gunner 98.7%, land_dreadnought 94.9%, iron_mantlet 79.2%, alpine_climber 79.2%, steam_tractor 77.8%, riveter 77.3%, dispatch_rider 77.0%, steam_golem 73.4%, clockwork_tinker 72.0%, armoured_car 71.6%, sapper 70.0%, coal_miners 69.4% | PASS |
| clockwork_tinker | industrial | 110 | alpine_climber 80.0%, sapper 70.0%, armoured_car 62.6%, bomb_bowler 56.5% | PASS |
| armoured_car | industrial | 200 | harpoon_gunner 82.0%, steam_driller 74.1%, land_dreadnought 70.0%, steam_golem 55.1% | PASS |
| alpine_climber | industrial | 200 | steam_golem 63.7%, riveter 62.6%, armoured_car 60.0%, land_dreadnought 57.7%, steam_tractor 56.7% | PASS |
| spark_scientist | industrial | 200 | carbineer 100.0%, bomb_bowler 100.0%, trench_mortar 100.0%, armoured_train 100.0%, harpoon_gunner 83.3%, armoured_car 60.1%, land_dreadnought 56.1%, iron_mantlet 55.4% | PASS |
| armoured_train | industrial | 350 | harpoon_gunner 76.0%, trench_mortar 73.6%, land_dreadnought 67.8%, clockwork_tinker 66.4%, alpine_climber 64.9%, steam_driller 64.8%, steam_golem 63.1%, dispatch_rider 56.9%, armoured_car 56.6% | PASS |



Matrix: sig1-f8f8393c (stale; current inputs sig2-06563528). Reports read: 15.
