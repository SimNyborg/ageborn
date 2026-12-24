# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T08:50:16.634Z in 281.6 s by `tools/formations`.

**Checks:** 4 pass, 1 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["shieldWall"] |
| ages | ["stone"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| breakerSeeds | 5 |
| forcedGroup | 3 |
| contentHash | 01fd449e |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | shieldWall: its value to hide_shield (stone, card row) | +2 to +8 points | 1.0 pts [-1.5, 3.5] |  |
| info | shieldWall: mean value over its 1 cards | reported, not gated | 1.0 points |  |
| info | shieldWall (stone): its value against pebbler (neutral) | reported, not gated | 7.2 points (on 76.8%, off 69.6%) |  |
| PASS | shieldWall (stone): atlatl_thrower (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.2 | value 0.0, cut 7.2 |  |
| PASS | shieldWall (stone): boulder_hurler (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.2 | value 0.0, cut 7.2 |  |
| PASS | shieldWall (stone): rockfall_shaman (call-in) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.2 | value 1.1, cut 6.1 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | hide_shield | stone | card row | 4000 | 1.0 pts [-1.5, 3.5] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | stone | pebbler | neutral | 76.8% | 69.6% | 7.2 | - | neutral |
| shieldWall | stone | atlatl_thrower | arcs | 23.9% | 23.9% | 0.0 | 7.2 | value ≤ 0 or cut ≥ 5 |
| shieldWall | stone | boulder_hurler | Shatter | 80.9% | 80.9% | 0.0 | 7.2 | value ≤ 0 or cut ≥ 5 |
| shieldWall | stone | rockfall_shaman | call-in | 68.8% | 67.7% | 1.1 | 6.1 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
