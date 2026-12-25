# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:29:20.047Z in 44.9 s by `tools/balance`.

**Checks:** 17 pass, 10 fail, 0 skipped, 5 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 400 |
| cards | ["bonker"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | d20a3fe7 |
| variant | links.off |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 400 |  |
| FAIL | Full War median length | 15:00 ± 45 s (A18.12) | 12:55 |  |
| FAIL | Full War matches between 12:00 and 17:00 | ≥ 80% | 45.0% |  |
| PASS | Full War Final Bell rate | ≤ 5% (A18.12) | 4.0% |  |
| PASS | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Full War contact between the turret covers | reported, not gated | 67.7% | share of seconds with a contact point (A17.14, reported) |
| PASS | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 |  |
| FAIL | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:52 |  |
| PASS | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:52 |  |
| FAIL | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:14 |  |
| PASS | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:14 |  |
| FAIL | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:19 |  |
| PASS | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:19 |  |
| FAIL | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:18 |  |
| PASS | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:18 |  |
| FAIL | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:20 |  |
| PASS | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:20 |  |
| PASS | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 22.0 s |  |
| PASS | Full War: research share of gold | 15-25% (A18.12) | 17.5% |  |
| info | Full War: research items per side (median) | reported, not gated | 8.0 | reported |
| PASS | Full War first-mover advantage (side 0 score) | 47-53% | 52.0% [47.1, 56.9] |  |
| info | Full War turret share of kills | reported, not gated | 6.4% | reported only (A16.5) |
| PASS | Full War: power share of gold | 8-16% (A2.9.12) | 14.3% |  |
| FAIL | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 17.1% |  |
| PASS | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 34.3% |  |
| PASS | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 325 (max 450) |  |
| FAIL | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.07) |  |
| PASS | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 75.4% |  |
| PASS | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 67.5% |  |
| FAIL | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 |  |
| info | Full War: casts per side per match (median) | reported, not gated | 11.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| info | Damage per gold per card | reported, not gated | 47 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 400 | 12:55 | 5:06 | 16:49 | 45.0% | 4.0% | 1:11 / 3:03 / 5:19 / 7:42 / 9:59 / 12:33 | 1:11 / 1:52 / 2:14 / 2:19 / 2:18 / 2:20 | 22.0 s | 17.5% | 8.0 | 52.0% [47.1, 56.9] | 6.4% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 11.0 | 1.0 / 2.07 | 75.4% | 67.5% | 14.3% | 17.1% | 34% (n 678) | 325 (450) | 0.97 |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bonker | stone | unit | common | (baseline) | 0 | - | - | control |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 413 | 1.89 | 57 | 0.60 | 48% |
| chariot_rush | - | - | - | - | 967 | 2.95 | 98 | 1.27 | 15% |
| drone_swarm | - | - | - | - | 1806 | 2.43 | 54 | 0.70 | 51% |
| gun_line | - | - | - | - | 391 | 2.25 | 85 | 0.88 | 38% |
| iron_horse | - | - | - | - | 969 | 3.73 | 115 | 1.49 | 15% |
| knights_charge | - | - | - | - | 918 | 3.05 | 80 | 1.05 | 26% |
| orbital_lance | - | - | - | - | 938 | 2.69 | 127 | 1.32 | 24% |
| paratroopers | - | - | - | - | 772 | 0.00 | 0 | 0.00 | 100% |
| rockslide | - | - | - | - | 70 | 1.54 | 62 | 0.64 | 30% |
| smoke_screen | - | - | - | - | 222 | 0.00 | 0 | 0.00 | 100% |
| stampede | - | - | - | - | 324 | 2.74 | 102 | 1.33 | 8% |
| strafing_run | - | - | - | - | 675 | 2.52 | 74 | 0.96 | 42% |
| tidal_wave | - | - | - | - | 361 | 2.37 | 78 | 0.81 | 32% |
| volley_fire | - | - | - | - | 533 | 2.65 | 105 | 1.09 | 24% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 362032 | 53300 | 6.79 |
| tuskback | stone | 219127 | 67950 | 3.22 |
| pebbler | stone | 346291 | 112050 | 3.09 |
| bonker | stone | 426685 | 160100 | 2.67 |
| angry_beehive | stone | 221 | 175 | 1.26 |
| rock_tosser | stone | 1638 | 1350 | 1.21 |
| drum_shaman | stone | 104 | 330 | 0.32 |
| phalangite | bronze | 664297 | 101900 | 6.52 |
| war_chariot | bronze | 846262 | 134100 | 6.31 |
| archer_tower | bronze | 125430 | 21888 | 5.73 |
| sun_mirror | bronze | 18857 | 3350 | 5.63 |
| hoplite | bronze | 1166452 | 208800 | 5.59 |
| javelineer | bronze | 247685 | 84300 | 2.94 |
| standard_bearer | bronze | 14290 | 9790 | 1.46 |
| pitch_cauldron | medieval | 156779 | 18304 | 8.57 |
| crossbow_nest | medieval | 206763 | 25656 | 8.06 |
| pikeman | medieval | 841710 | 131000 | 6.43 |
| footman | medieval | 1718880 | 284800 | 6.04 |
| destrier_knight | medieval | 749156 | 150600 | 4.97 |
| longbowman | medieval | 112273 | 42450 | 2.64 |
| friar | medieval | 33539 | 16280 | 2.06 |
| swivel_gun | gunpowder | 787429 | 40521 | 19.43 |
| corsair | gunpowder | 2403784 | 240400 | 10.00 |
| cuirassier | gunpowder | 1289621 | 169350 | 7.62 |
| fusilier | gunpowder | 515871 | 74775 | 6.90 |
| grenadier | gunpowder | 923717 | 143100 | 6.46 |
| field_surgeon | gunpowder | 221290 | 67760 | 3.27 |
| gatling_gun | industrial | 215033 | 19650 | 10.94 |
| mortar_pit | industrial | 232383 | 23975 | 9.69 |
| harpoon_gunner | industrial | 918282 | 120700 | 7.61 |
| steam_golem | industrial | 746957 | 142800 | 5.23 |
| riveter | industrial | 974644 | 195400 | 4.99 |
| carbineer | industrial | 361531 | 85125 | 4.25 |
| flare_spotter | industrial | 18661 | 9680 | 1.93 |
| rifleman | modern | 1165173 | 73350 | 15.89 |
| mg_nest | modern | 251121 | 20382 | 12.32 |
| flak_gun | modern | 238221 | 19338 | 12.32 |
| bazooka_trooper | modern | 916177 | 105700 | 8.67 |
| radio_operator | modern | 153345 | 21010 | 7.30 |
| trench_raider | modern | 913707 | 145450 | 6.28 |
| tankette | modern | 817633 | 131550 | 6.22 |
| pulse_laser | future | 589573 | 41736 | 14.13 |
| rail_gunner | future | 4362099 | 323800 | 13.47 |
| pulse_trooper | future | 1897991 | 178875 | 10.61 |
| walker_mech | future | 3036262 | 338400 | 8.97 |
| photon_knight | future | 3198337 | 365400 | 8.75 |
| repair_drone | future | 0 | 49720 | 0.00 |



Bots: src/ai. 400 matches, 441 ms per match on average.
