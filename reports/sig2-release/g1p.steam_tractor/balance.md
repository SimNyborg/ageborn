# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:46:16.289Z in 167.6 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["steam_tractor"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8fd22de2 |
| variant | revert.steam_tractor |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, steam_tractor (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.7 pts [-0.3, 3.8]; live 1.7 pts [-0.3, 3.8]; drop − live 0.0 pts [-2.8, 2.8] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_tractor | industrial | unit | common | steam_golem | 2000 | 51.8% | 1.7 [-0.3, 3.8] | 1.7 [-0.3, 3.8] | 0.0 [-2.8, 2.8] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8796 | 2.11 | 91 | 0.95 | 27% |
| iron_horse | - | - | - | - | 20153 | 3.16 | 115 | 1.50 | 13% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| harpoon_gunner | industrial | 19210706 | 2518000 | 7.63 |
| gatling_gun | industrial | 1910506 | 265050 | 7.21 |
| riveter | industrial | 23060622 | 3931300 | 5.87 |
| steam_golem | industrial | 8223053 | 1449300 | 5.67 |
| steam_tractor | industrial | 6615049 | 1425750 | 4.64 |
| carbineer | industrial | 10878203 | 2823675 | 3.85 |
| mortar_pit | industrial | 265750 | 84700 | 3.14 |
| flare_spotter | industrial | 223653 | 112420 | 1.99 |



Bots: src/ai. 4000 matches, 166 ms per match on average.
