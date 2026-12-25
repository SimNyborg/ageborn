# Drop 2 family scenarios (DESIGN A18.17.17 G2), signatures drop 2

Generated 2026-12-25T08:14:19.777Z in 2.8 s by `tools/kinds`.

**Checks:** 11 pass, 8 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| ages | ["stone","medieval","gunpowder","industrial"] |
| seeds | 5 |
| contentHash | f3b63269 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | overrun: mammoth_matriarch vs spear_hunter (braced) | Overrun takes ≤ 2 points from the answer (on against off) | 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) | 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 32.8% |
| PASS | overrun: mammoth_matriarch vs tuskback (large) | Overrun takes ≤ 2 points from the answer (on against off) | 20.9% with Overrun, 5.9% without (Overrun takes -15.1 points) | 7 × tuskback holding at 450 vs 3 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 5.9% |
| PASS | burn: lindworm against heals (friar) | Burn ticks land and the healing falls | heals 180 with Burn, 425 without (HP per run) | 1 × lindworm charging 2 × destrier_knight with 1 × friar behind (holding at 450); 728 Burn ticks over 5 runs; Burn's value +6.0 points against the healed group, +0.0 against 2 × destrier_knight without a healer |
| FAIL | spotting: yeoman_archer with and without its marker (warhammer_sergeant) | the marker adds ≥ 2 points (the score with it minus without it) | the marker +0.0 points; 0 Spotting shots (reported) | 2 × yeoman_archer (from p 300) and 1 × warhammer_sergeant (from p 450) holding at 450 behind 2 × footman, against the same shooters and front on Charge; scores 59.0% with Spotting, 59.0% without the marker (0 shots), 59.0% without Spotting (0 shots; the extra reach +0.0 points) |
| info | spotting: yeoman_archer, Spotting's own share (with Spotting minus spotting.off, warhammer_sergeant marking) | reported, not gated | +0.0 points (0 Spotting shots) | 59.0% with Spotting, 59.0% without (no extra reach, no marked-first rule) |
| PASS | firingLine: fusilier vs bronze_cannon (artillery) | counter scores ≥ 60.0% | 100.0% | 3 × bronze_cannon vs 8 × fusilier (line) holding at 450, both behind 2 × corsair (600 against 600 gold); 25 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| FAIL | firingLine: fusilier vs grenadier (a lob) | counter scores ≥ 60.0% | 2.0% | 3 × grenadier vs 4 × fusilier (line) holding at 450, both behind 2 × corsair (300 against 300 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 3.0% |
| FAIL | square: fusilier vs cuirassier (a charger) | counter scores ≥ 60.0% | 22.1% | 4 × fusilier (line) holding vs 2 × cuirassier charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 13.4% |
| FAIL | square: fusilier vs hussar (a leaper) | counter scores ≥ 60.0% | 25.0% | 8 × fusilier (line) holding vs 3 × hussar charging from p 250 (600 against 600 gold); 5 Squares formed; without the Square the line scores 23.4% |
| PASS | backstep: voltigeurs vs corsair (fast melee) | counter scores ≥ 60.0% | 64.8% | 15 × corsair running in from p 300 at 10 × voltigeurs holding at 450; 409 hops over 5 runs; with Backstep off the counter scores 73.9% |
| PASS | backstep: voltigeurs vs hussar (a leaper) | counter scores ≥ 60.0% | 71.7% | 3 × hussar running in from p 300 at 8 × voltigeurs holding at 450; 204 hops over 5 runs; with Backstep off the counter scores 66.2% |
| PASS | firingLine: carbineer vs trench_mortar (artillery) | counter scores ≥ 60.0% | 100.0% | 3 × trench_mortar vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 5 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| FAIL | firingLine: carbineer vs bomb_bowler (a lob) | counter scores ≥ 60.0% | 29.2% | 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| FAIL | square: carbineer vs steam_golem (a charger) | counter scores ≥ 60.0% | 20.7% | 4 × carbineer (line) holding vs 2 × steam_golem charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 19.5% |
| FAIL | square: carbineer vs alpine_climber (a leaper) | counter scores ≥ 60.0% | 31.5% | 8 × carbineer (line) holding vs 3 × alpine_climber charging from p 250 (600 against 600 gold); 5 Squares formed; without the Square the line scores 30.0% |
| FAIL | tunnel: sapper vs riveter (a gate defender (Infantry)) | ≤ 25% of the open run | raid kept 100% | 3 × sapper on Charge from p 80 vs 12 × riveter holding its gate; raid 8160 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| PASS | tunnel: sapper vs steam_golem (a gate defender (Heavy)) | ≤ 25% of the open run | raid kept 15% | 3 × sapper on Charge from p 80 vs 4 × steam_golem holding its gate; raid 1200 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| PASS | focus: steam_driller vs coal_miners (chaff) | counter scores ≥ 60.0% | 66.6% | 14 × coal_miners attacking 7 × steam_driller holding at 450; largest Focus step 6; with Focus off the counter scores 69.8% |
| PASS | focus: steam_driller vs clockwork_tinker (a summoner) | Focus adds ≤ 2 points against the summons (on against off) | 32.8% with Focus, 32.8% without (Focus adds 0.0 points) | 10 × clockwork_tinker attacking 11 × steam_driller holding at 450; largest Focus step 1; with Focus off the counter scores 32.8% |
| PASS | spotting: trench_mortar with and without its marker (flare_spotter) | the marker adds ≥ 2 points (the score with it minus without it) | the marker +2.9 points; 0 Spotting shots (reported) | 2 × trench_mortar (from p 300) and 1 × flare_spotter (from p 450) holding at 450 behind 2 × riveter, against the same shooters and front on Charge; scores 63.2% with Spotting, 60.4% without the marker (0 shots), 63.2% without Spotting (0 shots; the extra reach +0.0 points) |
| info | spotting: trench_mortar, Spotting's own share (with Spotting minus spotting.off, flare_spotter marking) | reported, not gated | +0.0 points (0 Spotting shots) | 63.2% with Spotting, 63.2% without (no extra reach, no marked-first rule) |

## Family scenarios



| Family | Age | Card | Answer | As | Result | Target | Verdict | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| overrun | stone | mammoth_matriarch | spear_hunter | braced | 32.8% with Overrun, 32.8% without (Overrun takes 0.0 points) | Overrun takes ≤ 2 points from the answer (on against off) | PASS | 7 × spear_hunter holding at 450 vs 2 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 32.8% |
| overrun | stone | mammoth_matriarch | tuskback | large | 20.9% with Overrun, 5.9% without (Overrun takes -15.1 points) | Overrun takes ≤ 2 points from the answer (on against off) | PASS | 7 × tuskback holding at 450 vs 3 × mammoth_matriarch charging from p 250; 0 tramples over 5 runs; with Overrun off the counter scores 5.9% |
| burn | medieval | lindworm | friar | against heals | heals 180 with Burn, 425 without (HP per run) | Burn ticks land and the healing falls | PASS | 1 × lindworm charging 2 × destrier_knight with 1 × friar behind (holding at 450); 728 Burn ticks over 5 runs; Burn's value +6.0 points against the healed group, +0.0 against 2 × destrier_knight without a healer |
| spotting | medieval | yeoman_archer | warhammer_sergeant | with and without its marker | the marker +0.0 points; 0 Spotting shots (reported) | the marker adds ≥ 2 points (the score with it minus without it) | FAIL | 2 × yeoman_archer (from p 300) and 1 × warhammer_sergeant (from p 450) holding at 450 behind 2 × footman, against the same shooters and front on Charge; scores 59.0% with Spotting, 59.0% without the marker (0 shots), 59.0% without Spotting (0 shots; the extra reach +0.0 points) |
| firingLine | gunpowder | fusilier | bronze_cannon | artillery | 100.0% | counter scores ≥ 60.0% | PASS | 3 × bronze_cannon vs 8 × fusilier (line) holding at 450, both behind 2 × corsair (600 against 600 gold); 25 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| firingLine | gunpowder | fusilier | grenadier | a lob | 2.0% | counter scores ≥ 60.0% | FAIL | 3 × grenadier vs 4 × fusilier (line) holding at 450, both behind 2 × corsair (300 against 300 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 3.0% |
| square | gunpowder | fusilier | cuirassier | a charger | 22.1% | counter scores ≥ 60.0% | FAIL | 4 × fusilier (line) holding vs 2 × cuirassier charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 13.4% |
| square | gunpowder | fusilier | hussar | a leaper | 25.0% | counter scores ≥ 60.0% | FAIL | 8 × fusilier (line) holding vs 3 × hussar charging from p 250 (600 against 600 gold); 5 Squares formed; without the Square the line scores 23.4% |
| backstep | gunpowder | voltigeurs | corsair | fast melee | 64.8% | counter scores ≥ 60.0% | PASS | 15 × corsair running in from p 300 at 10 × voltigeurs holding at 450; 409 hops over 5 runs; with Backstep off the counter scores 73.9% |
| backstep | gunpowder | voltigeurs | hussar | a leaper | 71.7% | counter scores ≥ 60.0% | PASS | 3 × hussar running in from p 300 at 8 × voltigeurs holding at 450; 204 hops over 5 runs; with Backstep off the counter scores 66.2% |
| firingLine | industrial | carbineer | trench_mortar | artillery | 100.0% | counter scores ≥ 60.0% | PASS | 3 × trench_mortar vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 5 Firing Lines formed; with the Firing Line off the counter scores 100.0% |
| firingLine | industrial | carbineer | bomb_bowler | a lob | 29.2% | counter scores ≥ 60.0% | FAIL | 3 × bomb_bowler vs 3 × carbineer (line) holding at 450, both behind 2 × riveter (225 against 225 gold); 15 Firing Lines formed; with the Firing Line off the counter scores 29.2% |
| square | industrial | carbineer | steam_golem | a charger | 20.7% | counter scores ≥ 60.0% | FAIL | 4 × carbineer (line) holding vs 2 × steam_golem charging from p 250 (300 against 300 gold); 5 Squares formed; without the Square the line scores 19.5% |
| square | industrial | carbineer | alpine_climber | a leaper | 31.5% | counter scores ≥ 60.0% | FAIL | 8 × carbineer (line) holding vs 3 × alpine_climber charging from p 250 (600 against 600 gold); 5 Squares formed; without the Square the line scores 30.0% |
| tunnel | industrial | sapper | riveter | a gate defender (Infantry) | raid kept 100% | ≤ 25% of the open run | FAIL | 3 × sapper on Charge from p 80 vs 12 × riveter holding its gate; raid 8160 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| tunnel | industrial | sapper | steam_golem | a gate defender (Heavy) | raid kept 15% | ≤ 25% of the open run | PASS | 3 × sapper on Charge from p 80 vs 4 × steam_golem holding its gate; raid 1200 of 8160 base HP per run; 15 surfaced on the open lane over 5 runs; against the gate turrets alone (gatling_gun, mortar_pit) it keeps 100% |
| focus | industrial | steam_driller | coal_miners | chaff | 66.6% | counter scores ≥ 60.0% | PASS | 14 × coal_miners attacking 7 × steam_driller holding at 450; largest Focus step 6; with Focus off the counter scores 69.8% |
| focus | industrial | steam_driller | clockwork_tinker | a summoner | 32.8% with Focus, 32.8% without (Focus adds 0.0 points) | Focus adds ≤ 2 points against the summons (on against off) | PASS | 10 × clockwork_tinker attacking 11 × steam_driller holding at 450; largest Focus step 1; with Focus off the counter scores 32.8% |
| spotting | industrial | trench_mortar | flare_spotter | with and without its marker | the marker +2.9 points; 0 Spotting shots (reported) | the marker adds ≥ 2 points (the score with it minus without it) | PASS | 2 × trench_mortar (from p 300) and 1 × flare_spotter (from p 450) holding at 450 behind 2 × riveter, against the same shooters and front on Charge; scores 63.2% with Spotting, 60.4% without the marker (0 shots), 63.2% without Spotting (0 shots; the extra reach +0.0 points) |
