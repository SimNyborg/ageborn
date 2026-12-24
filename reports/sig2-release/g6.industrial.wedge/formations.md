# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-24T23:21:49.164Z in 172.1 s by `tools/formations`.

**Checks:** 2 pass, 1 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["wedge"] |
| ages | ["industrial"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| breakerSeeds | 5 |
| forcedGroup | 3 |
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | wedge: its value to steam_golem (industrial, swap-out row vs steam_tractor) | +2 to +8 points | -0.1 pts [-0.5, 0.4] |  |
| info | wedge: mean value over its 1 cards | reported, not gated | -0.1 points |  |
| info | wedge (industrial): its value against riveter (neutral) | reported, not gated | 21.4 points (on 57.6%, off 36.2%) |  |
| PASS | wedge (industrial): harpoon_gunner (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 21.4 | value 5.9, cut 15.4 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | steam_golem | industrial | swap-out (steam_tractor) | 4000 | -0.1 pts [-0.5, 0.4] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | industrial | riveter | neutral | 57.6% | 36.2% | 21.4 | - | neutral |
| wedge | industrial | harpoon_gunner | braced | 18.9% | 13.0% | 5.9 | 15.4 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
