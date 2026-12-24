# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T22:50:05.222Z in 203.3 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["sapper"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 36bf1238 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, sapper (industrial epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.5 pts [-2.4, 1.5]; live -0.7 pts [-2.5, 1.2]; drop − live 0.2 pts [-2.6, 3.0] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sapper | industrial | unit | epic | flare_spotter | 2000 | 49.5% | -0.5 [-2.4, 1.5] | -0.7 [-2.5, 1.2] | 0.2 [-2.6, 3.0] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8132 | 2.15 | 83 | 0.86 | 29% |
| iron_horse | - | - | - | - | 17643 | 3.15 | 99 | 1.29 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2559471 | 289200 | 8.85 |
| harpoon_gunner | industrial | 19127519 | 2492800 | 7.67 |
| steam_golem | industrial | 20815466 | 2873100 | 7.24 |
| riveter | industrial | 28364337 | 4560650 | 6.22 |
| sapper | industrial | 182951 | 39800 | 4.60 |
| carbineer | industrial | 8522668 | 1950900 | 4.37 |
| mortar_pit | industrial | 247627 | 80850 | 3.06 |
| flare_spotter | industrial | 114999 | 60500 | 1.90 |



Bots: src/ai. 4000 matches, 201 ms per match on average.
