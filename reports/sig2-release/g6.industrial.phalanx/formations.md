# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-26T15:42:14.065Z in 371.6 s by `tools/formations`.

**Checks:** 3 pass, 3 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["phalanx"] |
| ages | ["industrial"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| breakerSeeds | 5 |
| forcedGroup | 3 |
| contentHash | 30643b66 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | phalanx: its value to steam_driller (industrial, card row), forced row (the card in threes behind 2 × iron_mantlet) | +2 to +8 points | 0.9 pts [-0.1, 1.8] |  |
| info | phalanx: its value to steam_driller (industrial, card row), the bots' row | reported, not gated | 0.0 pts [0.0, 0.0] | not exercised: on and off identical in every seed; the phalanx never formed in this row (formation on) |
| info | phalanx: mean value over its 1 cards | reported, not gated | 0.0 points |  |
| info | phalanx (industrial): its value against steam_golem (neutral) | reported, not gated | 1.8 points (on 74.3%, off 72.5%) |  |
| FAIL | phalanx (industrial): alpine_climber (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 1.8 | value 2.8, cut -1.0 |  |
| FAIL | phalanx (industrial): steam_tractor (a shove) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 1.8 | value 1.9, cut -0.1 |  |
| PASS | phalanx (industrial): trench_mortar (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 1.8 | value 0.0, cut 1.8 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | steam_driller | industrial | card row | 4000 | 0.0 pts [0.0, 0.0] (not exercised) | 0.9 pts [-0.1, 1.8] | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | industrial | steam_golem | neutral | 74.3% | 72.5% | 1.8 | - | neutral |
| phalanx | industrial | alpine_climber | a leaper | 32.4% | 29.6% | 2.8 | -1.0 | value ≤ 0 or cut ≥ 5 |
| phalanx | industrial | steam_tractor | a shove | 83.5% | 81.6% | 1.9 | -0.1 | value ≤ 0 or cut ≥ 5 |
| phalanx | industrial | trench_mortar | arcs | 0.0% | 0.0% | 0.0 | 1.8 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
