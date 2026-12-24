# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:10:24.019Z in 177.7 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["ursa_paladin"] |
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
| PASS | Win-rate delta, ursa_paladin (medieval legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 25.7 pts [23.9, 27.6]; live 26.4 pts [24.6, 28.1]; drop − live -0.6 pts [-3.1, 1.9] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ursa_paladin | medieval | unit | legendary | friar | 2000 | 75.8% | 25.7 [23.9, 27.6] | 26.4 [24.6, 28.1] | -0.6 [-3.1, 1.9] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 5633 | 1.83 | 62 | 0.65 | 43% |
| knights_charge | - | - | - | - | 12569 | 3.09 | 80 | 1.03 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| ursa_paladin | medieval | 7042979 | 927850 | 7.59 |
| pikeman | medieval | 13720013 | 2157400 | 6.36 |
| crossbow_nest | medieval | 1320207 | 214650 | 6.15 |
| pitch_cauldron | medieval | 1211215 | 235025 | 5.15 |
| footman | medieval | 22292178 | 4353400 | 5.12 |
| destrier_knight | medieval | 9139650 | 2134650 | 4.28 |
| longbowman | medieval | 2620914 | 992100 | 2.64 |
| friar | medieval | 75568 | 57970 | 1.30 |



Bots: src/ai. 4000 matches, 176 ms per match on average.
