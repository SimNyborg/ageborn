# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:21:08.269Z in 143.1 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| contentHash | 01fd449e |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, thracian_raider (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.6 pts [-3.8, 0.7]; live -10.3 pts [-12.4, -8.2]; drop − live 8.7 pts [5.7, 11.7] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| thracian_raider | bronze | unit | common | hoplite | 2000 | 48.5% | -1.6 [-3.8, 0.7] | -10.3 [-12.4, -8.2] | 8.7 [5.7, 11.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 19471 | 2.82 | 123 | 1.60 | 10% |
| tidal_wave | - | - | - | - | 8195 | 2.05 | 96 | 0.99 | 24% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 10602404 | 2103000 | 5.04 |
| archer_tower | bronze | 1024676 | 248850 | 4.12 |
| war_chariot | bronze | 9612845 | 2355450 | 4.08 |
| hoplite | bronze | 5892644 | 1653300 | 3.56 |
| thracian_raider | bronze | 6183337 | 1851750 | 3.34 |
| sun_mirror | bronze | 196766 | 80850 | 2.43 |
| javelineer | bronze | 7563537 | 3442875 | 2.20 |
| standard_bearer | bronze | 100211 | 110550 | 0.91 |



Bots: src/ai. 4000 matches, 142 ms per match on average.
