# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:28:28.816Z in 49.9 s by `tools/balance`.

**Checks:** 16 pass, 11 fail, 0 skipped, 5 info.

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
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 400 |  |
| FAIL | Full War median length | 15:00 ± 45 s (A18.12) | 13:14 |  |
| FAIL | Full War matches between 12:00 and 17:00 | ≥ 80% | 49.5% |  |
| PASS | Full War Final Bell rate | ≤ 5% (A18.12) | 2.3% |  |
| PASS | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Full War contact between the turret covers | reported, not gated | 68.0% | share of seconds with a contact point (A17.14, reported) |
| PASS | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 |  |
| FAIL | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:52 |  |
| PASS | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:52 |  |
| FAIL | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:14 |  |
| PASS | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:14 |  |
| FAIL | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:18 |  |
| PASS | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:18 |  |
| FAIL | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:22 |  |
| PASS | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:22 |  |
| FAIL | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:21 |  |
| PASS | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:21 |  |
| PASS | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 20.9 s |  |
| PASS | Full War: research share of gold | 15-25% (A18.12) | 17.8% |  |
| info | Full War: research items per side (median) | reported, not gated | 9.0 | reported |
| FAIL | Full War first-mover advantage (side 0 score) | 47-53% | 53.5% [48.6, 58.3] |  |
| info | Full War turret share of kills | reported, not gated | 6.5% | reported only (A16.5) |
| PASS | Full War: power share of gold | 8-16% (A2.9.12) | 14.2% |  |
| FAIL | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 16.8% |  |
| PASS | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 33.3% |  |
| PASS | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 325 (max 475) |  |
| FAIL | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.04) |  |
| PASS | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 76.2% |  |
| PASS | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 67.6% |  |
| FAIL | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 |  |
| info | Full War: casts per side per match (median) | reported, not gated | 12.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| info | Damage per gold per card | reported, not gated | 46 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 400 | 13:14 | 5:06 | 16:38 | 49.5% | 2.3% | 1:11 / 3:03 / 5:19 / 7:41 / 9:58 / 12:30 | 1:11 / 1:52 / 2:14 / 2:18 / 2:22 / 2:21 | 20.9 s | 17.8% | 9.0 | 53.5% [48.6, 58.3] | 6.5% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 12.0 | 1.0 / 2.04 | 76.2% | 67.6% | 14.2% | 16.8% | 33% (n 683) | 325 (475) | 0.97 |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bonker | stone | unit | common | (baseline) | 0 | - | - | control |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 401 | 1.82 | 55 | 0.57 | 46% |
| chariot_rush | - | - | - | - | 953 | 2.97 | 95 | 1.24 | 14% |
| drone_swarm | - | - | - | - | 1761 | 2.46 | 55 | 0.71 | 49% |
| gun_line | - | - | - | - | 424 | 2.41 | 96 | 1.00 | 35% |
| iron_horse | - | - | - | - | 1069 | 3.69 | 110 | 1.44 | 18% |
| knights_charge | - | - | - | - | 971 | 3.17 | 81 | 1.06 | 25% |
| orbital_lance | - | - | - | - | 878 | 2.71 | 129 | 1.34 | 24% |
| paratroopers | - | - | - | - | 810 | 0.00 | 0 | 0.00 | 100% |
| rockslide | - | - | - | - | 70 | 1.50 | 57 | 0.59 | 33% |
| smoke_screen | - | - | - | - | 210 | 0.00 | 0 | 0.00 | 100% |
| stampede | - | - | - | - | 320 | 2.74 | 99 | 1.29 | 9% |
| strafing_run | - | - | - | - | 724 | 2.48 | 74 | 0.96 | 44% |
| tidal_wave | - | - | - | - | 342 | 2.31 | 81 | 0.84 | 32% |
| volley_fire | - | - | - | - | 551 | 2.72 | 97 | 1.01 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 390151 | 53900 | 7.24 |
| tuskback | stone | 218985 | 68100 | 3.22 |
| pebbler | stone | 335809 | 109725 | 3.06 |
| bonker | stone | 438692 | 163400 | 2.68 |
| rock_tosser | stone | 2262 | 1350 | 1.68 |
| drum_shaman | stone | 187 | 330 | 0.57 |
| phalangite | bronze | 660834 | 97900 | 6.75 |
| war_chariot | bronze | 808678 | 131700 | 6.14 |
| archer_tower | bronze | 125238 | 21225 | 5.90 |
| hoplite | bronze | 1194903 | 216950 | 5.51 |
| sun_mirror | bronze | 18064 | 3525 | 5.12 |
| javelineer | bronze | 224976 | 78375 | 2.87 |
| standard_bearer | bronze | 14784 | 9570 | 1.54 |
| pitch_cauldron | medieval | 144947 | 17231 | 8.41 |
| crossbow_nest | medieval | 191557 | 24054 | 7.96 |
| pikeman | medieval | 855195 | 132000 | 6.48 |
| footman | medieval | 1659146 | 281350 | 5.90 |
| destrier_knight | medieval | 757799 | 157950 | 4.80 |
| longbowman | medieval | 123680 | 44025 | 2.81 |
| friar | medieval | 27917 | 15070 | 1.85 |
| swivel_gun | gunpowder | 720569 | 40473 | 17.80 |
| corsair | gunpowder | 2511652 | 244150 | 10.29 |
| cuirassier | gunpowder | 1320181 | 174150 | 7.58 |
| fusilier | gunpowder | 552333 | 76575 | 7.21 |
| grenadier | gunpowder | 983630 | 158200 | 6.22 |
| field_surgeon | gunpowder | 224945 | 67870 | 3.31 |
| gatling_gun | industrial | 322454 | 23775 | 13.56 |
| mortar_pit | industrial | 228712 | 21350 | 10.71 |
| harpoon_gunner | industrial | 1013130 | 136100 | 7.44 |
| steam_golem | industrial | 805890 | 148500 | 5.43 |
| riveter | industrial | 1057433 | 217750 | 4.86 |
| carbineer | industrial | 392349 | 94500 | 4.15 |
| flare_spotter | industrial | 20744 | 11110 | 1.87 |
| rifleman | modern | 1252974 | 81075 | 15.45 |
| flak_gun | modern | 304370 | 22245 | 13.68 |
| mg_nest | modern | 224677 | 19647 | 11.44 |
| bazooka_trooper | modern | 977963 | 108600 | 9.01 |
| radio_operator | modern | 162968 | 23540 | 6.92 |
| tankette | modern | 944026 | 146100 | 6.46 |
| trench_raider | modern | 967743 | 156650 | 6.18 |
| pulse_laser | future | 606864 | 39534 | 15.35 |
| rail_gunner | future | 4448896 | 325100 | 13.68 |
| pulse_trooper | future | 1831220 | 177900 | 10.29 |
| photon_knight | future | 3256226 | 363150 | 8.97 |
| walker_mech | future | 2932131 | 335850 | 8.73 |
| repair_drone | future | 0 | 47630 | 0.00 |



Bots: src/ai. 400 matches, 492 ms per match on average.
