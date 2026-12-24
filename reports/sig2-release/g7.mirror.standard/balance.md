# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:02:38.106Z in 183.3 s by `tools/balance`.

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
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | Standard War median length | 10:30 ± 30 s (A18.12) | 10:14 |  |
| FAIL | Standard War matches between 8:30 and 12:30 | ≥ 80% | 63.7% |  |
| PASS | Standard War Final Bell rate | ≤ 8% (A18.12) | 3.5% |  |
| PASS | Standard War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Standard War contact between the turret covers | reported, not gated | 65.9% | share of seconds with a contact point (A17.14, reported) |
| PASS | Standard War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 |  |
| FAIL | Standard War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:56 |  |
| PASS | Standard War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:56 |  |
| FAIL | Standard War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:04 |  |
| PASS | Standard War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:04 |  |
| FAIL | Standard War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:12 |  |
| PASS | Standard War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:12 |  |
| PASS | Standard War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 16.6 s |  |
| PASS | Standard War: research share of gold | 15-25% (A18.12) | 17.3% |  |
| PASS | Standard War: research items per side (median) | 5-8 (A18.12) | 7.0 |  |
| PASS | Standard War first-mover advantage (side 0 score) | 47-53% | 48.8% [46.6, 51.0] |  |
| info | Standard War turret share of kills | reported, not gated | 5.8% | reported only (A16.5) |
| PASS | Standard War: power share of gold | 8-16% (A2.9.12) | 13.1% |  |
| FAIL | Standard War: power share of enemy value killed | 5-12% (A2.9.12) | 19.1% |  |
| FAIL | Standard War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 41.9% |  |
| PASS | Standard War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 300 (max 475) |  |
| FAIL | Standard War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 1.96) |  |
| PASS | Standard War: age stays with a cast | ≥ 70% (A2.9.12) | 73.4% |  |
| PASS | Standard War: age stays with a Field cast | ≥ 50% (A2.9.12) | 64.0% |  |
| FAIL | Standard War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 1.04 |  |
| info | Standard War: casts per side per match (median) | reported, not gated | 9.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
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
| info | Damage per gold per card | reported, not gated | 33 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| standard | 2000 | 10:14 | 4:49 | 11:57 | 63.7% | 3.5% | 1:11 / 3:07 / 5:14 / 7:30 | 1:11 / 1:56 / 2:04 / 2:12 | 16.6 s | 17.3% | 7.0 | 48.8% [46.6, 51.0] | 5.8% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| standard | 9.0 | 1.0 / 1.96 | 73.4% | 64.0% | 13.1% | 19.1% | 42% (n 1737) | 300 (475) | 1.04 |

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
| arrow_storm | 196 HP: 91% / 26% (pass) | 196 | 91% | 26% | 1936 | 1.89 | 61 | 0.64 | 45% |
| barbed_wire | 19.2 unit-s per 100 g; damage 36% (pass) | - | - | - | 0 | - | - | - | - |
| boarding_nets | 12.8 unit-s per 100 g; damage 33% (pass) | - | - | - | 0 | - | - | - | - |
| boiling_oil | 200 HP: 93% / 26% (pass) | 200 | 93% | 26% | 0 | - | - | - | - |
| broadside | 270 HP: 93% / 26% (pass) | 270 | 93% | 26% | 0 | - | - | - | - |
| caltrops | 22.4 unit-s per 100 g; damage 37% (pass) | - | - | - | 0 | - | - | - | - |
| cannon_salute | 16.0 unit-s per 100 g; damage 45% (pass) | - | - | - | 0 | - | - | - | - |
| carpet_bomber | 360 HP: 91% / 26% (pass) | 360 | 91% | 26% | 0 | - | - | - | - |
| chariot_rush | 160 HP: 84% / 25% (pass) | 160 | 84% | 25% | 5109 | 3.09 | 98 | 1.27 | 14% |
| charybdis | 14.4 unit-s per 100 g; damage 38% (pass) | - | - | - | 0 | - | - | - | - |
| comet_run | 600 HP: 86% / 24% (pass) | 600 | 86% | 24% | 0 | - | - | - | - |
| concussion_shells | 20.0 unit-s per 100 g; damage 45% (pass) | - | - | - | 0 | - | - | - | - |
| creeping_barrage | - (pass) | - | - | - | 0 | - | - | - | - |
| drone_swarm | 350 HP: 63% / 19% (pass) | 350 | 74% | 19% | 0 | - | - | - | - |
| emp_blackout | - (pass) | - | - | - | 0 | - | - | - | - |
| field_hospital | 68%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| great_bell | 13.3 unit-s per 100 g; damage 0% (pass) | - | - | - | 0 | - | - | - | - |
| great_magnet | 12.8 unit-s per 100 g; damage 34% (pass) | - | - | - | 0 | - | - | - | - |
| gun_line | 280 HP: 85% / 24% (pass) | 280 | 85% | 24% | 5177 | 2.45 | 96 | 0.99 | 31% |
| horse_artillery | 230 HP: 79% / 23% (pass) | 230 | 79% | 23% | 0 | - | - | - | - |
| hunt_cry | 0%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| hunters_spear | 340: 61%; sabertooth takes 170 of 380 (pass) | - | - | - | 0 | - | - | - | - |
| ion_cannon | 1500: 60%; warp_stalker takes 750 of 1600 (pass) | - | - | - | 0 | - | - | - | - |
| iron_horse | 260 HP: 79% / 22% (pass) | 260 | 79% | 22% | 10861 | 3.81 | 113 | 1.46 | 18% |
| knights_charge | 180 HP: 83% / 24% (pass) | 180 | 83% | 24% | 4911 | 3.23 | 86 | 1.12 | 23% |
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
| rockslide | 150 HP: 94% / 27% (pass) | 150 | 94% | 27% | 244 | 1.61 | 58 | 0.61 | 33% |
| royal_decree | 0%; 8 units (pass) | - | - | - | 0 | - | - | - | - |
| sandstorm | - (pass) | - | - | - | 0 | - | - | - | - |
| sharpshooter | 610: 60%; bronze_cannon takes 305 of 500 (pass) | - | - | - | 0 | - | - | - | - |
| shrapnel_shells | - (pass) | - | - | - | 0 | - | - | - | - |
| singularity | 12.0 unit-s per 100 g; damage 31% (pass) | - | - | - | 0 | - | - | - | - |
| smoke_screen | - (pass) | - | - | - | 1099 | 0.00 | 0 | 0.00 | 100% |
| sniper_team | 895: 65%; gyrocopter takes 447 of 740 (pass) | - | - | - | 0 | - | - | - | - |
| solar_flare | 560 HP: 80% / 22% (pass) | 560 | 80% | 22% | 0 | - | - | - | - |
| stampede | 150 HP: 94% / 27% (pass) | 150 | 94% | 27% | 1669 | 2.87 | 100 | 1.30 | 8% |
| starfall | 608 HP: 87% / 24% (pass) | 608 | 87% | 24% | 0 | - | - | - | - |
| stasis_field | 24.0 unit-s per 100 g; damage 0% (pass) | - | - | - | 0 | - | - | - | - |
| sticky_tar | 19.2 unit-s per 100 g; damage 38% (pass) | - | - | - | 0 | - | - | - | - |
| strafing_run | 360 HP: 91% / 26% (pass) | 360 | 91% | 26% | 0 | - | - | - | - |
| tangle_vines | 12.8 unit-s per 100 g; damage 35% (pass) | - | - | - | 0 | - | - | - | - |
| tank_rush | 340 HP: 86% / 25% (pass) | 340 | 86% | 25% | 0 | - | - | - | - |
| target_painter | - (pass) | - | - | - | 0 | - | - | - | - |
| tidal_wave | 170 HP: 89% / 27% (pass) | 170 | 89% | 27% | 1939 | 2.25 | 76 | 0.79 | 35% |
| undermine | - (pass) | - | - | - | 0 | - | - | - | - |
| volley_fire | 240 HP: 82% / 24% (pass) | 240 | 82% | 24% | 2734 | 2.58 | 99 | 1.02 | 25% |
| warp_strike | - (pass) | - | - | - | 0 | - | - | - | - |
| zeppelin_raid | 281 HP: 85% / 24% (pass) | 281 | 85% | 24% | 0 | - | - | - | - |
| zeus_bolts | 162 HP: 85% / 26% (pass) | 162 | 85% | 26% | 0 | - | - | - | - |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 1780923 | 260100 | 6.85 |
| tuskback | stone | 1076695 | 344850 | 3.12 |
| pebbler | stone | 1686409 | 580575 | 2.90 |
| bonker | stone | 1982381 | 782650 | 2.53 |
| rock_tosser | stone | 8463 | 3750 | 2.26 |
| drum_shaman | stone | 10 | 220 | 0.05 |
| phalangite | bronze | 3454362 | 563100 | 6.13 |
| war_chariot | bronze | 3969079 | 686700 | 5.78 |
| archer_tower | bronze | 549696 | 98325 | 5.59 |
| hoplite | bronze | 5050509 | 952950 | 5.30 |
| sun_mirror | bronze | 149073 | 33750 | 4.42 |
| javelineer | bronze | 1034122 | 437775 | 2.36 |
| standard_bearer | bronze | 58463 | 42020 | 1.39 |
| pitch_cauldron | medieval | 939914 | 93663 | 10.04 |
| crossbow_nest | medieval | 1153077 | 126168 | 9.14 |
| pikeman | medieval | 4880675 | 705300 | 6.92 |
| footman | medieval | 8609549 | 1489800 | 5.78 |
| destrier_knight | medieval | 4281412 | 847050 | 5.05 |
| longbowman | medieval | 807820 | 263550 | 3.07 |
| friar | medieval | 250563 | 126610 | 1.98 |
| swivel_gun | gunpowder | 3702413 | 196572 | 18.83 |
| corsair | gunpowder | 11693174 | 1196750 | 9.77 |
| cuirassier | gunpowder | 6943278 | 825600 | 8.41 |
| fusilier | gunpowder | 2881338 | 391125 | 7.37 |
| grenadier | gunpowder | 4284527 | 740800 | 5.78 |
| field_surgeon | gunpowder | 969410 | 321420 | 3.02 |
| gatling_gun | industrial | 1509540 | 142575 | 10.59 |
| harpoon_gunner | industrial | 13050077 | 1824800 | 7.15 |
| mortar_pit | industrial | 1113107 | 157400 | 7.07 |
| steam_golem | industrial | 10855291 | 2072850 | 5.24 |
| riveter | industrial | 10771787 | 2282000 | 4.72 |
| carbineer | industrial | 4614052 | 1077900 | 4.28 |
| flare_spotter | industrial | 171466 | 115390 | 1.49 |



Bots: src/ai. 2000 matches, 363 ms per match on average.
