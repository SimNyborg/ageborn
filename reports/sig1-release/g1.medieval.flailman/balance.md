# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:13:23.341Z in 213.1 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["flailman"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8222bb3c |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, flailman (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.8 pts [-0.3, 3.9]; live -9.6 pts [-11.7, -7.6]; drop − live 11.4 pts [8.5, 14.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| flailman | medieval | unit | common | footman | 2000 | 51.8% | 1.8 [-0.3, 3.9] | -9.6 [-11.7, -7.6] | 11.4 [8.5, 14.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7181 | 1.82 | 60 | 0.62 | 42% |
| knights_charge | - | - | - | - | 15144 | 3.20 | 73 | 0.95 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| crossbow_nest | medieval | 2054640 | 297450 | 6.91 |
| pikeman | medieval | 14801600 | 2311700 | 6.40 |
| flailman | medieval | 13885063 | 2861550 | 4.85 |
| destrier_knight | medieval | 13731421 | 2878350 | 4.77 |
| footman | medieval | 12891010 | 2702700 | 4.77 |
| pitch_cauldron | medieval | 405791 | 93975 | 4.32 |
| longbowman | medieval | 2763167 | 930225 | 2.97 |
| friar | medieval | 241954 | 176550 | 1.37 |



Bots: src/ai. 4000 matches, 211 ms per match on average.
