# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:36:14.794Z in 180.6 s by `tools/balance`.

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
| contentHash | 8fd22de2 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, coal_miners (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -4.2 pts [-6.3, -2.1]; live -2.4 pts [-4.4, -0.3]; drop − live -1.8 pts [-4.7, 1.0] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| coal_miners | industrial | unit | common | riveter | 2000 | 45.8% | -4.2 [-6.3, -2.1] | -2.4 [-4.4, -0.3] | -1.8 [-4.7, 1.0] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8749 | 2.18 | 107 | 1.11 | 25% |
| iron_horse | - | - | - | - | 20489 | 3.36 | 143 | 1.86 | 12% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| harpoon_gunner | industrial | 21706305 | 2707000 | 8.02 |
| gatling_gun | industrial | 1704989 | 235350 | 7.24 |
| riveter | industrial | 11752226 | 1996350 | 5.89 |
| steam_golem | industrial | 16793257 | 3085950 | 5.44 |
| carbineer | industrial | 11728810 | 2879700 | 4.07 |
| mortar_pit | industrial | 278942 | 83125 | 3.36 |
| coal_miners | industrial | 7546608 | 3072200 | 2.46 |
| flare_spotter | industrial | 219937 | 102850 | 2.14 |



Bots: src/ai. 4000 matches, 179 ms per match on average.
