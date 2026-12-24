# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T22:49:57.439Z in 149.7 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["mammoth_matriarch"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 36bf1238 |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, mammoth_matriarch (stone legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 45.2 pts [44.3, 46.2]; live 44.5 pts [43.5, 45.5]; drop − live 0.8 pts [0.1, 1.4] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mammoth_matriarch | stone | unit | legendary | drum_shaman | 2000 | 95.2% | 45.2 [44.3, 46.2] | 44.5 [43.5, 45.5] | 0.8 [0.1, 1.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 4686 | 2.12 | 83 | 0.86 | 32% |
| stampede | - | - | - | - | 11371 | 2.83 | 98 | 1.27 | 18% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| mammoth_matriarch | stone | 10094009 | 792750 | 12.73 |
| rock_tosser | stone | 933060 | 178650 | 5.22 |
| spear_hunter | stone | 7292783 | 1764300 | 4.13 |
| angry_beehive | stone | 673189 | 185500 | 3.63 |
| tuskback | stone | 5929323 | 1908750 | 3.11 |
| bonker | stone | 8112800 | 3107400 | 2.61 |
| pebbler | stone | 3380933 | 1540500 | 2.19 |
| drum_shaman | stone | 21128 | 47190 | 0.45 |



Bots: src/ai. 4000 matches, 148 ms per match on average.
