# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:31:45.855Z in 52.3 s by `tools/balance`.

**Checks:** 18 pass, 9 fail, 0 skipped, 5 info.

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
| variant | revert.destrier_knight |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 400 |  |
| FAIL | Full War median length | 15:00 ± 45 s (A18.12) | 13:19 |  |
| FAIL | Full War matches between 12:00 and 17:00 | ≥ 80% | 50.2% |  |
| PASS | Full War Final Bell rate | ≤ 5% (A18.12) | 1.3% |  |
| PASS | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Full War contact between the turret covers | reported, not gated | 67.7% | share of seconds with a contact point (A17.14, reported) |
| PASS | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 |  |
| FAIL | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:52 |  |
| PASS | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:52 |  |
| FAIL | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:15 |  |
| PASS | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:15 |  |
| FAIL | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:16 |  |
| PASS | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:16 |  |
| FAIL | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:18 |  |
| PASS | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:18 |  |
| FAIL | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:22 |  |
| PASS | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:22 |  |
| PASS | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 19.8 s |  |
| PASS | Full War: research share of gold | 15-25% (A18.12) | 17.7% |  |
| info | Full War: research items per side (median) | reported, not gated | 8.0 | reported |
| PASS | Full War first-mover advantage (side 0 score) | 47-53% | 50.5% [45.6, 55.4] |  |
| info | Full War turret share of kills | reported, not gated | 6.5% | reported only (A16.5) |
| PASS | Full War: power share of gold | 8-16% (A2.9.12) | 14.2% |  |
| FAIL | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 16.7% |  |
| PASS | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 34.2% |  |
| PASS | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 325 (max 450) |  |
| PASS | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 2.0 (mean 2.05) |  |
| PASS | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 75.7% |  |
| PASS | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 67.5% |  |
| FAIL | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 |  |
| info | Full War: casts per side per match (median) | reported, not gated | 12.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| info | Damage per gold per card | reported, not gated | 46 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 400 | 13:19 | 5:05 | 16:40 | 50.2% | 1.3% | 1:11 / 3:03 / 5:21 / 7:39 / 9:59 / 12:30 | 1:11 / 1:52 / 2:15 / 2:16 / 2:18 / 2:22 | 19.8 s | 17.7% | 8.0 | 50.5% [45.6, 55.4] | 6.5% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 12.0 | 2.0 / 2.05 | 75.7% | 67.5% | 14.2% | 16.7% | 34% (n 697) | 325 (450) | 0.97 |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bonker | stone | unit | common | (baseline) | 0 | - | - | control |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 371 | 1.84 | 60 | 0.63 | 46% |
| chariot_rush | - | - | - | - | 953 | 2.96 | 95 | 1.24 | 14% |
| drone_swarm | - | - | - | - | 1794 | 2.47 | 53 | 0.69 | 51% |
| gun_line | - | - | - | - | 422 | 2.35 | 88 | 0.92 | 41% |
| iron_horse | - | - | - | - | 1004 | 3.70 | 112 | 1.46 | 17% |
| knights_charge | - | - | - | - | 952 | 3.12 | 79 | 1.03 | 27% |
| orbital_lance | - | - | - | - | 918 | 2.69 | 137 | 1.42 | 23% |
| paratroopers | - | - | - | - | 814 | 0.00 | 0 | 0.00 | 100% |
| rockslide | - | - | - | - | 70 | 1.50 | 57 | 0.59 | 33% |
| smoke_screen | - | - | - | - | 218 | 0.00 | 0 | 0.00 | 100% |
| stampede | - | - | - | - | 320 | 2.74 | 99 | 1.29 | 9% |
| strafing_run | - | - | - | - | 750 | 2.56 | 73 | 0.95 | 41% |
| tidal_wave | - | - | - | - | 344 | 2.30 | 80 | 0.83 | 33% |
| volley_fire | - | - | - | - | 536 | 2.60 | 95 | 0.99 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 390151 | 53900 | 7.24 |
| tuskback | stone | 218985 | 68100 | 3.22 |
| pebbler | stone | 335809 | 109725 | 3.06 |
| bonker | stone | 438692 | 163400 | 2.68 |
| rock_tosser | stone | 2262 | 1350 | 1.68 |
| drum_shaman | stone | 187 | 330 | 0.57 |
| phalangite | bronze | 657874 | 98000 | 6.71 |
| war_chariot | bronze | 808390 | 131700 | 6.14 |
| archer_tower | bronze | 124075 | 21225 | 5.85 |
| hoplite | bronze | 1198913 | 216750 | 5.53 |
| sun_mirror | bronze | 17420 | 3525 | 4.94 |
| javelineer | bronze | 224080 | 78375 | 2.86 |
| standard_bearer | bronze | 14359 | 9570 | 1.50 |
| crossbow_nest | medieval | 205913 | 23691 | 8.69 |
| pikeman | medieval | 927433 | 131600 | 7.05 |
| pitch_cauldron | medieval | 132926 | 18944 | 7.02 |
| footman | medieval | 1689958 | 290600 | 5.82 |
| destrier_knight | medieval | 725093 | 150600 | 4.81 |
| longbowman | medieval | 120933 | 41850 | 2.89 |
| friar | medieval | 32144 | 16500 | 1.95 |
| swivel_gun | gunpowder | 800181 | 40152 | 19.93 |
| corsair | gunpowder | 2574965 | 253800 | 10.15 |
| cuirassier | gunpowder | 1373242 | 177600 | 7.73 |
| fusilier | gunpowder | 545720 | 76575 | 7.13 |
| grenadier | gunpowder | 984610 | 156300 | 6.30 |
| field_surgeon | gunpowder | 219902 | 64570 | 3.41 |
| gatling_gun | industrial | 334896 | 23400 | 14.31 |
| mortar_pit | industrial | 195803 | 20300 | 9.65 |
| harpoon_gunner | industrial | 915911 | 125100 | 7.32 |
| steam_golem | industrial | 707656 | 142200 | 4.98 |
| riveter | industrial | 1027341 | 207100 | 4.96 |
| carbineer | industrial | 380040 | 91875 | 4.14 |
| flare_spotter | industrial | 18605 | 10560 | 1.76 |
| rifleman | modern | 1186103 | 78150 | 15.18 |
| mg_nest | modern | 254397 | 19773 | 12.87 |
| flak_gun | modern | 264901 | 21083 | 12.56 |
| bazooka_trooper | modern | 1022256 | 110900 | 9.22 |
| radio_operator | modern | 153939 | 22110 | 6.96 |
| tankette | modern | 888553 | 138750 | 6.40 |
| trench_raider | modern | 1008021 | 157500 | 6.40 |
| pulse_laser | future | 638433 | 41271 | 15.47 |
| rail_gunner | future | 4516024 | 330400 | 13.67 |
| pulse_trooper | future | 1809468 | 181125 | 9.99 |
| photon_knight | future | 3268056 | 369700 | 8.84 |
| walker_mech | future | 3050736 | 349500 | 8.73 |
| repair_drone | future | 0 | 50600 | 0.00 |



Bots: src/ai. 400 matches, 515 ms per match on average.
