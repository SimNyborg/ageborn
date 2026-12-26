# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T13:50:40.721Z in 910.8 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| workers | 3 |
| ciBound | 3 |
| contentHash | 05253a87+hb-d1rows |
| variant | holdback.powder_monkey+dispatch_rider |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, dispatch_rider (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.7 pts [-5.9, -1.6]; live -1.4 pts [-3.6, 0.8]; drop − live -2.4 pts [-5.3, 0.6] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dispatch_rider | industrial | unit | common | riveter | 2000 | 46.3% | -3.7 [-5.9, -1.6] | -1.4 [-3.6, 0.8] | -2.4 [-5.3, 0.6] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8467 | 2.13 | 91 | 0.94 | 28% |
| iron_horse | - | - | - | - | 18147 | 2.98 | 110 | 1.43 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2212660 | 272400 | 8.12 |
| dispatch_rider | industrial | 15359056 | 2026850 | 7.58 |
| harpoon_gunner | industrial | 18828064 | 2500100 | 7.53 |
| riveter | industrial | 13298529 | 1922150 | 6.92 |
| steam_golem | industrial | 18476192 | 2904600 | 6.36 |
| carbineer | industrial | 9500069 | 2539950 | 3.74 |
| mortar_pit | industrial | 250423 | 87325 | 2.87 |
| flare_spotter | industrial | 213968 | 117810 | 1.82 |



Bots: src/ai. 4000 matches, 673 ms per match on average.
