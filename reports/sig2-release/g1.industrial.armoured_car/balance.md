# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T09:01:24.916Z in 199.3 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| contentHash | f3b63269 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, armoured_car (industrial epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 7.5 pts [5.4, 9.5]; live 5.2 pts [3.2, 7.3]; drop − live 2.2 pts [-0.7, 5.1] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| armoured_car | industrial | unit | epic | flare_spotter | 2000 | 57.5% | 7.5 [5.4, 9.5] | 5.2 [3.2, 7.3] | 2.2 [-0.7, 5.1] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 7560 | 2.09 | 93 | 0.96 | 27% |
| iron_horse | - | - | - | - | 17745 | 3.08 | 115 | 1.49 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2044117 | 240750 | 8.49 |
| armoured_car | industrial | 4598613 | 552800 | 8.32 |
| harpoon_gunner | industrial | 17993093 | 2382600 | 7.55 |
| steam_golem | industrial | 17090520 | 2305050 | 7.41 |
| riveter | industrial | 21903268 | 3793150 | 5.77 |
| carbineer | industrial | 10472282 | 2652750 | 3.95 |
| mortar_pit | industrial | 267999 | 85400 | 3.14 |
| flare_spotter | industrial | 85271 | 48840 | 1.75 |



Bots: src/ai. 4000 matches, 197 ms per match on average.
