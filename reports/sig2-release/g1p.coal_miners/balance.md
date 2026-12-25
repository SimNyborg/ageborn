# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T09:08:10.919Z in 222.3 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["coal_miners"] |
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
| PASS | Win-rate delta, coal_miners (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.1 pts [-1.0, 3.3]; live -2.4 pts [-4.4, -0.3]; drop − live 3.5 pts [0.7, 6.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| coal_miners | industrial | unit | common | riveter | 2000 | 51.1% | 1.1 [-1.0, 3.3] | -2.4 [-4.4, -0.3] | 3.5 [0.7, 6.4] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8313 | 2.19 | 107 | 1.11 | 26% |
| iron_horse | - | - | - | - | 19401 | 3.31 | 144 | 1.87 | 12% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2223658 | 264750 | 8.40 |
| harpoon_gunner | industrial | 19737845 | 2534400 | 7.79 |
| steam_golem | industrial | 21739622 | 3002550 | 7.24 |
| riveter | industrial | 12161113 | 1993300 | 6.10 |
| mortar_pit | industrial | 482424 | 98175 | 4.91 |
| carbineer | industrial | 11300513 | 2781900 | 4.06 |
| coal_miners | industrial | 7965005 | 3100600 | 2.57 |
| flare_spotter | industrial | 207094 | 108570 | 1.91 |



Bots: src/ai. 4000 matches, 220 ms per match on average.
