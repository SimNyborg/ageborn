# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:58:55.644Z in 211.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["belly_bowman"] |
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
| PASS | Win-rate delta, belly_bowman (bronze rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.1 pts [-1.0, 3.2]; live 1.5 pts [-0.5, 3.6]; drop − live -0.5 pts [-3.4, 2.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| belly_bowman | bronze | unit | rare | phalangite | 2000 | 51.1% | 1.1 [-1.0, 3.2] | 1.5 [-0.5, 3.6] | -0.5 [-3.4, 2.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 16231 | 3.04 | 89 | 1.16 | 20% |
| tidal_wave | - | - | - | - | 7566 | 2.26 | 91 | 0.94 | 28% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| belly_bowman | bronze | 9277932 | 1546000 | 6.00 |
| phalangite | bronze | 7710157 | 1337800 | 5.76 |
| archer_tower | bronze | 1586060 | 286650 | 5.53 |
| war_chariot | bronze | 11661035 | 2990700 | 3.90 |
| sun_mirror | bronze | 313318 | 94500 | 3.32 |
| hoplite | bronze | 13562255 | 4174100 | 3.25 |
| javelineer | bronze | 3420786 | 1389000 | 2.46 |
| standard_bearer | bronze | 145608 | 172810 | 0.84 |



Bots: src/ai. 4000 matches, 209 ms per match on average.
