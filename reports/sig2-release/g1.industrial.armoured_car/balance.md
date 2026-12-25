# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:42:36.772Z in 212.1 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["armoured_car"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 05253a87 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, armoured_car (industrial epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 8.4 pts [6.3, 10.4]; live 5.2 pts [3.2, 7.3]; drop − live 3.1 pts [0.3, 6.0] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| armoured_car | industrial | unit | epic | flare_spotter | 2000 | 58.4% | 8.4 [6.3, 10.4] | 5.2 [3.2, 7.3] | 3.1 [0.3, 6.0] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 7784 | 2.05 | 91 | 0.94 | 29% |
| iron_horse | - | - | - | - | 18146 | 3.07 | 114 | 1.49 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| armoured_car | industrial | 4915295 | 583600 | 8.42 |
| gatling_gun | industrial | 1812191 | 220050 | 8.24 |
| harpoon_gunner | industrial | 18897582 | 2472000 | 7.64 |
| steam_golem | industrial | 15572402 | 2330250 | 6.68 |
| riveter | industrial | 21185833 | 3776250 | 5.61 |
| carbineer | industrial | 10514472 | 2674800 | 3.93 |
| mortar_pit | industrial | 277835 | 85225 | 3.26 |
| flare_spotter | industrial | 90365 | 46640 | 1.94 |



Bots: src/ai. 4000 matches, 210 ms per match on average.
