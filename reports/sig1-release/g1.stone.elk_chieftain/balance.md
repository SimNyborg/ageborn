# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:14:41.770Z in 130.4 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["elk_chieftain"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 01fd449e |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, elk_chieftain (stone legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.6 pts [-3.7, 0.6]; live 9.5 pts [7.4, 11.6]; drop − live -11.1 pts [-14.1, -8.0] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| elk_chieftain | stone | unit | legendary | drum_shaman | 2000 | 48.4% | -1.6 [-3.7, 0.6] | 9.5 [7.4, 11.6] | -11.1 [-14.1, -8.0] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 8080 | 2.16 | 92 | 0.95 | 28% |
| stampede | - | - | - | - | 18413 | 3.14 | 103 | 1.33 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| rock_tosser | stone | 910422 | 199800 | 4.56 |
| spear_hunter | stone | 11500805 | 2605300 | 4.41 |
| tuskback | stone | 7691387 | 2514300 | 3.06 |
| angry_beehive | stone | 743920 | 244475 | 3.04 |
| bonker | stone | 9296722 | 3730100 | 2.49 |
| pebbler | stone | 3966948 | 1720125 | 2.31 |
| elk_chieftain | stone | 2345573 | 1171800 | 2.00 |
| drum_shaman | stone | 56094 | 98340 | 0.57 |



Bots: src/ai. 4000 matches, 129 ms per match on average.
