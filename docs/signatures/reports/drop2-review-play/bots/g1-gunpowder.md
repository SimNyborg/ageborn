# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2027-01-02T00:04:28.086Z in 710.7 s by `tools/balance`.

**Checks:** 2 pass, 5 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["fusilier","cuirassier","grenadier","bronze_cannon","highlander","voltigeurs","dragoon","wall_gunner","grand_marshal"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | a6c6e5b2 |
| cardFormat | w1.gunpowder |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 12000 |  |
| FAIL | Win-rate delta, bronze_cannon (gunpowder epic unit) | 95% CI within ±3 points | -12.3 pts [-14.2, -10.4] |  |
| FAIL | Win-rate delta, highlander (gunpowder common unit) | 95% CI within ±3 points | 2.5 pts [0.4, 4.6] | CI too wide for 1000 pairs; run more matches |
| FAIL | Win-rate delta, voltigeurs (gunpowder common unit) | 95% CI within ±3 points | -2.5 pts [-4.7, -0.3] | CI too wide for 1000 pairs; run more matches |
| PASS | Win-rate delta, dragoon (gunpowder common unit) | 95% CI within ±3 points | -0.8 pts [-2.9, 1.4] |  |
| FAIL | Win-rate delta, wall_gunner (gunpowder rare unit) | 95% CI within ±3 points | 11.3 pts [9.3, 13.3] |  |
| FAIL | Win-rate delta, grand_marshal (gunpowder legendary unit) | 95% CI within ±3 points | -3.3 pts [-5.5, -1.1] |  |
| info | Damage per gold per card | reported, not gated | 12 cards, see table |  |

## Notes

- Baseline cards (the control, measured by the Balanced mirror): fusilier, cuirassier, grenadier.

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| fusilier | gunpowder | unit | common | (baseline) | 0 | - | - | 0.00 | control |
| cuirassier | gunpowder | unit | common | (baseline) | 0 | - | - | 0.00 | control |
| grenadier | gunpowder | unit | rare | (baseline) | 0 | - | - | 0.00 | control |
| bronze_cannon | gunpowder | unit | epic | field_surgeon | 2000 | 37.7% | -12.3 [-14.2, -10.4] | 0.00 | fail |
| highlander | gunpowder | unit | common | corsair | 2000 | 52.5% | 2.5 [0.4, 4.6] | 0.00 | fail |
| voltigeurs | gunpowder | unit | common | fusilier | 2000 | 47.5% | -2.5 [-4.7, -0.3] | 0.00 | fail |
| dragoon | gunpowder | unit | common | cuirassier | 2000 | 49.3% | -0.8 [-2.9, 1.4] | 0.00 | pass |
| wall_gunner | gunpowder | unit | rare | grenadier | 2000 | 61.3% | 11.3 [9.3, 13.3] | 0.00 | fail |
| grand_marshal | gunpowder | unit | legendary | field_surgeon | 2000 | 46.7% | -3.3 [-5.5, -1.1] | 0.00 | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 25184 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 49013 | 2.50 | 103 | 1.07 | 24% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 25625423 | 2157300 | 11.88 |
| cuirassier | gunpowder | 119652724 | 14187450 | 8.43 |
| corsair | gunpowder | 157421154 | 20923700 | 7.52 |
| grand_marshal | gunpowder | 8602133 | 1193500 | 7.21 |
| fusilier | gunpowder | 61302765 | 8750325 | 7.01 |
| highlander | gunpowder | 9096439 | 1385800 | 6.56 |
| grenadier | gunpowder | 74636301 | 11980500 | 6.23 |
| dragoon | gunpowder | 7933132 | 1342500 | 5.91 |
| wall_gunner | gunpowder | 589465 | 191700 | 3.07 |
| field_surgeon | gunpowder | 13257247 | 4741550 | 2.80 |
| bronze_cannon | gunpowder | 181287 | 69000 | 2.63 |
| voltigeurs | gunpowder | 3014428 | 1561275 | 1.93 |



Bots: src/ai. 12000 matches, 235 ms per match on average.
