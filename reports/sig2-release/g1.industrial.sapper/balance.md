# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:33:17.506Z in 181.1 s by `tools/balance`.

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
| contentHash | 8fd22de2 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, sapper (industrial epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.0 pts [-2.9, 0.9]; live -0.2 pts [-2.1, 1.8]; drop − live -0.9 pts [-3.6, 1.9] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sapper | industrial | unit | epic | flare_spotter | 2000 | 49.0% | -1.0 [-2.9, 0.9] | -0.2 [-2.1, 1.8] | -0.9 [-3.6, 1.9] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8637 | 2.04 | 89 | 0.93 | 29% |
| iron_horse | - | - | - | - | 20183 | 3.17 | 114 | 1.48 | 14% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| harpoon_gunner | industrial | 19935061 | 2548800 | 7.82 |
| gatling_gun | industrial | 1874120 | 263700 | 7.11 |
| riveter | industrial | 21686287 | 3889250 | 5.58 |
| steam_golem | industrial | 16352007 | 2962950 | 5.52 |
| sapper | industrial | 247243 | 50800 | 4.87 |
| carbineer | industrial | 10978357 | 2838750 | 3.87 |
| mortar_pit | industrial | 296499 | 85050 | 3.49 |
| flare_spotter | industrial | 111251 | 52470 | 2.12 |



Bots: src/ai. 4000 matches, 179 ms per match on average.
