# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:32:39.445Z in 56.5 s by `tools/balance`.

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
| variant | revert.bonker |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 400 |  |
| PASS | Full War median length | 15:00 ± 45 s (A18.12) | 14:42 |  |
| FAIL | Full War matches between 12:00 and 17:00 | ≥ 80% | 53.3% |  |
| PASS | Full War Final Bell rate | ≤ 5% (A18.12) | 4.8% |  |
| PASS | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Full War contact between the turret covers | reported, not gated | 68.6% | share of seconds with a contact point (A17.14, reported) |
| PASS | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:12 |  |
| FAIL | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:54 |  |
| PASS | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:54 |  |
| FAIL | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:15 |  |
| PASS | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:15 |  |
| FAIL | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:22 |  |
| PASS | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:22 |  |
| FAIL | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:22 |  |
| PASS | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:22 |  |
| FAIL | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:18 |  |
| PASS | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:18 |  |
| PASS | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 14.8 s |  |
| PASS | Full War: research share of gold | 15-25% (A18.12) | 17.5% |  |
| info | Full War: research items per side (median) | reported, not gated | 9.0 | reported |
| FAIL | Full War first-mover advantage (side 0 score) | 47-53% | 46.8% [41.9, 51.6] |  |
| info | Full War turret share of kills | reported, not gated | 6.8% | reported only (A16.5) |
| PASS | Full War: power share of gold | 8-16% (A2.9.12) | 14.5% |  |
| FAIL | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 17.4% |  |
| PASS | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 34.3% |  |
| PASS | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 335 (max 450) |  |
| PASS | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 2.0 (mean 2.15) |  |
| PASS | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 79.7% |  |
| PASS | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 71.0% |  |
| FAIL | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 |  |
| info | Full War: casts per side per match (median) | reported, not gated | 13.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| info | Damage per gold per card | reported, not gated | 47 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 400 | 14:42 | 5:17 | 16:53 | 53.3% | 4.8% | 1:12 / 3:07 / 5:23 / 7:47 / 10:10 / 12:36 | 1:12 / 1:54 / 2:15 / 2:22 / 2:22 / 2:18 | 14.8 s | 17.5% | 9.0 | 46.8% [41.9, 51.6] | 6.8% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 13.0 | 2.0 / 2.15 | 79.7% | 71.0% | 14.5% | 17.4% | 34% (n 754) | 335 (450) | 0.97 |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bonker | stone | unit | common | (baseline) | 0 | - | - | control |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 403 | 1.89 | 66 | 0.69 | 40% |
| chariot_rush | - | - | - | - | 928 | 2.93 | 95 | 1.24 | 16% |
| drone_swarm | - | - | - | - | 1982 | 2.46 | 54 | 0.70 | 52% |
| gun_line | - | - | - | - | 455 | 2.30 | 90 | 0.93 | 38% |
| iron_horse | - | - | - | - | 1094 | 3.67 | 114 | 1.48 | 17% |
| knights_charge | - | - | - | - | 982 | 3.20 | 85 | 1.10 | 24% |
| orbital_lance | - | - | - | - | 1043 | 2.72 | 133 | 1.38 | 24% |
| paratroopers | - | - | - | - | 889 | 0.00 | 0 | 0.00 | 100% |
| rockslide | - | - | - | - | 51 | 1.18 | 62 | 0.64 | 37% |
| smoke_screen | - | - | - | - | 230 | 0.00 | 0 | 0.00 | 100% |
| stampede | - | - | - | - | 413 | 2.94 | 106 | 1.38 | 8% |
| strafing_run | - | - | - | - | 796 | 2.55 | 71 | 0.92 | 42% |
| tidal_wave | - | - | - | - | 375 | 2.26 | 73 | 0.76 | 35% |
| volley_fire | - | - | - | - | 607 | 2.57 | 99 | 1.03 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 299925 | 56500 | 5.31 |
| tuskback | stone | 239390 | 73800 | 3.24 |
| bonker | stone | 360663 | 140200 | 2.57 |
| angry_beehive | stone | 1755 | 700 | 2.51 |
| pebbler | stone | 300228 | 121350 | 2.47 |
| rock_tosser | stone | 1599 | 900 | 1.78 |
| drum_shaman | stone | 198 | 330 | 0.60 |
| phalangite | bronze | 668907 | 100900 | 6.63 |
| war_chariot | bronze | 728657 | 125700 | 5.80 |
| hoplite | bronze | 1126306 | 206400 | 5.46 |
| archer_tower | bronze | 109560 | 20502 | 5.34 |
| sun_mirror | bronze | 30104 | 6350 | 4.74 |
| javelineer | bronze | 224067 | 86025 | 2.60 |
| standard_bearer | bronze | 12778 | 9570 | 1.34 |
| crossbow_nest | medieval | 208891 | 23259 | 8.98 |
| pitch_cauldron | medieval | 124887 | 16447 | 7.59 |
| pikeman | medieval | 914798 | 138300 | 6.61 |
| footman | medieval | 1653123 | 285150 | 5.80 |
| destrier_knight | medieval | 765573 | 159600 | 4.80 |
| longbowman | medieval | 121420 | 44325 | 2.74 |
| friar | medieval | 23859 | 14520 | 1.64 |
| swivel_gun | gunpowder | 760643 | 42837 | 17.76 |
| corsair | gunpowder | 2533840 | 250350 | 10.12 |
| cuirassier | gunpowder | 1303467 | 170550 | 7.64 |
| fusilier | gunpowder | 587722 | 80025 | 7.34 |
| grenadier | gunpowder | 1022817 | 160300 | 6.38 |
| field_surgeon | gunpowder | 237470 | 74470 | 3.19 |
| gatling_gun | industrial | 358507 | 25875 | 13.86 |
| mortar_pit | industrial | 234714 | 23425 | 10.02 |
| harpoon_gunner | industrial | 960686 | 130500 | 7.36 |
| steam_golem | industrial | 855613 | 157200 | 5.44 |
| riveter | industrial | 1156831 | 227100 | 5.09 |
| carbineer | industrial | 410301 | 96525 | 4.25 |
| flare_spotter | industrial | 17946 | 10010 | 1.79 |
| rifleman | modern | 1361428 | 85350 | 15.95 |
| flak_gun | modern | 321129 | 24928 | 12.88 |
| mg_nest | modern | 266738 | 21834 | 12.22 |
| bazooka_trooper | modern | 1093447 | 119800 | 9.13 |
| radio_operator | modern | 191436 | 24750 | 7.73 |
| tankette | modern | 1021670 | 160800 | 6.35 |
| trench_raider | modern | 1137382 | 181800 | 6.26 |
| pulse_laser | future | 739299 | 46149 | 16.02 |
| rail_gunner | future | 5086348 | 370300 | 13.74 |
| pulse_trooper | future | 2004469 | 198900 | 10.08 |
| walker_mech | future | 3502601 | 393300 | 8.91 |
| photon_knight | future | 3573823 | 403250 | 8.86 |
| repair_drone | future | 0 | 51370 | 0.00 |



Bots: src/ai. 400 matches, 556 ms per match on average.
