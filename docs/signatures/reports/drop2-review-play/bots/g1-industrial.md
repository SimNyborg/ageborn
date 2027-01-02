# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2027-01-02T00:16:20.701Z in 645.8 s by `tools/balance`.

**Checks:** 2 pass, 4 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["riveter","carbineer","steam_golem","sapper","iron_mantlet","steam_tractor","steam_driller","armoured_car"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | a6c6e5b2 |
| cardFormat | w1.industrial |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 10000 |  |
| FAIL | Win-rate delta, sapper (industrial epic unit) | 95% CI within ±3 points | -2.4 pts [-4.3, -0.4] | CI too wide for 1000 pairs; run more matches |
| FAIL | Win-rate delta, iron_mantlet (industrial common unit) | 95% CI within ±3 points | 1.1 pts [-1.0, 3.3] | CI too wide for 1000 pairs; run more matches |
| FAIL | Win-rate delta, steam_tractor (industrial common unit) | 95% CI within ±3 points | 4.6 pts [2.6, 6.7] |  |
| PASS | Win-rate delta, steam_driller (industrial rare unit) | 95% CI within ±3 points | -0.8 pts [-2.7, 1.2] |  |
| FAIL | Win-rate delta, armoured_car (industrial epic unit) | 95% CI within ±3 points | 7.8 pts [5.7, 9.9] |  |
| info | Damage per gold per card | reported, not gated | 12 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): riveter, carbineer, steam_golem.

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| riveter | industrial | unit | common | (baseline) | 0 | - | - | 0.00 | control |
| carbineer | industrial | unit | common | (baseline) | 0 | - | - | 0.00 | control |
| steam_golem | industrial | unit | common | (baseline) | 0 | - | - | 0.00 | control |
| sapper | industrial | unit | epic | flare_spotter | 2000 | 47.6% | -2.4 [-4.3, -0.4] | 0.00 | fail |
| iron_mantlet | industrial | unit | common | riveter | 2000 | 51.1% | 1.1 [-1.0, 3.3] | 0.00 | fail |
| steam_tractor | industrial | unit | common | steam_golem | 2000 | 54.6% | 4.6 [2.6, 6.7] | 0.00 | fail |
| steam_driller | industrial | unit | rare | harpoon_gunner | 2000 | 49.2% | -0.8 [-2.7, 1.2] | 0.00 | pass |
| armoured_car | industrial | unit | epic | flare_spotter | 2000 | 57.8% | 7.8 [5.7, 9.9] | 0.00 | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 42505 | 2.09 | 90 | 0.94 | 28% |
| iron_horse | - | - | - | - | 97713 | 3.19 | 112 | 1.45 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| armoured_car | industrial | 5072728 | 647600 | 7.83 |
| harpoon_gunner | industrial | 87571513 | 11200300 | 7.82 |
| gatling_gun | industrial | 9400162 | 1244550 | 7.55 |
| steam_driller | industrial | 8849660 | 1186100 | 7.46 |
| steam_golem | industrial | 76534681 | 12615900 | 6.07 |
| riveter | industrial | 104049697 | 17894300 | 5.81 |
| steam_tractor | industrial | 7653024 | 1460400 | 5.24 |
| iron_mantlet | industrial | 9845853 | 2035900 | 4.84 |
| sapper | industrial | 506563 | 111800 | 4.53 |
| mortar_pit | industrial | 1886377 | 447475 | 4.22 |
| carbineer | industrial | 53688442 | 13302525 | 4.04 |
| flare_spotter | industrial | 838647 | 421190 | 1.99 |



Bots: src/ai. 10000 matches, 257 ms per match on average.
