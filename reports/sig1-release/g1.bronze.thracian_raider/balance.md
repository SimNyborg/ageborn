# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:51:52.287Z in 222.4 s by `tools/balance`.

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
| contentHash | 8222bb3c |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, thracian_raider (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.7 pts [-3.9, 0.6]; live -10.3 pts [-12.4, -8.2]; drop − live 8.6 pts [5.6, 11.7] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| thracian_raider | bronze | unit | common | hoplite | 2000 | 48.4% | -1.7 [-3.9, 0.6] | -10.3 [-12.4, -8.2] | 8.6 [5.6, 11.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 19506 | 2.82 | 123 | 1.60 | 10% |
| tidal_wave | - | - | - | - | 8194 | 2.05 | 96 | 1.00 | 24% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 10652244 | 2110300 | 5.05 |
| archer_tower | bronze | 1016997 | 247500 | 4.11 |
| war_chariot | bronze | 9609619 | 2365800 | 4.06 |
| hoplite | bronze | 5887540 | 1652500 | 3.56 |
| thracian_raider | bronze | 6171774 | 1854050 | 3.33 |
| sun_mirror | bronze | 200874 | 82250 | 2.44 |
| javelineer | bronze | 7573736 | 3444900 | 2.20 |
| standard_bearer | bronze | 99843 | 111100 | 0.90 |



Bots: src/ai. 4000 matches, 220 ms per match on average.
