# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:05:43.179Z in 272.0 s by `tools/balance`.

**Checks:** 81 pass, 18 fail, 0 skipped, 5 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 2000 |
| cards | ["bonker"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| FAIL | Full War median length | 15:00 ± 45 s (A18.12) | 12:29 |  |
| FAIL | Full War matches between 12:00 and 17:00 | ≥ 80% | 46.7% |  |
| PASS | Full War Final Bell rate | ≤ 5% (A18.12) | 2.5% |  |
| PASS | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Full War contact between the turret covers | reported, not gated | 68.0% | share of seconds with a contact point (A17.14, reported) |
| PASS | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 |  |
| FAIL | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:53 |  |
| PASS | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:53 |  |
| FAIL | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:13 |  |
| PASS | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:13 |  |
| FAIL | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:16 |  |
| PASS | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:16 |  |
| FAIL | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:20 |  |
| PASS | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:20 |  |
| FAIL | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:21 |  |
| PASS | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:21 |  |
| PASS | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 19.8 s |  |
| PASS | Full War: research share of gold | 15-25% (A18.12) | 17.6% |  |
| info | Full War: research items per side (median) | reported, not gated | 8.0 | reported |
| PASS | Full War first-mover advantage (side 0 score) | 47-53% | 48.7% [46.5, 50.9] |  |
| info | Full War turret share of kills | reported, not gated | 6.8% | reported only (A16.5) |
| PASS | Full War: power share of gold | 8-16% (A2.9.12) | 14.2% |  |
| FAIL | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 17.0% |  |
| PASS | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 34.1% |  |
| PASS | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 325 (max 490) |  |
| FAIL | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.02) |  |
| PASS | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 76.5% |  |
| PASS | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 67.8% |  |
| FAIL | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 |  |
| info | Full War: casts per side per match (median) | reported, not gated | 10.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| FAIL | Base time to kill, stone (60 pop of L1 Commons) | 40-60 s | 99.0 s |  |
| FAIL | Base time to kill, bronze (60 pop of L1 Commons) | 40-60 s | 95.0 s |  |
| FAIL | Base time to kill, medieval (60 pop of L1 Commons) | 40-60 s | 100.0 s |  |
| FAIL | Base time to kill, gunpowder (60 pop of L1 Commons) | 40-60 s | 73.0 s |  |
| FAIL | Base time to kill, industrial (60 pop of L1 Commons) | 40-60 s | 100.0 s |  |
| FAIL | Base time to kill, modern (60 pop of L1 Commons) | 40-60 s | 79.0 s |  |
| FAIL | Base time to kill, future (60 pop of L1 Commons) | 40-60 s | 111.0 s |  |
| FAIL | Base time to kill, cosmic (60 pop of L1 Commons) | 40-60 s | 62.4 s |  |
| PASS | Power budget, rockslide (sweep) | 80-100% of bonker / 20-30% of tuskback | 150 HP: 94% / 27% |  |
| PASS | Power budget, stampede (charge) | 60-95% of bonker / 15-27% of tuskback | 150 HP: 94% / 27% |  |
| PASS | Power budget, meteor_shower (bombard) | 80-100% of bonker / 20-30% of tuskback | 140 HP: 88% / 25% |  |
| PASS | Power budget, sticky_tar (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of bonker | 19.2 unit-s per 100 g; damage 38% |  |
| PASS | Power budget, tangle_vines (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of bonker | 12.8 unit-s per 100 g; damage 35% |  |
| PASS | Power budget, pebble_hail (volley) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, hunt_cry (rally) | shields + heals ≤ 70% of bonker; stats within the A18.2 caps; ≤ 8 units | 0%; 8 units |  |
| PASS | Power budget, hunters_spear (strike) | 55-65% of tuskback; never kills a full tuskback or sabertooth | 340: 61%; sabertooth takes 170 of 380 |  |
| PASS | Power budget, tidal_wave (sweep) | 80-100% of hoplite / 20-30% of war_chariot | 170 HP: 89% / 27% |  |
| PASS | Power budget, chariot_rush (charge) | 60-95% of hoplite / 15-27% of war_chariot | 160 HP: 84% / 25% |  |
| PASS | Power budget, zeus_bolts (bombard) | 80-100% of hoplite / 20-30% of war_chariot | 162 HP: 85% / 26% |  |
| PASS | Power budget, medusa_gaze (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of hoplite | 13.3 unit-s per 100 g; damage 0% |  |
| PASS | Power budget, charybdis (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of hoplite | 14.4 unit-s per 100 g; damage 38% |  |
| PASS | Power budget, aegis (ward) | shields + heals ≤ 70% of hoplite; stats within the A18.2 caps; ≤ 8 units | 63%; 8 units |  |
| PASS | Power budget, sandstorm (signal) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, apollo_arrow (strike) | 55-65% of war_chariot; never kills a full war_chariot or scorpion | 380: 60%; scorpion takes 190 of 330 |  |
| PASS | Power budget, arrow_storm (bombard) | 80-100% of footman / 20-30% of destrier_knight | 196 HP: 91% / 26% |  |
| PASS | Power budget, knights_charge (charge) | 60-95% of footman / 15-27% of destrier_knight | 180 HP: 83% / 24% |  |
| PASS | Power budget, caltrops (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of footman | 22.4 unit-s per 100 g; damage 37% |  |
| PASS | Power budget, boiling_oil (sweep) | 80-100% of footman / 20-30% of destrier_knight | 200 HP: 93% / 26% |  |
| PASS | Power budget, great_bell (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of footman | 13.3 unit-s per 100 g; damage 0% |  |
| PASS | Power budget, royal_decree (rally) | shields + heals ≤ 70% of footman; stats within the A18.2 caps; ≤ 8 units | 0%; 8 units |  |
| PASS | Power budget, longbow_volley (volley) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, undermine (suppress) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, volley_fire (sweep) | 80-100% of corsair / 20-30% of cuirassier | 240 HP: 82% / 24% |  |
| PASS | Power budget, smoke_screen (cloud) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, broadside (bombard) | 80-100% of corsair / 20-30% of cuirassier | 270 HP: 93% / 26% |  |
| PASS | Power budget, boarding_nets (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of corsair | 12.8 unit-s per 100 g; damage 33% |  |
| PASS | Power budget, cannon_salute (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of corsair | 16.0 unit-s per 100 g; damage 45% |  |
| PASS | Power budget, rocket_volley (volley) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, horse_artillery (frontBarrage) | 60-95% of corsair / 15-27% of cuirassier | 230 HP: 79% / 23% |  |
| PASS | Power budget, sharpshooter (strike) | 55-65% of cuirassier; never kills a full cuirassier or bronze_cannon | 610: 60%; bronze_cannon takes 305 of 500 |  |
| PASS | Power budget, gun_line (sweep) | 80-100% of riveter / 20-30% of steam_golem | 280 HP: 85% / 24% |  |
| PASS | Power budget, iron_horse (charge) | 60-95% of riveter / 15-27% of steam_golem | 260 HP: 79% / 22% |  |
| PASS | Power budget, zeppelin_raid (bombard) | 80-100% of riveter / 20-30% of steam_golem | 281 HP: 85% / 24% |  |
| PASS | Power budget, barbed_wire (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of riveter | 19.2 unit-s per 100 g; damage 36% |  |
| PASS | Power budget, great_magnet (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of riveter | 12.8 unit-s per 100 g; damage 34% |  |
| PASS | Power budget, shrapnel_shells (volley) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, railway_gun (strike) | 55-65% of steam_golem; never kills a full steam_golem or sapper | 710: 60%; sapper takes 355 of 560 |  |
| PASS | Power budget, field_hospital (mend) | shields + heals ≤ 70% of riveter; stats within the A18.2 caps; ≤ 8 units | 68%; 8 units |  |
| PASS | Power budget, strafing_run (sweep) | 80-100% of trench_raider / 20-30% of tankette | 360 HP: 91% / 26% |  |
| PASS | Power budget, paratroopers (drop) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, carpet_bomber (bombard) | 80-100% of trench_raider / 20-30% of tankette | 360 HP: 91% / 26% |  |
| PASS | Power budget, aa_screen (flak) | ≤ 100% of gyrocopter at the centre | 720 of 740: 97% |  |
| PASS | Power budget, concussion_shells (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of trench_raider | 20.0 unit-s per 100 g; damage 45% |  |
| PASS | Power budget, creeping_barrage (volley) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, tank_rush (charge) | 60-95% of trench_raider / 15-27% of tankette | 340 HP: 86% / 25% |  |
| PASS | Power budget, sniper_team (strike) | 55-65% of tankette; never kills a full tankette or gyrocopter | 895: 65%; gyrocopter takes 447 of 740 |  |
| PASS | Power budget, orbital_lance (sweep) | 80-100% of photon_knight / 20-30% of walker_mech | 450 HP: 80% / 24% |  |
| PASS | Power budget, drone_swarm (frontBarrage) | 60-95% of photon_knight / 15-27% of walker_mech | 350 HP: 63% / 19% |  |
| PASS | Power budget, point_defense (bombard) | 80-100% of photon_knight / 20-30% of walker_mech | 540 HP: 96% / 29% |  |
| PASS | Power budget, stasis_field (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of photon_knight | 24.0 unit-s per 100 g; damage 0% |  |
| PASS | Power budget, nano_mesh (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of photon_knight | 24.0 unit-s per 100 g; damage 32% |  |
| PASS | Power budget, nanite_surge (mend) | shields + heals ≤ 70% of photon_knight; stats within the A18.2 caps; ≤ 8 units | 60%; 8 units |  |
| PASS | Power budget, target_painter (signal) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, emp_blackout (suppress) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, starfall (bombard) | 80-100% of star_legionnaire / 20-30% of hover_tank | 608 HP: 87% / 24% |  |
| PASS | Power budget, comet_run (charge) | 60-95% of star_legionnaire / 15-27% of hover_tank | 600 HP: 86% / 24% |  |
| PASS | Power budget, singularity (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of star_legionnaire | 12.0 unit-s per 100 g; damage 31% |  |
| PASS | Power budget, solar_flare (sweep) | 80-100% of star_legionnaire / 20-30% of hover_tank | 560 HP: 80% / 22% |  |
| PASS | Power budget, pulsar_pulse (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of star_legionnaire | 16.0 unit-s per 100 g; damage 24% |  |
| PASS | Power budget, warp_strike (drop) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, meteor_drizzle (volley) | no static budget (gated through its ±3 row) | - |  |
| PASS | Power budget, ion_cannon (strike) | 55-65% of hover_tank; never kills a full hover_tank or warp_stalker | 1500: 60%; warp_stalker takes 750 of 1600 |  |
| info | Damage per gold per card | reported, not gated | 46 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 2000 | 12:29 | 5:02 | 16:28 | 46.7% | 2.5% | 1:11 / 3:06 / 5:20 / 7:39 / 10:01 / 12:32 | 1:11 / 1:53 / 2:13 / 2:16 / 2:20 / 2:21 | 19.8 s | 17.6% | 8.0 | 48.7% [46.5, 50.9] | 6.8% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 10.0 | 1.0 / 2.02 | 76.5% | 67.8% | 14.2% | 17.0% | 34% (n 3176) | 325 (490) | 0.97 |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bonker | stone | unit | common | (baseline) | 0 | - | - | control |

## Base time to kill



| Age | Army | Pop | First hit to destroyed | Spawn to destroyed |
| --- | --- | --- | --- | --- |
| stone | 3 bonker, 3 hunting_wolves, 3 hide_shield, 3 torch_runner, 2 pebbler, 2 bolas_thrower, 2 tuskback, 2 woolly_rhino | 60 | 99.0 s | 113.7 s |
| bronze | 3 hoplite, 3 shield_bearer, 3 thracian_raider, 2 javelineer, 2 rhodian_slingers, 2 discus_thrower, 2 war_chariot, 2 war_elephant | 60 | 95.0 s | 111.3 s |
| medieval | 3 footman, 3 squire_pair, 3 flailman, 3 brigand, 2 longbowman, 2 crossbowman, 2 destrier_knight, 2 greatsword_knight | 60 | 100.0 s | 114.8 s |
| gunpowder | 3 corsair, 3 highlander, 3 powder_monkey, 2 fusilier, 2 voltigeurs, 2 blunderbuss, 2 cuirassier, 2 dragoon | 60 | 73.0 s | 87.9 s |
| industrial | 3 riveter, 3 coal_miners, 3 iron_mantlet, 3 dispatch_rider, 2 carbineer, 2 bomb_bowler, 2 steam_golem, 2 steam_tractor | 60 | 100.0 s | 113.5 s |
| modern | 3 trench_raider, 3 commando, 3 sandbag_carrier, 2 rifleman, 2 smg_squad, 2 rifle_grenadier, 2 tankette, 2 assault_gun | 60 | 79.0 s | 92.5 s |
| future | 3 photon_knight, 3 android_pair, 3 barrier_trooper, 3 hover_bike, 2 pulse_trooper, 2 needle_gunner, 2 walker_mech, 2 crab_mech | 60 | 111.0 s | 124.4 s |
| cosmic | 3 star_legionnaire, 3 crystal_guard, 3 void_skimmer, 2 ion_ranger, 2 moonlings, 2 nova_thrower, 2 hover_tank, 2 asteroid_golem | 60 | 62.4 s | 75.8 s |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| aa_screen | 720 of 740: 97% (pass) | 720 | 183% | 52% | 0 | - | - | - | - |
| aegis | 63%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| apollo_arrow | 380: 60%; scorpion takes 190 of 330 (pass) | - | - | - | 0 | - | - | - | - |
| arrow_storm | 196 HP: 91% / 26% (pass) | 196 | 91% | 26% | 2023 | 1.83 | 59 | 0.61 | 46% |
| barbed_wire | 19.2 unit-s per 100 g; damage 36% (pass) | - | - | - | 0 | - | - | - | - |
| boarding_nets | 12.8 unit-s per 100 g; damage 33% (pass) | - | - | - | 0 | - | - | - | - |
| boiling_oil | 200 HP: 93% / 26% (pass) | 200 | 93% | 26% | 0 | - | - | - | - |
| broadside | 270 HP: 93% / 26% (pass) | 270 | 93% | 26% | 0 | - | - | - | - |
| caltrops | 22.4 unit-s per 100 g; damage 37% (pass) | - | - | - | 0 | - | - | - | - |
| cannon_salute | 16.0 unit-s per 100 g; damage 45% (pass) | - | - | - | 0 | - | - | - | - |
| carpet_bomber | 360 HP: 91% / 26% (pass) | 360 | 91% | 26% | 0 | - | - | - | - |
| chariot_rush | 160 HP: 84% / 25% (pass) | 160 | 84% | 25% | 4877 | 2.98 | 94 | 1.22 | 16% |
| charybdis | 14.4 unit-s per 100 g; damage 38% (pass) | - | - | - | 0 | - | - | - | - |
| comet_run | 600 HP: 86% / 24% (pass) | 600 | 86% | 24% | 0 | - | - | - | - |
| concussion_shells | 20.0 unit-s per 100 g; damage 45% (pass) | - | - | - | 0 | - | - | - | - |
| creeping_barrage | - (pass) | - | - | - | 0 | - | - | - | - |
| drone_swarm | 350 HP: 63% / 19% (pass) | 350 | 74% | 19% | 8213 | 2.46 | 54 | 0.70 | 50% |
| emp_blackout | - (pass) | - | - | - | 0 | - | - | - | - |
| field_hospital | 68%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| great_bell | 13.3 unit-s per 100 g; damage 0% (pass) | - | - | - | 0 | - | - | - | - |
| great_magnet | 12.8 unit-s per 100 g; damage 34% (pass) | - | - | - | 0 | - | - | - | - |
| gun_line | 280 HP: 85% / 24% (pass) | 280 | 85% | 24% | 1961 | 2.26 | 87 | 0.91 | 37% |
| horse_artillery | 230 HP: 79% / 23% (pass) | 230 | 79% | 23% | 0 | - | - | - | - |
| hunt_cry | 0%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| hunters_spear | 340: 61%; sabertooth takes 170 of 380 (pass) | - | - | - | 0 | - | - | - | - |
| ion_cannon | 1500: 60%; warp_stalker takes 750 of 1600 (pass) | - | - | - | 0 | - | - | - | - |
| iron_horse | 260 HP: 79% / 22% (pass) | 260 | 79% | 22% | 4904 | 3.62 | 116 | 1.50 | 15% |
| knights_charge | 180 HP: 83% / 24% (pass) | 180 | 83% | 24% | 4776 | 3.14 | 81 | 1.05 | 26% |
| longbow_volley | - (pass) | - | - | - | 0 | - | - | - | - |
| medusa_gaze | 13.3 unit-s per 100 g; damage 0% (pass) | - | - | - | 0 | - | - | - | - |
| meteor_drizzle | - (pass) | - | - | - | 0 | - | - | - | - |
| meteor_shower | 140 HP: 88% / 25% (pass) | 140 | 88% | 25% | 0 | - | - | - | - |
| nanite_surge | 60%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| nano_mesh | 24.0 unit-s per 100 g; damage 32% (pass) | - | - | - | 0 | - | - | - | - |
| orbital_lance | 450 HP: 80% / 24% (pass) | 450 | 96% | 24% | 4220 | 2.72 | 131 | 1.36 | 24% |
| paratroopers | - (pass) | - | - | - | 3769 | 0.00 | 0 | 0.00 | 100% |
| pebble_hail | - (pass) | - | - | - | 0 | - | - | - | - |
| point_defense | 540 HP: 96% / 29% (pass) | 540 | 115% | 29% | 0 | - | - | - | - |
| pulsar_pulse | 16.0 unit-s per 100 g; damage 24% (pass) | - | - | - | 0 | - | - | - | - |
| railway_gun | 710: 60%; sapper takes 355 of 560 (pass) | - | - | - | 0 | - | - | - | - |
| rocket_volley | - (pass) | - | - | - | 0 | - | - | - | - |
| rockslide | 150 HP: 94% / 27% (pass) | 150 | 94% | 27% | 243 | 1.60 | 58 | 0.60 | 33% |
| royal_decree | 0%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| sandstorm | - (pass) | - | - | - | 0 | - | - | - | - |
| sharpshooter | 610: 60%; bronze_cannon takes 305 of 500 (pass) | - | - | - | 0 | - | - | - | - |
| shrapnel_shells | - (pass) | - | - | - | 0 | - | - | - | - |
| singularity | 12.0 unit-s per 100 g; damage 31% (pass) | - | - | - | 0 | - | - | - | - |
| smoke_screen | - (pass) | - | - | - | 1077 | 0.00 | 0 | 0.00 | 100% |
| sniper_team | 895: 65%; gyrocopter takes 447 of 740 (pass) | - | - | - | 0 | - | - | - | - |
| solar_flare | 560 HP: 80% / 22% (pass) | 560 | 80% | 22% | 0 | - | - | - | - |
| stampede | 150 HP: 94% / 27% (pass) | 150 | 94% | 27% | 1667 | 2.87 | 100 | 1.30 | 8% |
| starfall | 608 HP: 87% / 24% (pass) | 608 | 87% | 24% | 0 | - | - | - | - |
| stasis_field | 24.0 unit-s per 100 g; damage 0% (pass) | - | - | - | 0 | - | - | - | - |
| sticky_tar | 19.2 unit-s per 100 g; damage 38% (pass) | - | - | - | 0 | - | - | - | - |
| strafing_run | 360 HP: 91% / 26% (pass) | 360 | 91% | 26% | 3411 | 2.46 | 72 | 0.94 | 43% |
| tangle_vines | 12.8 unit-s per 100 g; damage 35% (pass) | - | - | - | 0 | - | - | - | - |
| tank_rush | 340 HP: 86% / 25% (pass) | 340 | 86% | 25% | 0 | - | - | - | - |
| target_painter | - (pass) | - | - | - | 0 | - | - | - | - |
| tidal_wave | 170 HP: 89% / 27% (pass) | 170 | 89% | 27% | 1880 | 2.31 | 78 | 0.81 | 31% |
| undermine | - (pass) | - | - | - | 0 | - | - | - | - |
| volley_fire | 240 HP: 82% / 24% (pass) | 240 | 82% | 24% | 2935 | 2.57 | 99 | 1.03 | 25% |
| warp_strike | - (pass) | - | - | - | 0 | - | - | - | - |
| zeppelin_raid | 281 HP: 85% / 24% (pass) | 281 | 85% | 24% | 0 | - | - | - | - |
| zeus_bolts | 162 HP: 85% / 26% (pass) | 162 | 85% | 26% | 0 | - | - | - | - |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 1801393 | 260100 | 6.93 |
| tuskback | stone | 1071725 | 344850 | 3.11 |
| pebbler | stone | 1685644 | 580650 | 2.90 |
| bonker | stone | 1997643 | 782650 | 2.55 |
| rock_tosser | stone | 9048 | 3750 | 2.41 |
| drum_shaman | stone | 52 | 220 | 0.24 |
| war_chariot | bronze | 4163827 | 639900 | 6.51 |
| phalangite | bronze | 3073525 | 478200 | 6.43 |
| hoplite | bronze | 5703708 | 1028300 | 5.55 |
| archer_tower | bronze | 617037 | 111975 | 5.51 |
| sun_mirror | bronze | 101240 | 22350 | 4.53 |
| javelineer | bronze | 1169821 | 475875 | 2.46 |
| standard_bearer | bronze | 63358 | 46970 | 1.35 |
| crossbow_nest | medieval | 1068699 | 125523 | 8.51 |
| pitch_cauldron | medieval | 704524 | 86966 | 8.10 |
| pikeman | medieval | 4475102 | 672700 | 6.65 |
| footman | medieval | 8257184 | 1385650 | 5.96 |
| destrier_knight | medieval | 3822180 | 778950 | 4.91 |
| longbowman | medieval | 615493 | 222150 | 2.77 |
| friar | medieval | 175421 | 94380 | 1.86 |
| swivel_gun | gunpowder | 3788597 | 205896 | 18.40 |
| corsair | gunpowder | 12224863 | 1213650 | 10.07 |
| cuirassier | gunpowder | 6852817 | 824550 | 8.31 |
| fusilier | gunpowder | 2805963 | 395850 | 7.09 |
| grenadier | gunpowder | 4380971 | 761600 | 5.75 |
| field_surgeon | gunpowder | 981320 | 325490 | 3.01 |
| gatling_gun | industrial | 1515081 | 109350 | 13.86 |
| mortar_pit | industrial | 1065794 | 114438 | 9.31 |
| harpoon_gunner | industrial | 4379606 | 614800 | 7.12 |
| steam_golem | industrial | 4517674 | 720300 | 6.27 |
| riveter | industrial | 4831540 | 982450 | 4.92 |
| carbineer | industrial | 2097335 | 495750 | 4.23 |
| flare_spotter | industrial | 98472 | 56320 | 1.75 |
| rifleman | modern | 5894588 | 385350 | 15.30 |
| flak_gun | modern | 1343006 | 108339 | 12.40 |
| mg_nest | modern | 1164560 | 94584 | 12.31 |
| bazooka_trooper | modern | 4615361 | 512000 | 9.01 |
| radio_operator | modern | 765377 | 106040 | 7.22 |
| tankette | modern | 4367219 | 659100 | 6.63 |
| trench_raider | modern | 4855073 | 769350 | 6.31 |
| pulse_laser | future | 3009915 | 194319 | 15.49 |
| rail_gunner | future | 21025976 | 1531300 | 13.73 |
| pulse_trooper | future | 8094756 | 762375 | 10.62 |
| photon_knight | future | 15547853 | 1723750 | 9.02 |
| walker_mech | future | 14244109 | 1615050 | 8.82 |
| repair_drone | future | 0 | 227590 | 0.00 |



Bots: src/ai. 2000 matches, 540 ms per match on average.
