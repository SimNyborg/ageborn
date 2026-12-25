# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T13:12:09.298Z in 190.7 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["dispatch_rider"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 05253a87 |
| variant | holdback.powder_monkey+dispatch_rider |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, dispatch_rider (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 12.6 pts [10.5, 14.8]; live -1.4 pts [-3.6, 0.8]; drop − live 14.0 pts [10.9, 17.1] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dispatch_rider | industrial | unit | common | riveter | 2000 | 62.6% | 12.6 [10.5, 14.8] | -1.4 [-3.6, 0.8] | 14.0 [10.9, 17.1] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 7699 | 2.18 | 101 | 1.05 | 22% |
| iron_horse | - | - | - | - | 17238 | 2.94 | 134 | 1.74 | 10% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| dispatch_rider | industrial | 16967191 | 1534500 | 11.06 |
| gatling_gun | industrial | 1803242 | 233850 | 7.71 |
| harpoon_gunner | industrial | 13676720 | 1880900 | 7.27 |
| riveter | industrial | 10785305 | 1660600 | 6.49 |
| steam_golem | industrial | 13090793 | 2037750 | 6.42 |
| carbineer | industrial | 14300624 | 3987675 | 3.59 |
| mortar_pit | industrial | 168546 | 67725 | 2.49 |
| flare_spotter | industrial | 177126 | 114840 | 1.54 |



Bots: src/ai. 4000 matches, 189 ms per match on average.
