# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:38:55.405Z in 219.7 s by `tools/balance`.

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
| contentHash | 05253a87 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, steam_driller (industrial rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.2 pts [-1.8, 2.3]; live -1.1 pts [-3.1, 0.9]; drop − live 1.4 pts [-1.5, 4.3] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_driller | industrial | unit | rare | harpoon_gunner | 2000 | 50.3% | 0.2 [-1.8, 2.3] | -1.1 [-3.1, 0.9] | 1.4 [-1.5, 4.3] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8334 | 2.08 | 89 | 0.93 | 29% |
| iron_horse | - | - | - | - | 19247 | 3.18 | 113 | 1.47 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2357436 | 278100 | 8.48 |
| harpoon_gunner | industrial | 10065683 | 1266000 | 7.95 |
| steam_driller | industrial | 8475090 | 1140400 | 7.43 |
| steam_golem | industrial | 21220348 | 2987250 | 7.10 |
| riveter | industrial | 22602341 | 3918650 | 5.77 |
| carbineer | industrial | 11094220 | 2684550 | 4.13 |
| mortar_pit | industrial | 298541 | 80325 | 3.72 |
| flare_spotter | industrial | 228871 | 110000 | 2.08 |



Bots: src/ai. 4000 matches, 218 ms per match on average.
