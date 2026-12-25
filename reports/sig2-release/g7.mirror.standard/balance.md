# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:50:28.440Z in 200.6 s by `tools/balance`.

**Checks:** 80 pass, 16 fail, 0 skipped, 4 info.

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
| contentHash | 05253a87 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | Standard War median length | 10:30 ± 30 s (A18.12) | 10:19 |  |
| FAIL | Standard War matches between 8:30 and 12:30 | ≥ 80% | 64.5% |  |
| PASS | Standard War Final Bell rate | ≤ 8% (A18.12) | 6.3% |  |
| PASS | Standard War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Standard War contact between the turret covers | reported, not gated | 66.0% | share of seconds with a contact point (A17.14, reported) |
| PASS | Standard War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 |  |
| FAIL | Standard War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:56 |  |
| PASS | Standard War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:56 |  |
| FAIL | Standard War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:04 |  |
| PASS | Standard War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:04 |  |
| FAIL | Standard War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:12 |  |
| PASS | Standard War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:12 |  |
| PASS | Standard War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 16.5 s |  |
| PASS | Standard War: research share of gold | 15-25% (A18.12) | 17.3% |  |
| PASS | Standard War: research items per side (median) | 5-8 (A18.12) | 7.0 |  |
| PASS | Standard War first-mover advantage (side 0 score) | 47-53% | 50.8% [48.6, 52.9] |  |
| info | Standard War turret share of kills | reported, not gated | 5.3% | reported only (A16.5) |
| PASS | Standard War: power share of gold | 8-16% (A2.9.12) | 13.1% |  |
| FAIL | Standard War: power share of enemy value killed | 5-12% (A2.9.12) | 20.1% |  |
| FAIL | Standard War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 41.7% |  |
| PASS | Standard War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 325 (max 570) |  |
| FAIL | Standard War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.00) |  |
| PASS | Standard War: age stays with a cast | ≥ 70% (A2.9.12) | 73.1% |  |
| PASS | Standard War: age stays with a Field cast | ≥ 50% (A2.9.12) | 63.5% |  |
| FAIL | Standard War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 1.04 |  |
| info | Standard War: casts per side per match (median) | reported, not gated | 9.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| FAIL | Base time to kill, stone (60 pop of L1 Commons) | 40-60 s | 100.5 s |  |
| FAIL | Base time to kill, bronze (60 pop of L1 Commons) | 40-60 s | 95.0 s |  |
| FAIL | Base time to kill, medieval (60 pop of L1 Commons) | 40-60 s | 102.8 s |  |
| FAIL | Base time to kill, gunpowder (60 pop of L1 Commons) | 40-60 s | 73.0 s |  |
| FAIL | Base time to kill, industrial (60 pop of L1 Commons) | 40-60 s | 100.0 s |  |
| FAIL | Base time to kill, modern (60 pop of L1 Commons) | 40-60 s | 78.8 s |  |
| FAIL | Base time to kill, future (60 pop of L1 Commons) | 40-60 s | 111.2 s |  |
| FAIL | Base time to kill, cosmic (60 pop of L1 Commons) | 40-60 s | 62.3 s |  |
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
| info | Damage per gold per card | reported, not gated | 33 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| standard | 2000 | 10:19 | 5:01 | 12:13 | 64.5% | 6.3% | 1:11 / 3:07 / 5:12 / 7:27 | 1:11 / 1:56 / 2:04 / 2:12 | 16.5 s | 17.3% | 7.0 | 50.8% [48.6, 52.9] | 5.3% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| standard | 9.0 | 1.0 / 2.00 | 73.1% | 63.5% | 13.1% | 20.1% | 42% (n 1924) | 325 (570) | 1.04 |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bonker | stone | unit | common | (baseline) | 0 | - | - | 0.00 | control |

## Base time to kill



| Age | Army | Pop | First hit to destroyed | Spawn to destroyed |
| --- | --- | --- | --- | --- |
| stone | 3 bonker, 3 hunting_wolves, 3 hide_shield, 3 torch_runner, 2 pebbler, 2 bolas_thrower, 2 tuskback, 2 woolly_rhino | 60 | 100.5 s | 115.2 s |
| bronze | 3 hoplite, 3 shield_bearer, 3 thracian_raider, 2 javelineer, 2 rhodian_slingers, 2 discus_thrower, 2 war_chariot, 2 war_elephant | 60 | 95.0 s | 111.3 s |
| medieval | 3 footman, 3 squire_pair, 3 flailman, 3 brigand, 2 longbowman, 2 crossbowman, 2 destrier_knight, 2 greatsword_knight | 60 | 102.8 s | 117.5 s |
| gunpowder | 3 corsair, 3 highlander, 3 powder_monkey, 2 fusilier, 2 voltigeurs, 2 blunderbuss, 2 cuirassier, 2 dragoon | 60 | 73.0 s | 87.8 s |
| industrial | 3 riveter, 3 coal_miners, 3 iron_mantlet, 3 dispatch_rider, 2 carbineer, 2 bomb_bowler, 2 steam_golem, 2 steam_tractor | 60 | 100.0 s | 113.3 s |
| modern | 3 trench_raider, 3 commando, 3 sandbag_carrier, 2 rifleman, 2 smg_squad, 2 rifle_grenadier, 2 tankette, 2 assault_gun | 60 | 78.8 s | 92.5 s |
| future | 3 photon_knight, 3 android_pair, 3 barrier_trooper, 3 hover_bike, 2 pulse_trooper, 2 needle_gunner, 2 walker_mech, 2 crab_mech | 60 | 111.2 s | 124.5 s |
| cosmic | 3 star_legionnaire, 3 crystal_guard, 3 void_skimmer, 2 ion_ranger, 2 moonlings, 2 nova_thrower, 2 hover_tank, 2 asteroid_golem | 60 | 62.3 s | 75.8 s |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| aa_screen | 720 of 740: 97% (pass) | 720 | 183% | 52% | 0 | - | - | - | - |
| aegis | 63%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| apollo_arrow | 380: 60%; scorpion takes 190 of 330 (pass) | - | - | - | 0 | - | - | - | - |
| arrow_storm | 196 HP: 91% / 26% (pass) | 196 | 91% | 26% | 2011 | 1.87 | 63 | 0.65 | 43% |
| barbed_wire | 19.2 unit-s per 100 g; damage 36% (pass) | - | - | - | 0 | - | - | - | - |
| boarding_nets | 12.8 unit-s per 100 g; damage 33% (pass) | - | - | - | 0 | - | - | - | - |
| boiling_oil | 200 HP: 93% / 26% (pass) | 200 | 93% | 26% | 0 | - | - | - | - |
| broadside | 270 HP: 93% / 26% (pass) | 270 | 93% | 26% | 0 | - | - | - | - |
| caltrops | 22.4 unit-s per 100 g; damage 37% (pass) | - | - | - | 0 | - | - | - | - |
| cannon_salute | 16.0 unit-s per 100 g; damage 45% (pass) | - | - | - | 0 | - | - | - | - |
| carpet_bomber | 360 HP: 91% / 26% (pass) | 360 | 91% | 26% | 0 | - | - | - | - |
| chariot_rush | 160 HP: 84% / 25% (pass) | 160 | 84% | 25% | 5010 | 3.08 | 97 | 1.26 | 16% |
| charybdis | 14.4 unit-s per 100 g; damage 38% (pass) | - | - | - | 0 | - | - | - | - |
| comet_run | 600 HP: 86% / 24% (pass) | 600 | 86% | 24% | 0 | - | - | - | - |
| concussion_shells | 20.0 unit-s per 100 g; damage 45% (pass) | - | - | - | 0 | - | - | - | - |
| creeping_barrage | - (pass) | - | - | - | 0 | - | - | - | - |
| drone_swarm | 350 HP: 63% / 19% (pass) | 350 | 74% | 19% | 0 | - | - | - | - |
| emp_blackout | - (pass) | - | - | - | 0 | - | - | - | - |
| field_hospital | 68%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| great_bell | 13.3 unit-s per 100 g; damage 0% (pass) | - | - | - | 0 | - | - | - | - |
| great_magnet | 12.8 unit-s per 100 g; damage 34% (pass) | - | - | - | 0 | - | - | - | - |
| gun_line | 280 HP: 85% / 24% (pass) | 280 | 85% | 24% | 5573 | 2.40 | 101 | 1.05 | 30% |
| horse_artillery | 230 HP: 79% / 23% (pass) | 230 | 79% | 23% | 0 | - | - | - | - |
| hunt_cry | 0%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| hunters_spear | 340: 61%; sabertooth takes 170 of 380 (pass) | - | - | - | 0 | - | - | - | - |
| ion_cannon | 1500: 60%; warp_stalker takes 750 of 1600 (pass) | - | - | - | 0 | - | - | - | - |
| iron_horse | 260 HP: 79% / 22% (pass) | 260 | 79% | 22% | 11673 | 3.83 | 127 | 1.65 | 16% |
| knights_charge | 180 HP: 83% / 24% (pass) | 180 | 83% | 24% | 4857 | 3.22 | 82 | 1.07 | 25% |
| longbow_volley | - (pass) | - | - | - | 0 | - | - | - | - |
| medusa_gaze | 13.3 unit-s per 100 g; damage 0% (pass) | - | - | - | 0 | - | - | - | - |
| meteor_drizzle | - (pass) | - | - | - | 0 | - | - | - | - |
| meteor_shower | 140 HP: 88% / 25% (pass) | 140 | 88% | 25% | 0 | - | - | - | - |
| nanite_surge | 60%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| nano_mesh | 24.0 unit-s per 100 g; damage 32% (pass) | - | - | - | 0 | - | - | - | - |
| orbital_lance | 450 HP: 80% / 24% (pass) | 450 | 96% | 24% | 0 | - | - | - | - |
| paratroopers | - (pass) | - | - | - | 0 | - | - | - | - |
| pebble_hail | - (pass) | - | - | - | 0 | - | - | - | - |
| point_defense | 540 HP: 96% / 29% (pass) | 540 | 115% | 29% | 0 | - | - | - | - |
| pulsar_pulse | 16.0 unit-s per 100 g; damage 24% (pass) | - | - | - | 0 | - | - | - | - |
| railway_gun | 710: 60%; sapper takes 355 of 560 (pass) | - | - | - | 0 | - | - | - | - |
| rocket_volley | - (pass) | - | - | - | 0 | - | - | - | - |
| rockslide | 150 HP: 94% / 27% (pass) | 150 | 94% | 27% | 307 | 1.65 | 64 | 0.67 | 33% |
| royal_decree | 0%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| sandstorm | - (pass) | - | - | - | 0 | - | - | - | - |
| sharpshooter | 610: 60%; bronze_cannon takes 305 of 500 (pass) | - | - | - | 0 | - | - | - | - |
| shrapnel_shells | - (pass) | - | - | - | 0 | - | - | - | - |
| singularity | 12.0 unit-s per 100 g; damage 31% (pass) | - | - | - | 0 | - | - | - | - |
| smoke_screen | - (pass) | - | - | - | 1205 | 0.00 | 0 | 0.00 | 100% |
| sniper_team | 895: 65%; gyrocopter takes 447 of 740 (pass) | - | - | - | 0 | - | - | - | - |
| solar_flare | 560 HP: 80% / 22% (pass) | 560 | 80% | 22% | 0 | - | - | - | - |
| stampede | 150 HP: 94% / 27% (pass) | 150 | 94% | 27% | 1613 | 2.79 | 99 | 1.28 | 8% |
| starfall | 608 HP: 87% / 24% (pass) | 608 | 87% | 24% | 0 | - | - | - | - |
| stasis_field | 24.0 unit-s per 100 g; damage 0% (pass) | - | - | - | 0 | - | - | - | - |
| sticky_tar | 19.2 unit-s per 100 g; damage 38% (pass) | - | - | - | 0 | - | - | - | - |
| strafing_run | 360 HP: 91% / 26% (pass) | 360 | 91% | 26% | 0 | - | - | - | - |
| tangle_vines | 12.8 unit-s per 100 g; damage 35% (pass) | - | - | - | 0 | - | - | - | - |
| tank_rush | 340 HP: 86% / 25% (pass) | 340 | 86% | 25% | 0 | - | - | - | - |
| target_painter | - (pass) | - | - | - | 0 | - | - | - | - |
| tidal_wave | 170 HP: 89% / 27% (pass) | 170 | 89% | 27% | 1928 | 2.23 | 78 | 0.81 | 31% |
| undermine | - (pass) | - | - | - | 0 | - | - | - | - |
| volley_fire | 240 HP: 82% / 24% (pass) | 240 | 82% | 24% | 2654 | 2.64 | 98 | 1.02 | 26% |
| warp_strike | - (pass) | - | - | - | 0 | - | - | - | - |
| zeppelin_raid | 281 HP: 85% / 24% (pass) | 281 | 85% | 24% | 0 | - | - | - | - |
| zeus_bolts | 162 HP: 85% / 26% (pass) | 162 | 85% | 26% | 0 | - | - | - | - |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 1833352 | 275800 | 6.65 |
| tuskback | stone | 1091304 | 347400 | 3.14 |
| pebbler | stone | 1697251 | 564300 | 3.01 |
| bonker | stone | 2000541 | 782900 | 2.56 |
| rock_tosser | stone | 7839 | 5250 | 1.49 |
| drum_shaman | stone | 374 | 990 | 0.38 |
| phalangite | bronze | 3542472 | 568600 | 6.23 |
| archer_tower | bronze | 530251 | 91650 | 5.79 |
| war_chariot | bronze | 3735095 | 675150 | 5.53 |
| hoplite | bronze | 5205141 | 1000400 | 5.20 |
| sun_mirror | bronze | 127843 | 32475 | 3.94 |
| javelineer | bronze | 952801 | 384825 | 2.48 |
| standard_bearer | bronze | 55001 | 38060 | 1.45 |
| pitch_cauldron | medieval | 934573 | 91301 | 10.24 |
| crossbow_nest | medieval | 1086197 | 121194 | 8.96 |
| pikeman | medieval | 4826456 | 698600 | 6.91 |
| footman | medieval | 9107613 | 1580350 | 5.76 |
| destrier_knight | medieval | 4184687 | 841050 | 4.98 |
| longbowman | medieval | 811194 | 258750 | 3.14 |
| friar | medieval | 213120 | 106370 | 2.00 |
| swivel_gun | gunpowder | 3785920 | 195600 | 19.36 |
| corsair | gunpowder | 12399139 | 1260900 | 9.83 |
| cuirassier | gunpowder | 6867749 | 845550 | 8.12 |
| fusilier | gunpowder | 3328239 | 429075 | 7.76 |
| grenadier | gunpowder | 4616477 | 737300 | 6.26 |
| field_surgeon | gunpowder | 1052532 | 326700 | 3.22 |
| gatling_gun | industrial | 1382448 | 146400 | 9.44 |
| harpoon_gunner | industrial | 13599029 | 1873300 | 7.26 |
| mortar_pit | industrial | 1037320 | 155800 | 6.66 |
| steam_golem | industrial | 10509253 | 2243250 | 4.68 |
| riveter | industrial | 9004302 | 2035700 | 4.42 |
| carbineer | industrial | 6027578 | 1579875 | 3.82 |
| flare_spotter | industrial | 146071 | 103730 | 1.41 |



Bots: src/ai. 2000 matches, 398 ms per match on average.
