# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:02:03.449Z in 130.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["hide_shield"] |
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
| PASS | Win-rate delta, hide_shield (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.9 pts [-1.2, 3.1]; live 6.9 pts [4.7, 9.0]; drop − live -5.9 pts [-8.9, -2.9] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hide_shield | stone | unit | common | bonker | 2000 | 51.0% | 0.9 [-1.2, 3.1] | 6.9 [4.7, 9.0] | -5.9 [-8.9, -2.9] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7721 | 2.22 | 89 | 0.92 | 27% |
| stampede | - | - | - | - | 18290 | 3.13 | 98 | 1.28 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 11882308 | 2416000 | 4.92 |
| rock_tosser | stone | 1311421 | 292350 | 4.49 |
| tuskback | stone | 11359631 | 3113250 | 3.65 |
| bonker | stone | 6917430 | 2294250 | 3.02 |
| pebbler | stone | 4532058 | 1819050 | 2.49 |
| hide_shield | stone | 4178411 | 1769200 | 2.36 |
| angry_beehive | stone | 172110 | 77350 | 2.23 |
| drum_shaman | stone | 100724 | 128700 | 0.78 |



Bots: src/ai. 4000 matches, 129 ms per match on average.
