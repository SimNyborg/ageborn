# Signature gates, drop 1 (DESIGN A18.17.14), signatures drop 1

Generated 2026-12-24T19:04:30.739Z in 4.3 s by `tools/gates`.

**Checks:** 4 pass, 8 fail, 1 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| signatures | 1 |
| contentHash | 8222bb3c |
| scenarios | true |
| reportsDir | /tmp/claude-0/s/448263306536/scratchpad/wt-sig-gates/reports/rel2/reports/sig1-release |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| FAIL | G1 Per-card rows | win-rate delta of 0, or of the card's live row (paired): the estimate within ±6 at smoke (±3 at release) and its 95% CI within twice that; one-age window, tier V Balanced, L7; a new card against 0 | 20 pass, 2 fail, 1 pending, 10 reported |  |
| FAIL | G1P G1's probes | an unchanged card in a changed baseline card's slot: drop − live with its estimate within the bound and its 95% CI within twice the bound (A18.17.14's G1 note and judging rule) | 2 pass, 3 fail, 0 pending, 0 reported |  |
| FAIL | G2 Named counter | ≥ 60 in the drop's matrix, or the scenario passes (raiders: the raider scenario only; breakers of Cover and the testudo: G6's cut) | 160 of 162 pass, 1 not judged |  |
| FAIL | G3 Two answers | two same-age answers ≥ 55, one costing no more | 48 of 61 pass |  |
| FAIL | G4 Distinctness | no same-age fighting pair with profile r ≥ 0.92 | 29 of 393 pairs at r ≥ 0.92 |  |
| PASS | SIG Signatures per age | one per card, distinct, ≥ 20 families per age | 3 pass, 0 fail, 0 pending, 0 reported |  |
| FAIL | G5 Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | 20 pass, 4 fail, 0 pending, 18 reported |  |
| PASS | LEG The Legion's duels | item 45 5.6: vs Ranged ≥ 65, Heavy vs it ≥ 65, Hoplite vs it 40-60 | 9 pass, 0 fail, 0 pending, 0 reported |  |
| FAIL | G6 Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | 30 pass, 17 fail, 0 pending, 16 reported |  |
| FAIL | G7 Unchanged rows | A18.12 and A2.14 rows on drop content | 221 pass, 8 fail, 0 pending, 120 reported |  |
| PASS | G8 Item 13 | mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65; Heavy share reported | 19 pass, 0 fail, 0 pending, 4 reported |  |
| PASS | G9 Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | 3 pass, 0 fail, 0 pending, 3 reported |  |
| SKIP | G10 Readability | captures of every tell (SIG-VIEW) and the owner's video check | 0 pass, 0 fail, 1 pending, 0 reported |  |
| info | WP War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | 0 pass, 0 fail, 0 pending, 6 reported |  |
| info | RAID New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | 0 pass, 0 fail, 0 pending, 6 reported |  |
| info | AI AI rows (strength) | the AI track's rows on drop content (reported) | 0 pass, 0 fail, 0 pending, 0 reported |  |

## The gate table



| Gate | Row | Target | Value | Verdict | Content | Date | Source | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Win-rate delta, minotaur (bronze epic unit) [w1.bronze] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.0 pts [-1.0, 3.0]; live -0.1 pts [-2.2, 1.9]; drop − live 1.1 pts [-1.7, 4.0] | PASS | 8222bb3c | 2026-12-24 16:06 | g1.bronze.minotaur/balance.json | passes against 0 |
| G1 | Win-rate delta, aulos_piper (bronze rare unit) [w1.bronze] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.6 pts [-1.1, 0.0]; live 0.3 pts [-0.3, 0.9]; drop − live -0.9 pts [-1.7, -0.0] | PASS | 8222bb3c | 2026-12-24 16:02 | g1.bronze.aulos_piper/balance.json | passes against 0 |
| G1 | Win-rate delta, belly_bowman (bronze rare unit) [w1.bronze] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.1 pts [-1.0, 3.2]; live 1.5 pts [-0.5, 3.6]; drop − live -0.5 pts [-3.4, 2.4] | PASS | 8222bb3c | 2026-12-24 15:58 | g1.bronze.belly_bowman/balance.json | passes against 0 |
| G1 | Win-rate delta, war_elephant (bronze common unit) [w1.bronze] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.3 pts [-4.4, -0.1]; live -1.6 pts [-3.6, 0.4]; drop − live -0.7 pts [-3.5, 2.2] | PASS | 8222bb3c | 2026-12-24 15:55 | g1.bronze.war_elephant/balance.json | passes against 0 |
| G1 | Win-rate delta, thracian_raider (bronze common unit) [w1.bronze] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.7 pts [-3.9, 0.6]; live -10.3 pts [-12.4, -8.2]; drop − live 8.6 pts [5.6, 11.7] | PASS | 8222bb3c | 2026-12-24 15:51 | g1.bronze.thracian_raider/balance.json | passes against 0 |
| G1 | Win-rate delta, shield_bearer (bronze common unit) [w1.bronze] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.9 pts [-5.1, -0.8]; live -4.3 pts [-6.4, -2.2]; drop − live 1.4 pts [-1.6, 4.4] | PASS | 8222bb3c | 2026-12-24 15:48 | g1.bronze.shield_bearer/balance.json | passes against 0 |
| G1 | Win-rate delta, scorpion (bronze epic unit) [w1.bronze] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.9 pts [-1.1, 2.9]; live 0.9 pts [-1.1, 3.0]; drop − live 0.0 pts [-2.8, 2.8] | PASS | 8222bb3c | 2026-12-24 15:45 | g1.bronze.scorpion/balance.json | passes against 0 |
| G1 | Win-rate delta, elk_chieftain (stone legendary unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.3 pts [-1.9, 2.4]; live 9.5 pts [7.4, 11.6]; drop − live -9.2 pts [-12.3, -6.2] | PASS | 8222bb3c | 2026-12-24 15:41 | g1.stone.elk_chieftain/balance.json | passes against 0 |
| G1 | Win-rate delta, beast_caller (stone epic unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.0 pts [-0.8, 0.9]; live 0.4 pts [-0.2, 1.1]; drop − live -0.4 pts [-1.5, 0.7] | PASS | 8222bb3c | 2026-12-24 15:38 | g1.stone.beast_caller/balance.json | passes against 0 |
| G1 | Win-rate delta, boulder_hurler (stone rare unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.3 pts [0.3, 4.3]; live -0.1 pts [-2.1, 1.9]; drop − live 2.4 pts [-0.3, 5.1] | PASS | 8222bb3c | 2026-12-24 15:34 | g1.stone.boulder_hurler/balance.json | passes against 0 |
| G1 | Win-rate delta, woolly_rhino (stone common unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.0 pts [-4.1, 0.1]; live 1.6 pts [-0.5, 3.7]; drop − live -3.6 pts [-6.5, -0.7] | PASS | 8222bb3c | 2026-12-24 15:30 | g1.stone.woolly_rhino/balance.json | passes against 0 |
| G1 | Win-rate delta, mangonel_cart (medieval epic unit) [w1.medieval] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.6 pts [-2.6, 1.4]; live -0.0 pts [-2.0, 2.0]; drop − live -0.6 pts [-3.4, 2.2] | PASS | 8222bb3c | 2026-12-24 15:26 | g1.medieval.mangonel_cart/balance.json | passes against 0 |
| G1 | Win-rate delta, bolas_thrower (stone common unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 8.6 pts [6.6, 10.6]; live 6.1 pts [4.0, 8.2]; drop − live 2.5 pts [-0.3, 5.4] | PASS | 8222bb3c | 2026-12-24 15:26 | g1.stone.bolas_thrower/balance.json | passes against its live row |
| G1 | Win-rate delta, kennel_master (medieval rare unit) [w1.medieval] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.7 pts [-0.3, 3.7]; live -2.1 pts [-4.1, -0.0]; drop − live 3.8 pts [0.9, 6.6] | PASS | 8222bb3c | 2026-12-24 15:23 | g1.medieval.kennel_master/balance.json | passes against 0 |
| G1 | Win-rate delta, torch_runner (stone common unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.5 pts [-0.6, 3.7]; live 14.5 pts [12.4, 16.7]; drop − live -13.0 pts [-16.0, -10.0] | PASS | 8222bb3c | 2026-12-24 15:23 | g1.stone.torch_runner/balance.json | passes against 0 |
| G1 | Win-rate delta, crossbowman (medieval common unit) [w1.medieval] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.0 pts [-4.2, 0.2]; live -0.4 pts [-2.5, 1.7]; drop − live -1.6 pts [-4.6, 1.5] | PASS | 8222bb3c | 2026-12-24 15:20 | g1.medieval.crossbowman/balance.json | passes against 0 |
| G1 | Win-rate delta, hide_shield (stone common unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.4 pts [-1.7, 2.6]; live 6.9 pts [4.7, 9.0]; drop − live -6.4 pts [-9.4, -3.4] | PASS | 8222bb3c | 2026-12-24 15:19 | g1.stone.hide_shield/balance.json | passes against 0 |
| G1 | Win-rate delta, brigand (medieval common unit) [w1.medieval] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -9.3 pts [-11.4, -7.2]; live -0.6 pts [-2.7, 1.6]; drop − live -8.8 pts [-11.8, -5.7] | FAIL | 8222bb3c | 2026-12-24 15:16 | g1.medieval.brigand/balance.json |  |
| G1 | Win-rate delta, hunting_wolves (stone common unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 23.4 pts [21.4, 25.3]; live -11.0 pts [-13.0, -8.9]; drop − live 34.3 pts [31.5, 37.2] | FAIL | 8222bb3c | 2026-12-24 15:15 | g1.stone.hunting_wolves/balance.json |  |
| G1 | Win-rate delta, flailman (medieval common unit) [w1.medieval] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.8 pts [-0.3, 3.9]; live -9.6 pts [-11.7, -7.6]; drop − live 11.4 pts [8.5, 14.4] | PASS | 8222bb3c | 2026-12-24 15:13 | g1.medieval.flailman/balance.json | passes against 0 |
| G1 | Win-rate delta, sabertooth (stone epic unit) [w1.stone] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.7 pts [-1.2, 2.6]; live -0.6 pts [-2.6, 1.4]; drop − live 1.3 pts [-1.5, 4.2] | PASS | 8222bb3c | 2026-12-24 15:11 | g1.stone.sabertooth/balance.json | passes against 0 |
| G1 | Win-rate delta, ursa_paladin (medieval legendary unit) [w1.medieval] | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 25.7 pts [23.9, 27.6]; live 26.4 pts [24.6, 28.1]; drop − live -0.6 pts [-3.1, 1.9] | PASS | 8222bb3c | 2026-12-24 15:10 | g1.medieval.ursa_paladin/balance.json | passes against its live row |
| G1 | Win-rate delta, bonker (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14): G1's probe pelt_rager reads it (G1P) |
| G1 | Win-rate delta, tuskback (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, spear_hunter (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, hoplite (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14): G1's probe shield_bearer reads it (G1P) |
| G1 | Win-rate delta, war_chariot (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, phalangite (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, legion (bronze, new) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | 8222bb3c | 2026-12-24 19:04 | static | not measured yet |
| G1 | Win-rate delta, footman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14): G1's probe squire_pair reads it (G1P) |
| G1 | Win-rate delta, longbowman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14): G1's probe yeoman_archer reads it (G1P) |
| G1 | Win-rate delta, destrier_knight (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14): G1's probe greatsword_knight reads it (G1P) |
| G1 | Win-rate delta, pikeman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | 8222bb3c | 2026-12-24 19:04 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1P | pelt_rager for bonker [w1.stone] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop 8.5 pts [6.4, 10.5]; live 1.9 pts [-0.2, 4.0]; drop − live 6.6 pts [3.7, 9.5] | FAIL | 8222bb3c | 2026-12-24 16:10 | g1p.pelt_rager/balance.json | release size, 2000 matches a row |
| G1P | today's shield_bearer on the drop's content for hoplite [w1.bronze] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop -2.7 pts [-4.8, -0.6]; live -4.3 pts [-6.4, -2.2]; drop − live 1.6 pts [-1.3, 4.5] | PASS | 8222bb3c | 2026-12-24 16:14 | g1p.shield_bearer/balance.json | release size, 2000 matches a row |
| G1P | squire_pair for footman [w1.medieval] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop -12.2 pts [-14.2, -10.2]; live -8.7 pts [-10.8, -6.5]; drop − live -3.5 pts [-6.4, -0.7] | FAIL | 8222bb3c | 2026-12-24 15:30 | g1p.squire_pair/balance.json | release size, 2000 matches a row |
| G1P | yeoman_archer for longbowman [w1.medieval] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop 5.9 pts [3.7, 8.1]; live 1.8 pts [-0.3, 3.8]; drop − live 4.1 pts [1.1, 7.1] | FAIL | 8222bb3c | 2026-12-24 15:33 | g1p.yeoman_archer/balance.json | release size, 2000 matches a row |
| G1P | greatsword_knight for destrier_knight [w1.medieval] | drop − live: estimate within ±3 and its 95% CI within ±6 (paired seeds) | drop 2.9 pts [0.9, 5.0]; live 3.1 pts [1.1, 5.1]; drop − live -0.1 pts [-3.0, 2.7] | PASS | 8222bb3c | 2026-12-24 15:36 | g1p.greatsword_knight/balance.json | release size, 2000 matches a row |
| G2 | Named counters (all pairs) | ≥ 60.0% in the matrix, or the scenario passes | 160 of 162 pass, 1 not judged | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G2 | spear_hunter vs mammoth_matriarch (riders) | ≥ 60.0% | matrix 27.7% | FAIL | 8222bb3c | 2026-12-24 19:04 | static | below 60 in the matrix; no scenario fits this family |
| G2 | boulder_hurler vs mammoth_matriarch (riders) | ≥ 60.0% | matrix 44.9%; scenario front: 38.2% | FAIL | 8222bb3c | 2026-12-24 19:04 | static | scenario front: 38.2% (counter scores ≥ 60.0%); 7 × boulder_hurler vs 2 × mammoth_matriarch, both behind a front of 2 × bonker, both on Charge |
| G2 | greatsword_knight vs war_hound (leap) | ≥ 60.0% | matrix - | SKIPPED | 8222bb3c | 2026-12-24 19:04 | static | hidden card: no matrix row (its summoner is judged) |
| G3 | Two answers (all cards) | 2 same-age answers ≥ 55.0%, one costing no more | 48 of 61 pass | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | bonker (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 90.4% (350 g), woolly_rhino 83.8% (150 g), cave_bear 80.2% (200 g), tuskback 77.5% (150 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | mammoth_matriarch (stone, 350 g) | 2 answers, one ≤ its cost | no answer ≥ 55 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | hunting_wolves (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 86.3% (350 g), cave_bear 73.8% (200 g), tuskback 68.2% (150 g), woolly_rhino 65.7% (150 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | torch_runner (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 86.8% (350 g), cave_bear 81.9% (200 g), atlatl_thrower 74.2% (75 g), woolly_rhino 71.8% (150 g), pebbler 65.9% (75 g), tuskback 64.8% (150 g), rockfall_shaman 57.9% (200 g), bolas_thrower 57.8% (75 g), boulder_hurler 56.9% (100 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | pelt_rager (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 89.6% (350 g), woolly_rhino 81.8% (150 g), cave_bear 80.5% (200 g), tuskback 72.7% (150 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | hoplite (bronze, 50 g) | 2 answers, one ≤ its cost | bronze_colossus 88.8% (350 g), war_elephant 81.8% (150 g), war_chariot 79.4% (150 g), minotaur 71.4% (200 g), wooden_horse 70.5% (200 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | bronze_colossus (bronze, 350 g) | 2 answers, one ≤ its cost | belly_bowman 89.6% (100 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | thracian_raider (bronze, 50 g) | 2 answers, one ≤ its cost | bronze_colossus 82.8% (350 g), cretan_archer 80.3% (75 g), war_elephant 68.8% (150 g), javelineer 68.4% (75 g), war_chariot 66.2% (150 g), wooden_horse 65.9% (200 g), scorpion 62.1% (200 g), minotaur 62.1% (200 g), belly_bowman 60.7% (100 g), discus_thrower 60.4% (75 g), rhodian_slingers 60.1% (75 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | wooden_horse (bronze, 200 g) | 2 answers, one ≤ its cost | bronze_colossus 86.2% (350 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | footman (medieval, 50 g) | 2 answers, one ≤ its cost | ursa_paladin 76.7% (350 g), greatsword_knight 76.1% (150 g), lindworm 74.0% (350 g), kennel_master 71.0% (110 g), destrier_knight 70.0% (150 g), siege_belfry 65.5% (200 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | flailman (medieval, 50 g) | 2 answers, one ≤ its cost | ursa_paladin 76.7% (350 g), greatsword_knight 76.1% (150 g), lindworm 74.0% (350 g), kennel_master 71.0% (110 g), siege_belfry 70.7% (200 g), destrier_knight 70.0% (150 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | kennel_master (medieval, 110 g) | 2 answers, one ≤ its cost | yeoman_archer 85.3% (75 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G3 | siege_belfry (medieval, 200 g) | 2 answers, one ≤ its cost | kennel_master 61.7% (110 g) | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | Counter twins among fighting cards | no pair r ≥ 0.92 | 29 of 393 pairs at r ≥ 0.92 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | footman and flailman (medieval) | r < 0.92 | r = 0.995 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | bonker and pelt_rager (stone) | r < 0.92 | r = 0.994 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | tuskback and woolly_rhino (stone) | r < 0.92 | r = 0.992 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | war_chariot and war_elephant (bronze) | r < 0.92 | r = 0.989 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | destrier_knight and greatsword_knight (medieval) | r < 0.92 | r = 0.988 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | longbowman and crossbowman (medieval) | r < 0.92 | r = 0.988 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | war_elephant and minotaur (bronze) | r < 0.92 | r = 0.983 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | tuskback and cave_bear (stone) | r < 0.92 | r = 0.982 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | sabertooth and hunting_wolves (stone) | r < 0.92 | r = 0.982 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | scorpion and discus_thrower (bronze) | r < 0.92 | r = 0.976 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | rhodian_slingers and discus_thrower (bronze) | r < 0.92 | r = 0.973 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | sabertooth and pelt_rager (stone) | r < 0.92 | r = 0.973 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | war_chariot and minotaur (bronze) | r < 0.92 | r = 0.972 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | shield_bearer and legion (bronze) | r < 0.92 | r = 0.971 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | bonker and hide_shield (stone) | r < 0.92 | r = 0.970 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | bonker and sabertooth (stone) | r < 0.92 | r = 0.968 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | hide_shield and pelt_rager (stone) | r < 0.92 | r = 0.967 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | hoplite and shield_bearer (bronze) | r < 0.92 | r = 0.966 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | ursa_paladin and lindworm (medieval) | r < 0.92 | r = 0.965 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | woolly_rhino and cave_bear (stone) | r < 0.92 | r = 0.964 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | hunting_wolves and pelt_rager (stone) | r < 0.92 | r = 0.962 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | hunting_wolves and hide_shield (stone) | r < 0.92 | r = 0.958 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | bonker and hunting_wolves (stone) | r < 0.92 | r = 0.957 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | sabertooth and hide_shield (stone) | r < 0.92 | r = 0.957 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | hoplite and amazon_rider (bronze) | r < 0.92 | r = 0.944 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | hoplite and legion (bronze) | r < 0.92 | r = 0.939 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | pikeman and warhammer_sergeant (medieval) | r < 0.92 | r = 0.934 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | ursa_paladin and greatsword_knight (medieval) | r < 0.92 | r = 0.929 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| G4 | shield_bearer and amazon_rider (bronze) | r < 0.92 | r = 0.921 | FAIL | 8222bb3c | 2026-12-24 19:04 | static |  |
| SIG | stone: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | 8222bb3c | 2026-12-24 19:04 | static |  |
| SIG | bronze: signatures | one per card, distinct, ≥ 20 families | 21 families | PASS | 8222bb3c | 2026-12-24 19:04 | static |  |
| SIG | medieval: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | 8222bb3c | 2026-12-24 19:04 | static |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (full) | wins ≤ 25% | 2.0% [1.0, 3.9] | PASS | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | never reached | INFO | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (full) | ≤ the same cards on the live rules + 2 points (A18.17.14) | drop 45.8% [40.9, 50.6]; live rules 52.8% [47.9, 57.6]; drop − live rules -7.0 points | PASS | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json | read against the same cards on the live rules (the held ball wins as much there: a live finding, SIG-AI's job 3); against the ceiling alone (wins ≤ 45%): drop FAIL |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 12:51 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (full) | wins ≤ 50% | 7.3% [5.1, 10.2] | PASS | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 13:13 (82% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (full) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 11:14 (1% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Mono Hardened vs tier VII (full) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | 10:46 (1% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (full) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (full): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 15:09 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (full) | ≤ 0% + 2 points (A18.17.14 G5) | 1% | PASS | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (standard) | wins ≤ 25% | 1.3% [0.5, 2.9] | PASS | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | 6:22 (7% of matches) | INFO | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (standard) | ≤ the same cards on the live rules + 2 points (A18.17.14) | drop 41.3% [36.5, 46.1]; live rules 47.8% [42.9, 52.6]; drop − live rules -6.5 points | PASS | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json | read against the same cards on the live rules (the held ball wins as much there: a live finding, SIG-AI's job 3); against the ceiling alone (wins ≤ 45%): drop PASS |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 8:15 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (standard) | wins ≤ 50% | 3.3% [1.9, 5.5] | PASS | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 8:31 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (standard) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 7:20 (53% of matches) | INFO | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Mono Hardened vs tier VII (standard) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | 7:47 (7% of matches) | INFO | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 9:56 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (standard) | ≤ 0% + 2 points (A18.17.14 G5) | 3% | FAIL | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (short) | wins ≤ 25% | 1.5% [0.7, 3.2] | PASS | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | 3:01 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (short) | ≤ the same cards on the live rules + 2 points (A18.17.14) | drop 22.1% [18.3, 26.4]; live rules 37.5% [32.9, 42.3]; drop − live rules -15.4 points | PASS | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json | read against the same cards on the live rules (the held ball wins as much there: a live finding, SIG-AI's job 3); against the ceiling alone (wins ≤ 45%): drop PASS |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 4:07 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (short) | wins ≤ 50% | 18.3% [14.8, 22.3] | PASS | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 4:12 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (short) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 2:26 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Mono Hardened vs tier VII (short) | wins ≤ 35% | 2.0% [1.0, 3.9] | PASS | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | 3:48 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 5:02 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (short) | ≤ 1% + 2 points (A18.17.14 G5) | 3% | PASS | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| LEG | legion vs javelineer (item 45: ≥ 65) | ≥ 65% | 69.3% (3 v 8) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| LEG | legion vs rhodian_slingers (item 45: ≥ 65) | ≥ 65% | 80.4% (3 v 8) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| LEG | legion vs discus_thrower (item 45: ≥ 65) | ≥ 65% | 83.9% (3 v 8) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| LEG | legion vs cretan_archer (item 45: ≥ 65) | ≥ 65% | 71.2% (3 v 8) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| LEG | legion vs belly_bowman (item 45: ≥ 65) | ≥ 65% | 70.8% (3 v 6) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| LEG | war_chariot vs legion (item 45: ≥ 65) | ≥ 65% | 80.1% (4 v 3) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| LEG | war_elephant vs legion (item 45: ≥ 65) | ≥ 65% | 81.2% (4 v 3) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| LEG | minotaur vs legion (item 45: ≥ 65) | ≥ 65% | 78.0% (3 v 3) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| LEG | hoplite vs legion (item 45: 40-60) | 40-60% | 56.0% (12 v 3) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G6 | Matches that crashed (formations, g6.medieval.pack) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:49 | g6.medieval.pack/formations.json |  |
| G6 | pack: its value to kennel_master (medieval, card row) | +2 to +8 points | 1.3 pts [0.3, 2.3] | FAIL | 8222bb3c | 2026-12-24 15:49 | g6.medieval.pack/formations.json |  |
| G6 | pack: mean value over its 1 cards | reported, not gated | 1.3 points | INFO | 8222bb3c | 2026-12-24 15:49 | g6.medieval.pack/formations.json |  |
| G6 | Matches that crashed (formations, g6.medieval.wedge) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:45 | g6.medieval.wedge/formations.json |  |
| G6 | wedge: its value to destrier_knight (medieval, swap-out row vs greatsword_knight) | +2 to +8 points | -0.1 pts [-0.7, 0.4] | FAIL | 8222bb3c | 2026-12-24 15:45 | g6.medieval.wedge/formations.json |  |
| G6 | wedge: mean value over its 1 cards | reported, not gated | -0.1 points | INFO | 8222bb3c | 2026-12-24 15:45 | g6.medieval.wedge/formations.json |  |
| G6 | wedge (medieval): its value against squire_pair (neutral) | reported, not gated | 2.2 points (on 20.0%, off 17.8%) | INFO | 8222bb3c | 2026-12-24 15:45 | g6.medieval.wedge/formations.json |  |
| G6 | wedge (medieval): pikeman (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.2 | value 5.3, cut -3.0 | FAIL | 8222bb3c | 2026-12-24 15:45 | g6.medieval.wedge/formations.json |  |
| G6 | wedge (medieval): longbowman (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.2 | value 1.6, cut 0.6 | FAIL | 8222bb3c | 2026-12-24 15:45 | g6.medieval.wedge/formations.json |  |
| G6 | Matches that crashed (formations, g6.medieval.phalanx) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:42 | g6.medieval.phalanx/formations.json |  |
| G6 | phalanx: its value to pikeman (medieval, swap-out row vs warhammer_sergeant) | +2 to +8 points | 3.2 pts [1.3, 5.1] | PASS | 8222bb3c | 2026-12-24 15:42 | g6.medieval.phalanx/formations.json |  |
| G6 | phalanx: mean value over its 1 cards | reported, not gated | 3.2 points | INFO | 8222bb3c | 2026-12-24 15:42 | g6.medieval.phalanx/formations.json |  |
| G6 | phalanx (medieval): its value against destrier_knight (neutral) | reported, not gated | 0.0 points (on 75.0%, off 75.0%) | INFO | 8222bb3c | 2026-12-24 15:42 | g6.medieval.phalanx/formations.json |  |
| G6 | phalanx (medieval): yeoman_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 | PASS | 8222bb3c | 2026-12-24 15:42 | g6.medieval.phalanx/formations.json |  |
| G6 | Matches that crashed (formations, g6.medieval.shieldWall) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:39 | g6.medieval.shieldWall/formations.json |  |
| G6 | shieldWall: its value to footman (medieval, swap-out row vs squire_pair) | +2 to +8 points | 1.8 pts [-0.0, 3.7] | FAIL | 8222bb3c | 2026-12-24 15:39 | g6.medieval.shieldWall/formations.json |  |
| G6 | shieldWall: mean value over its 1 cards | reported, not gated | 1.8 points | INFO | 8222bb3c | 2026-12-24 15:39 | g6.medieval.shieldWall/formations.json |  |
| G6 | shieldWall (medieval): its value against longbowman (neutral) | reported, not gated | 4.7 points (on 82.0%, off 77.3%) | INFO | 8222bb3c | 2026-12-24 15:39 | g6.medieval.shieldWall/formations.json |  |
| G6 | shieldWall (medieval): yeoman_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.7 | value 0.0, cut 4.7 | PASS | 8222bb3c | 2026-12-24 15:39 | g6.medieval.shieldWall/formations.json |  |
| G6 | shieldWall (medieval): flailman (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.7 | value 0.0, cut 4.7 | PASS | 8222bb3c | 2026-12-24 15:39 | g6.medieval.shieldWall/formations.json |  |
| G6 | shieldWall (medieval): alchemist (call-in) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.7 | value 0.0, cut 4.7 | PASS | 8222bb3c | 2026-12-24 15:39 | g6.medieval.shieldWall/formations.json |  |
| G6 | Matches that crashed (formations, g6.bronze.wedge) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:36 | g6.bronze.wedge/formations.json |  |
| G6 | wedge: its value to war_chariot (bronze, swap-out row vs war_elephant) | +2 to +8 points | 0.4 pts [-0.0, 0.9] | FAIL | 8222bb3c | 2026-12-24 15:36 | g6.bronze.wedge/formations.json |  |
| G6 | wedge (bronze): its value against hoplite (neutral) | reported, not gated | 14.9 points (on 67.5%, off 52.6%) | INFO | 8222bb3c | 2026-12-24 15:36 | g6.bronze.wedge/formations.json |  |
| G6 | wedge (bronze): phalangite (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 14.9 | value 5.7, cut 9.3 | PASS | 8222bb3c | 2026-12-24 15:36 | g6.bronze.wedge/formations.json |  |
| G6 | wedge (bronze): tragic_chorus (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 14.9 | value 0.0, cut 14.9 | PASS | 8222bb3c | 2026-12-24 15:36 | g6.bronze.wedge/formations.json |  |
| G6 | Matches that crashed (formations, g6.bronze.phalanx) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:34 | g6.bronze.phalanx/formations.json |  |
| G6 | phalanx: its value to phalangite (bronze, swap-out row vs belly_bowman) | +2 to +8 points | -0.1 pts [-2.0, 1.9] | FAIL | 8222bb3c | 2026-12-24 15:34 | g6.bronze.phalanx/formations.json |  |
| G6 | phalanx (bronze): its value against war_chariot (neutral) | reported, not gated | 0.0 points (on 69.6%, off 69.6%) | INFO | 8222bb3c | 2026-12-24 15:34 | g6.bronze.phalanx/formations.json |  |
| G6 | phalanx (bronze): amazon_rider (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 1.4, cut -1.4 | FAIL | 8222bb3c | 2026-12-24 15:34 | g6.bronze.phalanx/formations.json |  |
| G6 | phalanx (bronze): hoplite (a shove) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 1.0, cut -1.0 | FAIL | 8222bb3c | 2026-12-24 15:34 | g6.bronze.phalanx/formations.json |  |
| G6 | phalanx (bronze): cretan_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 | PASS | 8222bb3c | 2026-12-24 15:34 | g6.bronze.phalanx/formations.json |  |
| G6 | Matches that crashed (formations, g6.bronze.shieldWall) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:31 | g6.bronze.shieldWall/formations.json |  |
| G6 | shieldWall: its value to shield_bearer (bronze, card row) | +2 to +8 points | -2.8 pts [-5.4, -0.2] | FAIL | 8222bb3c | 2026-12-24 15:31 | g6.bronze.shieldWall/formations.json |  |
| G6 | shieldWall (bronze): its value against javelineer (neutral) | reported, not gated | 0.1 points (on 72.6%, off 72.5%) | INFO | 8222bb3c | 2026-12-24 15:31 | g6.bronze.shieldWall/formations.json |  |
| G6 | shieldWall (bronze): cretan_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.1 | value 0.0, cut 0.1 | PASS | 8222bb3c | 2026-12-24 15:31 | g6.bronze.shieldWall/formations.json |  |
| G6 | Matches that crashed (formations, g6.stone.pack) | 0 | 0 of 12000 | PASS | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json |  |
| G6 | Matches that crashed | 0 | 0 of 8000 | PASS | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json |  |
| G6 | pack: its value to sabertooth (stone, card row), forced row (the card in threes) | +2 to +8 points | -0.1 pts [-0.1, 0.0] | FAIL | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json |  |
| G6 | pack: its value to sabertooth (stone, card row), the bots' row | reported, not gated | 0.0 pts [0.0, 0.0] | INFO | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json | not exercised: on and off identical in every seed |
| G6 | pack: its value to hunting_wolves (stone, card row) | +2 to +8 points | 3.0 pts [0.3, 5.7] | PASS | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json |  |
| G6 | pack: its value to beast_caller (stone, card row), forced row (the card in threes) | +2 to +8 points | 0.2 pts [-0.1, 0.5] | FAIL | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json |  |
| G6 | pack: its value to beast_caller (stone, card row), the bots' row | reported, not gated | 0.0 pts [0.0, 0.0] | INFO | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json | not exercised: on and off identical in every seed |
| G6 | pack (stone): its value against bonker (neutral) | reported, not gated | 8.5 points (on 75.0%, off 66.5%) | INFO | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json |  |
| G6 | pack (stone): pebbler (ricochet or splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 8.5 | value 0.0, cut 8.5 | PASS | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json |  |
| G6 | pack (stone): cave_bear (a daze) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 8.5 | value 2.3, cut 6.3 | PASS | 8222bb3c | 2026-12-24 15:18 | g6.stone.pack/formations.json |  |
| G6 | Matches that crashed (formations, g6.stone.wedge) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:15 | g6.stone.wedge/formations.json |  |
| G6 | wedge: its value to tuskback (stone, swap-out row vs woolly_rhino) | +2 to +8 points | 0.5 pts [0.0, 1.0] | FAIL | 8222bb3c | 2026-12-24 15:15 | g6.stone.wedge/formations.json |  |
| G6 | wedge (stone): its value against bonker (neutral) | reported, not gated | 14.9 points (on 67.4%, off 52.5%) | INFO | 8222bb3c | 2026-12-24 15:15 | g6.stone.wedge/formations.json |  |
| G6 | wedge (stone): spear_hunter (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 14.9 | value 5.7, cut 9.2 | PASS | 8222bb3c | 2026-12-24 15:15 | g6.stone.wedge/formations.json |  |
| G6 | wedge (stone): bolas_thrower (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 14.9 | value 0.0, cut 14.9 | PASS | 8222bb3c | 2026-12-24 15:15 | g6.stone.wedge/formations.json |  |
| G6 | Matches that crashed (formations, g6.stone.phalanx) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:12 | g6.stone.phalanx/formations.json |  |
| G6 | phalanx: its value to spear_hunter (stone, swap-out row vs boulder_hurler) | +2 to +8 points | 0.2 pts [-1.5, 2.0] | FAIL | 8222bb3c | 2026-12-24 15:12 | g6.stone.phalanx/formations.json |  |
| G6 | phalanx (stone): its value against tuskback (neutral) | reported, not gated | 2.8 points (on 72.2%, off 69.5%) | INFO | 8222bb3c | 2026-12-24 15:12 | g6.stone.phalanx/formations.json |  |
| G6 | phalanx (stone): sabertooth (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.8 | value 7.0, cut -4.3 | FAIL | 8222bb3c | 2026-12-24 15:12 | g6.stone.phalanx/formations.json |  |
| G6 | phalanx (stone): bonker (a shove) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.8 | value 0.5, cut 2.3 | FAIL | 8222bb3c | 2026-12-24 15:12 | g6.stone.phalanx/formations.json |  |
| G6 | phalanx (stone): atlatl_thrower (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.8 | value 0.0, cut 2.8 | PASS | 8222bb3c | 2026-12-24 15:12 | g6.stone.phalanx/formations.json |  |
| G6 | Matches that crashed (formations, g6.stone.shieldWall) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:09 | g6.stone.shieldWall/formations.json |  |
| G6 | shieldWall: its value to hide_shield (stone, card row) | +2 to +8 points | 0.8 pts [-1.7, 3.3] | FAIL | 8222bb3c | 2026-12-24 15:09 | g6.stone.shieldWall/formations.json |  |
| G6 | shieldWall (stone): its value against pebbler (neutral) | reported, not gated | 7.2 points (on 76.8%, off 69.6%) | INFO | 8222bb3c | 2026-12-24 15:09 | g6.stone.shieldWall/formations.json |  |
| G6 | shieldWall (stone): atlatl_thrower (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.2 | value 0.0, cut 7.2 | PASS | 8222bb3c | 2026-12-24 15:09 | g6.stone.shieldWall/formations.json |  |
| G6 | shieldWall (stone): boulder_hurler (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.2 | value 0.0, cut 7.2 | PASS | 8222bb3c | 2026-12-24 15:09 | g6.stone.shieldWall/formations.json |  |
| G6 | shieldWall (stone): rockfall_shaman (call-in) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 7.2 | value 1.1, cut 6.1 | PASS | 8222bb3c | 2026-12-24 15:09 | g6.stone.shieldWall/formations.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1p.pelt_rager) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 16:10 | g1p.pelt_rager/balance.json |  |
| G7 | Damage per gold per card [w1.stone] | reported, not gated | 8 cards, see table | INFO | 8222bb3c | 2026-12-24 16:10 | g1p.pelt_rager/balance.json |  |
| G7 | Matches that crashed [w1.bronze] (balance, g1.bronze.minotaur) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 16:06 | g1.bronze.minotaur/balance.json |  |
| G7 | Damage per gold per card [w1.bronze] | reported, not gated | 8 cards, see table | INFO | 8222bb3c | 2026-12-24 16:06 | g1.bronze.minotaur/balance.json |  |
| G7 | Matches that crashed (balance, g7.mirror.full) | 0 | 0 of 2000 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War median length | 15:00 ± 45 s (A18.12) | 13:13 | FAIL | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | live: 14:23 (pass) |
| G7 | Full War matches between 12:00 and 17:00 | ≥ 80% | 48.5% | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 51.9%): not the drop's |
| G7 | Full War Final Bell rate | ≤ 5% (A18.12) | 2.6% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War contact between the turret covers | reported, not gated | 68.4% | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | share of seconds with a contact point (A17.14, reported) |
| G7 | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:53 | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 1:56): not the drop's |
| G7 | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:53 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:13 | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 2:19): not the drop's |
| G7 | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:13 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:19 | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 2:19): not the drop's |
| G7 | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:19 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:20 | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 2:20): not the drop's |
| G7 | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:20 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:21 | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 2:20): not the drop's |
| G7 | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:21 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 19.8 s | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War: research share of gold | 15-25% (A18.12) | 17.6% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War: research items per side (median) | reported, not gated | 8.0 | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | reported |
| G7 | Full War first-mover advantage (side 0 score) | 47-53% | 46.5% [44.4, 48.7] | FAIL | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | live: 51.5% [49.3, 53.7] (pass) |
| G7 | Full War turret share of kills | reported, not gated | 6.6% | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | reported only (A16.5) |
| G7 | Full War: power share of gold | 8-16% (A2.9.12) | 14.3% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 16.9% | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 17.5%): not the drop's |
| G7 | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 33.9% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 325 (max 500) | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.06) | FAIL | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | live: 2.0 (mean 2.15) (pass) |
| G7 | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 76.4% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 67.9% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 0.97): not the drop's |
| G7 | Full War: casts per side per match (median) | reported, not gated | 11.0 | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| G7 | Base time to kill, stone (60 pop of L1 Commons) | 40-60 s | 99.0 s | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 99.0 s): not the drop's |
| G7 | Base time to kill, bronze (60 pop of L1 Commons) | 40-60 s | 95.0 s | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 91.7 s): not the drop's |
| G7 | Base time to kill, medieval (60 pop of L1 Commons) | 40-60 s | 100.0 s | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 104.5 s): not the drop's |
| G7 | Base time to kill, gunpowder (60 pop of L1 Commons) | 40-60 s | 73.0 s | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 73.0 s): not the drop's |
| G7 | Base time to kill, industrial (60 pop of L1 Commons) | 40-60 s | 100.0 s | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 100.0 s): not the drop's |
| G7 | Base time to kill, modern (60 pop of L1 Commons) | 40-60 s | 79.0 s | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 79.0 s): not the drop's |
| G7 | Base time to kill, future (60 pop of L1 Commons) | 40-60 s | 111.0 s | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 111.0 s): not the drop's |
| G7 | Base time to kill, cosmic (60 pop of L1 Commons) | 40-60 s | 62.4 s | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json | fails on the live content too (live: 62.4 s): not the drop's |
| G7 | Power budget, rockslide (sweep) | 80-100% of bonker / 20-30% of tuskback | 150 HP: 94% / 27% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, stampede (charge) | 60-95% of bonker / 15-27% of tuskback | 150 HP: 94% / 27% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, meteor_shower (bombard) | 80-100% of bonker / 20-30% of tuskback | 140 HP: 88% / 25% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sticky_tar (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of bonker | 19.2 unit-s per 100 g; damage 38% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, tangle_vines (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of bonker | 12.8 unit-s per 100 g; damage 35% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, pebble_hail (volley) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, hunt_cry (rally) | shields + heals ≤ 70% of bonker; stats within the A18.2 caps; ≤ 8 units | 0%; 8 units | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, hunters_spear (strike) | 55-65% of tuskback; never kills a full tuskback or sabertooth | 340: 61%; sabertooth takes 170 of 380 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, tidal_wave (sweep) | 80-100% of hoplite / 20-30% of war_chariot | 170 HP: 89% / 27% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, chariot_rush (charge) | 60-95% of hoplite / 15-27% of war_chariot | 160 HP: 84% / 25% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, zeus_bolts (bombard) | 80-100% of hoplite / 20-30% of war_chariot | 162 HP: 85% / 26% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, medusa_gaze (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of hoplite | 13.3 unit-s per 100 g; damage 0% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, charybdis (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of hoplite | 14.4 unit-s per 100 g; damage 38% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, aegis (ward) | shields + heals ≤ 70% of hoplite; stats within the A18.2 caps; ≤ 8 units | 63%; 8 units | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sandstorm (signal) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, apollo_arrow (strike) | 55-65% of war_chariot; never kills a full war_chariot or scorpion | 380: 60%; scorpion takes 190 of 330 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, arrow_storm (bombard) | 80-100% of footman / 20-30% of destrier_knight | 196 HP: 91% / 26% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, knights_charge (charge) | 60-95% of footman / 15-27% of destrier_knight | 180 HP: 83% / 24% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, caltrops (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of footman | 22.4 unit-s per 100 g; damage 37% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, boiling_oil (sweep) | 80-100% of footman / 20-30% of destrier_knight | 200 HP: 93% / 26% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, great_bell (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of footman | 13.3 unit-s per 100 g; damage 0% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, royal_decree (rally) | shields + heals ≤ 70% of footman; stats within the A18.2 caps; ≤ 8 units | 0%; 8 units | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, longbow_volley (volley) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, undermine (suppress) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, volley_fire (sweep) | 80-100% of corsair / 20-30% of cuirassier | 240 HP: 82% / 24% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, smoke_screen (cloud) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, broadside (bombard) | 80-100% of corsair / 20-30% of cuirassier | 270 HP: 93% / 26% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, boarding_nets (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of corsair | 12.8 unit-s per 100 g; damage 33% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, cannon_salute (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of corsair | 16.0 unit-s per 100 g; damage 45% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, rocket_volley (volley) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, horse_artillery (frontBarrage) | 60-95% of corsair / 15-27% of cuirassier | 230 HP: 79% / 23% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sharpshooter (strike) | 55-65% of cuirassier; never kills a full cuirassier or bronze_cannon | 610: 60%; bronze_cannon takes 305 of 500 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, gun_line (sweep) | 80-100% of riveter / 20-30% of steam_golem | 280 HP: 85% / 24% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, iron_horse (charge) | 60-95% of riveter / 15-27% of steam_golem | 260 HP: 79% / 22% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, zeppelin_raid (bombard) | 80-100% of riveter / 20-30% of steam_golem | 281 HP: 85% / 24% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, barbed_wire (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of riveter | 19.2 unit-s per 100 g; damage 36% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, great_magnet (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of riveter | 12.8 unit-s per 100 g; damage 34% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, shrapnel_shells (volley) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, railway_gun (strike) | 55-65% of steam_golem; never kills a full steam_golem or sapper | 710: 60%; sapper takes 355 of 560 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, field_hospital (mend) | shields + heals ≤ 70% of riveter; stats within the A18.2 caps; ≤ 8 units | 68%; 8 units | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, strafing_run (sweep) | 80-100% of trench_raider / 20-30% of tankette | 360 HP: 91% / 26% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, paratroopers (drop) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, carpet_bomber (bombard) | 80-100% of trench_raider / 20-30% of tankette | 360 HP: 91% / 26% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, aa_screen (flak) | ≤ 100% of gyrocopter at the centre | 720 of 740: 97% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, concussion_shells (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of trench_raider | 20.0 unit-s per 100 g; damage 45% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, creeping_barrage (volley) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, tank_rush (charge) | 60-95% of trench_raider / 15-27% of tankette | 340 HP: 86% / 25% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sniper_team (strike) | 55-65% of tankette; never kills a full tankette or gyrocopter | 895: 65%; gyrocopter takes 447 of 740 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, orbital_lance (sweep) | 80-100% of photon_knight / 20-30% of walker_mech | 450 HP: 80% / 24% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, drone_swarm (frontBarrage) | 60-95% of photon_knight / 15-27% of walker_mech | 350 HP: 63% / 19% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, point_defense (bombard) | 80-100% of photon_knight / 20-30% of walker_mech | 540 HP: 96% / 29% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, stasis_field (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of photon_knight | 24.0 unit-s per 100 g; damage 0% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, nano_mesh (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of photon_knight | 24.0 unit-s per 100 g; damage 32% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, nanite_surge (mend) | shields + heals ≤ 70% of photon_knight; stats within the A18.2 caps; ≤ 8 units | 60%; 8 units | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, target_painter (signal) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, emp_blackout (suppress) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, starfall (bombard) | 80-100% of star_legionnaire / 20-30% of hover_tank | 608 HP: 87% / 24% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, comet_run (charge) | 60-95% of star_legionnaire / 15-27% of hover_tank | 600 HP: 86% / 24% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, singularity (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of star_legionnaire | 12.0 unit-s per 100 g; damage 31% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, solar_flare (sweep) | 80-100% of star_legionnaire / 20-30% of hover_tank | 560 HP: 80% / 22% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, pulsar_pulse (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of star_legionnaire | 16.0 unit-s per 100 g; damage 24% | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, warp_strike (drop) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, meteor_drizzle (volley) | no static budget (gated through its ±3 row) | - | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Power budget, ion_cannon (strike) | 55-65% of hover_tank; never kills a full hover_tank or warp_stalker | 1500: 60%; warp_stalker takes 750 of 1600 | PASS | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Damage per gold per card | reported, not gated | 46 cards, see table | INFO | 8222bb3c | 2026-12-24 16:04 | g7.mirror.full/balance.json |  |
| G7 | Matches that crashed [w1.bronze] (balance, g1.bronze.aulos_piper) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 16:02 | g1.bronze.aulos_piper/balance.json |  |
| G7 | Matches that crashed [w1.bronze] (balance, g1.bronze.belly_bowman) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:58 | g1.bronze.belly_bowman/balance.json |  |
| G7 | Matches that crashed (balance, g7.mirror.standard) | 0 | 0 of 2000 | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War median length | 10:30 ± 30 s (A18.12) | 10:27 | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War matches between 8:30 and 12:30 | ≥ 80% | 65.3% | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | fails on the live content too (live: 69.4%): not the drop's |
| G7 | Standard War Final Bell rate | ≤ 8% (A18.12) | 6.7% | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War first clash (median) | 0:11-0:16 (A17.14) | 0:13 | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War contact between the turret covers | reported, not gated | 67.1% | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | share of seconds with a contact point (A17.14, reported) |
| G7 | Standard War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:56 | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | fails on the live content too (live: 1:59): not the drop's |
| G7 | Standard War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:56 | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:04 | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | fails on the live content too (live: 2:10): not the drop's |
| G7 | Standard War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:04 | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:14 | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | fails on the live content too (live: 2:12): not the drop's |
| G7 | Standard War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:14 | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 17.5 s | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: research share of gold | 15-25% (A18.12) | 17.0% | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: research items per side (median) | 5-8 (A18.12) | 7.0 | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War first-mover advantage (side 0 score) | 47-53% | 48.6% [46.4, 50.8] | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War turret share of kills | reported, not gated | 5.3% | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | reported only (A16.5) |
| G7 | Standard War: power share of gold | 8-16% (A2.9.12) | 13.3% | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: power share of enemy value killed | 5-12% (A2.9.12) | 19.5% | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | fails on the live content too (live: 19.8%): not the drop's |
| G7 | Standard War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 40.9% | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | fails on the live content too (live: 42.9%): not the drop's |
| G7 | Standard War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 300 (max 530) | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.06) | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | fails on the live content too (live: 1.0 (mean 2.16)): not the drop's |
| G7 | Standard War: age stays with a cast | ≥ 70% (A2.9.12) | 73.9% | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: age stays with a Field cast | ≥ 50% (A2.9.12) | 64.6% | PASS | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 1.04 | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | fails on the live content too (live: 1.04): not the drop's |
| G7 | Standard War: casts per side per match (median) | reported, not gated | 10.0 | INFO | 8222bb3c | 2026-12-24 15:57 | g7.mirror.standard/balance.json | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| G7 | Matches that crashed [w1.bronze] (balance, g1.bronze.war_elephant) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:55 | g1.bronze.war_elephant/balance.json |  |
| G7 | Matches that crashed (exploits, g7.lane) | 0 | 0 of 1680 | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.stone) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.bronze) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.medieval) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.gunpowder) | wins ≥ 70% | 86.3% [77.0, 92.1] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.industrial) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.modern) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.future) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.cosmic) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G7 | Matches that crashed (balance, g7.mirror.short) | 0 | 0 of 2000 | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War median length | 7:00 ± 30 s (A18.12) | 7:09 | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War matches between 5:30 and 8:30 | ≥ 80% | 86.8% | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War Final Bell rate | ≤ 10% (A18.12) | 1.6% | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War first clash (median) | 0:11-0:16 (A17.14) | 0:13 | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War contact between the turret covers | reported, not gated | 67.1% | INFO | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json | share of seconds with a contact point (A17.14, reported) |
| G7 | Short War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War stay in position 2 (median) | reported, not gated | 1:56 | INFO | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json | 1:30-1:45 (A18.3.1) |
| G7 | Short War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:56 | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War: research share of gold | 15-25% (A18.12) | 17.1% | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War: research items per side (median) | reported, not gated | 5.0 | INFO | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json | reported |
| G7 | Short War: power share of gold | 8-16% (A2.9.12) | 13.6% | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War: power share of enemy value killed | 5-12% (A2.9.12) | 17.6% | INFO | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json | fails on the live content too (live: 18.4%): not the drop's |
| G7 | Short War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 33.3% | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 250 (max 500) | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.41) | FAIL | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json | live: 2.0 (mean 2.65) (pass) |
| G7 | Short War: age stays with a cast | ≥ 70% (A2.9.12) | 75.8% | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War: age stays with a Field cast | ≥ 50% (A2.9.12) | 73.5% | PASS | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json |  |
| G7 | Short War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 | INFO | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json | fails on the live content too (live: 0.97): not the drop's |
| G7 | Short War: casts per side per match (median) | reported, not gated | 7.0 | INFO | 8222bb3c | 2026-12-24 15:53 | g7.mirror.short/balance.json | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| G7 | Matches that crashed [w1.bronze] (balance, g1.bronze.thracian_raider) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:51 | g1.bronze.thracian_raider/balance.json |  |
| G7 | Matches that crashed [w1.bronze] (balance, g1.bronze.shield_bearer) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:48 | g1.bronze.shield_bearer/balance.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.standard.b) | 0 | 0 of 4800 | PASS | 8222bb3c | 2026-12-24 15:47 | g7.exploits.standard.b/exploits.json |  |
| G7 | No power vs the Balanced script (standard) | wins 20-40% (loses 60-80%, A2.9.12) | 37.3% [32.7, 42.1] | PASS | 8222bb3c | 2026-12-24 15:47 | g7.exploits.standard.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave, vs the power hoarder (standard) | +5 to +20 points (A2.9.12) | +0.0 points (100.0% vs 100.0%) | INFO | 8222bb3c | 2026-12-24 15:47 | g7.exploits.standard.b/exploits.json | fails on the live content too (live: +0.0 points (100.0% vs 100.0%)): not the drop's |
| G7 | Bait, then wave minus plain wave vs tier 5 (standard) | reported, not gated | +2.0 points (7.5% vs 5.5%) | INFO | 8222bb3c | 2026-12-24 15:47 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Bait, then wave minus plain wave vs tier 7 (standard) | reported, not gated | +2.4 points (4.6% vs 2.3%) | INFO | 8222bb3c | 2026-12-24 15:47 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Gate sniper: strike value per gold (standard) | reported, not gated | 1.06 over 9913 strikes | INFO | 8222bb3c | 2026-12-24 15:47 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected < 1.0) |
| G7 | No research vs the researching Balanced script (standard) | wins ≤ 30% (A18.12) | 31.5% [27.1, 36.2] | INFO | 8222bb3c | 2026-12-24 15:47 | g7.exploits.standard.b/exploits.json | fails on the live content too (live: 32.0% [27.6, 36.7]): not the drop's |
| G7 | A few soldiers, then evolve vs Normal, tier IV (standard) | wins ≤ 10% (A18.12) | 13.0% [10.1, 16.7] | INFO | 8222bb3c | 2026-12-24 15:47 | g7.exploits.standard.b/exploits.json | fails on the live content too (live: 10.3% [7.6, 13.6]): not the drop's |
| G7 | A few soldiers, then evolve vs Hard, tier VI (standard) | wins ≤ 2% (A18.12) | 0.3% [0.0, 1.4] | PASS | 8222bb3c | 2026-12-24 15:47 | g7.exploits.standard.b/exploits.json |  |
| G7 | Matches that crashed [w1.bronze] (balance, g1.bronze.scorpion) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:45 | g1.bronze.scorpion/balance.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.elk_chieftain) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:41 | g1.stone.elk_chieftain/balance.json |  |
| G7 | Matches that crashed | 0 | 0 of 6000 | PASS | 8222bb3c | 2026-12-24 15:39 | g7.forts.camp/forts.json |  |
| G7 | camp vs the wall (w1.stone) | within ±3 points | 2.9 pts [-1.2, 6.9] | PASS | 8222bb3c | 2026-12-24 15:39 | g7.forts.camp/forts.json |  |
| G7 | camp vs the wall Bell Δ (w1.stone) | within ±5 points | 1.1 pts [-3.0, 5.2] | PASS | 8222bb3c | 2026-12-24 15:39 | g7.forts.camp/forts.json |  |
| G7 | camp vs the wall (w1.bronze) | within ±3 points | -0.2 pts [-4.2, 3.8] | PASS | 8222bb3c | 2026-12-24 15:39 | g7.forts.camp/forts.json |  |
| G7 | camp vs the wall Bell Δ (w1.bronze) | within ±5 points | -7.3 pts [-11.6, -3.0] | INFO | 8222bb3c | 2026-12-24 15:39 | g7.forts.camp/forts.json | fails on the live content too (live: -7.6 pts [-11.6, -3.6]): not the drop's |
| G7 | camp vs the wall (w1.medieval) | within ±3 points | -2.6 pts [-6.7, 1.4] | PASS | 8222bb3c | 2026-12-24 15:39 | g7.forts.camp/forts.json |  |
| G7 | camp vs the wall Bell Δ (w1.medieval) | within ±5 points | -6.4 pts [-10.8, -2.0] | INFO | 8222bb3c | 2026-12-24 15:39 | g7.forts.camp/forts.json | fails on the live content too (live: -6.0 pts [-10.3, -1.7]): not the drop's |
| G7 | Matches played | reported, not gated | 6000 | INFO | 8222bb3c | 2026-12-24 15:39 | g7.forts.camp/forts.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.beast_caller) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:38 | g1.stone.beast_caller/balance.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1p.greatsword_knight) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:36 | g1p.greatsword_knight/balance.json |  |
| G7 | Damage per gold per card [w1.medieval] | reported, not gated | 8 cards, see table | INFO | 8222bb3c | 2026-12-24 15:36 | g1p.greatsword_knight/balance.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.boulder_hurler) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:34 | g1.stone.boulder_hurler/balance.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1p.yeoman_archer) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:33 | g1p.yeoman_archer/balance.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.woolly_rhino) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:30 | g1.stone.woolly_rhino/balance.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1p.squire_pair) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:30 | g1p.squire_pair/balance.json |  |
| G7 | Matches that crashed (exploits, g5.full) | 0 | 0 of 2800 | PASS | 8222bb3c | 2026-12-24 15:28 | g5.full/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.standard.a) | 0 | 0 of 11200 | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first) vs tier VII (standard) | wins ≤ 55% | 9.5% [7.0, 12.8] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first): reaches the final age (median) | reported, not gated | 7:41 (68% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | 4-turret turtle with Hold vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold: reaches the final age (median) | reported, not gated | 9:38 (98% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Cheapest-unit spam vs tier VII (standard) | wins ≤ 20% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Cheapest-unit spam: reaches the final age (median) | reported, not gated | 7:04 (53% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap vs tier VII (standard) | wins ≤ 55% | 14.3% [11.2, 18.0] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap: reaches the final age (median) | reported, not gated | 9:17 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mass splash vs tier VII (standard) | wins ≤ 55% | 1.5% [0.7, 3.2] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mass splash: reaches the final age (median) | reported, not gated | 8:20 (91% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heal stacking vs tier VII (standard) | wins ≤ 55% | 0.3% [0.0, 1.4] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heal stacking: reaches the final age (median) | reported, not gated | 8:32 (97% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | XP bank and double evolve vs tier VII (standard) | wins ≤ 55% | 0.8% [0.3, 2.2] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | XP bank and double evolve: reaches the final age (median) | reported, not gated | 8:45 (95% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power saved for evolve moments vs tier VII (standard) | wins ≤ 55% | 3.0% [1.7, 5.2] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power saved for evolve moments: reaches the final age (median) | reported, not gated | 7:22 (96% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Random spam vs tier VII (standard) | wins ≤ 15% | 8.5% [6.1, 11.6] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Random spam: reaches the final age (median) | reported, not gated | 5:36 (42% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns) vs tier VII (standard) | wins ≤ 55% | 10.3% [7.6, 13.6] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns): reaches the final age (median) | reported, not gated | 5:15 (43% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets): reaches the final age (median) | reported, not gated | 9:42 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 9.8% [7.2, 13.1]; live 8.8% [6.4, 11.9]; drop − live +1.0 points | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall): reaches the final age (median) | reported, not gated | 8:24 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences): reaches the final age (median) | reported, not gated | 9:59 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement) vs tier VII (standard) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement): reaches the final age (median) | reported, not gated | 8:15 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s) vs tier VII (standard) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s): reaches the final age (median) | reported, not gated | 9:10 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (standard) | wins ≤ 40% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (standard): matches at the Final Bell | ≤ 20% (A2.9.12) | 0% | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit): reaches the final age (median) | reported, not gated | 9:12 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave): reaches the final age (median) | reported, not gated | 9:49 (97% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power spam (both slots on every reload) vs tier VII (standard) | wins ≤ 45% | 2.0% [1.0, 3.9] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power spam (both slots on every reload): reaches the final age (median) | reported, not gated | 8:57 (97% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload) vs tier VII (standard) | wins ≤ 45% | 2.0% [1.0, 3.9] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload): reaches the final age (median) | reported, not gated | 8:35 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area) vs tier VII (standard) | wins ≤ 45% | 2.5% [1.4, 4.5] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area): reaches the final age (median) | reported, not gated | 7:37 (96% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mono Long range vs tier VII (standard) | wins ≤ 35% | 0.5% [0.1, 1.8] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mono Long range: reaches the final age (median) | reported, not gated | 6:47 (1% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind): reaches the final age (median) | reported, not gated | 9:38 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 41.0% [36.3, 45.9]; live 41.5% [36.8, 46.4]; drop − live -0.5 points | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura): reaches the final age (median) | reported, not gated | 8:26 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 33.8% [29.3, 38.5]; live 39.0% [34.3, 43.9]; drop − live -5.2 points | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry): reaches the final age (median) | reported, not gated | 8:10 (98% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 8.8% [6.4, 11.9]; live 8.8% [6.4, 11.9]; drop − live +0.0 points | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 1% | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges): reaches the final age (median) | reported, not gated | 8:15 (99% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler vs the same script without stance play (standard) | ≤ 3.5% + 2 points | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer vs the same script without stance play (standard) | ≤ 3.5% + 2 points | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs Formation ball (hold to form walls and phalanxes, then Charge) (standard) | ≤ 3.3% (formation_ball, A18.17.17 G5) | 8.8% [6.4, 11.9] | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json | fails on the live content too (live: 8.8% [6.4, 11.9]): not the drop's |
| G7 | Matches that crashed [w1.medieval] (balance, g1.medieval.mangonel_cart) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:26 | g1.medieval.mangonel_cart/balance.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.bolas_thrower) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:26 | g1.stone.bolas_thrower/balance.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1.medieval.kennel_master) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:23 | g1.medieval.kennel_master/balance.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.short.b) | 0 | 0 of 4800 | PASS | 8222bb3c | 2026-12-24 15:23 | g7.exploits.short.b/exploits.json |  |
| G7 | No power vs the Balanced script (short) | wins 20-40% (loses 60-80%, A2.9.12) | 38.0% [33.4, 42.8] | PASS | 8222bb3c | 2026-12-24 15:23 | g7.exploits.short.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave, vs the power hoarder (short) | +5 to +20 points (A2.9.12) | +0.0 points (100.0% vs 100.0%) | INFO | 8222bb3c | 2026-12-24 15:23 | g7.exploits.short.b/exploits.json | fails on the live content too (live: +0.0 points (100.0% vs 100.0%)): not the drop's |
| G7 | Bait, then wave minus plain wave vs tier 5 (short) | reported, not gated | -0.5 points (0.0% vs 0.5%) | INFO | 8222bb3c | 2026-12-24 15:23 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Bait, then wave minus plain wave vs tier 7 (short) | reported, not gated | +0.8 points (0.8% vs 0.0%) | INFO | 8222bb3c | 2026-12-24 15:23 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Gate sniper: strike value per gold (short) | reported, not gated | 1.27 over 6189 strikes | INFO | 8222bb3c | 2026-12-24 15:23 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected < 1.0) |
| G7 | No research vs the researching Balanced script (short) | wins ≤ 30% (A18.12) | 51.5% [46.6, 56.4] | INFO | 8222bb3c | 2026-12-24 15:23 | g7.exploits.short.b/exploits.json | fails on the live content too (live: 45.3% [40.4, 50.1]): not the drop's |
| G7 | A few soldiers, then evolve vs Normal, tier IV (short) | wins ≤ 10% (A18.12) | 17.1% [13.8, 21.1] | INFO | 8222bb3c | 2026-12-24 15:23 | g7.exploits.short.b/exploits.json | fails on the live content too (live: 11.3% [8.5, 14.7]): not the drop's |
| G7 | A few soldiers, then evolve vs Hard, tier VI (short) | wins ≤ 2% (A18.12) | 0.8% [0.3, 2.2] | PASS | 8222bb3c | 2026-12-24 15:23 | g7.exploits.short.b/exploits.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.torch_runner) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:23 | g1.stone.torch_runner/balance.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1.medieval.crossbowman) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:20 | g1.medieval.crossbowman/balance.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.hide_shield) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:19 | g1.stone.hide_shield/balance.json |  |
| G7 | Matches that crashed (exploits, g5.standard) | 0 | 0 of 2800 | PASS | 8222bb3c | 2026-12-24 15:18 | g5.standard/exploits.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1.medieval.brigand) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:16 | g1.medieval.brigand/balance.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.hunting_wolves) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:15 | g1.stone.hunting_wolves/balance.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1.medieval.flailman) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:13 | g1.medieval.flailman/balance.json |  |
| G7 | Matches that crashed (exploits, g5.short) | 0 | 0 of 2800 | PASS | 8222bb3c | 2026-12-24 15:11 | g5.short/exploits.json |  |
| G7 | Matches that crashed [w1.stone] (balance, g1.stone.sabertooth) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:11 | g1.stone.sabertooth/balance.json |  |
| G7 | Matches that crashed [w1.medieval] (balance, g1.medieval.ursa_paladin) | 0 | 0 of 4000 | PASS | 8222bb3c | 2026-12-24 15:10 | g1.medieval.ursa_paladin/balance.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.short.a) | 0 | 0 of 11200 | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first) vs tier VII (short) | wins ≤ 55% | 10.5% [7.9, 13.9] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first): reaches the final age (median) | reported, not gated | 3:35 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | 4-turret turtle with Hold vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold: reaches the final age (median) | reported, not gated | 5:00 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Cheapest-unit spam vs tier VII (short) | wins ≤ 20% | 4.8% [3.1, 7.3] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Cheapest-unit spam: reaches the final age (median) | reported, not gated | 3:01 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap vs tier VII (short) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap: reaches the final age (median) | reported, not gated | 5:00 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Mass splash vs tier VII (short) | wins ≤ 55% | 14.5% [11.4, 18.3] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Mass splash: reaches the final age (median) | reported, not gated | 4:12 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Heal stacking vs tier VII (short) | wins ≤ 55% | 7.3% [5.1, 10.2] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Heal stacking: reaches the final age (median) | reported, not gated | 4:20 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | XP bank and double evolve vs tier VII (short) | wins ≤ 55% | 3.8% [2.3, 6.1] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | XP bank and double evolve: reaches the final age (median) | reported, not gated | 5:01 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Power saved for evolve moments vs tier VII (short) | wins ≤ 55% | 6.0% [4.1, 8.8] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Power saved for evolve moments: reaches the final age (median) | reported, not gated | 3:23 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Random spam vs tier VII (short) | wins ≤ 15% | 8.3% [5.9, 11.4] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Random spam: reaches the final age (median) | reported, not gated | 2:33 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns) vs tier VII (short) | wins ≤ 55% | 17.8% [14.3, 21.8] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns): reaches the final age (median) | reported, not gated | 2:34 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets): reaches the final age (median) | reported, not gated | 5:02 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 10.5% [7.9, 13.9]; live 19.8% [16.1, 23.9]; drop − live -9.3 points | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall): reaches the final age (median) | reported, not gated | 4:09 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences): reaches the final age (median) | reported, not gated | 4:59 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement) vs tier VII (short) | wins ≤ 55% | 1.0% [0.4, 2.5] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement): reaches the final age (median) | reported, not gated | 4:10 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s) vs tier VII (short) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s): reaches the final age (median) | reported, not gated | 4:16 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (short) | wins ≤ 40% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (short): matches at the Final Bell | ≤ 20% (A2.9.12) | 0% | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit): reaches the final age (median) | reported, not gated | 4:47 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave): reaches the final age (median) | reported, not gated | 5:16 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Power spam (both slots on every reload) vs tier VII (short) | wins ≤ 45% | 4.8% [3.1, 7.3] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Power spam (both slots on every reload): reaches the final age (median) | reported, not gated | 4:35 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload) vs tier VII (short) | wins ≤ 45% | 12.5% [9.6, 16.1] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload): reaches the final age (median) | reported, not gated | 4:22 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area) vs tier VII (short) | wins ≤ 45% | 4.8% [3.1, 7.3] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area): reaches the final age (median) | reported, not gated | 3:12 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Mono Long range vs tier VII (short) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Mono Long range: reaches the final age (median) | reported, not gated | 3:19 (72% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 0.0% [0.0, 1.0]): not the drop's |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind): reaches the final age (median) | reported, not gated | 4:57 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 27.8% [23.6, 32.3]; live 34.0% [29.5, 38.8]; drop − live -6.2 points | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura): reaches the final age (median) | reported, not gated | 4:04 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 23.8% [19.8, 28.2]; live 31.3% [26.9, 36.0]; drop − live -7.5 points | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | a held ball: under its ceiling and within its slack of the live row |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry): reaches the final age (median) | reported, not gated | 4:05 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | drop 23.5% [19.6, 27.9]; live 17.8% [14.3, 21.8]; drop − live +5.7 points | FAIL | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | a held ball: 5.7 points over its live row |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (short): matches at the Final Bell | ≤ 50% | 5% | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges): reaches the final age (median) | reported, not gated | 4:07 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler vs the same script without stance play (short) | ≤ 5.8% + 2 points | 1.0% [0.4, 2.5] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer vs the same script without stance play (short) | ≤ 5.8% + 2 points | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs Formation ball (hold to form walls and phalanxes, then Charge) (short) | ≤ 18.3% (formation_ball, A18.17.17 G5) | 23.5% [19.6, 27.9] | INFO | 8222bb3c | 2026-12-24 15:09 | g7.exploits.short.a/exploits.json | fails on the live content too (live: 17.8% [14.3, 21.8]): not the drop's |
| G7 | spear_hunter vs tuskback (stone; A2.14: 65-85) | 65-85% | 78.6% (6 v 4) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G7 | spear_hunter vs woolly_rhino (stone; A2.14: 65-85) | 65-85% | 86.7% (6 v 4) | FAIL | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G7 | bonker vs spear_hunter (stone; A2.14: ≥ 65) | ≥ 65% | 72.4% (14 v 7) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G7 | phalangite vs war_chariot (bronze; A2.14: 65-85) | 65-85% | 77.0% (6 v 4) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G7 | phalangite vs war_elephant (bronze; A2.14: 65-85) | 65-85% | 86.3% (6 v 4) | FAIL | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G7 | hoplite vs phalangite (bronze; A2.14: ≥ 65) | ≥ 65% | 68.6% (14 v 7) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G7 | pikeman vs destrier_knight (medieval; A2.14: 65-85) | 65-85% | 85.8% (6 v 4) | FAIL | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G7 | pikeman vs greatsword_knight (medieval; A2.14: 65-85) | 65-85% | 81.1% (6 v 4) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G7 | footman vs pikeman (medieval; A2.14: ≥ 65) | ≥ 65% | 71.7% (14 v 7) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G8 | stone: Heavy Commons vs bonker | ≥ 65.0% each | tuskback 77.5%, woolly_rhino 83.8% | PASS | 8222bb3c | 2026-12-24 19:04 | static |  |
| G8 | bronze: Heavy Commons vs hoplite | ≥ 65.0% each | war_chariot 79.4%, war_elephant 81.8% | PASS | 8222bb3c | 2026-12-24 19:04 | static |  |
| G8 | medieval: Heavy Commons vs footman | ≥ 65.0% each | destrier_knight 70.0%, greatsword_knight 76.1% | PASS | 8222bb3c | 2026-12-24 19:04 | static |  |
| G8 | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | 30.4% over 399 matches | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | G8: reported (28.5-31.2% before the drop) |
| G8 | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | 30.5% over 400 matches | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | G8: reported (28.5-31.2% before the drop) |
| G8 | Mono Heavy spam vs tier VII (short) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy spam: reaches the final age (median) | reported, not gated | 2:26 (100% of matches) | INFO | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.stone) | wins ≤ 35% | 0.0% [0.0, 4.6] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.bronze) | wins ≤ 35% | 0.0% [0.0, 4.6] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.medieval) | wins ≤ 35% | 0.0% [0.0, 4.6] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.gunpowder) | wins ≤ 35% | 3.8% [1.3, 10.5] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.industrial) | wins ≤ 35% | 1.3% [0.2, 6.7] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.modern) | wins ≤ 35% | 3.8% [1.3, 10.5] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.future) | wins ≤ 35% | 1.3% [0.2, 6.7] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.cosmic) | wins ≤ 35% | 1.3% [0.2, 6.7] | PASS | 8222bb3c | 2026-12-24 15:54 | g7.lane/exploits.json |  |
| G8 | Mono Heavy spam vs tier VII (standard) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G8 | Mono Heavy spam: reaches the final age (median) | reported, not gated | 7:56 (41% of matches) | INFO | 8222bb3c | 2026-12-24 15:28 | g7.exploits.standard.a/exploits.json |  |
| G8 | tuskback vs bonker (stone; G8: ≥ 65) | ≥ 65% | 77.5% (5 v 15) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G8 | woolly_rhino vs bonker (stone; G8: ≥ 65) | ≥ 65% | 83.8% (5 v 15) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G8 | war_chariot vs hoplite (bronze; G8: ≥ 65) | ≥ 65% | 79.4% (5 v 15) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G8 | war_elephant vs hoplite (bronze; G8: ≥ 65) | ≥ 65% | 81.8% (5 v 15) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G8 | destrier_knight vs footman (medieval; G8: ≥ 65) | ≥ 65% | 70.0% (5 v 15) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G8 | greatsword_knight vs footman (medieval; G8: ≥ 65) | ≥ 65% | 76.1% (5 v 15) | PASS | 8222bb3c | 2026-12-24 15:09 | duels/duels.json |  |
| G9 | Worst-case Full War per unit-tick: the drop over the live content | ≤ +15% | +3.7% (1.03 against 1.00 µs; unit-ticks 705195 against 619755) | PASS | 01fd449e | 2026-12-24 10:01 | bench/bench.json |  |
| G9 | Worst-case Full War on the drop's content | ≤ 850 ms (B3) | 728 ms | PASS | 01fd449e | 2026-12-24 10:01 | bench/bench.json |  |
| G9 | Worst-case Full War with the Legion | ≤ 850 ms (B3) | 789 ms | PASS | 01fd449e | 2026-12-24 10:01 | bench/bench.json |  |
| G9 | Worst-case Full War, raw: the drop over the live content | reported, not gated | +18.0% (728 against 617 ms) | INFO | 01fd449e | 2026-12-24 10:01 | bench/bench.json | reported: the drop's battle keeps more troops alive, so the raw ratio counts the bigger armies as code |
| G9 | Worst-case Full War per unit-tick, fastest replays: the drop over the live content | reported, not gated | +11.0% (709 against 561 ms) | INFO | 01fd449e | 2026-12-24 10:01 | bench/bench.json | reported beside the gated medians: interference only ever adds time |
| G9 | Battle sizes (ticks, units spawned, unit-ticks) | reported, not gated | live content: 20380 ticks, 810 units, 619755 unit-ticks; drop content: 20760 ticks, 746 units, 705195 unit-ticks; drop content with the Legion: 21000 ticks, 763 units, 720456 unit-ticks | INFO | 01fd449e | 2026-12-24 10:01 | bench/bench.json |  |
| G10 | Readability | captures of every tell (SIG-VIEW) and the owner's video check | - | PENDING | 8222bb3c | 2026-12-24 19:04 | static | SIG-VIEW captures and the owner's video check |
| WP | War Path wp.bronze.l01 (w1.bronze, pip at tier 0): the new player's win rate, drop against live | reported, not gated | drop 96.4% [94.1, 97.8]; live 98.3% [96.4, 99.1]; drop − live -1.9 pts [-4.0, 0.3] | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.bronze.l02 (w2.stone, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 52.1% [47.2, 57.0]; live 64.0% [59.2, 68.6]; drop − live -11.9 pts [-18.1, -5.7] | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.bronze.l03 (w2.stone, moss at tier 1): the new player's win rate, drop against live | reported, not gated | drop 39.9% [35.2, 44.7]; live 48.4% [43.5, 53.3]; drop − live -8.5 pts [-15.3, -1.7] | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 42.5% [37.7, 47.4]; live 45.4% [40.6, 50.3]; drop − live -2.9 pts [-8.9, 3.1] | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2): the new player's win rate, drop against live | reported, not gated | drop 77.8% [73.4, 81.6]; live 88.9% [85.4, 91.6]; drop − live -11.1 pts [-16.3, -5.9] | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.medieval.l03 (w2.bronze, moss at tier 2): the new player's win rate, drop against live | reported, not gated | drop 42.3% [37.5, 47.1]; live 46.0% [41.2, 50.9]; drop − live -3.8 pts [-10.1, 2.6] | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| RAID | Matches that crashed (sigrows, sigrows) | 0 | 0 of 7080 | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json |  |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 2 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 360 matches; mean raid share 1.0% | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 3 (the Generals' War Plans) | reported, not gated | 1.4% [0.6, 3.2] of 359 matches; mean raid share 0.7% | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 4 (the Generals' War Plans) | reported, not gated | 0.6% [0.2, 2.0] of 359 matches; mean raid share 0.3% | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: War Path stone levels (Normal) | reported, not gated | 2.0% [0.8, 5.0] of 200 matches; mean raid share 2.9% | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: War Path bronze levels (Normal) | reported, not gated | 3.5% [1.7, 7.0] of 200 matches; mean raid share 2.4% | INFO | 8222bb3c | 2026-12-24 16:18 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |



## Cards the drop changed (G1)



| Card | Age | Why |
| --- | --- | --- |
| bonker | stone | rules |
| tuskback | stone | rules |
| spear_hunter | stone | rules |
| sabertooth | stone | rules |
| hunting_wolves | stone | rules |
| hide_shield | stone | rules |
| torch_runner | stone | rules |
| bolas_thrower | stone | rules |
| woolly_rhino | stone | rules |
| boulder_hurler | stone | rules |
| beast_caller | stone | summon |
| elk_chieftain | stone | rules |
| hoplite | bronze | rules |
| war_chariot | bronze | rules |
| phalangite | bronze | rules |
| scorpion | bronze | rules |
| shield_bearer | bronze | rules |
| thracian_raider | bronze | rules |
| war_elephant | bronze | rules |
| belly_bowman | bronze | rules |
| aulos_piper | bronze | rules |
| minotaur | bronze | rules |
| legion | bronze | new |
| footman | medieval | rules |
| longbowman | medieval | rules |
| destrier_knight | medieval | rules |
| pikeman | medieval | rules |
| ursa_paladin | medieval | rules |
| flailman | medieval | rules |
| brigand | medieval | rules |
| crossbowman | medieval | rules |
| kennel_master | medieval | rules |
| mangonel_cart | medieval | rules |



## G1 baseline probes



| Age | Changed baseline card | Probe | How |
| --- | --- | --- | --- |



## G2 named counters



| Card | Family | Counter | Matrix | Scenario | Verdict | Note |
| --- | --- | --- | --- | --- | --- | --- |
| bonker | shove | tuskback | 77.5% | - | PASS |  |
| bonker | shove | woolly_rhino | 83.8% | - | PASS |  |
| bonker | shove | cave_bear | 80.2% | - | PASS |  |
| pebbler | ricochet | hide_shield | 70.9% | - | PASS |  |
| pebbler | ricochet | atlatl_thrower | 91.2% | - | PASS |  |
| pebbler | ricochet | sabertooth | 71.1% | - | PASS |  |
| tuskback | momentum | spear_hunter | 78.6% | - | PASS |  |
| tuskback | momentum | boulder_hurler | 79.3% | - | PASS |  |
| tuskback | momentum | hunting_wolves | 31.8% | charge: 91.7% | PASS | scenario charge: 91.7% (counter scores ≥ 60.0%); 15 × hunting_wolves holding at 450 vs 5 × tuskback charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| spear_hunter | reach | bonker | 72.4% | - | PASS |  |
| spear_hunter | reach | hunting_wolves | 70.9% | - | PASS |  |
| spear_hunter | reach | pebbler | 66.8% | - | PASS |  |
| drum_shaman | aura | sabertooth | 91.7% | - | PASS |  |
| drum_shaman | aura | atlatl_thrower | 100.0% | - | PASS |  |
| drum_shaman | aura | rockfall_shaman | 100.0% | - | PASS |  |
| sabertooth | leap | cave_bear | 78.0% | - | PASS |  |
| sabertooth | leap | woolly_rhino | 69.1% | - | PASS |  |
| sabertooth | leap | tuskback | 69.3% | - | PASS |  |
| mammoth_matriarch | riders | spear_hunter | 27.7% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| mammoth_matriarch | riders | boulder_hurler | 44.9% | front: 38.2% | FAIL | scenario front: 38.2% (counter scores ≥ 60.0%); 7 × boulder_hurler vs 2 × mammoth_matriarch, both behind a front of 2 × bonker, both on Charge |
| hunting_wolves | squad | woolly_rhino | 65.7% | - | PASS |  |
| hunting_wolves | squad | cave_bear | 73.8% | - | PASS |  |
| hide_shield | cover | atlatl_thrower | 36.3% | G6's cut: value 0.0; equal gold 76.1% | PASS | breaker (G6's cut, cover.off.hide_shield): value 0.0 against it, 13.0 against pebbler (cut 13.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 76.1% |
| hide_shield | cover | rockfall_shaman | 23.4% | G6's cut: value 2.0; equal gold 31.2% | PASS | breaker (G6's cut, cover.off.hide_shield): value 2.0 against it, 13.0 against pebbler (cut 11.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 31.2% |
| hide_shield | cover | boulder_hurler | 26.7% | G6's cut: value 0.0; equal gold 19.1% | PASS | breaker (G6's cut, cover.off.hide_shield): value 0.0 against it, 13.0 against pebbler (cut 13.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 19.1% |
| hide_shield | cover | tuskback | 80.1% | - | PASS |  |
| torch_runner | raider | bonker | 47.2% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × bonker holding its gate; raid 0 of 3600 base HP per run; counter scores 83.0%; 0 run-pasts |
| torch_runner | raider | hide_shield | 43.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hide_shield holding its gate; raid 0 of 3600 base HP per run; counter scores 85.7%; 0 run-pasts |
| torch_runner | raider | hunting_wolves | 45.0% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hunting_wolves holding its gate; raid 0 of 3600 base HP per run; counter scores 88.6%; 0 run-pasts |
| bolas_thrower | snag | hide_shield | 89.7% | - | PASS |  |
| bolas_thrower | snag | atlatl_thrower | 97.6% | - | PASS |  |
| bolas_thrower | snag | sabertooth | 89.3% | - | PASS |  |
| woolly_rhino | hardened | boulder_hurler | 87.7% | - | PASS |  |
| woolly_rhino | hardened | spear_hunter | 86.7% | - | PASS |  |
| woolly_rhino | hardened | cave_bear | 72.7% | - | PASS |  |
| atlatl_thrower | longRange | sabertooth | 75.2% | - | PASS |  |
| atlatl_thrower | longRange | mammoth_matriarch | 91.1% | - | PASS |  |
| boulder_hurler | shatter | bonker | 74.5% | - | PASS |  |
| boulder_hurler | shatter | hunting_wolves | 77.5% | - | PASS |  |
| boulder_hurler | shatter | sabertooth | 75.9% | - | PASS |  |
| herbalist | heal | sabertooth | 92.8% | - | PASS |  |
| herbalist | heal | atlatl_thrower | 100.0% | - | PASS |  |
| herbalist | heal | rockfall_shaman | 89.3% | - | PASS |  |
| pelt_rager | frenzy | atlatl_thrower | 28.5% | front: 65.0% | PASS | scenario front: 65.0% (counter scores ≥ 60.0%); 10 × atlatl_thrower vs 15 × pelt_rager, both behind a front of 2 × bonker, both on Charge |
| pelt_rager | frenzy | tuskback | 72.7% | - | PASS |  |
| pelt_rager | frenzy | cave_bear | 80.5% | - | PASS |  |
| beast_caller | summon | pebbler | 97.9% | - | PASS |  |
| beast_caller | summon | sabertooth | 84.0% | - | PASS |  |
| beast_caller | summon | atlatl_thrower | 100.0% | - | PASS |  |
| cave_bear | daze | spear_hunter | 79.5% | - | PASS |  |
| cave_bear | daze | boulder_hurler | 82.1% | - | PASS |  |
| cave_bear | daze | mammoth_matriarch | 81.1% | - | PASS |  |
| rockfall_shaman | callIn | sabertooth | 82.2% | - | PASS |  |
| rockfall_shaman | callIn | atlatl_thrower | 79.5% | - | PASS |  |
| elk_chieftain | warCry | spear_hunter | 85.3% | - | PASS |  |
| elk_chieftain | warCry | boulder_hurler | 91.5% | - | PASS |  |
| hoplite | shove | war_chariot | 79.4% | - | PASS |  |
| hoplite | shove | war_elephant | 81.8% | - | PASS |  |
| hoplite | shove | minotaur | 71.4% | - | PASS |  |
| javelineer | pierce | shield_bearer | 74.9% | - | PASS |  |
| javelineer | pierce | cretan_archer | 91.6% | - | PASS |  |
| javelineer | pierce | amazon_rider | 64.5% | - | PASS |  |
| war_chariot | momentum | phalangite | 77.0% | - | PASS |  |
| war_chariot | momentum | belly_bowman | 81.5% | - | PASS |  |
| phalangite | reach | hoplite | 68.6% | - | PASS |  |
| phalangite | reach | shield_bearer | 66.7% | - | PASS |  |
| phalangite | reach | javelineer | 66.2% | - | PASS |  |
| standard_bearer | aura | amazon_rider | 92.4% | - | PASS |  |
| standard_bearer | aura | cretan_archer | 100.0% | - | PASS |  |
| standard_bearer | aura | scorpion | 100.0% | - | PASS |  |
| scorpion | siegeRange | amazon_rider | 87.2% | - | PASS |  |
| scorpion | siegeRange | cretan_archer | 85.7% | - | PASS |  |
| bronze_colossus | deathBlast | belly_bowman | 89.6% | - | PASS |  |
| shield_bearer | cover | cretan_archer | 36.0% | G6's cut: value 0.0; equal gold 78.9% | PASS | breaker (G6's cut, cover.off.shield_bearer): value 0.0 against it, 6.9 against javelineer (cut 6.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 78.9% |
| shield_bearer | cover | scorpion | 6.7% | G6's cut: value 0.0; equal gold 16.6% | PASS | breaker (G6's cut, cover.off.shield_bearer): value 0.0 against it, 6.9 against javelineer (cut 6.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 16.6% |
| shield_bearer | cover | bronze_colossus | 88.6% | - | PASS |  |
| thracian_raider | raider | hoplite | 53.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × hoplite holding its gate; raid 0 of 3567 base HP per run; counter scores 85.7%; 0 run-pasts |
| thracian_raider | raider | shield_bearer | 50.0% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × shield_bearer holding its gate; raid 0 of 3567 base HP per run; counter scores 88.3%; 0 run-pasts |
| thracian_raider | raider | war_elephant | 68.8% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 15 × thracian_raider vs 5 × war_elephant holding its gate; raid 0 of 3567 base HP per run; counter scores 81.3%; 0 run-pasts |
| rhodian_slingers | squad | discus_thrower | 70.4% | - | PASS |  |
| rhodian_slingers | squad | cretan_archer | 96.0% | - | PASS |  |
| rhodian_slingers | squad | javelineer | 75.5% | - | PASS |  |
| discus_thrower | ricochet | shield_bearer | 89.4% | - | PASS |  |
| discus_thrower | ricochet | cretan_archer | 93.9% | - | PASS |  |
| discus_thrower | ricochet | amazon_rider | 83.2% | - | PASS |  |
| war_elephant | hardened | belly_bowman | 91.7% | - | PASS |  |
| war_elephant | hardened | phalangite | 86.3% | - | PASS |  |
| war_elephant | hardened | war_chariot | 61.5% | - | PASS |  |
| cretan_archer | longRange | amazon_rider | 82.4% | - | PASS |  |
| cretan_archer | longRange | scorpion | 14.3% | artillery: 97.8% | PASS | scenario artillery: 97.8% (counter scores ≥ 60.0%); 3 × scorpion vs 8 × cretan_archer behind a screen of 2 × hoplite (both sides screened) |
| belly_bowman | aimedShot | hoplite | 70.5% | - | PASS |  |
| belly_bowman | aimedShot | shield_bearer | 75.0% | - | PASS |  |
| belly_bowman | aimedShot | rhodian_slingers | 25.5% | aim: 77.1% | PASS | scenario aim: 77.1% (counter scores ≥ 60.0%); 8 × rhodian_slingers starting on 6 × belly_bowman; 0 aims spoiled over 5 runs |
| aulos_piper | warCry | amazon_rider | 93.3% | - | PASS |  |
| aulos_piper | warCry | cretan_archer | 100.0% | - | PASS |  |
| tragic_chorus | dread | amazon_rider | 90.3% | - | PASS |  |
| tragic_chorus | dread | cretan_archer | 100.0% | - | PASS |  |
| tragic_chorus | dread | scorpion | 100.0% | - | PASS |  |
| wooden_horse | siege | bronze_colossus | 86.2% | - | PASS |  |
| amazon_rider | leap | minotaur | 66.7% | - | PASS |  |
| amazon_rider | leap | war_elephant | 69.4% | - | PASS |  |
| amazon_rider | leap | war_chariot | 69.4% | - | PASS |  |
| minotaur | frenzy | belly_bowman | 94.9% | - | PASS |  |
| minotaur | frenzy | phalangite | 86.4% | - | PASS |  |
| hydra | cleave | belly_bowman | 96.9% | - | PASS |  |
| hydra | cleave | phalangite | 76.4% | - | PASS |  |
| legion | testudo | scorpion | 8.7% | G6's cut: value 0.0; equal gold 22.7% | PASS | breaker (G6's cut, testudo.off): value 0.0 against it, 3.8 against javelineer (cut 3.8; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario testudo): 22.7% |
| legion | testudo | war_elephant | 81.2% | - | PASS |  |
| legion | testudo | war_chariot | 80.1% | - | PASS |  |
| footman | cover | yeoman_archer | 38.8% | G6's cut: value 0.0; equal gold 100.0% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 13.4 against longbowman (cut 13.4; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 100.0% |
| footman | cover | flailman | 50.0% | G6's cut: value 0.0; equal gold 64.6% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 13.4 against longbowman (cut 13.4; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 64.6% |
| footman | cover | mangonel_cart | 11.3% | G6's cut: value 0.0; equal gold 34.3% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 13.4 against longbowman (cut 13.4; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 34.3% |
| footman | cover | alchemist | 19.3% | G6's cut: value 0.0; equal gold 22.0% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 13.4 against longbowman (cut 13.4; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 22.0% |
| longbowman | snag | footman | 83.7% | - | PASS |  |
| longbowman | snag | yeoman_archer | 94.4% | - | PASS |  |
| longbowman | snag | kennel_master | 84.8% | - | PASS |  |
| destrier_knight | momentum | pikeman | 85.8% | - | PASS |  |
| destrier_knight | momentum | warhammer_sergeant | 80.8% | - | PASS |  |
| destrier_knight | momentum | squire_pair | 17.5% | charge: 85.3% | PASS | scenario charge: 85.3% (counter scores ≥ 60.0%); 15 × squire_pair holding at 450 vs 5 × destrier_knight charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| pikeman | reach | footman | 71.7% | - | PASS |  |
| pikeman | reach | flailman | 71.7% | - | PASS |  |
| pikeman | reach | brigand | 65.6% | - | PASS |  |
| friar | heal | yeoman_archer | 100.0% | - | PASS |  |
| friar | heal | mangonel_cart | 100.0% | - | PASS |  |
| friar | heal | kennel_master | 93.1% | - | PASS |  |
| battering_ram | siege | pikeman | 99.0% | - | PASS |  |
| battering_ram | siege | warhammer_sergeant | 97.7% | - | PASS |  |
| battering_ram | siege | footman | 91.2% | - | PASS |  |
| ursa_paladin | daze | pikeman | 69.5% | - | PASS |  |
| ursa_paladin | daze | warhammer_sergeant | 69.3% | - | PASS |  |
| ursa_paladin | daze | kennel_master | 85.4% | - | PASS |  |
| squire_pair | squad | greatsword_knight | 82.5% | - | PASS |  |
| squire_pair | squad | ursa_paladin | 86.0% | - | PASS |  |
| squire_pair | squad | lindworm | 72.6% | - | PASS |  |
| flailman | shatter | destrier_knight | 70.0% | - | PASS |  |
| flailman | shatter | greatsword_knight | 76.1% | - | PASS |  |
| flailman | shatter | kennel_master | 71.0% | - | PASS |  |
| brigand | raider | footman | 57.9% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × footman holding its gate; raid 0 of 4680 base HP per run; counter scores 84.4%; 0 run-pasts |
| brigand | raider | squire_pair | 40.3% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × squire_pair holding its gate; raid 0 of 4680 base HP per run; counter scores 88.2%; 0 run-pasts |
| crossbowman | aimedShot | footman | 83.6% | - | PASS |  |
| crossbowman | aimedShot | squire_pair | 81.7% | - | PASS |  |
| crossbowman | aimedShot | kennel_master | 88.9% | - | PASS |  |
| greatsword_knight | cleave | pikeman | 81.1% | - | PASS |  |
| greatsword_knight | cleave | warhammer_sergeant | 76.7% | - | PASS |  |
| greatsword_knight | cleave | kennel_master | 71.0% | - | PASS |  |
| yeoman_archer | longRange | mangonel_cart | 28.0% | artillery: 100.0% | PASS | scenario artillery: 100.0% (counter scores ≥ 60.0%); 3 × mangonel_cart vs 8 × yeoman_archer behind a screen of 2 × squire_pair (both sides screened) |
| yeoman_archer | longRange | destrier_knight | 80.3% | - | PASS |  |
| warhammer_sergeant | sunder | footman | 70.0% | - | PASS |  |
| warhammer_sergeant | sunder | flailman | 70.0% | - | PASS |  |
| warhammer_sergeant | sunder | kennel_master | 81.7% | - | PASS |  |
| herald | warCry | yeoman_archer | 100.0% | - | PASS |  |
| herald | warCry | mangonel_cart | 100.0% | - | PASS |  |
| herald | warCry | kennel_master | 93.8% | - | PASS |  |
| kennel_master | summon | yeoman_archer | 85.3% | - | PASS |  |
| mangonel_cart | siegeRange | yeoman_archer | 72.0% | - | PASS |  |
| mangonel_cart | siegeRange | kennel_master | 83.5% | - | PASS |  |
| siege_belfry | riders | kennel_master | 61.7% | - | PASS |  |
| alchemist | callIn | yeoman_archer | 79.4% | - | PASS |  |
| alchemist | callIn | kennel_master | 85.7% | - | PASS |  |
| lindworm | cone | warhammer_sergeant | 67.2% | - | PASS |  |
| lindworm | cone | kennel_master | 70.7% | - | PASS |  |
| lindworm | cone | ursa_paladin | 77.9% | - | PASS |  |
| war_hound | leap | greatsword_knight | - | - | SKIPPED | hidden card: no matrix row (its summoner is judged) |



## G3 answers



| Card | Age | Cost | Answers ≥ 55 | Verdict |
| --- | --- | --- | --- | --- |
| bonker | stone | 50 | mammoth_matriarch 90.4%, woolly_rhino 83.8%, cave_bear 80.2%, tuskback 77.5% | FAIL |
| pebbler | stone | 75 | atlatl_thrower 91.2%, mammoth_matriarch 80.3%, woolly_rhino 76.8%, cave_bear 75.3%, hunting_wolves 73.5%, sabertooth 71.1%, tuskback 70.9%, hide_shield 70.9%, pelt_rager 63.9%, bonker 60.0% | PASS |
| tuskback | stone | 150 | mammoth_matriarch 84.3%, boulder_hurler 79.3%, spear_hunter 78.6%, cave_bear 67.1% | PASS |
| spear_hunter | stone | 100 | bonker 72.4%, mammoth_matriarch 72.3%, torch_runner 71.6%, hunting_wolves 70.9%, hide_shield 69.7%, pelt_rager 69.6%, sabertooth 68.4%, pebbler 66.8% | PASS |
| drum_shaman | stone | 110 | pebbler 100.0%, atlatl_thrower 100.0%, rockfall_shaman 100.0%, mammoth_matriarch 95.5%, cave_bear 94.3%, hide_shield 93.5%, woolly_rhino 93.0%, sabertooth 91.7%, tuskback 91.4%, pelt_rager 91.2%, hunting_wolves 91.1%, bonker 90.0%, bolas_thrower 84.6%, elk_chieftain 83.1%, spear_hunter 75.2%, boulder_hurler 56.2% | PASS |
| sabertooth | stone | 200 | mammoth_matriarch 89.3%, cave_bear 78.0%, tuskback 69.3%, woolly_rhino 69.1%, torch_runner 60.6%, bonker 59.0%, pelt_rager 58.9% | PASS |
| mammoth_matriarch | stone | 350 | - | FAIL |
| hunting_wolves | stone | 50 | mammoth_matriarch 86.3%, cave_bear 73.8%, tuskback 68.2%, woolly_rhino 65.7% | FAIL |
| hide_shield | stone | 50 | mammoth_matriarch 91.6%, cave_bear 84.3%, woolly_rhino 82.9%, tuskback 80.1%, pelt_rager 59.6%, bonker 59.1%, torch_runner 56.5%, hunting_wolves 56.4% | PASS |
| torch_runner | stone | 50 | mammoth_matriarch 86.8%, cave_bear 81.9%, atlatl_thrower 74.2%, woolly_rhino 71.8%, pebbler 65.9%, tuskback 64.8%, rockfall_shaman 57.9%, bolas_thrower 57.8%, boulder_hurler 56.9% | FAIL |
| bolas_thrower | stone | 75 | atlatl_thrower 97.6%, mammoth_matriarch 92.2%, woolly_rhino 92.0%, cave_bear 91.2%, hide_shield 89.7%, sabertooth 89.3%, tuskback 88.5%, pebbler 87.7%, rockfall_shaman 86.8%, pelt_rager 86.7%, hunting_wolves 86.5%, bonker 85.5%, spear_hunter 79.9%, boulder_hurler 76.7%, elk_chieftain 75.8% | PASS |
| woolly_rhino | stone | 150 | boulder_hurler 87.7%, mammoth_matriarch 87.4%, spear_hunter 86.7%, cave_bear 72.7%, tuskback 58.8% | PASS |
| atlatl_thrower | stone | 75 | cave_bear 100.0%, mammoth_matriarch 91.1%, woolly_rhino 81.0%, elk_chieftain 80.8%, tuskback 80.6%, sabertooth 75.2%, spear_hunter 75.0%, pelt_rager 71.5%, bonker 68.8%, hide_shield 63.7%, hunting_wolves 60.0% | PASS |
| boulder_hurler | stone | 100 | atlatl_thrower 93.8%, herbalist 84.8%, hunting_wolves 77.5%, pelt_rager 76.5%, sabertooth 75.9%, pebbler 74.8%, bonker 74.5%, hide_shield 73.3%, spear_hunter 55.8%, mammoth_matriarch 55.1% | PASS |
| herbalist | stone | 110 | pebbler 100.0%, atlatl_thrower 100.0%, cave_bear 95.8%, mammoth_matriarch 95.6%, sabertooth 92.8%, woolly_rhino 92.5%, rockfall_shaman 89.3%, tuskback 89.0%, pelt_rager 87.6%, bonker 85.7%, hide_shield 84.3%, elk_chieftain 82.1%, hunting_wolves 81.8%, spear_hunter 59.3% | PASS |
| pelt_rager | stone | 50 | mammoth_matriarch 89.6%, woolly_rhino 81.8%, cave_bear 80.5%, tuskback 72.7% | FAIL |
| beast_caller | stone | 200 | atlatl_thrower 100.0%, herbalist 100.0%, mammoth_matriarch 98.6%, pebbler 97.9%, boulder_hurler 95.7%, spear_hunter 95.5%, cave_bear 93.6%, woolly_rhino 93.3%, tuskback 92.0%, drum_shaman 86.5%, sabertooth 84.0%, rockfall_shaman 82.2%, pelt_rager 82.0%, hunting_wolves 79.2%, bonker 78.9%, hide_shield 74.3%, bolas_thrower 60.6%, elk_chieftain 60.3% | PASS |
| cave_bear | stone | 200 | boulder_hurler 82.1%, mammoth_matriarch 81.1%, spear_hunter 79.5% | PASS |
| rockfall_shaman | stone | 200 | mammoth_matriarch 96.0%, cave_bear 91.0%, tuskback 87.3%, woolly_rhino 83.3%, elk_chieftain 83.0%, sabertooth 82.2%, hunting_wolves 79.7%, atlatl_thrower 79.5%, hide_shield 76.6%, pelt_rager 74.2%, bonker 73.0%, pebbler 63.5%, spear_hunter 63.4% | PASS |
| elk_chieftain | stone | 350 | boulder_hurler 91.5%, mammoth_matriarch 87.1%, spear_hunter 85.3%, cave_bear 81.2%, tuskback 76.5%, pebbler 73.5%, woolly_rhino 72.8%, torch_runner 69.6%, sabertooth 67.9%, hunting_wolves 67.8%, bonker 65.6%, pelt_rager 60.1% | PASS |
| hoplite | bronze | 50 | bronze_colossus 88.8%, war_elephant 81.8%, war_chariot 79.4%, minotaur 71.4%, wooden_horse 70.5% | FAIL |
| javelineer | bronze | 75 | cretan_archer 91.6%, war_elephant 76.6%, shield_bearer 74.9%, bronze_colossus 74.8%, wooden_horse 70.1%, minotaur 69.9%, legion 69.3%, war_chariot 69.1%, amazon_rider 64.5%, hoplite 61.3% | PASS |
| war_chariot | bronze | 150 | belly_bowman 81.5%, phalangite 77.0%, bronze_colossus 75.1% | PASS |
| phalangite | bronze | 100 | belly_bowman 77.1%, hoplite 68.6%, thracian_raider 67.8%, shield_bearer 66.7%, javelineer 66.2%, legion 63.0%, amazon_rider 62.5%, wooden_horse 57.2% | PASS |
| standard_bearer | bronze | 110 | javelineer 100.0%, discus_thrower 100.0%, cretan_archer 100.0%, belly_bowman 100.0%, scorpion 100.0%, bronze_colossus 94.0%, shield_bearer 93.8%, war_elephant 93.1%, war_chariot 92.8%, amazon_rider 92.4%, hoplite 91.3%, minotaur 88.6%, wooden_horse 87.2%, rhodian_slingers 86.4%, hydra 85.7%, legion 85.6%, phalangite 77.8% | PASS |
| scorpion | bronze | 200 | war_elephant 94.3%, bronze_colossus 93.7%, shield_bearer 93.3%, minotaur 92.7%, war_chariot 92.4%, wooden_horse 92.0%, hoplite 91.6%, hydra 91.3%, legion 91.3%, phalangite 87.5%, amazon_rider 87.2%, cretan_archer 85.7%, belly_bowman 85.5%, javelineer 69.5% | PASS |
| bronze_colossus | bronze | 350 | belly_bowman 89.6% | FAIL |
| shield_bearer | bronze | 50 | bronze_colossus 88.6%, war_elephant 84.7%, war_chariot 80.5%, minotaur 76.9%, wooden_horse 70.3%, hydra 62.1%, amazon_rider 60.5%, hoplite 55.5% | PASS |
| thracian_raider | bronze | 50 | bronze_colossus 82.8%, cretan_archer 80.3%, war_elephant 68.8%, javelineer 68.4%, war_chariot 66.2%, wooden_horse 65.9%, scorpion 62.1%, minotaur 62.1%, belly_bowman 60.7%, discus_thrower 60.4%, rhodian_slingers 60.1% | FAIL |
| rhodian_slingers | bronze | 75 | cretan_archer 96.0%, shield_bearer 86.8%, bronze_colossus 85.2%, war_elephant 85.1%, hoplite 82.2%, wooden_horse 82.2%, minotaur 81.5%, legion 80.4%, amazon_rider 79.7%, war_chariot 79.4%, javelineer 75.5%, belly_bowman 74.5%, discus_thrower 70.4%, phalangite 67.4%, scorpion 60.3% | PASS |
| discus_thrower | bronze | 75 | cretan_archer 93.9%, war_chariot 90.6%, shield_bearer 89.4%, war_elephant 89.0%, bronze_colossus 88.4%, minotaur 85.3%, legion 83.9%, belly_bowman 83.6%, amazon_rider 83.2%, hoplite 81.2%, javelineer 80.3%, wooden_horse 76.4%, phalangite 71.9%, hydra 69.0%, scorpion 60.6% | PASS |
| war_elephant | bronze | 150 | belly_bowman 91.7%, phalangite 86.3%, bronze_colossus 82.7%, war_chariot 61.5% | PASS |
| cretan_archer | bronze | 75 | minotaur 100.0%, bronze_colossus 89.6%, wooden_horse 87.3%, war_chariot 85.8%, hydra 85.6%, war_elephant 83.9%, amazon_rider 82.4%, phalangite 75.0%, legion 71.2%, hoplite 69.2%, shield_bearer 64.0% | PASS |
| belly_bowman | bronze | 100 | cretan_archer 90.8%, shield_bearer 75.0%, legion 70.8%, hoplite 70.5%, wooden_horse 58.4% | PASS |
| aulos_piper | bronze | 110 | javelineer 100.0%, discus_thrower 100.0%, cretan_archer 100.0%, belly_bowman 100.0%, scorpion 100.0%, bronze_colossus 94.8%, shield_bearer 94.4%, war_elephant 93.9%, war_chariot 93.7%, amazon_rider 93.3%, hoplite 92.4%, minotaur 90.2%, wooden_horse 88.4%, hydra 87.5%, legion 87.4%, rhodian_slingers 86.4%, phalangite 78.9% | PASS |
| tragic_chorus | bronze | 110 | javelineer 100.0%, discus_thrower 100.0%, cretan_archer 100.0%, belly_bowman 100.0%, scorpion 100.0%, shield_bearer 94.0%, bronze_colossus 93.9%, war_elephant 92.1%, hoplite 91.7%, war_chariot 91.0%, amazon_rider 90.3%, minotaur 89.8%, wooden_horse 88.3%, hydra 87.2%, legion 87.1%, rhodian_slingers 82.9%, phalangite 77.6% | PASS |
| wooden_horse | bronze | 200 | bronze_colossus 86.2% | FAIL |
| amazon_rider | bronze | 200 | bronze_colossus 87.0%, wooden_horse 69.6%, war_chariot 69.4%, war_elephant 69.4%, minotaur 66.7%, thracian_raider 61.2%, legion 59.0%, hoplite 58.2% | PASS |
| minotaur | bronze | 200 | belly_bowman 94.9%, phalangite 86.4%, bronze_colossus 78.9%, war_chariot 65.0%, wooden_horse 63.4% | PASS |
| hydra | bronze | 350 | belly_bowman 96.9%, bronze_colossus 76.7%, phalangite 76.4%, javelineer 68.3%, war_chariot 64.6%, war_elephant 63.3%, minotaur 62.4%, hoplite 58.9%, thracian_raider 57.8%, wooden_horse 56.7%, amazon_rider 56.1%, rhodian_slingers 55.8% | PASS |
| legion | bronze | 200 | bronze_colossus 92.8%, war_elephant 81.2%, war_chariot 80.1%, minotaur 78.0%, hydra 77.2%, wooden_horse 70.6%, shield_bearer 58.1%, thracian_raider 56.3%, hoplite 56.0% | PASS |
| footman | medieval | 50 | ursa_paladin 76.7%, greatsword_knight 76.1%, lindworm 74.0%, kennel_master 71.0%, destrier_knight 70.0%, siege_belfry 65.5% | FAIL |
| longbowman | medieval | 75 | yeoman_archer 94.4%, kennel_master 84.8%, footman 83.7%, mangonel_cart 81.5%, siege_belfry 81.0%, greatsword_knight 77.9%, destrier_knight 77.5%, ursa_paladin 76.8%, flailman 72.8%, squire_pair 69.8%, warhammer_sergeant 64.7%, pikeman 63.3%, lindworm 62.0% | PASS |
| destrier_knight | medieval | 150 | pikeman 85.8%, warhammer_sergeant 80.8%, kennel_master 78.7%, ursa_paladin 72.0%, siege_belfry 63.8%, greatsword_knight 57.5%, lindworm 56.7% | PASS |
| pikeman | medieval | 100 | kennel_master 78.4%, footman 71.7%, flailman 71.7%, brigand 65.6%, friar 59.8%, siege_belfry 58.5%, squire_pair 56.1% | PASS |
| friar | medieval | 110 | longbowman 100.0%, crossbowman 100.0%, yeoman_archer 100.0%, mangonel_cart 100.0%, kennel_master 93.1%, ursa_paladin 92.9%, footman 92.1%, destrier_knight 90.5%, siege_belfry 89.4%, alchemist 89.4%, flailman 88.4%, greatsword_knight 87.2%, lindworm 84.4%, warhammer_sergeant 74.5% | PASS |
| battering_ram | medieval | 200 | friar 100.0%, pikeman 99.0%, warhammer_sergeant 97.7%, ursa_paladin 97.0%, lindworm 95.9%, destrier_knight 95.7%, greatsword_knight 95.4%, siege_belfry 94.3%, longbowman 93.0%, brigand 93.0%, crossbowman 92.3%, kennel_master 91.7%, footman 91.2%, flailman 91.2%, herald 88.3%, squire_pair 87.5%, alchemist 81.8% | PASS |
| ursa_paladin | medieval | 350 | kennel_master 85.4%, pikeman 69.5%, warhammer_sergeant 69.3% | PASS |
| squire_pair | medieval | 50 | ursa_paladin 86.0%, destrier_knight 82.5%, greatsword_knight 82.5%, friar 80.0%, siege_belfry 78.0%, kennel_master 76.1%, lindworm 72.6%, footman 63.2%, flailman 63.2%, brigand 59.7% | PASS |
| flailman | medieval | 50 | ursa_paladin 76.7%, greatsword_knight 76.1%, lindworm 74.0%, kennel_master 71.0%, siege_belfry 70.7%, destrier_knight 70.0% | FAIL |
| brigand | medieval | 50 | kennel_master 78.8%, ursa_paladin 76.4%, yeoman_archer 74.2%, destrier_knight 70.9%, greatsword_knight 68.7%, siege_belfry 65.8%, longbowman 63.9%, mangonel_cart 62.5%, lindworm 60.0%, footman 57.9%, flailman 57.9%, alchemist 57.8%, crossbowman 56.7% | PASS |
| crossbowman | medieval | 75 | yeoman_archer 99.0%, kennel_master 88.9%, footman 83.6%, mangonel_cart 81.7%, squire_pair 81.7%, siege_belfry 81.2%, flailman 81.0%, destrier_knight 78.6%, greatsword_knight 74.0%, warhammer_sergeant 74.0%, ursa_paladin 73.3%, pikeman 65.4%, lindworm 60.1%, longbowman 58.3% | PASS |
| greatsword_knight | medieval | 150 | pikeman 81.1%, warhammer_sergeant 76.7%, kennel_master 71.0%, ursa_paladin 70.1%, siege_belfry 58.4% | PASS |
| yeoman_archer | medieval | 75 | ursa_paladin 100.0%, lindworm 100.0%, warhammer_sergeant 81.7%, battering_ram 81.6%, siege_belfry 81.6%, pikeman 80.3%, destrier_knight 80.3%, greatsword_knight 68.0%, footman 61.2%, flailman 61.2%, squire_pair 60.1% | PASS |
| warhammer_sergeant | medieval | 100 | kennel_master 81.7%, footman 70.0%, flailman 70.0%, brigand 64.0%, squire_pair 58.4%, siege_belfry 58.1% | PASS |
| herald | medieval | 110 | longbowman 100.0%, crossbowman 100.0%, yeoman_archer 100.0%, mangonel_cart 100.0%, alchemist 100.0%, footman 94.2%, ursa_paladin 93.8%, kennel_master 93.8%, flailman 92.7%, greatsword_knight 91.5%, destrier_knight 90.7%, siege_belfry 90.4%, squire_pair 88.1%, lindworm 84.4%, warhammer_sergeant 80.6%, pikeman 75.8% | PASS |
| kennel_master | medieval | 110 | yeoman_archer 85.3% | FAIL |
| mangonel_cart | medieval | 200 | ursa_paladin 100.0%, siege_belfry 90.9%, greatsword_knight 89.9%, destrier_knight 89.8%, footman 88.7%, flailman 88.7%, battering_ram 88.7%, lindworm 88.3%, warhammer_sergeant 85.3%, kennel_master 83.5%, pikeman 82.7%, yeoman_archer 72.0%, squire_pair 67.5% | PASS |
| siege_belfry | medieval | 200 | kennel_master 61.7% | FAIL |
| alchemist | medieval | 200 | siege_belfry 91.1%, ursa_paladin 89.8%, lindworm 85.8%, greatsword_knight 85.8%, kennel_master 85.7%, destrier_knight 83.5%, footman 80.7%, flailman 80.7%, yeoman_archer 79.4%, mangonel_cart 78.9%, squire_pair 77.1%, warhammer_sergeant 73.7%, pikeman 65.5% | PASS |
| lindworm | medieval | 350 | ursa_paladin 77.9%, kennel_master 70.7%, warhammer_sergeant 67.2%, pikeman 57.7%, siege_belfry 55.5% | PASS |



Matrix: sig1-f8f8393c (fresh). Reports read: 52.
