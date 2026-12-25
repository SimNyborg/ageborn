# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:30:55.141Z in 49.6 s by `tools/balance`.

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
| variant | revert.tuskback |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 400 |  |
| FAIL | Full War median length | 15:00 ± 45 s (A18.12) | 12:47 |  |
| FAIL | Full War matches between 12:00 and 17:00 | ≥ 80% | 45.5% |  |
| PASS | Full War Final Bell rate | ≤ 5% (A18.12) | 4.0% |  |
| PASS | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 |  |
| info | Full War contact between the turret covers | reported, not gated | 68.2% | share of seconds with a contact point (A17.14, reported) |
| PASS | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:12 |  |
| FAIL | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:53 |  |
| PASS | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:53 |  |
| FAIL | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:14 |  |
| PASS | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:14 |  |
| FAIL | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:19 |  |
| PASS | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:19 |  |
| FAIL | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:20 |  |
| PASS | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:20 |  |
| FAIL | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:20 |  |
| PASS | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:20 |  |
| PASS | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 18.7 s |  |
| PASS | Full War: research share of gold | 15-25% (A18.12) | 17.7% |  |
| info | Full War: research items per side (median) | reported, not gated | 8.0 | reported |
| FAIL | Full War first-mover advantage (side 0 score) | 47-53% | 54.3% [49.4, 59.1] |  |
| info | Full War turret share of kills | reported, not gated | 6.4% | reported only (A16.5) |
| PASS | Full War: power share of gold | 8-16% (A2.9.12) | 14.3% |  |
| FAIL | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 17.2% |  |
| PASS | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 33.3% |  |
| PASS | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 350 (max 450) |  |
| FAIL | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.05) |  |
| PASS | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 76.6% |  |
| PASS | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 68.2% |  |
| FAIL | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 |  |
| info | Full War: casts per side per match (median) | reported, not gated | 11.0 | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| info | Damage per gold per card | reported, not gated | 47 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): bonker.

## Balanced mirror



| Format | Matches | Median | P10 | P90 | In 80% band (A18.3.4) | Final Bell | Evolves (median) | Stays per position (median) | Lead at 3rd evolve | Research share | Research items | Side 0 score | Turret kill share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 400 | 12:47 | 5:15 | 16:33 | 45.5% | 4.0% | 1:12 / 3:07 / 5:21 / 7:42 / 10:05 / 12:34 | 1:12 / 1:53 / 2:14 / 2:19 / 2:20 / 2:20 | 18.7 s | 17.7% | 8.0 | 54.3% [49.4, 59.1] | 6.4% |

## Powers in the mirror (A2.9.12)



| Format | Casts per side per match | Casts per stay (median / mean) | Stays with a cast | Stays with a Field cast | Gold share | Kill share | Army share per cast (p50) | Largest cast p99 (max) | Value per gold (median) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| full | 11.0 | 1.0 / 2.05 | 76.6% | 68.2% | 14.3% | 17.2% | 33% (n 682) | 350 (450) | 0.97 |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bonker | stone | unit | common | (baseline) | 0 | - | - | control |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 386 | 1.90 | 62 | 0.64 | 42% |
| chariot_rush | - | - | - | - | 988 | 3.00 | 96 | 1.25 | 16% |
| drone_swarm | - | - | - | - | 1686 | 2.48 | 54 | 0.70 | 51% |
| gun_line | - | - | - | - | 437 | 2.34 | 86 | 0.90 | 36% |
| iron_horse | - | - | - | - | 1040 | 3.62 | 114 | 1.48 | 17% |
| knights_charge | - | - | - | - | 935 | 3.08 | 79 | 1.03 | 27% |
| orbital_lance | - | - | - | - | 870 | 2.80 | 139 | 1.45 | 22% |
| paratroopers | - | - | - | - | 780 | 0.00 | 0 | 0.00 | 100% |
| rockslide | - | - | - | - | 102 | 1.75 | 78 | 0.81 | 27% |
| smoke_screen | - | - | - | - | 245 | 0.00 | 0 | 0.00 | 100% |
| stampede | - | - | - | - | 345 | 2.75 | 96 | 1.25 | 8% |
| strafing_run | - | - | - | - | 706 | 2.49 | 71 | 0.92 | 44% |
| tidal_wave | - | - | - | - | 351 | 2.25 | 80 | 0.83 | 33% |
| volley_fire | - | - | - | - | 554 | 2.60 | 100 | 1.03 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 347803 | 54400 | 6.39 |
| rock_tosser | stone | 4836 | 900 | 5.37 |
| pebbler | stone | 329065 | 106500 | 3.09 |
| bonker | stone | 426664 | 158700 | 2.69 |
| tuskback | stone | 183905 | 69900 | 2.63 |
| drum_shaman | stone | 1071 | 2420 | 0.44 |
| angry_beehive | stone | 72 | 175 | 0.41 |
| phalangite | bronze | 674602 | 101400 | 6.65 |
| war_chariot | bronze | 809774 | 127950 | 6.33 |
| archer_tower | bronze | 113496 | 19863 | 5.71 |
| hoplite | bronze | 1138898 | 212450 | 5.36 |
| sun_mirror | bronze | 18014 | 4125 | 4.37 |
| javelineer | bronze | 253801 | 86100 | 2.95 |
| standard_bearer | bronze | 17508 | 9790 | 1.79 |
| crossbow_nest | medieval | 206797 | 24369 | 8.49 |
| pikeman | medieval | 899419 | 133600 | 6.73 |
| pitch_cauldron | medieval | 131319 | 19843 | 6.62 |
| footman | medieval | 1753463 | 286300 | 6.12 |
| destrier_knight | medieval | 728160 | 153450 | 4.75 |
| longbowman | medieval | 124037 | 45525 | 2.72 |
| friar | medieval | 39196 | 18370 | 2.13 |
| swivel_gun | gunpowder | 757435 | 39069 | 19.39 |
| corsair | gunpowder | 2617637 | 254050 | 10.30 |
| cuirassier | gunpowder | 1326713 | 172650 | 7.68 |
| fusilier | gunpowder | 598645 | 79875 | 7.49 |
| grenadier | gunpowder | 1000285 | 155000 | 6.45 |
| field_surgeon | gunpowder | 218906 | 67760 | 3.23 |
| gatling_gun | industrial | 317675 | 22350 | 14.21 |
| mortar_pit | industrial | 206027 | 22550 | 9.14 |
| harpoon_gunner | industrial | 950370 | 128900 | 7.37 |
| steam_golem | industrial | 806129 | 147000 | 5.48 |
| riveter | industrial | 1024056 | 212400 | 4.82 |
| carbineer | industrial | 362840 | 88050 | 4.12 |
| flare_spotter | industrial | 20400 | 11550 | 1.77 |
| rifleman | modern | 1129961 | 75900 | 14.89 |
| flak_gun | modern | 323884 | 23877 | 13.56 |
| mg_nest | modern | 210548 | 17799 | 11.83 |
| bazooka_trooper | modern | 902724 | 103200 | 8.75 |
| radio_operator | modern | 157913 | 23540 | 6.71 |
| tankette | modern | 830179 | 130350 | 6.37 |
| trench_raider | modern | 931046 | 150200 | 6.20 |
| pulse_laser | future | 557041 | 39129 | 14.24 |
| rail_gunner | future | 4392395 | 312500 | 14.06 |
| pulse_trooper | future | 1688001 | 172350 | 9.79 |
| photon_knight | future | 3092600 | 345850 | 8.94 |
| walker_mech | future | 2829155 | 323550 | 8.74 |
| repair_drone | future | 0 | 49170 | 0.00 |



Bots: src/ai. 400 matches, 488 ms per match on average.
