# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:42:15.954Z in 174.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["steam_driller"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8fd22de2 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, steam_driller (industrial rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.1 pts [-4.1, -0.2]; live -1.1 pts [-3.1, 0.9]; drop − live -1.0 pts [-3.8, 1.8] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_driller | industrial | unit | rare | harpoon_gunner | 2000 | 47.9% | -2.1 [-4.1, -0.2] | -1.1 [-3.1, 0.9] | -1.0 [-3.8, 1.8] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8635 | 2.08 | 91 | 0.94 | 28% |
| iron_horse | - | - | - | - | 19809 | 3.22 | 112 | 1.46 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| harpoon_gunner | industrial | 10437701 | 1285400 | 8.12 |
| gatling_gun | industrial | 2066025 | 265350 | 7.79 |
| steam_driller | industrial | 8951285 | 1189400 | 7.53 |
| steam_golem | industrial | 18963424 | 3018900 | 6.28 |
| riveter | industrial | 22220168 | 3929150 | 5.66 |
| carbineer | industrial | 11357005 | 2746800 | 4.13 |
| mortar_pit | industrial | 286232 | 87850 | 3.26 |
| flare_spotter | industrial | 243801 | 109120 | 2.23 |



Bots: src/ai. 4000 matches, 172 ms per match on average.
