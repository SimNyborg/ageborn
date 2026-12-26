# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-26T08:57:22.815Z in 340.7 s by `tools/formations`.

**Checks:** 2 pass, 2 fail, 0 skipped, 3 info.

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
| contentHash | 8fd22de2 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | wedge: its value to steam_golem (industrial, swap-out row vs steam_tractor), forced row (the card in threes) | +2 to +8 points | 0.1 pts [-0.1, 0.3] |  |
| info | wedge: its value to steam_golem (industrial, swap-out row vs steam_tractor), the bots' row | reported, not gated | 0.3 pts [-0.1, 0.7] | reported: this formation is judged by its forced row (PLAN-2 8.1 item 10) |
| info | wedge: mean value over its 1 cards | reported, not gated | 0.3 points |  |
| info | wedge (industrial): its value against riveter (neutral) | reported, not gated | 6.9 points (on 54.5%, off 47.6%) |  |
| FAIL | wedge (industrial): harpoon_gunner (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 6.9 | value 6.0, cut 1.0 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | steam_golem | industrial | swap-out (steam_tractor) | 4000 | 0.3 pts [-0.1, 0.7] | 0.1 pts [-0.1, 0.3] | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | industrial | riveter | neutral | 54.5% | 47.6% | 6.9 | - | neutral |
| wedge | industrial | harpoon_gunner | braced | 15.9% | 10.0% | 6.0 | 1.0 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
