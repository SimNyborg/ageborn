# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:11:18.051Z in 182.6 s by `tools/balance`.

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
| contentHash | d20a3fe7 |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, bolas_thrower (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 7.1 pts [5.0, 9.1]; live 6.1 pts [4.0, 8.2]; drop − live 1.0 pts [-1.9, 3.9] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bolas_thrower | stone | unit | common | pebbler | 2000 | 57.0% | 7.1 [5.0, 9.1] | 6.1 [4.0, 8.2] | 1.0 [-1.9, 3.9] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7447 | 2.22 | 84 | 0.87 | 29% |
| stampede | - | - | - | - | 16745 | 3.09 | 89 | 1.15 | 19% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12578634 | 2562300 | 4.91 |
| rock_tosser | stone | 1392541 | 309600 | 4.50 |
| tuskback | stone | 9759935 | 2988300 | 3.27 |
| bonker | stone | 12712471 | 4386050 | 2.90 |
| pebbler | stone | 2099330 | 828150 | 2.53 |
| angry_beehive | stone | 232179 | 92225 | 2.52 |
| bolas_thrower | stone | 601426 | 435900 | 1.38 |
| drum_shaman | stone | 122823 | 160710 | 0.76 |



Bots: src/ai. 4000 matches, 181 ms per match on average.
