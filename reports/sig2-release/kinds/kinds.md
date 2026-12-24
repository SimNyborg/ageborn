# Drop 2 family scenarios (DESIGN A18.17.17 G2), signatures drop 2

Generated 2026-12-24T23:33:24.413Z in 2.8 s by `tools/kinds`.

**Checks:** 5 pass, 9 fail, 5 skipped, 0 info.

## Parameters

| Parameter | Value |
| --- | --- |
| ages | ["stone","medieval","gunpowder","industrial"] |
| seeds | 5 |
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| SKIP | overrun: mammoth_matriarch vs spear_hunter (braced) | counter scores ≥ 60.0% | 33.8% | 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 33.8%; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it) |
| SKIP | overrun: mammoth_matriarch vs tuskback (large) | counter scores ≥ 60.0% | 20.8% | 7 × tuskback holding at 450 vs 3 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 15.7%; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it) |
| PASS | burn: lindworm against heals (friar) | Burn ticks land and the healing falls | heals 180 with Burn, 425 without (HP per run) | 1 × lindworm charging 2 × destrier_knight with 1 × friar behind (holding at 450); 630 Burn ticks over 5 runs; Burn's value +6.2 points against the healed group, +0.0 against 2 × destrier_knight without a healer |
| SKIP | spotting: yeoman_archer with and without its marker (warhammer_sergeant) | Spotting shots with the marker, none without it | 0 Spotting shots; gain +0.0 points | 2 × yeoman_archer and 1 × warhammer_sergeant holding at 450 behind 2 × footman, against the same shooters and front on Charge; scores 59.0% with Spotting, 59.0% without the extra reach (0 shots), 59.0% without the marker (0 shots); not judged: no Spotting shot fired (the sim rule is not merged yet, or the set-up never triggers it) |
| PASS | firingLine: fusilier vs bronze_cannon (artillery) | counter scores ≥ 60.0% | 100.0% | 1 × bronze_cannon vs 3 × fusilier (line) holding at 450, both behind 2 × corsair; 10 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| FAIL | firingLine: fusilier vs grenadier (a lob) | counter scores ≥ 60.0% | 0.0% | 2 × grenadier vs 3 × fusilier (line) holding at 450, both behind 2 × corsair; 10 Firing Lines formed; with the Firing Line off the counter scores 0.0% |
| FAIL | square: fusilier vs cuirassier (a charger) | counter scores ≥ 60.0% | 8.7% | 3 × fusilier (line) holding vs 2 × cuirassier charging from p 250; 5 Squares formed; without the Square the line scores 9.7% |
| FAIL | square: fusilier vs hussar (a leaper) | counter scores ≥ 60.0% | 23.5% | 3 × fusilier (line) holding vs 1 × hussar charging from p 250; 5 Squares formed; without the Square the line scores 27.7% |
| FAIL | backstep: voltigeurs vs corsair (fast melee) | counter scores ≥ 60.0% | 50.5% | 15 × corsair running in from p 300 at 10 × voltigeurs holding at 450; 565 hops over 5 runs; with Backstep off the counter scores 64.0% |
| PASS | backstep: voltigeurs vs hussar (a leaper) | counter scores ≥ 60.0% | 61.3% | 3 × hussar running in from p 300 at 8 × voltigeurs holding at 450; 275 hops over 5 runs; with Backstep off the counter scores 64.8% |
| PASS | firingLine: carbineer vs trench_mortar (artillery) | counter scores ≥ 60.0% | 100.0% | 3 × trench_mortar vs 3 × carbineer (line) holding at 450, both behind 2 × riveter; 5 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| FAIL | firingLine: carbineer vs bomb_bowler (a lob) | counter scores ≥ 60.0% | 29.2% | 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter; 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| FAIL | square: carbineer vs steam_golem (a charger) | counter scores ≥ 60.0% | 7.0% | 3 × carbineer (line) holding vs 2 × steam_golem charging from p 250; 5 Squares formed; without the Square the line scores 11.5% |
| FAIL | square: carbineer vs alpine_climber (a leaper) | counter scores ≥ 60.0% | 30.6% | 3 × carbineer (line) holding vs 1 × alpine_climber charging from p 250; 5 Squares formed; without the Square the line scores 33.7% |
| FAIL | tunnel: sapper vs riveter (a gate defender (Infantry)) | ≤ 25% of the open run | raid kept 100% | 3 × sapper on Charge from p 80 vs 12 × riveter holding its gate; raid 8160 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| PASS | tunnel: sapper vs steam_golem (a gate defender (Heavy)) | ≤ 25% of the open run | raid kept 15% | 3 × sapper on Charge from p 80 vs 4 × steam_golem holding its gate; raid 1200 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| FAIL | focus: steam_driller vs coal_miners (chaff) | counter scores ≥ 60.0% | 51.9% | 14 × coal_miners attacking 7 × steam_driller holding at 450; largest Focus step 4; with Focus off the counter scores 54.7% |
| SKIP | focus: steam_driller vs clockwork_tinker (a summoner) | counter scores ≥ 60.0% | 29.5% | 10 × clockwork_tinker attacking 11 × steam_driller holding at 450; largest Focus step 1; with Focus off the counter scores 29.5%; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it) |
| SKIP | spotting: trench_mortar with and without its marker (flare_spotter) | Spotting shots with the marker, none without it | 0 Spotting shots; gain +0.0 points | 2 × trench_mortar and 1 × flare_spotter holding at 450 behind 2 × riveter, against the same shooters and front on Charge; scores 63.2% with Spotting, 63.2% without the extra reach (0 shots), 63.2% without the marker (0 shots); not judged: no Spotting shot fired (the sim rule is not merged yet, or the set-up never triggers it) |

## Family scenarios



| Family | Age | Card | Answer | As | Result | Target | Verdict | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| overrun | stone | mammoth_matriarch | spear_hunter | braced | 33.8% | counter scores ≥ 60.0% | NOT JUDGED | 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 33.8%; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it) |
| overrun | stone | mammoth_matriarch | tuskback | large | 20.8% | counter scores ≥ 60.0% | NOT JUDGED | 7 × tuskback holding at 450 vs 3 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 15.7%; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it) |
| burn | medieval | lindworm | friar | against heals | heals 180 with Burn, 425 without (HP per run) | Burn ticks land and the healing falls | PASS | 1 × lindworm charging 2 × destrier_knight with 1 × friar behind (holding at 450); 630 Burn ticks over 5 runs; Burn's value +6.2 points against the healed group, +0.0 against 2 × destrier_knight without a healer |
| spotting | medieval | yeoman_archer | warhammer_sergeant | with and without its marker | 0 Spotting shots; gain +0.0 points | Spotting shots with the marker, none without it | NOT JUDGED | 2 × yeoman_archer and 1 × warhammer_sergeant holding at 450 behind 2 × footman, against the same shooters and front on Charge; scores 59.0% with Spotting, 59.0% without the extra reach (0 shots), 59.0% without the marker (0 shots); not judged: no Spotting shot fired (the sim rule is not merged yet, or the set-up never triggers it) |
| firingLine | gunpowder | fusilier | bronze_cannon | artillery | 100.0% | counter scores ≥ 60.0% | PASS | 1 × bronze_cannon vs 3 × fusilier (line) holding at 450, both behind 2 × corsair; 10 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| firingLine | gunpowder | fusilier | grenadier | a lob | 0.0% | counter scores ≥ 60.0% | FAIL | 2 × grenadier vs 3 × fusilier (line) holding at 450, both behind 2 × corsair; 10 Firing Lines formed; with the Firing Line off the counter scores 0.0% |
| square | gunpowder | fusilier | cuirassier | a charger | 8.7% | counter scores ≥ 60.0% | FAIL | 3 × fusilier (line) holding vs 2 × cuirassier charging from p 250; 5 Squares formed; without the Square the line scores 9.7% |
| square | gunpowder | fusilier | hussar | a leaper | 23.5% | counter scores ≥ 60.0% | FAIL | 3 × fusilier (line) holding vs 1 × hussar charging from p 250; 5 Squares formed; without the Square the line scores 27.7% |
| backstep | gunpowder | voltigeurs | corsair | fast melee | 50.5% | counter scores ≥ 60.0% | FAIL | 15 × corsair running in from p 300 at 10 × voltigeurs holding at 450; 565 hops over 5 runs; with Backstep off the counter scores 64.0% |
| backstep | gunpowder | voltigeurs | hussar | a leaper | 61.3% | counter scores ≥ 60.0% | PASS | 3 × hussar running in from p 300 at 8 × voltigeurs holding at 450; 275 hops over 5 runs; with Backstep off the counter scores 64.8% |
| firingLine | industrial | carbineer | trench_mortar | artillery | 100.0% | counter scores ≥ 60.0% | PASS | 3 × trench_mortar vs 3 × carbineer (line) holding at 450, both behind 2 × riveter; 5 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| firingLine | industrial | carbineer | bomb_bowler | a lob | 29.2% | counter scores ≥ 60.0% | FAIL | 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter; 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| square | industrial | carbineer | steam_golem | a charger | 7.0% | counter scores ≥ 60.0% | FAIL | 3 × carbineer (line) holding vs 2 × steam_golem charging from p 250; 5 Squares formed; without the Square the line scores 11.5% |
| square | industrial | carbineer | alpine_climber | a leaper | 30.6% | counter scores ≥ 60.0% | FAIL | 3 × carbineer (line) holding vs 1 × alpine_climber charging from p 250; 5 Squares formed; without the Square the line scores 33.7% |
| tunnel | industrial | sapper | riveter | a gate defender (Infantry) | raid kept 100% | ≤ 25% of the open run | FAIL | 3 × sapper on Charge from p 80 vs 12 × riveter holding its gate; raid 8160 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| tunnel | industrial | sapper | steam_golem | a gate defender (Heavy) | raid kept 15% | ≤ 25% of the open run | PASS | 3 × sapper on Charge from p 80 vs 4 × steam_golem holding its gate; raid 1200 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| focus | industrial | steam_driller | coal_miners | chaff | 51.9% | counter scores ≥ 60.0% | FAIL | 14 × coal_miners attacking 7 × steam_driller holding at 450; largest Focus step 4; with Focus off the counter scores 54.7% |
| focus | industrial | steam_driller | clockwork_tinker | a summoner | 29.5% | counter scores ≥ 60.0% | NOT JUDGED | 10 × clockwork_tinker attacking 11 × steam_driller holding at 450; largest Focus step 1; with Focus off the counter scores 29.5%; not judged: the kind never fired (the sim rule is not merged yet, or the set-up never triggers it) |
| spotting | industrial | trench_mortar | flare_spotter | with and without its marker | 0 Spotting shots; gain +0.0 points | Spotting shots with the marker, none without it | NOT JUDGED | 2 × trench_mortar and 1 × flare_spotter holding at 450 behind 2 × riveter, against the same shooters and front on Charge; scores 63.2% with Spotting, 63.2% without the extra reach (0 shots), 63.2% without the marker (0 shots); not judged: no Spotting shot fired (the sim rule is not merged yet, or the set-up never triggers it) |
