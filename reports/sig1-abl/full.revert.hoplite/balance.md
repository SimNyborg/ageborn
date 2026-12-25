# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:33:37.096Z in 54.7 s by `tools/balance`.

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
| variant | revert.hoplite |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 400 |  |
| FAIL | Full War median length | 15:00 ± 45 s (A18.12) | 12:52 |  |
| FAIL | Full War matches between 12:00 and 17:00 | ≥ 80% | 47.0% |  |
| PASS | Full War Final Bell rate | ≤ 5% (A18.12) | 2.5% |  |
| PASS | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Full War contact between the turret covers | reported, not gated | 68.7% | share of seconds with a contact point (A17.14, reported) |
| PASS | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 |  |
| FAIL | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:52 |  |
| PASS | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:52 |  |
| FAIL | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:15 |  |
| PASS | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:15 |  |
| FAIL | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:20 |  |
| PASS | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:20 |  |
| FAIL | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:15 |  |
| PASS | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:15 |  |
| FAIL | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:22 |  |
| PASS | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:22 |  |
| PASS | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 18.7 s |  |
| PASS | Full War: research share of gold | 15-25% (A18.12) | 17.8% |  |
| info | Full War: research items per side (median) | reported, not gated | 8.0 | reported |
| PASS | Full War first-mover advantage (side 0 score) | 47-53% | 47.8% [42.9, 52.6] |  |
| info | Full War turret share of kills | reported, not gated | 6.0% | reported only (A16.5) |
| PASS | Full War: power share of gold | 8-16% (A2.9.12) | 14.3% |  |
| FAIL | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 17.0% |  |
| PASS | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 34.3% |  |
| PASS | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 325 (max 470) |  |
| FAIL | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.05) |  |
| PASS | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 76.4% |  |
| PASS | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 68.5% |  |
| FAIL | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 |  |
| info | Full War: casts per side per match (median) | reported, not gated | 11.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| info | Damage per gold per card | reported, not gated | 46 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 400 | 12:52 | 4:58 | 16:41 | 47.0% | 2.5% | 1:11 / 3:04 / 5:23 / 7:44 / 10:02 / 12:32 | 1:11 / 1:52 / 2:15 / 2:20 / 2:15 / 2:22 | 18.7 s | 17.8% | 8.0 | 47.8% [42.9, 52.6] | 6.0% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 11.0 | 1.0 / 2.05 | 76.4% | 68.5% | 14.3% | 17.0% | 34% (n 610) | 325 (470) | 0.97 |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bonker | stone | unit | common | (baseline) | 0 | - | - | control |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 419 | 1.82 | 52 | 0.54 | 49% |
| chariot_rush | - | - | - | - | 987 | 3.00 | 97 | 1.26 | 15% |
| drone_swarm | - | - | - | - | 1751 | 2.39 | 54 | 0.70 | 50% |
| gun_line | - | - | - | - | 383 | 2.42 | 88 | 0.92 | 36% |
| iron_horse | - | - | - | - | 952 | 3.61 | 116 | 1.51 | 16% |
| knights_charge | - | - | - | - | 1022 | 3.10 | 82 | 1.07 | 26% |
| orbital_lance | - | - | - | - | 887 | 2.69 | 130 | 1.35 | 25% |
| paratroopers | - | - | - | - | 774 | 0.00 | 0 | 0.00 | 100% |
| rockslide | - | - | - | - | 70 | 1.50 | 57 | 0.59 | 33% |
| smoke_screen | - | - | - | - | 232 | 0.00 | 0 | 0.00 | 100% |
| stampede | - | - | - | - | 320 | 2.74 | 99 | 1.29 | 9% |
| strafing_run | - | - | - | - | 704 | 2.44 | 78 | 1.01 | 41% |
| tidal_wave | - | - | - | - | 381 | 2.17 | 76 | 0.79 | 32% |
| volley_fire | - | - | - | - | 519 | 2.64 | 104 | 1.08 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 366078 | 53900 | 6.79 |
| pebbler | stone | 341986 | 109725 | 3.12 |
| tuskback | stone | 211362 | 68100 | 3.10 |
| bonker | stone | 427522 | 163400 | 2.62 |
| rock_tosser | stone | 2223 | 1350 | 1.65 |
| drum_shaman | stone | 187 | 330 | 0.57 |
| phalangite | bronze | 613344 | 94700 | 6.48 |
| hoplite | bronze | 1314787 | 220200 | 5.97 |
| war_chariot | bronze | 721810 | 122550 | 5.89 |
| archer_tower | bronze | 98500 | 18675 | 5.27 |
| sun_mirror | bronze | 16543 | 3350 | 4.94 |
| javelineer | bronze | 213748 | 83700 | 2.55 |
| standard_bearer | bronze | 12694 | 8580 | 1.48 |
| crossbow_nest | medieval | 173808 | 22368 | 7.77 |
| pikeman | medieval | 885016 | 134300 | 6.59 |
| footman | medieval | 1678304 | 283100 | 5.93 |
| pitch_cauldron | medieval | 101489 | 17229 | 5.89 |
| destrier_knight | medieval | 721846 | 154050 | 4.69 |
| longbowman | medieval | 109776 | 42900 | 2.56 |
| friar | medieval | 26019 | 15620 | 1.67 |
| swivel_gun | gunpowder | 781833 | 40323 | 19.39 |
| corsair | gunpowder | 2632459 | 243500 | 10.81 |
| cuirassier | gunpowder | 1384424 | 174900 | 7.92 |
| fusilier | gunpowder | 569726 | 78600 | 7.25 |
| grenadier | gunpowder | 981478 | 156200 | 6.28 |
| field_surgeon | gunpowder | 223470 | 69630 | 3.21 |
| gatling_gun | industrial | 300517 | 21375 | 14.06 |
| mortar_pit | industrial | 225715 | 20575 | 10.97 |
| harpoon_gunner | industrial | 939474 | 129000 | 7.28 |
| steam_golem | industrial | 782778 | 138300 | 5.66 |
| riveter | industrial | 1065596 | 212350 | 5.02 |
| carbineer | industrial | 379067 | 89925 | 4.22 |
| flare_spotter | industrial | 18280 | 12540 | 1.46 |
| rifleman | modern | 1179317 | 77400 | 15.24 |
| flak_gun | modern | 247268 | 21045 | 11.75 |
| mg_nest | modern | 191604 | 17823 | 10.75 |
| bazooka_trooper | modern | 953469 | 104500 | 9.12 |
| radio_operator | modern | 150710 | 23100 | 6.52 |
| tankette | modern | 882434 | 135900 | 6.49 |
| trench_raider | modern | 960188 | 151150 | 6.35 |
| pulse_laser | future | 596268 | 38670 | 15.42 |
| rail_gunner | future | 4336335 | 323300 | 13.41 |
| pulse_trooper | future | 1726995 | 173550 | 9.95 |
| photon_knight | future | 3119528 | 354000 | 8.81 |
| walker_mech | future | 2871583 | 330750 | 8.68 |
| repair_drone | future | 0 | 41910 | 0.00 |



Bots: src/ai. 400 matches, 537 ms per match on average.
