# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:33:13.294Z in 176.5 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["thracian_raider"] |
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
| FAIL | Win-rate delta, thracian_raider (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.3 pts [-5.5, -1.1]; live -10.3 pts [-12.4, -8.2]; drop − live 7.0 pts [3.9, 10.1] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| thracian_raider | bronze | unit | common | hoplite | 2000 | 46.7% | -3.3 [-5.5, -1.1] | -10.3 [-12.4, -8.2] | 7.0 [3.9, 10.1] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 19602 | 2.77 | 122 | 1.59 | 10% |
| tidal_wave | - | - | - | - | 8270 | 2.07 | 96 | 1.00 | 23% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 11003732 | 2202000 | 5.00 |
| archer_tower | bronze | 1035952 | 257100 | 4.03 |
| war_chariot | bronze | 9782414 | 2458800 | 3.98 |
| hoplite | bronze | 5556061 | 1555550 | 3.57 |
| thracian_raider | bronze | 6346898 | 1907050 | 3.33 |
| sun_mirror | bronze | 190333 | 80325 | 2.37 |
| javelineer | bronze | 7592184 | 3406425 | 2.23 |
| standard_bearer | bronze | 86667 | 112860 | 0.77 |



Bots: src/ai. 4000 matches, 175 ms per match on average.
