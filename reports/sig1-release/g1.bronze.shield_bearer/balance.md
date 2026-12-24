# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:19:00.678Z in 126.6 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["shield_bearer"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 01fd449e |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, shield_bearer (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.7 pts [-4.9, -0.6]; live -4.3 pts [-6.4, -2.2]; drop − live 1.6 pts [-1.4, 4.5] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shield_bearer | bronze | unit | common | hoplite | 2000 | 47.3% | -2.7 [-4.9, -0.6] | -4.3 [-6.4, -2.2] | 1.6 [-1.4, 4.5] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17295 | 3.07 | 99 | 1.29 | 16% |
| tidal_wave | - | - | - | - | 7562 | 2.25 | 90 | 0.94 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 12676403 | 2243100 | 5.65 |
| archer_tower | bronze | 1482022 | 283950 | 5.22 |
| war_chariot | bronze | 12775844 | 2872950 | 4.45 |
| hoplite | bronze | 8008324 | 2158000 | 3.71 |
| shield_bearer | bronze | 5882890 | 1883500 | 3.12 |
| sun_mirror | bronze | 232726 | 78750 | 2.96 |
| javelineer | bronze | 5052243 | 1958550 | 2.58 |
| standard_bearer | bronze | 109843 | 133980 | 0.82 |



Bots: src/ai. 4000 matches, 125 ms per match on average.
