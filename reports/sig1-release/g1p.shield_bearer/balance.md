# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:11:40.825Z in 193.8 s by `tools/balance`.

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
| variant | revert.shield_bearer |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, shield_bearer (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.5 pts [-4.6, -0.4]; live -4.3 pts [-6.4, -2.2]; drop − live 1.8 pts [-1.1, 4.7] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shield_bearer | bronze | unit | common | hoplite | 2000 | 47.5% | -2.5 [-4.6, -0.4] | -4.3 [-6.4, -2.2] | 1.8 [-1.1, 4.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17426 | 2.99 | 101 | 1.32 | 16% |
| tidal_wave | - | - | - | - | 7620 | 2.22 | 88 | 0.92 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13245097 | 2343100 | 5.65 |
| archer_tower | bronze | 1439798 | 290100 | 4.96 |
| war_chariot | bronze | 12699117 | 2859450 | 4.44 |
| hoplite | bronze | 7104644 | 2002150 | 3.55 |
| shield_bearer | bronze | 5502421 | 1786450 | 3.08 |
| sun_mirror | bronze | 236176 | 77350 | 3.05 |
| javelineer | bronze | 5259980 | 2026125 | 2.60 |
| standard_bearer | bronze | 135823 | 152020 | 0.89 |



Bots: src/ai. 4000 matches, 192 ms per match on average.
