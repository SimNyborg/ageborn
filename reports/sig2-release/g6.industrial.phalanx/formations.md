# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-24T23:16:59.828Z in 288.3 s by `tools/formations`.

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
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | phalanx: its value to steam_driller (industrial, card row), forced row (the card in threes) | +2 to +8 points | 0.0 pts [0.0, 0.0] | not exercised in threes either: on and off identical in every seed |
| info | phalanx: its value to steam_driller (industrial, card row), the bots' row | reported, not gated | 0.0 pts [0.0, 0.0] | not exercised: on and off identical in every seed |
| info | phalanx: mean value over its 1 cards | reported, not gated | 0.0 points |  |
| info | phalanx (industrial): its value against steam_golem (neutral) | reported, not gated | 0.0 points (on 78.6%, off 78.6%) |  |
| FAIL | phalanx (industrial): alpine_climber (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 4.4, cut -4.4 |  |
| FAIL | phalanx (industrial): steam_tractor (a shove) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 1.9, cut -1.9 |  |
| PASS | phalanx (industrial): trench_mortar (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | steam_driller | industrial | card row | 4000 | 0.0 pts [0.0, 0.0] (not exercised) | 0.0 pts [0.0, 0.0] (not exercised) | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | industrial | steam_golem | neutral | 78.6% | 78.6% | 0.0 | - | neutral |
| phalanx | industrial | alpine_climber | a leaper | 50.1% | 45.7% | 4.4 | -4.4 | value ≤ 0 or cut ≥ 5 |
| phalanx | industrial | steam_tractor | a shove | 89.4% | 87.5% | 1.9 | -1.9 | value ≤ 0 or cut ≥ 5 |
| phalanx | industrial | trench_mortar | arcs | 0.0% | 0.0% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
