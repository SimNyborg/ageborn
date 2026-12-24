# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T08:49:01.548Z in 188.5 s by `tools/balance`.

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
| contentHash | 01fd449e |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, ursa_paladin (medieval legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 25.8 pts [24.1, 27.6]; live 26.4 pts [24.6, 28.1]; drop − live -0.5 pts [-3.0, 1.9] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ursa_paladin | medieval | unit | legendary | friar | 2000 | 75.8% | 25.8 [24.1, 27.6] | 26.4 [24.6, 28.1] | -0.5 [-3.0, 1.9] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 5652 | 1.84 | 63 | 0.66 | 42% |
| knights_charge | - | - | - | - | 12479 | 3.09 | 79 | 1.03 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| ursa_paladin | medieval | 7118853 | 941850 | 7.56 |
| pikeman | medieval | 13628275 | 2138200 | 6.37 |
| crossbow_nest | medieval | 1315269 | 214350 | 6.14 |
| pitch_cauldron | medieval | 1238434 | 236600 | 5.23 |
| footman | medieval | 22070128 | 4309950 | 5.12 |
| destrier_knight | medieval | 9109034 | 2111550 | 4.31 |
| longbowman | medieval | 2650314 | 999900 | 2.65 |
| friar | medieval | 82647 | 57750 | 1.43 |



Bots: src/ai. 4000 matches, 187 ms per match on average.
