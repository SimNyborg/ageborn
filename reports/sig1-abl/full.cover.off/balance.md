# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:30:06.098Z in 47.9 s by `tools/balance`.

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
| variant | cover.off |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 400 |  |
| FAIL | Full War median length | 15:00 ± 45 s (A18.12) | 13:19 |  |
| FAIL | Full War matches between 12:00 and 17:00 | ≥ 80% | 45.8% |  |
| PASS | Full War Final Bell rate | ≤ 5% (A18.12) | 4.8% |  |
| PASS | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Full War contact between the turret covers | reported, not gated | 68.1% | share of seconds with a contact point (A17.14, reported) |
| PASS | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 |  |
| FAIL | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:52 |  |
| PASS | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:52 |  |
| FAIL | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:14 |  |
| PASS | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:14 |  |
| FAIL | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:19 |  |
| PASS | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:19 |  |
| FAIL | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:22 |  |
| PASS | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:22 |  |
| FAIL | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:21 |  |
| PASS | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:21 |  |
| PASS | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 19.8 s |  |
| PASS | Full War: research share of gold | 15-25% (A18.12) | 17.6% |  |
| info | Full War: research items per side (median) | reported, not gated | 9.0 | reported |
| PASS | Full War first-mover advantage (side 0 score) | 47-53% | 48.6% [43.8, 53.5] |  |
| info | Full War turret share of kills | reported, not gated | 6.5% | reported only (A16.5) |
| PASS | Full War: power share of gold | 8-16% (A2.9.12) | 14.2% |  |
| FAIL | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 16.8% |  |
| PASS | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 33.8% |  |
| PASS | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 325 (max 460) |  |
| FAIL | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.08) |  |
| PASS | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 75.8% |  |
| PASS | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 67.8% |  |
| FAIL | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 |  |
| info | Full War: casts per side per match (median) | reported, not gated | 11.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| info | Damage per gold per card | reported, not gated | 46 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 400 | 13:19 | 5:11 | 16:57 | 45.8% | 4.8% | 1:11 / 3:03 / 5:19 / 7:42 / 10:01 / 12:31 | 1:11 / 1:52 / 2:14 / 2:19 / 2:22 / 2:21 | 19.8 s | 17.6% | 9.0 | 48.6% [43.8, 53.5] | 6.5% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 11.0 | 1.0 / 2.08 | 75.8% | 67.8% | 14.2% | 16.8% | 34% (n 699) | 325 (460) | 0.97 |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bonker | stone | unit | common | (baseline) | 0 | - | - | control |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 398 | 1.76 | 56 | 0.58 | 47% |
| chariot_rush | - | - | - | - | 953 | 2.97 | 95 | 1.24 | 14% |
| drone_swarm | - | - | - | - | 1901 | 2.44 | 54 | 0.71 | 51% |
| gun_line | - | - | - | - | 427 | 2.18 | 87 | 0.91 | 40% |
| iron_horse | - | - | - | - | 991 | 3.66 | 110 | 1.43 | 17% |
| knights_charge | - | - | - | - | 956 | 3.09 | 82 | 1.06 | 24% |
| orbital_lance | - | - | - | - | 977 | 2.65 | 127 | 1.32 | 25% |
| paratroopers | - | - | - | - | 789 | 0.00 | 0 | 0.00 | 100% |
| rockslide | - | - | - | - | 70 | 1.50 | 57 | 0.59 | 33% |
| smoke_screen | - | - | - | - | 219 | 0.00 | 0 | 0.00 | 100% |
| stampede | - | - | - | - | 320 | 2.74 | 99 | 1.29 | 9% |
| strafing_run | - | - | - | - | 693 | 2.56 | 79 | 1.03 | 38% |
| tidal_wave | - | - | - | - | 344 | 2.31 | 80 | 0.84 | 33% |
| volley_fire | - | - | - | - | 534 | 2.64 | 102 | 1.06 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 389834 | 53900 | 7.23 |
| tuskback | stone | 218985 | 68100 | 3.22 |
| pebbler | stone | 335809 | 109725 | 3.06 |
| bonker | stone | 438692 | 163400 | 2.68 |
| rock_tosser | stone | 2262 | 1350 | 1.68 |
| drum_shaman | stone | 187 | 330 | 0.57 |
| phalangite | bronze | 639747 | 97500 | 6.56 |
| war_chariot | bronze | 805698 | 131700 | 6.12 |
| archer_tower | bronze | 128642 | 21225 | 6.06 |
| hoplite | bronze | 1193660 | 216700 | 5.51 |
| sun_mirror | bronze | 18051 | 3525 | 5.12 |
| javelineer | bronze | 232165 | 78375 | 2.96 |
| standard_bearer | bronze | 15072 | 9570 | 1.57 |
| crossbow_nest | medieval | 230575 | 24492 | 9.41 |
| pitch_cauldron | medieval | 146524 | 17043 | 8.60 |
| pikeman | medieval | 850762 | 131100 | 6.49 |
| footman | medieval | 1622698 | 275750 | 5.88 |
| destrier_knight | medieval | 761200 | 160500 | 4.74 |
| longbowman | medieval | 145224 | 46275 | 3.14 |
| friar | medieval | 34612 | 16060 | 2.16 |
| swivel_gun | gunpowder | 761187 | 38844 | 19.60 |
| corsair | gunpowder | 2592671 | 251750 | 10.30 |
| cuirassier | gunpowder | 1433155 | 180600 | 7.94 |
| fusilier | gunpowder | 535756 | 74925 | 7.15 |
| grenadier | gunpowder | 968478 | 151700 | 6.38 |
| field_surgeon | gunpowder | 226701 | 66330 | 3.42 |
| gatling_gun | industrial | 339267 | 20688 | 16.40 |
| mortar_pit | industrial | 245092 | 23900 | 10.25 |
| harpoon_gunner | industrial | 928428 | 125300 | 7.41 |
| steam_golem | industrial | 745693 | 145050 | 5.14 |
| riveter | industrial | 1012377 | 211350 | 4.79 |
| carbineer | industrial | 382851 | 88950 | 4.30 |
| flare_spotter | industrial | 25451 | 12430 | 2.05 |
| rifleman | modern | 1166100 | 78900 | 14.78 |
| flak_gun | modern | 291821 | 21866 | 13.35 |
| mg_nest | modern | 214557 | 18426 | 11.64 |
| bazooka_trooper | modern | 946458 | 107800 | 8.78 |
| radio_operator | modern | 155735 | 22990 | 6.77 |
| trench_raider | modern | 980180 | 154400 | 6.35 |
| tankette | modern | 828204 | 136650 | 6.06 |
| pulse_laser | future | 586008 | 40209 | 14.57 |
| rail_gunner | future | 4687240 | 343100 | 13.66 |
| pulse_trooper | future | 1944156 | 187950 | 10.34 |
| walker_mech | future | 3235766 | 365850 | 8.84 |
| photon_knight | future | 3262240 | 378000 | 8.63 |
| repair_drone | future | 0 | 51370 | 0.00 |



Bots: src/ai. 400 matches, 470 ms per match on average.
