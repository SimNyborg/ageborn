# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T16:14:18.680Z in 249.5 s by `tools/balance`.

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
| contentHash | 8222bb3c |
| variant | revert.shield_bearer |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, shield_bearer (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.7 pts [-4.8, -0.6]; live -4.3 pts [-6.4, -2.2]; drop − live 1.6 pts [-1.3, 4.5] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shield_bearer | bronze | unit | common | hoplite | 2000 | 47.3% | -2.7 [-4.8, -0.6] | -4.3 [-6.4, -2.2] | 1.6 [-1.3, 4.5] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17401 | 2.99 | 101 | 1.32 | 16% |
| tidal_wave | - | - | - | - | 7594 | 2.23 | 89 | 0.93 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13293847 | 2339200 | 5.68 |
| archer_tower | bronze | 1435934 | 288900 | 4.97 |
| war_chariot | bronze | 12711313 | 2866950 | 4.43 |
| hoplite | bronze | 7064836 | 1993450 | 3.54 |
| sun_mirror | bronze | 239022 | 76825 | 3.11 |
| shield_bearer | bronze | 5495824 | 1785300 | 3.08 |
| javelineer | bronze | 5261362 | 2019750 | 2.60 |
| standard_bearer | bronze | 138928 | 153010 | 0.91 |



Bots: src/ai. 4000 matches, 247 ms per match on average.
