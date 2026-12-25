# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:36:11.107Z in 179.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["war_elephant"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | d20a3fe7 |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, war_elephant (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.1 pts [-3.1, 1.0]; live -1.6 pts [-3.6, 0.4]; drop − live 0.5 pts [-2.4, 3.5] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| war_elephant | bronze | unit | common | war_chariot | 2000 | 49.0% | -1.1 [-3.1, 1.0] | -1.6 [-3.6, 0.4] | 0.5 [-2.4, 3.5] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17638 | 2.99 | 99 | 1.29 | 16% |
| tidal_wave | - | - | - | - | 7893 | 2.20 | 88 | 0.92 | 28% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 14861706 | 2666600 | 5.57 |
| archer_tower | bronze | 1549041 | 298800 | 5.18 |
| war_chariot | bronze | 6330920 | 1505250 | 4.21 |
| hoplite | bronze | 12400178 | 3794000 | 3.27 |
| war_elephant | bronze | 4332763 | 1438950 | 3.01 |
| sun_mirror | bronze | 216619 | 79625 | 2.72 |
| javelineer | bronze | 4949138 | 1909350 | 2.59 |
| standard_bearer | bronze | 162087 | 159390 | 1.02 |



Bots: src/ai. 4000 matches, 177 ms per match on average.
