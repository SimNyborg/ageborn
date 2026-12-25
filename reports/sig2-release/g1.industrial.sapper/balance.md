# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:26:01.556Z in 187.2 s by `tools/balance`.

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
| contentHash | 05253a87 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, sapper (industrial epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.6 pts [-3.6, 0.4]; live -0.2 pts [-2.1, 1.8]; drop − live -1.4 pts [-4.2, 1.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sapper | industrial | unit | epic | flare_spotter | 2000 | 48.4% | -1.6 [-3.6, 0.4] | -0.2 [-2.1, 1.8] | -1.4 [-4.2, 1.4] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8325 | 2.08 | 89 | 0.93 | 28% |
| iron_horse | - | - | - | - | 19536 | 3.13 | 114 | 1.48 | 14% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2246682 | 283950 | 7.91 |
| harpoon_gunner | industrial | 19095186 | 2468600 | 7.74 |
| steam_golem | industrial | 18952364 | 2905050 | 6.52 |
| riveter | industrial | 22011704 | 3884850 | 5.67 |
| sapper | industrial | 288126 | 55400 | 5.20 |
| carbineer | industrial | 10565865 | 2750550 | 3.84 |
| mortar_pit | industrial | 248394 | 80325 | 3.09 |
| flare_spotter | industrial | 128107 | 61160 | 2.09 |



Bots: src/ai. 4000 matches, 186 ms per match on average.
