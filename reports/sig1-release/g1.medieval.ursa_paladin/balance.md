# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T07:59:37.742Z in 155.2 s by `tools/balance`.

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
| contentHash | d20a3fe7 |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, ursa_paladin (medieval legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 26.6 pts [24.8, 28.4]; live 26.4 pts [24.6, 28.1]; drop − live 0.2 pts [-2.3, 2.7] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ursa_paladin | medieval | unit | legendary | friar | 2000 | 76.6% | 26.6 [24.8, 28.4] | 26.4 [24.6, 28.1] | 0.2 [-2.3, 2.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 5808 | 1.82 | 64 | 0.66 | 43% |
| knights_charge | - | - | - | - | 12609 | 3.08 | 79 | 1.03 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| ursa_paladin | medieval | 7024061 | 944300 | 7.44 |
| pikeman | medieval | 13779600 | 2188900 | 6.30 |
| crossbow_nest | medieval | 1361432 | 216450 | 6.29 |
| pitch_cauldron | medieval | 1290440 | 241850 | 5.34 |
| footman | medieval | 22550098 | 4382450 | 5.15 |
| destrier_knight | medieval | 9132293 | 2152200 | 4.24 |
| longbowman | medieval | 2627286 | 989925 | 2.65 |
| friar | medieval | 63637 | 45540 | 1.40 |



Bots: src/ai. 4000 matches, 154 ms per match on average.
