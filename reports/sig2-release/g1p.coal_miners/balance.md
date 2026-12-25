# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:28:32.105Z in 166.5 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["coal_miners"] |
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
| PASS | Win-rate delta, coal_miners (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.1 pts [-2.3, 2.1]; live -2.4 pts [-4.4, -0.3]; drop − live 2.3 pts [-0.6, 5.2] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| coal_miners | industrial | unit | common | riveter | 2000 | 49.9% | -0.1 [-2.3, 2.1] | -2.4 [-4.4, -0.3] | 2.3 [-0.6, 5.2] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8539 | 2.18 | 107 | 1.11 | 26% |
| iron_horse | - | - | - | - | 19788 | 3.33 | 143 | 1.86 | 12% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| harpoon_gunner | industrial | 20744958 | 2629600 | 7.89 |
| gatling_gun | industrial | 1932661 | 247800 | 7.80 |
| steam_golem | industrial | 19828883 | 3051900 | 6.50 |
| riveter | industrial | 11965285 | 1995900 | 5.99 |
| mortar_pit | industrial | 501943 | 99750 | 5.03 |
| carbineer | industrial | 11472359 | 2818575 | 4.07 |
| coal_miners | industrial | 7805035 | 3081300 | 2.53 |
| flare_spotter | industrial | 211088 | 103950 | 2.03 |



Bots: src/ai. 4000 matches, 165 ms per match on average.
