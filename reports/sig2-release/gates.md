# Signature gates, drop 2 (DESIGN A18.17.14), signatures drop 2

Generated 2026-12-26T16:17:38.687Z in 6.5 s by `tools/gates`.

**Checks:** 3 pass, 5 fail, 6 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| signatures | 2 |
| contentHash | 30643b66 |
| scenarios | true |
| reportsDir | /home/user/ageborn/reports/sig2-release |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| SKIP | G1 Per-card rows | win-rate delta of 0, or of the card's live row (paired): the estimate within ±6 at smoke (±3 at release) and its 95% CI within twice that; one-age window, tier V Balanced, L7; a new card against 0 | 0 pass, 0 fail, 14 pending, 5 reported |  |
| SKIP | G1P G1's probes | an unchanged card in a changed baseline card's slot: drop − live with its estimate within the bound and its 95% CI within twice the bound (A18.17.14's G1 note and judging rule); a self probe (today's card in its own slot): today − drop, the same rule against 0 | 0 pass, 0 fail, 5 pending, 1 reported |  |
| FAIL | G2 Named counter | ≥ 60 in the drop's matrix, or the scenario passes (raiders: the raider scenario only; breakers of Cover and the testudo: G6's cut) | 240 of 267 pass, 1 not judged |  |
| FAIL | G3 Two answers | two same-age answers ≥ 55, one costing no more | 35 of 40 pass |  |
| FAIL | G4 Distinctness | no same-age fighting pair with profile r ≥ 0.92 | 5 of 225 pairs at r ≥ 0.92 |  |
| PASS | SIG Signatures per age | one per card, distinct, ≥ 20 families per age | 2 pass, 0 fail, 0 pending, 0 reported |  |
| FAIL | G5 Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | 29 pass, 3 fail, 0 pending, 20 reported |  |
| info | LEG The Legion's duels | item 45 5.6: vs Ranged ≥ 65, Heavy vs it ≥ 65, Hoplite vs it 40-60 | 0 pass, 0 fail, 0 pending, 0 reported |  |
| SKIP | G6 Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | 0 pass, 0 fail, 1 pending, 0 reported |  |
| FAIL | G7 Unchanged rows | A18.12 and A2.14 rows on drop content | 121 pass, 1 fail, 0 pending, 40 reported |  |
| PASS | G8 Item 13 | mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65; Heavy share reported | 11 pass, 0 fail, 0 pending, 1 reported |  |
| PASS | G9 Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | 3 pass, 0 fail, 0 pending, 3 reported |  |
| SKIP | G10 Readability | captures of every tell (SIG-VIEW) and the owner's video check | 0 pass, 0 fail, 1 pending, 0 reported |  |
| SKIP | WP War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| SKIP | RAID New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| info | AI AI rows (strength) | the AI track's rows on drop content (reported) | 0 pass, 0 fail, 0 pending, 0 reported |  |

## The gate table



| Gate | Row | Target | Value | Verdict | Content | Date | Source | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Win-rate delta, mammoth_matriarch (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, hydra (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, lindworm (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, fusilier (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:17 | static | a baseline card has no card row (A2.14): G1's probe blunderbuss reads it (G1P) |
| G1 | Win-rate delta, cuirassier (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:17 | static | a baseline card has no card row (A2.14): G1's probe dragoon reads it (G1P) |
| G1 | Win-rate delta, bronze_cannon (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, highlander (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, voltigeurs (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, dragoon (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, wall_gunner (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, grand_marshal (gunpowder, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, riveter (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:17 | static | a baseline card has no card row (A2.14): G1's probe coal_miners reads it (G1P) |
| G1 | Win-rate delta, carbineer (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:17 | static | a baseline card has no card row (A2.14): G1's self probe reads today's card in its slot (G1P) |
| G1 | Win-rate delta, steam_golem (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 30643b66 | 2026-12-26 16:17 | static | a baseline card has no card row (A2.14): G1's probe steam_tractor reads it (G1P) |
| G1 | Win-rate delta, sapper (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, iron_mantlet (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, steam_tractor (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, steam_driller (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1 | Win-rate delta, armoured_car (industrial, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1P | blunderbuss for fusilier | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1P | coal_miners for riveter | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1P | today's carbineer in its own slot against the drop's baseline | today − drop: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1P | bomb_bowler for carbineer | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | INFO | 30643b66 | 2026-12-26 16:17 | static | not measured yet; information only |
| G1P | today's dragoon on the drop's content for cuirassier | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G1P | today's steam_tractor on the drop's content for steam_golem | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | not measured yet |
| G2 | Named counters (all pairs) | ≥ 60.0% in the matrix, or the scenario passes | 240 of 267 pass, 1 not judged | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G2 | spear_hunter vs mammoth_matriarch (overrun) | ≥ 60.0% | matrix 29.5%; scenario overrun: 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix: the plain matchup (PLAN-2 8.1 item 11); scenario overrun: 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) (Overrun takes ≤ 2 points from the answer (on against off): not Overrun's doing); 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 32.8% |
| G2 | boulder_hurler vs mammoth_matriarch (overrun) | ≥ 60.0% | matrix 41.5%; scenario overrun: 41.1% with Overrun, 40.2% without (Overrun takes -0.9 points) | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix: the plain matchup (PLAN-2 8.1 item 11); scenario overrun: 41.1% with Overrun, 40.2% without (Overrun takes -0.9 points) (Overrun takes ≤ 2 points from the answer (on against off): not Overrun's doing); 7 × boulder_hurler holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 40.2% |
| G2 | greatsword_knight vs war_hound (leap) | ≥ 60.0% | matrix - | SKIPPED | 30643b66 | 2026-12-26 16:17 | static | hidden card: no matrix row (its summoner is judged) |
| G2 | blunderbuss vs corsair (hook) | ≥ 60.0% | matrix 23.6%; scenario front: 25.0% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario front: 25.0% (counter scores ≥ 60.0%); 10 × blunderbuss vs 15 × corsair, both behind a front of 2 × corsair, both on Charge |
| G2 | grenadier vs fusilier (firingLine) | ≥ 60.0% | matrix 25.9%; scenario line: 2.0% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario line: 2.0% (counter scores ≥ 60.0%); 3 × grenadier vs 4 × fusilier (line) holding at 450, both behind 2 × corsair (300 against 300 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 3.0% |
| G2 | fusilier vs cuirassier (momentum) | ≥ 60.0% | matrix 23.3%; scenario square: 25.6% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario square: 25.6% (counter scores ≥ 60.0%); 4 × fusilier (line) holding vs 2 × cuirassier charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 17.5% |
| G2 | bagpiper vs cuirassier (momentum) | ≥ 60.0% | matrix 32.2%; scenario charge: 32.2% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario charge: 32.2% (counter scores ≥ 60.0%); 8 × bagpiper holding at 450 vs 6 × cuirassier charging in from p 250 at full run-up; 0 charge swings over 5 runs |
| G2 | corsair vs powder_monkey (raider) | ≥ 60.0% | matrix 42.3% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | highlander vs powder_monkey (raider) | ≥ 60.0% | matrix 40.4% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | blunderbuss vs voltigeurs (backstep) | ≥ 60.0% | matrix 20.6% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | grenadier vs voltigeurs (backstep) | ≥ 60.0% | matrix 30.5% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | wall_gunner vs dragoon (hardened) | ≥ 60.0% | matrix 31.9%; scenario front: 37.0% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario front: 37.0% (counter scores ≥ 60.0%); 6 × wall_gunner vs 4 × dragoon, both behind a front of 2 × corsair, both on Charge |
| G2 | fusilier vs hussar (leap) | ≥ 60.0% | matrix 25.9%; scenario front: 36.7% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario front: 36.7% (counter scores ≥ 60.0%); 8 × fusilier vs 3 × hussar, both behind a front of 2 × corsair, both on Charge |
| G2 | mesmerist vs hussar (leap) | ≥ 60.0% | matrix 26.3% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | highlander vs hussar (leap) | ≥ 60.0% | matrix 27.4% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | wall_gunner vs grand_marshal (warCry) | ≥ 60.0% | matrix 31.0%; scenario front: 25.1% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario front: 25.1% (counter scores ≥ 60.0%); 7 × wall_gunner vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | grenadier vs grand_marshal (warCry) | ≥ 60.0% | matrix 57.2%; scenario front: 43.1% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario front: 43.1% (counter scores ≥ 60.0%); 7 × grenadier vs 2 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | voltigeurs vs grand_marshal (warCry) | ≥ 60.0% | matrix 42.7%; scenario front: 29.3% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario front: 29.3% (counter scores ≥ 60.0%); 14 × voltigeurs vs 3 × grand_marshal, both behind a front of 2 × corsair, both on Charge |
| G2 | carbineer vs riveter (shatter) | ≥ 60.0% | matrix 31.5%; scenario front: 28.3% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario front: 28.3% (counter scores ≥ 60.0%); 10 × carbineer vs 15 × riveter, both behind a front of 2 × riveter, both on Charge |
| G2 | bomb_bowler vs carbineer (firingLine) | ≥ 60.0% | matrix 23.5%; scenario line: 29.2% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario line: 29.2% (counter scores ≥ 60.0%); 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| G2 | harpoon_gunner vs land_dreadnought (riders) | ≥ 60.0% | matrix 49.3% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | steam_driller vs land_dreadnought (riders) | ≥ 60.0% | matrix 42.6% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | bomb_bowler vs coal_miners (squad) | ≥ 60.0% | matrix 47.2%; scenario front: 38.1% | FAIL | 30643b66 | 2026-12-26 16:17 | static | scenario front: 38.1% (counter scores ≥ 60.0%); 10 × bomb_bowler vs 15 × coal_miners, both behind a front of 2 × riveter, both on Charge |
| G2 | riveter vs dispatch_rider (raider) | ≥ 60.0% | matrix 52.0% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | coal_miners vs dispatch_rider (raider) | ≥ 60.0% | matrix 37.4% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | riveter vs armoured_car (hardened) | ≥ 60.0% | matrix 25.1% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | spark_scientist vs alpine_climber (leap) | ≥ 60.0% | matrix 46.9% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G2 | alpine_climber vs spark_scientist (daze) | ≥ 60.0% | matrix 53.1% | FAIL | 30643b66 | 2026-12-26 16:17 | static | below 60 in the matrix; no scenario fits this family |
| G3 | Two answers (all cards) | 2 same-age answers ≥ 55.0%, one costing no more (a tunneler: its tunnel scenario) | 35 of 40 pass | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G3 | powder_monkey (gunpowder, 50 g) | 2 answers, one ≤ its cost | dragoon 74.8% (150 g), hussar 73.4% (200 g), cuirassier 68.7% (150 g), grand_marshal 59.7% (350 g) | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G3 | hussar (gunpowder, 200 g) | 2 answers, one ≤ its cost | no answer ≥ 55 | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G3 | riveter (industrial, 50 g) | 2 answers, one ≤ its cost | armoured_car 74.9% (200 g), steam_golem 74.4% (150 g), steam_tractor 72.8% (150 g), land_dreadnought 72.4% (350 g), clockwork_tinker 68.1% (110 g), armoured_train 65.6% (350 g), spark_scientist 63.2% (200 g) | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G3 | sapper (industrial, 200 g) | 2 guards keeping the raid ≤ 25%, one ≤ its cost (tunnel scenario) | riveter kept 0% (50 g), coal_miners kept 0% (50 g), iron_mantlet kept 0% (50 g), dispatch_rider kept 0% (50 g), carbineer kept 0% (75 g), trench_mortar kept 0% (75 g), harpoon_gunner kept 0% (100 g), steam_driller kept 0% (100 g), flare_spotter kept 0% (110 g), bandmaster kept 0% (110 g), clockwork_tinker kept 0% (110 g), steam_golem kept 0% (150 g), steam_tractor kept 0% (150 g), armoured_car kept 0% (200 g), alpine_climber kept 0% (200 g), spark_scientist kept 0% (200 g), land_dreadnought kept 0% (350 g), armoured_train kept 0% (350 g), bomb_bowler kept 20% (75 g) | PASS | 30643b66 | 2026-12-26 16:17 | static | tunnel scenario: one sapper against one guard at the gate (p 20), 5 seeds; not answers (raid kept): none |
| G3 | land_dreadnought (industrial, 350 g) | 2 answers, one ≤ its cost | trench_mortar 78.2% (75 g) | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G3 | dispatch_rider (industrial, 50 g) | 2 answers, one ≤ its cost | armoured_car 73.7% (200 g), steam_golem 68.4% (150 g), steam_tractor 60.6% (150 g), spark_scientist 60.0% (200 g), land_dreadnought 59.6% (350 g) | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G4 | Counter twins among fighting cards | no pair r ≥ 0.92 | 5 of 225 pairs at r ≥ 0.92 | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G4 | coal_miners and iron_mantlet (industrial) | r < 0.92 | r = 0.984 | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G4 | coehorn_crew and rocket_cart (gunpowder) | r < 0.92 | r = 0.977 | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G4 | steam_golem and steam_tractor (industrial) | r < 0.92 | r = 0.974 | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G4 | corsair and powder_monkey (gunpowder) | r < 0.92 | r = 0.943 | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| G4 | riveter and iron_mantlet (industrial) | r < 0.92 | r = 0.940 | FAIL | 30643b66 | 2026-12-26 16:17 | static |  |
| SIG | gunpowder: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | 30643b66 | 2026-12-26 16:17 | static |  |
| SIG | industrial: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | 30643b66 | 2026-12-26 16:17 | static |  |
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
| G6 | Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | no drop report yet |
| G7 | Matches that crashed (exploits, g7.lane) | 0 | 0 of 6800 | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.stone) | wins ≥ 70% | 92.5% [89.5, 94.7] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.bronze) | wins ≥ 70% | 98.0% [96.1, 99.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.medieval) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.gunpowder) | wins ≥ 70% | 75.0% [70.5, 79.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.industrial) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.modern) | wins ≥ 70% | 88.8% [85.3, 91.5] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.future) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.cosmic) | wins ≥ 70% | 100.0% [99.0, 100.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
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
| G7 | Matches that crashed (exploits, g5.full) | 0 | 0 of 4400 | PASS | 30643b66 | 2026-12-26 15:32 | g5.full/exploits.json |  |
| G7 | Matches that crashed (exploits, g5.standard) | 0 | 0 of 4400 | PASS | 30643b66 | 2026-12-26 15:23 | g5.standard/exploits.json |  |
| G8 | gunpowder: Heavy Commons vs corsair | ≥ 65.0% each | cuirassier 70.6%, dragoon 76.5% | PASS | 30643b66 | 2026-12-26 16:17 | static |  |
| G8 | industrial: Heavy Commons vs riveter | ≥ 65.0% each | steam_tractor 72.8%, steam_golem 74.4% | PASS | 30643b66 | 2026-12-26 16:17 | static |  |
| G8 | Mono Heavy spam vs tier VII (short) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy spam: reaches the final age (median) | reported, not gated | 2:25 (100% of matches) | INFO | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.stone) | wins ≤ 35% | 1.0% [0.4, 2.5] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.bronze) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.medieval) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.gunpowder) | wins ≤ 35% | 3.3% [1.9, 5.5] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.industrial) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.modern) | wins ≤ 35% | 2.8% [1.5, 4.9] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.future) | wins ≤ 35% | 1.3% [0.5, 2.9] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.cosmic) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 30643b66 | 2026-12-26 15:59 | g7.lane/exploits.json |  |
| G9 | Worst-case Full War per unit-tick: the drop over the live content | ≤ +15% | -1.0% (0.90 against 0.91 µs; unit-ticks 716292 against 718767) | PASS | 30643b66 | 2026-12-26 16:16 | bench/bench.json |  |
| G9 | Worst-case Full War on the drop's content | ≤ 850 ms (B3) | 645 ms | PASS | 30643b66 | 2026-12-26 16:16 | bench/bench.json |  |
| G9 | Worst-case Full War with the Legion | ≤ 850 ms (B3) | 633 ms | PASS | 30643b66 | 2026-12-26 16:16 | bench/bench.json |  |
| G9 | Worst-case Full War, raw: the drop over the live content | reported, not gated | -1.3% (645 against 653 ms) | INFO | 30643b66 | 2026-12-26 16:16 | bench/bench.json | reported: the drop's battle keeps more troops alive, so the raw ratio counts the bigger armies as code |
| G9 | Worst-case Full War per unit-tick, fastest replays: the drop over the live content | reported, not gated | +4.4% (625 against 601 ms) | INFO | 30643b66 | 2026-12-26 16:16 | bench/bench.json | reported beside the gated medians: interference only ever adds time |
| G9 | Battle sizes (ticks, units spawned, unit-ticks) | reported, not gated | live content: 21000 ticks, 759 units, 718767 unit-ticks; drop content: 21000 ticks, 758 units, 716292 unit-ticks; drop content with the Legion: 20800 ticks, 747 units, 710452 unit-ticks | INFO | 30643b66 | 2026-12-26 16:16 | bench/bench.json |  |
| G10 | Readability | captures of every tell (SIG-VIEW) and the owner's video check | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | SIG-VIEW captures and the owner's video check |
| WP | War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | no drop report yet |
| RAID | New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | - | PENDING | 30643b66 | 2026-12-26 16:17 | static | no drop report yet |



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



Matrix: sig2-745cfbe2 (fresh). Reports read: 7.
