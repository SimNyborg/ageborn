# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:20:26.337Z in 183.7 s by `tools/balance`.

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
| contentHash | d20a3fe7 |
| variant | revert.shield_bearer |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, shield_bearer (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.1 pts [-2.1, 2.2]; live -4.3 pts [-6.4, -2.2]; drop − live 4.4 pts [1.4, 7.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shield_bearer | bronze | unit | common | hoplite | 2000 | 50.1% | 0.1 [-2.1, 2.2] | -4.3 [-6.4, -2.2] | 4.4 [1.4, 7.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17246 | 3.03 | 100 | 1.29 | 16% |
| tidal_wave | - | - | - | - | 7604 | 2.25 | 91 | 0.95 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13864193 | 2429800 | 5.71 |
| archer_tower | bronze | 1575755 | 300750 | 5.24 |
| war_chariot | bronze | 13223035 | 2965350 | 4.46 |
| hoplite | bronze | 6822809 | 1972950 | 3.46 |
| sun_mirror | bronze | 276642 | 83475 | 3.31 |
| shield_bearer | bronze | 5560325 | 1825600 | 3.05 |
| javelineer | bronze | 5051234 | 1905900 | 2.65 |
| standard_bearer | bronze | 142939 | 162140 | 0.88 |



Bots: src/ai. 4000 matches, 182 ms per match on average.
