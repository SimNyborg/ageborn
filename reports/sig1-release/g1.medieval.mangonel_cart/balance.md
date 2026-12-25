# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:14:06.342Z in 194.2 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["mangonel_cart"] |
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
| PASS | Win-rate delta, mangonel_cart (medieval epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.1 pts [-2.1, 2.0]; live -0.0 pts [-2.0, 2.0]; drop − live -0.1 pts [-2.9, 2.8] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mangonel_cart | medieval | unit | epic | friar | 2000 | 49.9% | -0.1 [-2.1, 2.0] | -0.0 [-2.0, 2.0] | -0.1 [-2.9, 2.8] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7555 | 1.82 | 61 | 0.63 | 42% |
| knights_charge | - | - | - | - | 15308 | 3.11 | 69 | 0.90 | 30% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 17639460 | 2635300 | 6.69 |
| crossbow_nest | medieval | 1810734 | 285300 | 6.35 |
| footman | medieval | 25364037 | 5383700 | 4.71 |
| destrier_knight | medieval | 14421939 | 3183600 | 4.53 |
| pitch_cauldron | medieval | 431885 | 101675 | 4.25 |
| longbowman | medieval | 2444309 | 882225 | 2.77 |
| mangonel_cart | medieval | 105539 | 44600 | 2.37 |
| friar | medieval | 59183 | 45540 | 1.30 |



Bots: src/ai. 4000 matches, 192 ms per match on average.
