# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:26:44.766Z in 222.1 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["bolas_thrower"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8222bb3c |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, bolas_thrower (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 8.6 pts [6.6, 10.6]; live 6.1 pts [4.0, 8.2]; drop − live 2.5 pts [-0.3, 5.4] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bolas_thrower | stone | unit | common | pebbler | 2000 | 58.6% | 8.6 [6.6, 10.6] | 6.1 [4.0, 8.2] | 2.5 [-0.3, 5.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7441 | 2.21 | 84 | 0.87 | 29% |
| stampede | - | - | - | - | 16359 | 3.07 | 89 | 1.15 | 19% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12664794 | 2507300 | 5.05 |
| rock_tosser | stone | 1377147 | 301650 | 4.57 |
| tuskback | stone | 9793838 | 2941200 | 3.33 |
| bonker | stone | 12455075 | 4275700 | 2.91 |
| pebbler | stone | 2106088 | 811875 | 2.59 |
| angry_beehive | stone | 199176 | 78225 | 2.55 |
| bolas_thrower | stone | 622812 | 442575 | 1.41 |
| drum_shaman | stone | 120037 | 152790 | 0.79 |



Bots: src/ai. 4000 matches, 220 ms per match on average.
