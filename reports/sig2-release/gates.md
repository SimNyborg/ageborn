# Signature gates, drop 2 (DESIGN A18.17.14), signatures drop 2

Generated 2026-12-25T08:52:10.978Z in 5.1 s by `tools/gates`.

**Checks:** 3 pass, 4 fail, 6 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| signatures | 2 |
| contentHash | f3b63269 |
| scenarios | true |
| reportsDir | /home/user/ageborn/reports/sig2-release |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| SKIP | G1 Per-card rows | win-rate delta of 0, or of the card's live row (paired): the estimate within ±6 at smoke (±3 at release) and its 95% CI within twice that; one-age window, tier V Balanced, L7; a new card against 0 | 0 pass, 0 fail, 16 pending, 5 reported |  |
| SKIP | G1P G1's probes | an unchanged card in a changed baseline card's slot: drop − live with its estimate within the bound and its 95% CI within twice the bound (A18.17.14's G1 note and judging rule); a self probe (today's card in its own slot): today − drop, the same rule against 0 | 0 pass, 0 fail, 5 pending, 1 reported |  |
| FAIL | G2 Named counter | ≥ 60 in the drop's matrix, or the scenario passes (raiders: the raider scenario only; breakers of Cover and the testudo: G6's cut) | 240 of 267 pass, 1 not judged |  |
| FAIL | G3 Two answers | two same-age answers ≥ 55, one costing no more | 35 of 40 pass |  |
| FAIL | G4 Distinctness | no same-age fighting pair with profile r ≥ 0.92 | 4 of 225 pairs at r ≥ 0.92 |  |
| PASS | SIG Signatures per age | one per card, distinct, ≥ 20 families per age | 2 pass, 0 fail, 0 pending, 0 reported |  |
| SKIP | G5 Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| PASS | LEG The Legion's duels | item 45 5.6: vs Ranged ≥ 65, Heavy vs it ≥ 65, Hoplite vs it 40-60 | 9 pass, 0 fail, 0 pending, 0 reported |  |
| SKIP | G6 Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | 0 pass, 0 fail, 1 pending, 0 reported |  |
| FAIL | G7 Unchanged rows | A18.12 and A2.14 rows on drop content | 76 pass, 20 fail, 6 pending, 54 reported |  |
| PASS | G8 Item 13 | mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65; Heavy share reported | 22 pass, 0 fail, 0 pending, 4 reported |  |
| SKIP | G9 Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| SKIP | G10 Readability | captures of every tell (SIG-VIEW) and the owner's video check | 0 pass, 0 fail, 1 pending, 0 reported |  |
| info | WP War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | 0 pass, 0 fail, 0 pending, 6 reported |  |
| info | RAID New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | 0 pass, 0 fail, 0 pending, 6 reported |  |
| info | AI AI rows (strength) | the AI track's rows on drop content (reported) | 0 pass, 0 fail, 0 pending, 0 reported |  |

## The gate table



| Gate | Row | Target | Value | Verdict | Content | Date | Source | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Win-rate delta, mammoth_matriarch (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, hydra (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, lindworm (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, fusilier (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | f3b63269 | 2026-12-25 08:52 | static | a baseline card has no card row (A2.14): G1's probe blunderbuss reads it (G1P) |
| G1 | Win-rate delta, cuirassier (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | f3b63269 | 2026-12-25 08:52 | static | a baseline card has no card row (A2.14): G1's probe dragoon reads it (G1P) |
| G1 | Win-rate delta, bronze_cannon (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, highlander (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, powder_monkey (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, voltigeurs (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, dragoon (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, wall_gunner (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, grand_marshal (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, riveter (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | f3b63269 | 2026-12-25 08:52 | static | a baseline card has no card row (A2.14): G1's probe coal_miners reads it (G1P) |
| G1 | Win-rate delta, carbineer (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | f3b63269 | 2026-12-25 08:52 | static | a baseline card has no card row (A2.14): G1's self probe reads today's card in its slot (G1P) |
| G1 | Win-rate delta, steam_golem (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | f3b63269 | 2026-12-25 08:52 | static | a baseline card has no card row (A2.14): G1's probe steam_tractor reads it (G1P) |
| G1 | Win-rate delta, sapper (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, iron_mantlet (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, dispatch_rider (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, steam_tractor (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, steam_driller (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1 | Win-rate delta, armoured_car (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1P | blunderbuss for fusilier | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1P | coal_miners for riveter | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1P | today's carbineer in its own slot against the drop's baseline | today − drop: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1P | bomb_bowler for carbineer | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | INFO | f3b63269 | 2026-12-25 08:52 | static | not measured yet; information only |
| G1P | today's dragoon on the drop's content for cuirassier | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G1P | today's steam_tractor on the drop's content for steam_golem | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | not measured yet |
| G2 | Named counters (all pairs) | ≥ 60.0% in the matrix, or the scenario passes | 240 of 267 pass, 1 not judged | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G2 | spear_hunter vs mammoth_matriarch (overrun) | ≥ 60.0% | matrix 29.5%; scenario overrun: 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix: the plain matchup (PLAN-2 8.1 item 11); scenario overrun: 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) (Overrun takes ≤ 2 points from the answer (on against off): not Overrun's doing); 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 32.8% |
| G2 | boulder_hurler vs mammoth_matriarch (overrun) | ≥ 60.0% | matrix 41.5%; scenario overrun: 41.1% with Overrun, 40.2% without (Overrun takes -0.9 points) | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix: the plain matchup (PLAN-2 8.1 item 11); scenario overrun: 41.1% with Overrun, 40.2% without (Overrun takes -0.9 points) (Overrun takes ≤ 2 points from the answer (on against off): not Overrun's doing); 7 × boulder_hurler holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 40.2% |
| G2 | greatsword_knight vs war_hound (leap) | ≥ 60.0% | matrix - | SKIPPED | f3b63269 | 2026-12-25 08:52 | static | hidden card: no matrix row (its summoner is judged) |
| G2 | blunderbuss vs corsair (hook) | ≥ 60.0% | matrix 23.6%; scenario front: 25.0% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario front: 25.0% (counter scores ≥ 60.0%); 10 × blunderbuss vs 15 × corsair, both behind a front of 2 × corsair, both on Charge |
| G2 | grenadier vs fusilier (firingLine) | ≥ 60.0% | matrix 25.9%; scenario line: 2.0% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario line: 2.0% (counter scores ≥ 60.0%); 3 × grenadier vs 4 × fusilier (line) holding at 450, both behind 2 × corsair (300 against 300 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 3.0% |
| G2 | fusilier vs cuirassier (momentum) | ≥ 60.0% | matrix 20.2%; scenario square: 22.1% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario square: 22.1% (counter scores ≥ 60.0%); 4 × fusilier (line) holding vs 2 × cuirassier charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 13.4% |
| G2 | bagpiper vs cuirassier (momentum) | ≥ 60.0% | matrix 31.2%; scenario charge: 32.2% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario charge: 32.2% (counter scores ≥ 60.0%); 8 × bagpiper holding at 450 vs 6 × cuirassier charging in from p 250 at full run-up; 0 charge swings over 5 runs |
| G2 | mesmerist vs highlander (frenzy) | ≥ 60.0% | matrix 40.2% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G2 | corsair vs powder_monkey (raider) | ≥ 60.0% | matrix 44.3%; scenario raider: raid kept 66% | FAIL | f3b63269 | 2026-12-25 08:52 | static | raider scenario (the matrix does not judge raiders): raid kept 66% (≤ 25% of the open raid); 14 × powder_monkey vs 14 × corsair holding its gate; raid 4026 of 6120 base HP per run; counter scores 42.3%; 0 run-pasts |
| G2 | blunderbuss vs voltigeurs (backstep) | ≥ 60.0% | matrix 20.6% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G2 | grenadier vs voltigeurs (backstep) | ≥ 60.0% | matrix 29.2% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G2 | wall_gunner vs dragoon (hardened) | ≥ 60.0% | matrix 31.9%; scenario front: 37.0% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario front: 37.0% (counter scores ≥ 60.0%); 6 × wall_gunner vs 4 × dragoon, both behind a front of 2 × corsair, both on Charge |
| G2 | fusilier vs hussar (leap) | ≥ 60.0% | matrix 25.9%; scenario front: 36.7% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario front: 36.7% (counter scores ≥ 60.0%); 8 × fusilier vs 3 × hussar, both behind a front of 2 × corsair, both on Charge |
| G2 | mesmerist vs hussar (leap) | ≥ 60.0% | matrix 26.3% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G2 | highlander vs hussar (leap) | ≥ 60.0% | matrix 27.4% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G2 | wall_gunner vs grand_marshal (warCry) | ≥ 60.0% | matrix 31.0%; scenario front: 25.3% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario front: 25.3% (counter scores ≥ 60.0%); 7 × wall_gunner vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | grenadier vs grand_marshal (warCry) | ≥ 60.0% | matrix 57.2%; scenario front: 43.1% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario front: 43.1% (counter scores ≥ 60.0%); 7 × grenadier vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | voltigeurs vs grand_marshal (warCry) | ≥ 60.0% | matrix 42.4%; scenario front: 31.7% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario front: 31.7% (counter scores ≥ 60.0%); 14 × voltigeurs vs 3 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | carbineer vs riveter (shatter) | ≥ 60.0% | matrix 31.5%; scenario front: 28.3% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario front: 28.3% (counter scores ≥ 60.0%); 10 × carbineer vs 15 × riveter, both behind a front of 2 × riveter, both on Charge |
| G2 | bomb_bowler vs carbineer (firingLine) | ≥ 60.0% | matrix 23.5%; scenario line: 29.2% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario line: 29.2% (counter scores ≥ 60.0%); 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| G2 | riveter vs sapper (tunnel) | ≥ 60.0% | matrix 50.0%; scenario tunnel: raid kept 100% | FAIL | f3b63269 | 2026-12-25 08:52 | static | tunnel scenario (the matrix does not judge tunnelers): raid kept 100% (≤ 25% of the open run); 3 × sapper on Charge from p 80 vs 12 × riveter holding its gate; raid 8160 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| G2 | coal_miners vs sapper (tunnel) | ≥ 60.0% | matrix 50.0%; scenario tunnel: raid kept 59% | FAIL | f3b63269 | 2026-12-25 08:52 | static | tunnel scenario (the matrix does not judge tunnelers): raid kept 59% (≤ 25% of the open run); 3 × sapper on Charge from p 80 vs 12 × coal_miners holding its gate; raid 4800 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| G2 | harpoon_gunner vs land_dreadnought (riders) | ≥ 60.0% | matrix 49.3% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G2 | steam_driller vs land_dreadnought (riders) | ≥ 60.0% | matrix 42.6% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G2 | bomb_bowler vs coal_miners (squad) | ≥ 60.0% | matrix 47.2%; scenario front: 38.1% | FAIL | f3b63269 | 2026-12-25 08:52 | static | scenario front: 38.1% (counter scores ≥ 60.0%); 10 × bomb_bowler vs 15 × coal_miners, both behind a front of 2 × riveter, both on Charge |
| G2 | riveter vs armoured_car (hardened) | ≥ 60.0% | matrix 25.1% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G2 | spark_scientist vs alpine_climber (leap) | ≥ 60.0% | matrix 46.9% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G2 | alpine_climber vs spark_scientist (daze) | ≥ 60.0% | matrix 53.1% | FAIL | f3b63269 | 2026-12-25 08:52 | static | below 60 in the matrix; no scenario fits this family |
| G3 | Two answers (all cards) | 2 same-age answers ≥ 55.0%, one costing no more | 35 of 40 pass | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G3 | powder_monkey (gunpowder, 50 g) | 2 answers, one ≤ its cost | rocket_cart 85.3% (200 g), coehorn_crew 79.4% (75 g), dragoon 75.4% (150 g), voltigeurs 62.3% (75 g), grenadier 60.1% (100 g), bronze_cannon 60.1% (200 g), fusilier 60.0% (75 g), hussar 58.7% (200 g), drummer_boy 58.6% (110 g), mesmerist 58.4% (200 g), bagpiper 57.8% (110 g), cuirassier 56.3% (150 g) | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G3 | hussar (gunpowder, 200 g) | 2 answers, one ≤ its cost | no answer ≥ 55 | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G3 | sapper (industrial, 200 g) | 2 answers, one ≤ its cost | no answer ≥ 55 | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G3 | land_dreadnought (industrial, 350 g) | 2 answers, one ≤ its cost | trench_mortar 78.2% (75 g) | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G3 | dispatch_rider (industrial, 50 g) | 2 answers, one ≤ its cost | trench_mortar 83.3% (75 g), carbineer 66.4% (75 g), bomb_bowler 63.7% (75 g), steam_tractor 60.6% (150 g), armoured_train 60.6% (350 g), clockwork_tinker 60.1% (110 g), land_dreadnought 59.9% (350 g), spark_scientist 58.9% (200 g), armoured_car 57.8% (200 g), harpoon_gunner 57.1% (100 g), bandmaster 57.1% (110 g) | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G4 | Counter twins among fighting cards | no pair r ≥ 0.92 | 4 of 225 pairs at r ≥ 0.92 | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G4 | coal_miners and iron_mantlet (industrial) | r < 0.92 | r = 0.982 | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G4 | coehorn_crew and rocket_cart (gunpowder) | r < 0.92 | r = 0.980 | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G4 | riveter and iron_mantlet (industrial) | r < 0.92 | r = 0.950 | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| G4 | steam_golem and steam_tractor (industrial) | r < 0.92 | r = 0.948 | FAIL | f3b63269 | 2026-12-25 08:52 | static |  |
| SIG | gunpowder: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | f3b63269 | 2026-12-25 08:52 | static |  |
| SIG | industrial: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | f3b63269 | 2026-12-25 08:52 | static |  |
| G5 | Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | no drop report yet |
| LEG | legion vs javelineer (item 45: ≥ 65) | ≥ 65% | 68.7% (3 v 8) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 68.7% (3 v 8) |
| LEG | legion vs rhodian_slingers (item 45: ≥ 65) | ≥ 65% | 79.2% (3 v 8) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 79.2% (3 v 8) |
| LEG | legion vs discus_thrower (item 45: ≥ 65) | ≥ 65% | 82.8% (3 v 8) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 82.8% (3 v 8) |
| LEG | legion vs cretan_archer (item 45: ≥ 65) | ≥ 65% | 69.7% (3 v 8) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 69.7% (3 v 8) |
| LEG | legion vs belly_bowman (item 45: ≥ 65) | ≥ 65% | 70.3% (3 v 6) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 70.3% (3 v 6) |
| LEG | war_chariot vs legion (item 45: ≥ 65) | ≥ 65% | 79.5% (4 v 3) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 79.5% (4 v 3) |
| LEG | war_elephant vs legion (item 45: ≥ 65) | ≥ 65% | 80.8% (4 v 3) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 80.8% (4 v 3) |
| LEG | minotaur vs legion (item 45: ≥ 65) | ≥ 65% | 77.9% (3 v 3) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 77.9% (3 v 3) |
| LEG | hoplite vs legion (item 45: 40-60) | 40-60% | 56.3% (12 v 3) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 56.3% (12 v 3) |
| G6 | Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | no drop report yet |
| G7 | Matches that crashed (exploits, g7.lane) | 0 | 0 of 6800 | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.stone) | wins ≥ 70% | 92.5% [89.5, 94.7] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.bronze) | wins ≥ 70% | 98.0% [96.1, 99.0] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.medieval) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.gunpowder) | wins ≥ 70% | 22.1% [18.3, 26.4] | FAIL | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.industrial) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.modern) | wins ≥ 70% | 88.8% [85.3, 91.5] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.future) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.cosmic) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.standard.b) | 0 | 0 of 4800 | PASS | f3b63269 | 2026-12-25 08:39 | g7.exploits.standard.b/exploits.json |  |
| G7 | No power vs the Balanced script (standard) | wins 20-40% (loses 60-80%, A2.9.12) | 39.0% [34.3, 43.9] | PASS | f3b63269 | 2026-12-25 08:39 | g7.exploits.standard.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave, vs the power hoarder (standard) | +5 to +20 points (A2.9.12) | +0.0 points (100.0% vs 100.0%) | FAIL | f3b63269 | 2026-12-25 08:39 | g7.exploits.standard.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave vs tier 5 (standard) | reported, not gated | +0.1 points (3.8% vs 3.6%) | INFO | f3b63269 | 2026-12-25 08:39 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Bait, then wave minus plain wave vs tier 7 (standard) | reported, not gated | -2.0 points (2.5% vs 4.5%) | INFO | f3b63269 | 2026-12-25 08:39 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Gate sniper: strike value per gold (standard) | reported, not gated | 1.05 over 9718 strikes | INFO | f3b63269 | 2026-12-25 08:39 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected < 1.0) |
| G7 | No research vs the researching Balanced script (standard) | wins ≤ 30% (A18.12) | 30.9% [26.5, 35.6] | FAIL | f3b63269 | 2026-12-25 08:39 | g7.exploits.standard.b/exploits.json |  |
| G7 | A few soldiers, then evolve vs Normal, tier IV (standard) | wins ≤ 10% (A18.12) | 15.8% [12.5, 19.6] | FAIL | f3b63269 | 2026-12-25 08:39 | g7.exploits.standard.b/exploits.json |  |
| G7 | A few soldiers, then evolve vs Hard, tier VI (standard) | wins ≤ 2% (A18.12) | 0.5% [0.1, 1.8] | PASS | f3b63269 | 2026-12-25 08:39 | g7.exploits.standard.b/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.standard.a) | 0 | 0 of 10400 | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first) vs tier VII (standard) | wins ≤ 55% | 8.0% [5.7, 11.1] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first): reaches the final age (median) | reported, not gated | 7:41 (71% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold: reaches the final age (median) | reported, not gated | 9:37 (96% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Cheapest-unit spam vs tier VII (standard) | wins ≤ 20% | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Cheapest-unit spam: reaches the final age (median) | reported, not gated | 6:59 (48% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap vs tier VII (standard) | wins ≤ 55% | 15.9% [12.6, 19.8] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap: reaches the final age (median) | reported, not gated | 9:15 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mass splash vs tier VII (standard) | wins ≤ 55% | 0.5% [0.1, 1.8] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mass splash: reaches the final age (median) | reported, not gated | 8:18 (93% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heal stacking vs tier VII (standard) | wins ≤ 55% | 0.8% [0.3, 2.2] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heal stacking: reaches the final age (median) | reported, not gated | 8:31 (96% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | XP bank and double evolve vs tier VII (standard) | wins ≤ 55% | 0.8% [0.3, 2.2] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | XP bank and double evolve: reaches the final age (median) | reported, not gated | 8:44 (93% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power saved for evolve moments vs tier VII (standard) | wins ≤ 55% | 2.3% [1.2, 4.2] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power saved for evolve moments: reaches the final age (median) | reported, not gated | 7:20 (98% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Random spam vs tier VII (standard) | wins ≤ 15% | 10.3% [7.6, 13.6] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Random spam: reaches the final age (median) | reported, not gated | 5:28 (46% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns) vs tier VII (standard) | wins ≤ 55% | 2.3% [1.2, 4.2] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns): reaches the final age (median) | reported, not gated | 6:27 (27% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets): reaches the final age (median) | reported, not gated | 9:38 (99% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 8.8% [6.4, 11.9] | PENDING | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall): reaches the final age (median) | reported, not gated | 8:21 (98% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences): reaches the final age (median) | reported, not gated | 9:59 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement) vs tier VII (standard) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement): reaches the final age (median) | reported, not gated | 8:12 (98% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s) vs tier VII (standard) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s): reaches the final age (median) | reported, not gated | 9:03 (99% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (standard) | wins ≤ 40% | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (standard): matches at the Final Bell | ≤ 20% (A2.9.12) | 0% | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit): reaches the final age (median) | reported, not gated | 9:12 (98% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave): reaches the final age (median) | reported, not gated | 9:52 (92% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power spam (both slots on every reload) vs tier VII (standard) | wins ≤ 45% | 1.5% [0.7, 3.2] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power spam (both slots on every reload): reaches the final age (median) | reported, not gated | 8:56 (97% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload) vs tier VII (standard) | wins ≤ 45% | 3.5% [2.1, 5.8] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload): reaches the final age (median) | reported, not gated | 8:32 (98% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area) vs tier VII (standard) | wins ≤ 45% | 1.3% [0.5, 2.9] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area): reaches the final age (median) | reported, not gated | 7:37 (91% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mono Long range vs tier VII (standard) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mono Long range: reaches the final age (median) | reported, not gated | 5:34 (0% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind): reaches the final age (median) | reported, not gated | 9:34 (99% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 38.5% [33.9, 43.4] | PENDING | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura): reaches the final age (median) | reported, not gated | 8:27 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 43.0% [38.2, 47.9] | PENDING | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry): reaches the final age (median) | reported, not gated | 8:13 (98% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler vs the same script without stance play (standard) | ≤ 2.0% + 2 points | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer vs the same script without stance play (standard) | ≤ 2.0% + 2 points | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.short.b) | 0 | 0 of 4800 | PASS | f3b63269 | 2026-12-25 08:23 | g7.exploits.short.b/exploits.json |  |
| G7 | No power vs the Balanced script (short) | wins 20-40% (loses 60-80%, A2.9.12) | 39.3% [34.6, 44.1] | PASS | f3b63269 | 2026-12-25 08:23 | g7.exploits.short.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave, vs the power hoarder (short) | +5 to +20 points (A2.9.12) | +0.0 points (100.0% vs 100.0%) | FAIL | f3b63269 | 2026-12-25 08:23 | g7.exploits.short.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave vs tier 5 (short) | reported, not gated | +0.0 points (0.3% vs 0.3%) | INFO | f3b63269 | 2026-12-25 08:23 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Bait, then wave minus plain wave vs tier 7 (short) | reported, not gated | +0.0 points (0.5% vs 0.5%) | INFO | f3b63269 | 2026-12-25 08:23 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Gate sniper: strike value per gold (short) | reported, not gated | 1.28 over 6124 strikes | INFO | f3b63269 | 2026-12-25 08:23 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected < 1.0) |
| G7 | No research vs the researching Balanced script (short) | wins ≤ 30% (A18.12) | 50.5% [45.6, 55.4] | FAIL | f3b63269 | 2026-12-25 08:23 | g7.exploits.short.b/exploits.json |  |
| G7 | A few soldiers, then evolve vs Normal, tier IV (short) | wins ≤ 10% (A18.12) | 21.8% [18.0, 26.1] | FAIL | f3b63269 | 2026-12-25 08:23 | g7.exploits.short.b/exploits.json |  |
| G7 | A few soldiers, then evolve vs Hard, tier VI (short) | wins ≤ 2% (A18.12) | 0.5% [0.1, 1.8] | PASS | f3b63269 | 2026-12-25 08:23 | g7.exploits.short.b/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.short.a) | 0 | 0 of 10400 | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first) vs tier VII (short) | wins ≤ 55% | 13.0% [10.1, 16.7] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first): reaches the final age (median) | reported, not gated | 3:36 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold: reaches the final age (median) | reported, not gated | 5:02 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Cheapest-unit spam vs tier VII (short) | wins ≤ 20% | 5.0% [3.3, 7.6] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Cheapest-unit spam: reaches the final age (median) | reported, not gated | 2:59 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap vs tier VII (short) | wins ≤ 55% | 0.8% [0.3, 2.2] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap: reaches the final age (median) | reported, not gated | 4:57 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Mass splash vs tier VII (short) | wins ≤ 55% | 13.0% [10.1, 16.7] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Mass splash: reaches the final age (median) | reported, not gated | 4:14 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Heal stacking vs tier VII (short) | wins ≤ 55% | 10.8% [8.1, 14.2] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Heal stacking: reaches the final age (median) | reported, not gated | 4:21 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | XP bank and double evolve vs tier VII (short) | wins ≤ 55% | 5.0% [3.3, 7.6] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | XP bank and double evolve: reaches the final age (median) | reported, not gated | 4:57 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Power saved for evolve moments vs tier VII (short) | wins ≤ 55% | 4.3% [2.7, 6.7] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Power saved for evolve moments: reaches the final age (median) | reported, not gated | 3:23 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Random spam vs tier VII (short) | wins ≤ 15% | 5.5% [3.7, 8.2] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Random spam: reaches the final age (median) | reported, not gated | 2:29 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns) vs tier VII (short) | wins ≤ 55% | 6.3% [4.3, 9.1] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns): reaches the final age (median) | reported, not gated | 2:48 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets): reaches the final age (median) | reported, not gated | 5:01 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 11.8% [9.0, 15.3] | PENDING | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall): reaches the final age (median) | reported, not gated | 4:09 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences): reaches the final age (median) | reported, not gated | 4:59 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement) vs tier VII (short) | wins ≤ 55% | 0.5% [0.1, 1.8] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement): reaches the final age (median) | reported, not gated | 4:08 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s) vs tier VII (short) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s): reaches the final age (median) | reported, not gated | 4:14 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (short) | wins ≤ 40% | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (short): matches at the Final Bell | ≤ 20% (A2.9.12) | 0% | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit): reaches the final age (median) | reported, not gated | 4:48 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave): reaches the final age (median) | reported, not gated | 5:15 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Power spam (both slots on every reload) vs tier VII (short) | wins ≤ 45% | 7.3% [5.1, 10.2] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Power spam (both slots on every reload): reaches the final age (median) | reported, not gated | 4:33 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload) vs tier VII (short) | wins ≤ 45% | 10.3% [7.6, 13.6] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload): reaches the final age (median) | reported, not gated | 4:22 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area) vs tier VII (short) | wins ≤ 45% | 3.8% [2.3, 6.1] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area): reaches the final age (median) | reported, not gated | 3:10 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Mono Long range vs tier VII (short) | wins ≤ 35% | 0.5% [0.1, 1.8] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Mono Long range: reaches the final age (median) | reported, not gated | 3:15 (66% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind): reaches the final age (median) | reported, not gated | 4:59 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 22.5% [18.7, 26.8] | PENDING | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura): reaches the final age (median) | reported, not gated | 4:05 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 21.0% [17.3, 25.3] | PENDING | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry): reaches the final age (median) | reported, not gated | 4:05 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler vs the same script without stance play (short) | ≤ 5.5% + 2 points | 0.5% [0.1, 1.8] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer vs the same script without stance play (short) | ≤ 5.5% + 2 points | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:14 | g7.exploits.short.a/exploits.json |  |
| G7 | spear_hunter vs tuskback (stone; A2.14: 65-85) | 65-85% | 78.6% (6 v 4) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 78.6% (6 v 4) |
| G7 | spear_hunter vs woolly_rhino (stone; A2.14: 65-85) | 65-85% | 86.7% (6 v 4) | FAIL | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 86.7% (6 v 4), outside the band there too |
| G7 | bonker vs spear_hunter (stone; A2.14: ≥ 65) | ≥ 65% | 72.6% (14 v 7) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 72.6% (14 v 7) |
| G7 | phalangite vs war_chariot (bronze; A2.14: 65-85) | 65-85% | 80.2% (6 v 4) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 80.2% (6 v 4) |
| G7 | phalangite vs war_elephant (bronze; A2.14: 65-85) | 65-85% | 87.0% (6 v 4) | FAIL | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 87.0% (6 v 4), outside the band there too |
| G7 | hoplite vs phalangite (bronze; A2.14: ≥ 65) | ≥ 65% | 68.7% (14 v 7) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 68.7% (14 v 7) |
| G7 | pikeman vs destrier_knight (medieval; A2.14: 65-85) | 65-85% | 85.8% (6 v 4) | FAIL | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 85.8% (6 v 4), outside the band there too |
| G7 | pikeman vs greatsword_knight (medieval; A2.14: 65-85) | 65-85% | 83.0% (6 v 4) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 83.0% (6 v 4) |
| G7 | footman vs pikeman (medieval; A2.14: ≥ 65) | ≥ 65% | 72.2% (14 v 7) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 72.2% (14 v 7) |
| G7 | grenadier vs cuirassier (gunpowder; A2.14: 65-85) | 65-85% | 76.0% (6 v 4) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 88.0% (6 v 4), outside the band there too |
| G7 | grenadier vs dragoon (gunpowder; A2.14: 65-85) | 65-85% | 66.9% (6 v 4) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 66.9% (6 v 4) |
| G7 | corsair vs grenadier (gunpowder; A2.14: ≥ 65) | ≥ 65% | 69.7% (14 v 7) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 69.7% (14 v 7) |
| G7 | harpoon_gunner vs steam_golem (industrial; A2.14: 65-85) | 65-85% | 75.5% (6 v 4) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 83.8% (6 v 4) |
| G7 | harpoon_gunner vs steam_tractor (industrial; A2.14: 65-85) | 65-85% | 84.1% (6 v 4) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 78.6% (6 v 4) |
| G7 | riveter vs harpoon_gunner (industrial; A2.14: ≥ 65) | ≥ 65% | 82.0% (14 v 7) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 82.0% (14 v 7) |
| G8 | gunpowder: Heavy Commons vs corsair | ≥ 65.0% each | cuirassier 70.6%, dragoon 76.5% | PASS | f3b63269 | 2026-12-25 08:52 | static |  |
| G8 | industrial: Heavy Commons vs riveter | ≥ 65.0% each | steam_tractor 72.8%, steam_golem 74.4% | PASS | f3b63269 | 2026-12-25 08:52 | static |  |
| G8 | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | 30.4% over 399 matches | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | G8: reported (28.5-31.2% before the drop) |
| G8 | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | 31.0% over 400 matches | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | G8: reported (28.5-31.2% before the drop) |
| G8 | Mono Heavy spam vs tier VII (short) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy spam: reaches the final age (median) | reported, not gated | 2:25 (100% of matches) | INFO | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.stone) | wins ≤ 35% | 1.0% [0.4, 2.5] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.bronze) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.medieval) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.gunpowder) | wins ≤ 35% | 25.5% [21.5, 30.0] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.industrial) | wins ≤ 35% | 0.8% [0.3, 2.2] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.modern) | wins ≤ 35% | 2.8% [1.5, 4.9] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.future) | wins ≤ 35% | 1.3% [0.5, 2.9] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.cosmic) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | f3b63269 | 2026-12-25 08:44 | g7.lane/exploits.json |  |
| G8 | Mono Heavy spam vs tier VII (standard) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G8 | Mono Heavy spam: reaches the final age (median) | reported, not gated | 7:35 (41% of matches) | INFO | f3b63269 | 2026-12-25 08:26 | g7.exploits.standard.a/exploits.json |  |
| G8 | tuskback vs bonker (stone; G8: ≥ 65) | ≥ 65% | 77.2% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 77.2% (5 v 15) |
| G8 | woolly_rhino vs bonker (stone; G8: ≥ 65) | ≥ 65% | 83.7% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 83.7% (5 v 15) |
| G8 | war_chariot vs hoplite (bronze; G8: ≥ 65) | ≥ 65% | 79.2% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 79.2% (5 v 15) |
| G8 | war_elephant vs hoplite (bronze; G8: ≥ 65) | ≥ 65% | 81.8% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 81.8% (5 v 15) |
| G8 | destrier_knight vs footman (medieval; G8: ≥ 65) | ≥ 65% | 71.1% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 71.1% (5 v 15) |
| G8 | greatsword_knight vs footman (medieval; G8: ≥ 65) | ≥ 65% | 76.3% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 76.3% (5 v 15) |
| G8 | cuirassier vs corsair (gunpowder; G8: ≥ 65) | ≥ 65% | 70.6% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 69.2% (5 v 15) |
| G8 | dragoon vs corsair (gunpowder; G8: ≥ 65) | ≥ 65% | 76.5% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 74.9% (5 v 15) |
| G8 | steam_golem vs riveter (industrial; G8: ≥ 65) | ≥ 65% | 74.4% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 72.2% (5 v 15) |
| G8 | steam_tractor vs riveter (industrial; G8: ≥ 65) | ≥ 65% | 72.8% (5 v 15) | PASS | f3b63269 | 2026-12-25 08:13 | duels/duels.json | drop 1: 73.3% (5 v 15) |
| G9 | Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | no drop report yet |
| G10 | Readability | captures of every tell (SIG-VIEW) and the owner's video check | - | PENDING | f3b63269 | 2026-12-25 08:52 | static | SIG-VIEW captures and the owner's video check |
| WP | War Path wp.bronze.l01 (w1.bronze, pip at tier 0): the new player's win rate, drop against live | reported, not gated | drop 96.9% [94.7, 98.2]; live 96.9% [94.7, 98.2]; drop − live 0.0 pts [0.0, 0.0] | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.bronze.l02 (w2.stone, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 66.5% [61.7, 70.9]; live 66.5% [61.7, 70.9]; drop − live 0.0 pts [0.0, 0.0] | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.bronze.l03 (w2.stone, moss at tier 1): the new player's win rate, drop against live | reported, not gated | drop 40.6% [35.9, 45.5]; live 40.6% [35.9, 45.5]; drop − live 0.0 pts [0.0, 0.0] | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 43.0% [38.2, 47.9]; live 43.0% [38.2, 47.9]; drop − live 0.0 pts [0.0, 0.0] | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2): the new player's win rate, drop against live | reported, not gated | drop 76.4% [72.0, 80.3]; live 76.4% [72.0, 80.3]; drop − live 0.0 pts [0.0, 0.0] | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.medieval.l03 (w2.bronze, moss at tier 2): the new player's win rate, drop against live | reported, not gated | drop 43.9% [39.1, 48.8]; live 43.9% [39.1, 48.8]; drop − live 0.0 pts [0.0, 0.0] | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| RAID | Matches that crashed (sigrows, sigrows) | 0 | 0 of 7080 | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json |  |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 2 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 359 matches; mean raid share 0.8% | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 3 (the Generals' War Plans) | reported, not gated | 0.8% [0.3, 2.4] of 360 matches; mean raid share 1.0% | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 4 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 359 matches; mean raid share 1.5% | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: War Path stone levels (Normal) | reported, not gated | 3.0% [1.4, 6.4] of 199 matches; mean raid share 2.5% | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: War Path bronze levels (Normal) | reported, not gated | 3.0% [1.4, 6.5] of 198 matches; mean raid share 2.2% | INFO | f3b63269 | 2026-12-25 08:46 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |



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
| torch_runner | raider | bonker | 47.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × bonker holding its gate; raid 0 of 3600 base HP per run; counter scores 83.4%; 0 run-pasts |
| torch_runner | raider | hide_shield | 45.2% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hide_shield holding its gate; raid 0 of 3600 base HP per run; counter scores 86.6%; 0 run-pasts |
| torch_runner | raider | hunting_wolves | 40.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hunting_wolves holding its gate; raid 0 of 3600 base HP per run; counter scores 87.1%; 0 run-pasts |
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
| thracian_raider | raider | hoplite | 48.4% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × hoplite holding its gate; raid 0 of 3567 base HP per run; counter scores 85.0%; 0 run-pasts |
| thracian_raider | raider | shield_bearer | 51.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × shield_bearer holding its gate; raid 0 of 3567 base HP per run; counter scores 87.9%; 0 run-pasts |
| thracian_raider | raider | war_elephant | 67.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 15 × thracian_raider vs 5 × war_elephant holding its gate; raid 0 of 3567 base HP per run; counter scores 79.8%; 0 run-pasts |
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
| brigand | raider | footman | 58.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × footman holding its gate; raid 0 of 4368 base HP per run; counter scores 84.8%; 0 run-pasts |
| brigand | raider | squire_pair | 41.2% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × squire_pair holding its gate; raid 0 of 4368 base HP per run; counter scores 88.6%; 0 run-pasts |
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
| cuirassier | momentum | fusilier | 20.2% | square: 22.1% | FAIL | scenario square: 22.1% (counter scores ≥ 60.0%); 4 × fusilier (line) holding vs 2 × cuirassier charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 13.4% |
| cuirassier | momentum | grenadier | 76.0% | - | PASS |  |
| cuirassier | momentum | bagpiper | 31.2% | charge: 32.2% | FAIL | scenario charge: 32.2% (counter scores ≥ 60.0%); 8 × bagpiper holding at 450 vs 6 × cuirassier charging in from p 250 at full run-up; 0 charge swings over 5 runs |
| grenadier | lob | corsair | 69.7% | - | PASS |  |
| grenadier | lob | highlander | 70.0% | - | PASS |  |
| grenadier | lob | voltigeurs | 70.8% | - | PASS |  |
| field_surgeon | heal | hussar | 94.5% | - | PASS |  |
| field_surgeon | heal | coehorn_crew | 100.0% | - | PASS |  |
| bronze_cannon | siegeRange | hussar | 89.0% | - | PASS |  |
| bronze_cannon | siegeRange | balloon_admiral | 58.5% | artillery: 73.1% | PASS | scenario artillery: 73.1% (counter scores ≥ 60.0%); 3 × balloon_admiral vs 5 × bronze_cannon behind a screen of 2 × corsair (both sides screened) |
| balloon_admiral | flying | fusilier | 85.5% | - | PASS |  |
| balloon_admiral | flying | voltigeurs | 84.4% | - | PASS |  |
| highlander | frenzy | coehorn_crew | 33.7% | front: 75.8% | PASS | scenario front: 75.8% (counter scores ≥ 60.0%); 10 × coehorn_crew vs 15 × highlander, both behind a front of 2 × corsair, both on Charge |
| highlander | frenzy | cuirassier | 80.0% | - | PASS |  |
| highlander | frenzy | mesmerist | 40.2% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| powder_monkey | raider | corsair | 44.3% | raider: raid kept 66% | FAIL | raider scenario (the matrix does not judge raiders): raid kept 66% (≤ 25% of the open raid); 14 × powder_monkey vs 14 × corsair holding its gate; raid 4026 of 6120 base HP per run; counter scores 42.3%; 0 run-pasts |
| powder_monkey | raider | highlander | 35.8% | raider: raid kept 15% | PASS | raider scenario (the matrix does not judge raiders): raid kept 15% (≤ 25% of the open raid); 14 × powder_monkey vs 14 × highlander holding its gate; raid 911 of 6120 base HP per run; counter scores 50.9%; 0 run-pasts |
| voltigeurs | backstep | blunderbuss | 20.6% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| voltigeurs | backstep | grenadier | 29.2% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| voltigeurs | backstep | hussar | 57.1% | backstep: 71.7% | PASS | scenario backstep: 71.7% (counter scores ≥ 60.0%); 3 × hussar running in from p 300 at 8 × voltigeurs holding at 450; 204 hops over 5 runs; with Backstep off the counter scores 66.2% |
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
| wall_gunner | aimedShot | highlander | 91.5% | - | PASS |  |
| wall_gunner | aimedShot | hussar | 95.7% | - | PASS |  |
| drummer_boy | aura | hussar | 81.8% | - | PASS |  |
| drummer_boy | aura | coehorn_crew | 100.0% | - | PASS |  |
| bagpiper | dread | hussar | 71.6% | - | PASS |  |
| bagpiper | dread | coehorn_crew | 100.0% | - | PASS |  |
| rocket_cart | volley | hussar | 83.7% | - | PASS |  |
| rocket_cart | volley | cuirassier | 82.0% | - | PASS |  |
| hussar | leap | fusilier | 25.9% | front: 36.7% | FAIL | scenario front: 36.7% (counter scores ≥ 60.0%); 8 × fusilier vs 3 × hussar, both behind a front of 2 × corsair, both on Charge |
| hussar | leap | mesmerist | 26.3% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| hussar | leap | highlander | 27.4% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| mesmerist | daze | coehorn_crew | 100.0% | - | PASS |  |
| mesmerist | daze | bronze_cannon | 100.0% | - | PASS |  |
| grand_marshal | warCry | wall_gunner | 31.0% | front: 25.3% | FAIL | scenario front: 25.3% (counter scores ≥ 60.0%); 7 × wall_gunner vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| grand_marshal | warCry | grenadier | 57.2% | front: 43.1% | FAIL | scenario front: 43.1% (counter scores ≥ 60.0%); 7 × grenadier vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| grand_marshal | warCry | voltigeurs | 42.4% | front: 31.7% | FAIL | scenario front: 31.7% (counter scores ≥ 60.0%); 14 × voltigeurs vs 3 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| riveter | shatter | steam_golem | 74.4% | - | PASS |  |
| riveter | shatter | steam_tractor | 72.8% | - | PASS |  |
| riveter | shatter | carbineer | 31.5% | front: 28.3% | FAIL | scenario front: 28.3% (counter scores ≥ 60.0%); 10 × carbineer vs 15 × riveter, both behind a front of 2 × riveter, both on Charge |
| carbineer | firingLine | bomb_bowler | 23.5% | line: 29.2% | FAIL | scenario line: 29.2% (counter scores ≥ 60.0%); 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| carbineer | firingLine | trench_mortar | 92.8% | - | PASS |  |
| carbineer | firingLine | alpine_climber | 69.9% | - | PASS |  |
| carbineer | firingLine | steam_golem | 75.0% | - | PASS |  |
| steam_golem | momentum | coal_miners | 18.1% | charge: 83.4% | PASS | scenario charge: 83.4% (counter scores ≥ 60.0%); 15 × coal_miners holding at 450 vs 5 × steam_golem charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| steam_golem | momentum | steam_driller | 67.2% | - | PASS |  |
| steam_golem | momentum | harpoon_gunner | 75.5% | - | PASS |  |
| harpoon_gunner | hook | riveter | 82.0% | - | PASS |  |
| harpoon_gunner | hook | coal_miners | 82.0% | - | PASS |  |
| harpoon_gunner | hook | iron_mantlet | 85.1% | - | PASS |  |
| flare_spotter | spotting | alpine_climber | 91.6% | - | PASS |  |
| flare_spotter | spotting | trench_mortar | 100.0% | - | PASS |  |
| sapper | tunnel | riveter | 50.0% | tunnel: raid kept 100% | FAIL | tunnel scenario (the matrix does not judge tunnelers): raid kept 100% (≤ 25% of the open run); 3 × sapper on Charge from p 80 vs 12 × riveter holding its gate; raid 8160 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| sapper | tunnel | coal_miners | 50.0% | tunnel: raid kept 59% | FAIL | tunnel scenario (the matrix does not judge tunnelers): raid kept 59% (≤ 25% of the open run); 3 × sapper on Charge from p 80 vs 12 × coal_miners holding its gate; raid 4800 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| land_dreadnought | riders | trench_mortar | 78.2% | - | PASS |  |
| land_dreadnought | riders | harpoon_gunner | 49.3% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| land_dreadnought | riders | steam_driller | 42.6% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| coal_miners | squad | bomb_bowler | 47.2% | front: 38.1% | FAIL | scenario front: 38.1% (counter scores ≥ 60.0%); 10 × bomb_bowler vs 15 × coal_miners, both behind a front of 2 × riveter, both on Charge |
| coal_miners | squad | spark_scientist | 67.8% | - | PASS |  |
| coal_miners | squad | armoured_car | 89.9% | - | PASS |  |
| iron_mantlet | cover | bomb_bowler | 39.8% | G6's cut: value 0.0; equal gold 33.6% | PASS | breaker (G6's cut, cover.off.iron_mantlet): value 0.0 against it, 14.1 against carbineer (cut 14.1; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 33.6% |
| iron_mantlet | cover | trench_mortar | 33.1% | G6's cut: value 0.0; equal gold 59.1% | PASS | breaker (G6's cut, cover.off.iron_mantlet): value 0.0 against it, 14.1 against carbineer (cut 14.1; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 59.1% |
| iron_mantlet | cover | riveter | 60.8% | - | PASS |  |
| dispatch_rider | raider | riveter | 38.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × dispatch_rider vs 14 × riveter holding its gate; raid 0 of 7812 base HP per run; counter scores 83.3%; 0 run-pasts |
| dispatch_rider | raider | coal_miners | 31.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × dispatch_rider vs 14 × coal_miners holding its gate; raid 0 of 7812 base HP per run; counter scores 86.8%; 0 run-pasts |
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
| armoured_car | hardened | steam_driller | 66.2% | - | PASS |  |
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
| corsair | gunpowder | 50 | dragoon 76.5%, cuirassier 70.6%, powder_monkey 55.7% | PASS |
| fusilier | gunpowder | 75 | rocket_cart 97.8%, coehorn_crew 94.4%, cuirassier 79.8%, corsair 77.0%, hussar 74.1%, dragoon 71.0%, highlander 69.9%, bronze_cannon 65.3%, grand_marshal 61.0% | PASS |
| cuirassier | gunpowder | 150 | grenadier 76.0%, hussar 60.5% | PASS |
| grenadier | gunpowder | 100 | coehorn_crew 95.9%, rocket_cart 91.2%, drummer_boy 89.9%, field_surgeon 88.6%, bagpiper 86.3%, mesmerist 83.8%, hussar 79.8%, fusilier 74.1%, voltigeurs 70.8%, highlander 70.0%, corsair 69.7% | PASS |
| field_surgeon | gunpowder | 110 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, hussar 94.5%, corsair 91.2%, dragoon 90.8%, grand_marshal 89.5%, cuirassier 89.0%, highlander 80.6% | PASS |
| bronze_cannon | gunpowder | 200 | rocket_cart 94.3%, highlander 90.5%, cuirassier 89.9%, hussar 89.0%, corsair 88.7%, grand_marshal 87.8%, dragoon 86.7%, coehorn_crew 76.0%, grenadier 75.4%, blunderbuss 72.9%, balloon_admiral 58.5% | PASS |
| balloon_admiral | gunpowder | 350 | fusilier 85.5%, voltigeurs 84.4%, mesmerist 59.1%, field_surgeon 56.9% | PASS |
| highlander | gunpowder | 50 | dragoon 84.4%, cuirassier 80.0%, grand_marshal 76.5%, hussar 72.6%, corsair 66.6%, powder_monkey 64.2% | PASS |
| powder_monkey | gunpowder | 50 | rocket_cart 85.3%, coehorn_crew 79.4%, dragoon 75.4%, voltigeurs 62.3%, grenadier 60.1%, bronze_cannon 60.1%, fusilier 60.0%, hussar 58.7%, drummer_boy 58.6%, mesmerist 58.4%, bagpiper 57.8%, cuirassier 56.3% | FAIL |
| voltigeurs | gunpowder | 75 | rocket_cart 98.2%, coehorn_crew 93.7%, bronze_cannon 90.5%, cuirassier 70.2%, highlander 68.3%, fusilier 64.5%, dragoon 63.8%, corsair 62.9%, grand_marshal 57.6%, hussar 57.1% | PASS |
| blunderbuss | gunpowder | 75 | rocket_cart 96.3%, coehorn_crew 94.0%, mesmerist 89.1%, bagpiper 83.9%, drummer_boy 82.4%, dragoon 79.6%, voltigeurs 79.4%, corsair 76.4%, hussar 71.5%, highlander 71.1%, cuirassier 69.7%, field_surgeon 67.4%, fusilier 63.1%, balloon_admiral 58.6%, grenadier 57.3% | PASS |
| dragoon | gunpowder | 150 | grenadier 66.9%, hussar 64.3%, mesmerist 57.5% | PASS |
| coehorn_crew | gunpowder | 75 | grand_marshal 100.0%, cuirassier 84.9%, rocket_cart 77.4%, hussar 75.5%, corsair 68.3%, highlander 66.3%, dragoon 62.3% | PASS |
| wall_gunner | gunpowder | 100 | coehorn_crew 97.3%, hussar 95.7%, rocket_cart 93.8%, fusilier 93.2%, corsair 92.8%, highlander 91.5%, grenadier 81.5%, blunderbuss 81.3%, cuirassier 80.9%, grand_marshal 69.0%, voltigeurs 68.3%, dragoon 68.1%, bronze_cannon 66.7% | PASS |
| drummer_boy | gunpowder | 110 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, voltigeurs 98.2%, wall_gunner 89.7%, hussar 81.8%, corsair 80.3%, dragoon 75.1%, highlander 74.2%, cuirassier 74.1%, grand_marshal 61.7% | PASS |
| bagpiper | gunpowder | 110 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, voltigeurs 85.6%, wall_gunner 82.9%, hussar 71.6%, cuirassier 68.8%, corsair 67.5%, highlander 63.9%, dragoon 62.5% | PASS |
| rocket_cart | gunpowder | 200 | hussar 83.7%, cuirassier 82.0%, grand_marshal 79.8%, corsair 61.2%, dragoon 58.8%, highlander 58.0% | PASS |
| hussar | gunpowder | 200 | - | FAIL |
| mesmerist | gunpowder | 200 | fusilier 100.0%, coehorn_crew 100.0%, bronze_cannon 100.0%, rocket_cart 100.0%, wall_gunner 91.0%, voltigeurs 88.8%, hussar 73.7%, cuirassier 73.6%, corsair 59.9%, highlander 59.8% | PASS |
| grand_marshal | gunpowder | 350 | hussar 59.4%, grenadier 57.2% | PASS |
| riveter | industrial | 50 | armoured_car 74.9%, steam_golem 74.4%, steam_tractor 72.8%, land_dreadnought 72.4%, clockwork_tinker 68.1%, armoured_train 65.6%, spark_scientist 63.2%, dispatch_rider 61.9% | PASS |
| carbineer | industrial | 75 | trench_mortar 92.8%, armoured_car 79.8%, steam_golem 75.0%, iron_mantlet 73.4%, clockwork_tinker 72.8%, steam_tractor 70.5%, alpine_climber 69.9%, riveter 68.5%, coal_miners 63.0%, land_dreadnought 58.1% | PASS |
| steam_golem | industrial | 150 | harpoon_gunner 75.5%, clockwork_tinker 74.8%, steam_driller 67.2%, land_dreadnought 56.1% | PASS |
| harpoon_gunner | industrial | 100 | trench_mortar 93.8%, iron_mantlet 85.1%, carbineer 84.4%, alpine_climber 84.2%, coal_miners 82.0%, riveter 82.0%, clockwork_tinker 68.8%, bomb_bowler 64.7%, steam_driller 60.7% | PASS |
| flare_spotter | industrial | 110 | carbineer 100.0%, trench_mortar 100.0%, armoured_train 100.0%, bomb_bowler 93.8%, armoured_car 92.7%, alpine_climber 91.6%, steam_golem 91.0%, riveter 90.4%, iron_mantlet 90.0%, steam_tractor 88.9%, coal_miners 87.7%, land_dreadnought 85.9%, clockwork_tinker 85.8%, harpoon_gunner 70.8%, steam_driller 66.8% | PASS |
| sapper | industrial | 200 | - | FAIL |
| land_dreadnought | industrial | 350 | trench_mortar 78.2% | FAIL |
| coal_miners | industrial | 50 | armoured_car 89.9%, steam_tractor 82.7%, steam_golem 81.9%, clockwork_tinker 75.7%, land_dreadnought 71.1%, dispatch_rider 68.5%, spark_scientist 67.8%, alpine_climber 65.4%, riveter 62.3%, armoured_train 59.5%, iron_mantlet 59.1% | PASS |
| iron_mantlet | industrial | 50 | armoured_car 82.0%, steam_tractor 81.0%, steam_golem 80.8%, land_dreadnought 75.9%, clockwork_tinker 75.4%, spark_scientist 69.1%, alpine_climber 67.4%, dispatch_rider 66.0%, armoured_train 65.2%, riveter 60.8% | PASS |
| dispatch_rider | industrial | 50 | trench_mortar 83.3%, carbineer 66.4%, bomb_bowler 63.7%, steam_tractor 60.6%, armoured_train 60.6%, clockwork_tinker 60.1%, land_dreadnought 59.9%, spark_scientist 58.9%, armoured_car 57.8%, harpoon_gunner 57.1%, bandmaster 57.1% | FAIL |
| bomb_bowler | industrial | 75 | trench_mortar 93.1%, armoured_train 88.4%, armoured_car 87.1%, alpine_climber 82.4%, carbineer 76.5%, steam_golem 73.1%, steam_tractor 70.8%, iron_mantlet 60.2%, riveter 59.3%, land_dreadnought 58.5% | PASS |
| steam_tractor | industrial | 150 | harpoon_gunner 84.1%, steam_driller 71.0%, clockwork_tinker 70.8%, land_dreadnought 69.4%, armoured_car 66.3% | PASS |
| trench_mortar | industrial | 75 | steam_tractor 80.0%, steam_driller 76.8%, iron_mantlet 66.8%, alpine_climber 66.3%, riveter 65.5%, steam_golem 64.3%, coal_miners 60.0%, clockwork_tinker 59.2%, armoured_car 58.8% | PASS |
| steam_driller | industrial | 100 | spark_scientist 86.9%, dispatch_rider 81.5%, alpine_climber 80.8%, bandmaster 79.7%, bomb_bowler 79.4%, carbineer 79.1%, riveter 78.7%, iron_mantlet 74.4%, coal_miners 72.0%, clockwork_tinker 69.4%, land_dreadnought 57.4% | PASS |
| bandmaster | industrial | 110 | carbineer 100.0%, bomb_bowler 100.0%, trench_mortar 100.0%, armoured_train 100.0%, harpoon_gunner 99.0%, land_dreadnought 97.3%, alpine_climber 79.6%, armoured_car 79.4%, steam_tractor 76.4%, riveter 76.3%, steam_golem 75.8%, iron_mantlet 72.9%, clockwork_tinker 72.0%, coal_miners 69.6% | PASS |
| clockwork_tinker | industrial | 110 | armoured_car 79.0%, alpine_climber 76.7%, bomb_bowler 61.4% | PASS |
| armoured_car | industrial | 200 | harpoon_gunner 80.2%, steam_driller 66.2%, land_dreadnought 59.3% | PASS |
| alpine_climber | industrial | 200 | armoured_car 65.4%, steam_tractor 63.8%, steam_golem 63.2%, riveter 59.0%, dispatch_rider 58.3%, land_dreadnought 58.1% | PASS |
| spark_scientist | industrial | 200 | carbineer 100.0%, bomb_bowler 100.0%, trench_mortar 100.0%, armoured_train 100.0%, harpoon_gunner 83.3%, armoured_car 73.4%, land_dreadnought 59.5%, steam_golem 55.3% | PASS |
| armoured_train | industrial | 350 | harpoon_gunner 76.0%, trench_mortar 73.6%, land_dreadnought 67.8%, clockwork_tinker 66.9%, carbineer 66.2%, alpine_climber 64.9%, steam_driller 64.3%, armoured_car 62.0%, steam_golem 58.9%, steam_tractor 57.3% | PASS |



Matrix: sig2-1ae4952b (fresh). Reports read: 7.
