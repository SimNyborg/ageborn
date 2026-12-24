# Lead a troop: the P0 go/no-go (queue item 28, 6.17)

Generated 2026-12-24T22:44:55.240Z in 11.1 s by `tools/lead`.

**Checks:** 24 pass, 1 fail, 0 skipped, 0 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | smoke |
| matches | 100 |
| formats | ["short","standard"] |
| tier | 7 |
| level | 7 |
| seed | 1 |
| rows | ["duels","bench"] |
| bots | none |
| tuning | {"ringMs":15000,"refillBp":5000,"startMinMs":3000,"strikeBp":15000,"strikeReloadMs":6000,"backBp":7000} |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Heavy vs Infantry (stone: tuskback vs bonker) with bonker led | ≥ 65 | 72.4 (plain 74.3) |  |
| PASS | Anti-heavy vs Heavy (stone: spear_hunter vs tuskback) with tuskback led | ≥ 60 | 79.4 (plain 83.7) |  |
| PASS | Infantry vs Anti-heavy (stone: bonker vs spear_hunter) with spear_hunter led | ≥ 60 | 66.8 (plain 72.4) |  |
| PASS | Heavy vs Infantry (bronze: war_chariot vs hoplite) with hoplite led | ≥ 65 | 73.5 (plain 76.9) |  |
| PASS | Anti-heavy vs Heavy (bronze: phalangite vs war_chariot) with war_chariot led | ≥ 60 | 81.4 (plain 82.5) |  |
| PASS | Infantry vs Anti-heavy (bronze: hoplite vs phalangite) with phalangite led | ≥ 60 | 63.9 (plain 70.6) |  |
| PASS | Heavy vs Infantry (medieval: destrier_knight vs footman) with footman led | ≥ 65 | 69.6 (plain 74.9) |  |
| PASS | Anti-heavy vs Heavy (medieval: pikeman vs destrier_knight) with destrier_knight led | ≥ 60 | 81.8 (plain 85.6) |  |
| PASS | Infantry vs Anti-heavy (medieval: footman vs pikeman) with pikeman led | ≥ 60 | 65.9 (plain 71.7) |  |
| FAIL | Heavy vs Infantry (gunpowder: cuirassier vs corsair) with corsair led | ≥ 65 | 53.3 (plain 69.1) |  |
| PASS | Anti-heavy vs Heavy (gunpowder: grenadier vs cuirassier) with cuirassier led | ≥ 60 | 81.4 (plain 86.8) |  |
| PASS | Infantry vs Anti-heavy (gunpowder: corsair vs grenadier) with grenadier led | ≥ 60 | 68.4 (plain 68.4) |  |
| PASS | Heavy vs Infantry (industrial: steam_golem vs riveter) with riveter led | ≥ 65 | 69.8 (plain 74.1) |  |
| PASS | Anti-heavy vs Heavy (industrial: harpoon_gunner vs steam_golem) with steam_golem led | ≥ 60 | 79.6 (plain 83.3) |  |
| PASS | Infantry vs Anti-heavy (industrial: riveter vs harpoon_gunner) with harpoon_gunner led | ≥ 60 | 81.1 (plain 81.7) |  |
| PASS | Heavy vs Infantry (modern: tankette vs trench_raider) with trench_raider led | ≥ 65 | 79.0 (plain 83.8) |  |
| PASS | Anti-heavy vs Heavy (modern: bazooka_trooper vs tankette) with tankette led | ≥ 60 | 81.6 (plain 82.2) |  |
| PASS | Infantry vs Anti-heavy (modern: trench_raider vs bazooka_trooper) with bazooka_trooper led | ≥ 60 | 81.3 (plain 81.4) |  |
| PASS | Heavy vs Infantry (future: walker_mech vs photon_knight) with photon_knight led | ≥ 65 | 79.0 (plain 84.2) |  |
| PASS | Anti-heavy vs Heavy (future: rail_gunner vs walker_mech) with walker_mech led | ≥ 60 | 86.4 (plain 87.7) |  |
| PASS | Infantry vs Anti-heavy (future: photon_knight vs rail_gunner) with rail_gunner led | ≥ 60 | 76.3 (plain 76.3) |  |
| PASS | Heavy vs Infantry (cosmic: hover_tank vs star_legionnaire) with star_legionnaire led | ≥ 65 | 82.7 (plain 85.4) |  |
| PASS | Anti-heavy vs Heavy (cosmic: graviton_halberdier vs hover_tank) with hover_tank led | ≥ 60 | 70.8 (plain 72.7) |  |
| PASS | Infantry vs Anti-heavy (cosmic: star_legionnaire vs graviton_halberdier) with graviton_halberdier led | ≥ 60 | 64.9 (plain 69.0) |  |
| PASS | B3: the stress Full War replayed, both sides leading all the time (median of 5) | ≤ 850 ms | 686 ms (without leading: 546 ms) |  |

## Notes

- Every match allows leading for both sides, so the tier VII bot leads too, except balanced.off (no leading at all) and the valuelead row's non-leading seat.
- Proxy rows play the same seeds on both sides against the same bot, so their differences are paired.

## Class triangle duels (L7, equal gold), the expected loser led

| Age | Pair | Cards | Counts | Plain | Loser led | Gate | Strikes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| stone | Heavy vs Infantry | tuskback vs bonker | 5 v 15 | 74.3 | 72.4 | ≥ 65 | 9 |
| stone | Anti-heavy vs Heavy | spear_hunter vs tuskback | 6 v 4 | 83.7 | 79.4 | ≥ 60 | 4 |
| stone | Infantry vs Anti-heavy | bonker vs spear_hunter | 14 v 7 | 72.4 | 66.8 | ≥ 60 | 8 |
| bronze | Heavy vs Infantry | war_chariot vs hoplite | 5 v 15 | 76.9 | 73.5 | ≥ 65 | 5 |
| bronze | Anti-heavy vs Heavy | phalangite vs war_chariot | 6 v 4 | 82.5 | 81.4 | ≥ 60 | 4 |
| bronze | Infantry vs Anti-heavy | hoplite vs phalangite | 14 v 7 | 70.6 | 63.9 | ≥ 60 | 8 |
| medieval | Heavy vs Infantry | destrier_knight vs footman | 5 v 15 | 74.9 | 69.6 | ≥ 65 | 9 |
| medieval | Anti-heavy vs Heavy | pikeman vs destrier_knight | 6 v 4 | 85.6 | 81.8 | ≥ 60 | 2 |
| medieval | Infantry vs Anti-heavy | footman vs pikeman | 14 v 7 | 71.7 | 65.9 | ≥ 60 | 7 |
| gunpowder | Heavy vs Infantry | cuirassier vs corsair | 5 v 15 | 69.1 | 53.3 | ≥ 65 | 10 |
| gunpowder | Anti-heavy vs Heavy | grenadier vs cuirassier | 6 v 4 | 86.8 | 81.4 | ≥ 60 | 2 |
| gunpowder | Infantry vs Anti-heavy | corsair vs grenadier | 14 v 7 | 68.4 | 68.4 | ≥ 60 | 0 |
| industrial | Heavy vs Infantry | steam_golem vs riveter | 5 v 15 | 74.1 | 69.8 | ≥ 65 | 7 |
| industrial | Anti-heavy vs Heavy | harpoon_gunner vs steam_golem | 6 v 4 | 83.3 | 79.6 | ≥ 60 | 2 |
| industrial | Infantry vs Anti-heavy | riveter vs harpoon_gunner | 14 v 7 | 81.7 | 81.1 | ≥ 60 | 5 |
| modern | Heavy vs Infantry | tankette vs trench_raider | 5 v 15 | 83.8 | 79.0 | ≥ 65 | 6 |
| modern | Anti-heavy vs Heavy | bazooka_trooper vs tankette | 6 v 4 | 82.2 | 81.6 | ≥ 60 | 4 |
| modern | Infantry vs Anti-heavy | trench_raider vs bazooka_trooper | 14 v 7 | 81.4 | 81.3 | ≥ 60 | 5 |
| future | Heavy vs Infantry | walker_mech vs photon_knight | 5 v 15 | 84.2 | 79.0 | ≥ 65 | 6 |
| future | Anti-heavy vs Heavy | rail_gunner vs walker_mech | 6 v 4 | 87.7 | 86.4 | ≥ 60 | 2 |
| future | Infantry vs Anti-heavy | photon_knight vs rail_gunner | 14 v 7 | 76.3 | 76.3 | ≥ 60 | 0 |
| cosmic | Heavy vs Infantry | hover_tank vs star_legionnaire | 5 v 15 | 85.4 | 82.7 | ≥ 65 | 6 |
| cosmic | Anti-heavy vs Heavy | graviton_halberdier vs hover_tank | 6 v 4 | 72.7 | 70.8 | ≥ 60 | 4 |
| cosmic | Infantry vs Anti-heavy | star_legionnaire vs graviton_halberdier | 14 v 7 | 69.0 | 64.9 | ≥ 60 | 7 |

Mean shift from leading the loser: -3.7 points.

## B3

The signatures bench's stress Full War (gold shower, both sides at the pop cap), replayed in this thread (median of 5): 686 ms for 20680 ticks with both sides leading all the time (`lead_spam`: 246 leads, 79 strikes), 546 ms for 20600 ticks without leading (`balanced`). Per 1,000 ticks: 33.2 ms against 26.5 ms.
