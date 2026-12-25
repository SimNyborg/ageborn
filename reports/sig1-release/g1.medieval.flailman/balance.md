# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:02:14.233Z in 162.2 s by `tools/balance`.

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
| contentHash | d20a3fe7 |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, flailman (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.1 pts [-2.0, 2.2]; live -9.6 pts [-11.7, -7.6]; drop − live 9.7 pts [6.8, 12.6] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| flailman | medieval | unit | common | footman | 2000 | 50.1% | 0.1 [-2.0, 2.2] | -9.6 [-11.7, -7.6] | 9.7 [6.8, 12.6] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7239 | 1.84 | 61 | 0.63 | 42% |
| knights_charge | - | - | - | - | 14927 | 3.19 | 72 | 0.93 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| crossbow_nest | medieval | 2091310 | 300000 | 6.97 |
| pikeman | medieval | 15078776 | 2342000 | 6.44 |
| destrier_knight | medieval | 13998210 | 2899950 | 4.83 |
| footman | medieval | 12914242 | 2721350 | 4.75 |
| flailman | medieval | 13346540 | 2828300 | 4.72 |
| pitch_cauldron | medieval | 365746 | 86800 | 4.21 |
| longbowman | medieval | 2752449 | 907125 | 3.03 |
| friar | medieval | 146381 | 109450 | 1.34 |



Bots: src/ai. 4000 matches, 161 ms per match on average.
