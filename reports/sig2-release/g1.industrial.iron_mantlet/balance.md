# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:36:19.890Z in 181.2 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["iron_mantlet"] |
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
| FAIL | Win-rate delta, iron_mantlet (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -7.3 pts [-9.4, -5.2]; live 3.0 pts [1.0, 5.1]; drop − live -10.3 pts [-13.2, -7.5] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| iron_mantlet | industrial | unit | common | riveter | 2000 | 42.7% | -7.3 [-9.4, -5.2] | 3.0 [1.0, 5.1] | -10.3 [-13.2, -7.5] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8407 | 2.18 | 90 | 0.93 | 27% |
| iron_horse | - | - | - | - | 18940 | 3.22 | 103 | 1.34 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| harpoon_gunner | industrial | 20241416 | 2440300 | 8.29 |
| gatling_gun | industrial | 2055226 | 256800 | 8.00 |
| riveter | industrial | 16240462 | 2272250 | 7.15 |
| steam_golem | industrial | 19532637 | 3059100 | 6.39 |
| mortar_pit | industrial | 454418 | 94500 | 4.81 |
| carbineer | industrial | 9836607 | 2292975 | 4.29 |
| iron_mantlet | industrial | 8345925 | 1975300 | 4.23 |
| flare_spotter | industrial | 228160 | 101640 | 2.24 |



Bots: src/ai. 4000 matches, 179 ms per match on average.
