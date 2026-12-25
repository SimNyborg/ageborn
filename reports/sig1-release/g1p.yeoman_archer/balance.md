# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:26:25.891Z in 165.9 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["yeoman_archer"] |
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
| PASS | Win-rate delta, yeoman_archer (medieval rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.3 pts [0.1, 4.6]; live 1.8 pts [-0.3, 3.8]; drop − live 0.6 pts [-2.4, 3.6] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| yeoman_archer | medieval | unit | rare | longbowman | 2000 | 52.4% | 2.3 [0.1, 4.6] | 1.8 [-0.3, 3.8] | 0.6 [-2.4, 3.6] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 6868 | 1.85 | 65 | 0.67 | 39% |
| knights_charge | - | - | - | - | 15125 | 2.83 | 89 | 1.16 | 21% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 15861077 | 2430600 | 6.53 |
| crossbow_nest | medieval | 1801895 | 280500 | 6.42 |
| destrier_knight | medieval | 13106886 | 2643150 | 4.96 |
| footman | medieval | 20440579 | 4378600 | 4.67 |
| yeoman_archer | medieval | 4355658 | 1070925 | 4.07 |
| pitch_cauldron | medieval | 295842 | 73150 | 4.04 |
| longbowman | medieval | 1043685 | 417825 | 2.50 |
| friar | medieval | 168521 | 128150 | 1.32 |



Bots: src/ai. 4000 matches, 164 ms per match on average.
