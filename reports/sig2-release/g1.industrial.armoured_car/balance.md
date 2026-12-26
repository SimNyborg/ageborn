# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:45:11.288Z in 170.4 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["armoured_car"] |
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
| PASS | Win-rate delta, armoured_car (industrial epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 7.5 pts [5.4, 9.6]; live 5.2 pts [3.2, 7.3]; drop − live 2.3 pts [-0.6, 5.1] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| armoured_car | industrial | unit | epic | flare_spotter | 2000 | 57.5% | 7.5 [5.4, 9.6] | 5.2 [3.2, 7.3] | 2.3 [-0.6, 5.1] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8042 | 2.06 | 92 | 0.95 | 29% |
| iron_horse | - | - | - | - | 18931 | 3.12 | 116 | 1.51 | 14% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| armoured_car | industrial | 4940346 | 634600 | 7.78 |
| harpoon_gunner | industrial | 19334913 | 2545100 | 7.60 |
| gatling_gun | industrial | 1587626 | 217350 | 7.30 |
| steam_golem | industrial | 13553187 | 2311800 | 5.86 |
| riveter | industrial | 20816268 | 3784400 | 5.50 |
| carbineer | industrial | 10859729 | 2758425 | 3.94 |
| mortar_pit | industrial | 310999 | 91350 | 3.40 |
| flare_spotter | industrial | 85377 | 44110 | 1.94 |



Bots: src/ai. 4000 matches, 169 ms per match on average.
