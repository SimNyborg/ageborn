# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:03:26.350Z in 133.1 s by `tools/formations`.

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
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | shieldWall: its value to hide_shield (stone, card row) | +2 to +8 points | 0.8 pts [-1.6, 3.2] |  |
| info | shieldWall: mean value over its 1 cards | reported, not gated | 0.8 points |  |
| info | shieldWall (stone): its value against pebbler (neutral) | reported, not gated | 5.4 points (on 73.6%, off 68.2%) |  |
| PASS | shieldWall (stone): atlatl_thrower (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 5.4 | value 0.0, cut 5.4 |  |
| PASS | shieldWall (stone): boulder_hurler (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 5.4 | value 0.0, cut 5.4 |  |
| PASS | shieldWall (stone): rockfall_shaman (call-in) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 5.4 | value 0.1, cut 5.3 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | hide_shield | stone | card row | 4000 | 0.8 pts [-1.6, 3.2] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | stone | pebbler | neutral | 73.6% | 68.2% | 5.4 | - | neutral |
| shieldWall | stone | atlatl_thrower | arcs | 41.1% | 41.1% | 0.0 | 5.4 | value ≤ 0 or cut ≥ 5 |
| shieldWall | stone | boulder_hurler | Shatter | 79.3% | 79.3% | 0.0 | 5.4 | value ≤ 0 or cut ≥ 5 |
| shieldWall | stone | rockfall_shaman | call-in | 71.6% | 71.4% | 0.1 | 5.3 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
