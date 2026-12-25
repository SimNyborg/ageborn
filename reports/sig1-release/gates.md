# Signature gates, drop 1 (DESIGN A18.17.14), signatures drop 1

Generated 2026-12-25T08:24:17.833Z in 3.0 s by `tools/gates`.

**Checks:** 3 pass, 5 fail, 6 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| signatures | 1 |
| contentHash | d20a3fe7 |
| scenarios | true |
| reportsDir | /home/user/ageborn/reports/sig1-release |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| SKIP | G1 Per-card rows | win-rate delta of 0, or of the card's live row (paired): the estimate within ±6 at smoke (±3 at release) and its 95% CI within twice that; one-age window, tier V Balanced, L7; a new card against 0 | 0 pass, 0 fail, 23 pending, 10 reported |  |
| SKIP | G1P G1's probes | an unchanged card in a changed baseline card's slot: drop − live with its estimate within the bound and its 95% CI within twice the bound (A18.17.14's G1 note and judging rule) | 0 pass, 0 fail, 5 pending, 0 reported |  |
| FAIL | G2 Named counter | ≥ 60 in the drop's matrix, or the scenario passes (raiders: the raider scenario only; breakers of Cover and the testudo: G6's cut) | 160 of 162 pass, 1 not judged |  |
| FAIL | G3 Two answers | two same-age answers ≥ 55, one costing no more | 48 of 61 pass |  |
| FAIL | G4 Distinctness | no same-age fighting pair with profile r ≥ 0.92 | 30 of 393 pairs at r ≥ 0.92 |  |
| PASS | SIG Signatures per age | one per card, distinct, ≥ 20 families per age | 3 pass, 0 fail, 0 pending, 0 reported |  |
| FAIL | G5 Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | 17 pass, 4 fail, 3 pending, 18 reported |  |
| info | LEG The Legion's duels | item 45 5.6: vs Ranged ≥ 65, Heavy vs it ≥ 65, Hoplite vs it 40-60 | 0 pass, 0 fail, 0 pending, 0 reported |  |
| SKIP | G6 Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | 0 pass, 0 fail, 1 pending, 0 reported |  |
| FAIL | G7 Unchanged rows | A18.12 and A2.14 rows on drop content | 114 pass, 28 fail, 0 pending, 12 reported |  |
| PASS | G8 Item 13 | mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65; Heavy share reported | 3 pass, 0 fail, 0 pending, 0 reported |  |
| PASS | G9 Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | 3 pass, 0 fail, 0 pending, 3 reported |  |
| SKIP | G10 Readability | captures of every tell (SIG-VIEW) and the owner's video check | 0 pass, 0 fail, 1 pending, 0 reported |  |
| SKIP | WP War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| SKIP | RAID New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| info | AI AI rows (strength) | the AI track's rows on drop content (reported) | 0 pass, 0 fail, 0 pending, 0 reported |  |

## The gate table



| Gate | Row | Target | Value | Verdict | Content | Date | Source | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Win-rate delta, bonker (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14): G1's probe pelt_rager reads it (G1P) |
| G1 | Win-rate delta, tuskback (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, spear_hunter (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, sabertooth (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, hunting_wolves (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, hide_shield (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, torch_runner (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, bolas_thrower (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, woolly_rhino (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, boulder_hurler (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, beast_caller (stone, summon) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, elk_chieftain (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, hoplite (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14): G1's probe shield_bearer reads it (G1P) |
| G1 | Win-rate delta, war_chariot (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, phalangite (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, scorpion (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, shield_bearer (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, thracian_raider (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, war_elephant (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, belly_bowman (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, aulos_piper (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, minotaur (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, legion (bronze, new) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, footman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14): G1's probe squire_pair reads it (G1P) |
| G1 | Win-rate delta, longbowman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14): G1's probe yeoman_archer reads it (G1P) |
| G1 | Win-rate delta, destrier_knight (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14): G1's probe greatsword_knight reads it (G1P) |
| G1 | Win-rate delta, pikeman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:24 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, ursa_paladin (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, flailman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, brigand (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, crossbowman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, kennel_master (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1 | Win-rate delta, mangonel_cart (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1P | pelt_rager for bonker | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1P | today's shield_bearer on the drop's content for hoplite | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1P | squire_pair for footman | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1P | yeoman_archer for longbowman | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G1P | greatsword_knight for destrier_knight | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | not measured yet |
| G2 | Named counters (all pairs) | ≥ 60.0% in the matrix, or the scenario passes | 160 of 162 pass, 1 not judged | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G2 | spear_hunter vs mammoth_matriarch (riders) | ≥ 60.0% | matrix 27.3% | FAIL | d20a3fe7 | 2026-12-25 08:24 | static | below 60 in the matrix; no scenario fits this family |
| G2 | boulder_hurler vs mammoth_matriarch (riders) | ≥ 60.0% | matrix 43.7%; scenario front: 38.8% | FAIL | d20a3fe7 | 2026-12-25 08:24 | static | scenario front: 38.8% (counter scores ≥ 60.0%); 7 × boulder_hurler vs 2 × mammoth_matriarch, both behind a front of 2 × bonker, both on Charge |
| G2 | greatsword_knight vs war_hound (leap) | ≥ 60.0% | matrix - | SKIPPED | d20a3fe7 | 2026-12-25 08:24 | static | hidden card: no matrix row (its summoner is judged) |
| G3 | Two answers (all cards) | 2 same-age answers ≥ 55.0%, one costing no more | 48 of 61 pass | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | bonker (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 90.3% (350 g), woolly_rhino 83.7% (150 g), cave_bear 82.0% (200 g), tuskback 77.2% (150 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | mammoth_matriarch (stone, 350 g) | 2 answers, one ≤ its cost | no answer ≥ 55 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | torch_runner (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 86.5% (350 g), cave_bear 82.7% (200 g), atlatl_thrower 74.6% (75 g), woolly_rhino 70.0% (150 g), pebbler 66.5% (75 g), tuskback 66.2% (150 g), rockfall_shaman 57.9% (200 g), bolas_thrower 57.8% (75 g), boulder_hurler 56.9% (100 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | pelt_rager (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 89.6% (350 g), woolly_rhino 81.8% (150 g), cave_bear 79.9% (200 g), tuskback 72.5% (150 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | hoplite (bronze, 50 g) | 2 answers, one ≤ its cost | bronze_colossus 88.8% (350 g), war_elephant 81.8% (150 g), war_chariot 79.2% (150 g), minotaur 73.6% (200 g), wooden_horse 69.9% (200 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | bronze_colossus (bronze, 350 g) | 2 answers, one ≤ its cost | belly_bowman 89.6% (100 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | shield_bearer (bronze, 50 g) | 2 answers, one ≤ its cost | bronze_colossus 88.6% (350 g), war_elephant 84.7% (150 g), war_chariot 80.8% (150 g), minotaur 77.0% (200 g), wooden_horse 71.6% (200 g), hydra 67.0% (350 g), amazon_rider 59.7% (200 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | thracian_raider (bronze, 50 g) | 2 answers, one ≤ its cost | bronze_colossus 82.8% (350 g), cretan_archer 80.1% (75 g), javelineer 68.4% (75 g), war_chariot 67.3% (150 g), war_elephant 67.1% (150 g), wooden_horse 65.8% (200 g), scorpion 62.1% (200 g), minotaur 60.8% (200 g), belly_bowman 60.7% (100 g), rhodian_slingers 60.1% (75 g), discus_thrower 59.9% (75 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | wooden_horse (bronze, 200 g) | 2 answers, one ≤ its cost | bronze_colossus 85.8% (350 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | footman (medieval, 50 g) | 2 answers, one ≤ its cost | greatsword_knight 76.3% (150 g), ursa_paladin 76.0% (350 g), kennel_master 74.0% (110 g), lindworm 73.8% (350 g), destrier_knight 71.1% (150 g), siege_belfry 67.3% (200 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | flailman (medieval, 50 g) | 2 answers, one ≤ its cost | greatsword_knight 76.3% (150 g), ursa_paladin 76.0% (350 g), kennel_master 74.0% (110 g), lindworm 73.8% (350 g), destrier_knight 71.1% (150 g), siege_belfry 71.0% (200 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | kennel_master (medieval, 110 g) | 2 answers, one ≤ its cost | yeoman_archer 85.8% (75 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G3 | siege_belfry (medieval, 200 g) | 2 answers, one ≤ its cost | kennel_master 61.4% (110 g) | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | Counter twins among fighting cards | no pair r ≥ 0.92 | 30 of 393 pairs at r ≥ 0.92 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | footman and flailman (medieval) | r < 0.92 | r = 0.997 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | tuskback and woolly_rhino (stone) | r < 0.92 | r = 0.993 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | war_chariot and war_elephant (bronze) | r < 0.92 | r = 0.992 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | bonker and pelt_rager (stone) | r < 0.92 | r = 0.991 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | longbowman and crossbowman (medieval) | r < 0.92 | r = 0.989 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | destrier_knight and greatsword_knight (medieval) | r < 0.92 | r = 0.986 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | rhodian_slingers and discus_thrower (bronze) | r < 0.92 | r = 0.985 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | tuskback and cave_bear (stone) | r < 0.92 | r = 0.984 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | war_elephant and minotaur (bronze) | r < 0.92 | r = 0.983 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | shield_bearer and legion (bronze) | r < 0.92 | r = 0.976 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | hoplite and shield_bearer (bronze) | r < 0.92 | r = 0.975 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | scorpion and discus_thrower (bronze) | r < 0.92 | r = 0.974 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | war_chariot and minotaur (bronze) | r < 0.92 | r = 0.974 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | bonker and hide_shield (stone) | r < 0.92 | r = 0.970 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | sabertooth and pelt_rager (stone) | r < 0.92 | r = 0.968 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | hide_shield and pelt_rager (stone) | r < 0.92 | r = 0.967 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | hoplite and legion (bronze) | r < 0.92 | r = 0.966 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | ursa_paladin and lindworm (medieval) | r < 0.92 | r = 0.964 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | woolly_rhino and cave_bear (stone) | r < 0.92 | r = 0.961 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | bonker and sabertooth (stone) | r < 0.92 | r = 0.959 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | pikeman and warhammer_sergeant (medieval) | r < 0.92 | r = 0.955 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | hunting_wolves and hide_shield (stone) | r < 0.92 | r = 0.950 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | sabertooth and hunting_wolves (stone) | r < 0.92 | r = 0.946 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | hoplite and amazon_rider (bronze) | r < 0.92 | r = 0.945 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | scorpion and rhodian_slingers (bronze) | r < 0.92 | r = 0.939 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | sabertooth and hide_shield (stone) | r < 0.92 | r = 0.938 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | shield_bearer and amazon_rider (bronze) | r < 0.92 | r = 0.925 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | ursa_paladin and greatsword_knight (medieval) | r < 0.92 | r = 0.925 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | destrier_knight and lindworm (medieval) | r < 0.92 | r = 0.924 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G4 | bonker and hunting_wolves (stone) | r < 0.92 | r = 0.921 | FAIL | d20a3fe7 | 2026-12-25 08:24 | static |  |
| SIG | stone: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | d20a3fe7 | 2026-12-25 08:24 | static |  |
| SIG | bronze: signatures | one per card, distinct, ≥ 20 families | 21 families | PASS | d20a3fe7 | 2026-12-25 08:24 | static |  |
| SIG | medieval: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (full) | wins ≤ 25% | 1.3% [0.5, 2.9] | PASS | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | never reached | INFO | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (full) | ≤ the same cards on the live rules + 2 points (A18.17.14) | 46.0% [41.2, 50.9] | PENDING | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json | needs the live-rules row (exploits --variant live) |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 12:54 (96% of matches) | INFO | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (full) | wins ≤ 50% | 6.3% [4.3, 9.1] | PASS | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 13:17 (84% of matches) | INFO | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (full) | wins ≤ 35% | 0.5% [0.1, 1.8] | PASS | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 10:51 (0% of matches) | INFO | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Mono Hardened vs tier VII (full) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | never reached | INFO | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (full) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (full): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 15:11 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (full) | ≤ 0% + 2 points (A18.17.14 G5) | 0% | PASS | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (standard) | wins ≤ 25% | 1.5% [0.7, 3.2] | PASS | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | 6:12 (5% of matches) | INFO | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (standard) | ≤ the same cards on the live rules + 2 points (A18.17.14) | 44.0% [39.2, 48.9] | PENDING | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json | needs the live-rules row (exploits --variant live) |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 8:12 (99% of matches) | INFO | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (standard) | wins ≤ 50% | 1.0% [0.4, 2.5] | PASS | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 8:30 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (standard) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 7:17 (55% of matches) | INFO | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Mono Hardened vs tier VII (standard) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | 8:06 (10% of matches) | INFO | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 9:59 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (standard) | ≤ 0% + 2 points (A18.17.14 G5) | 3% | FAIL | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G5 | Raider rush (only raiders, Charge) vs tier VII (short) | wins ≤ 25% | 2.0% [1.0, 3.9] | PASS | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Raider rush (only raiders, Charge): reaches the final age (median) | reported, not gated | 3:00 (99% of matches) | INFO | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag) vs tier VII (short) | ≤ the same cards on the live rules + 2 points (A18.17.14) | 22.0% [18.2, 26.3] | PENDING | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json | needs the live-rules row (exploits --variant live) |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): reaches the final age (median) | reported, not gated | 4:06 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge) vs tier VII (short) | wins ≤ 50% | 20.5% [16.8, 24.7] | PASS | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Formation ball (hold to form walls and phalanxes, then Charge): reaches the final age (median) | reported, not gated | 4:11 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Mono Momentum (chargers only) vs tier VII (short) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Mono Momentum (chargers only): reaches the final age (median) | reported, not gated | 2:25 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Mono Hardened vs tier VII (short) | wins ≤ 35% | 1.8% [0.9, 3.6] | PASS | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Mono Hardened: reaches the final age (median) | reported, not gated | 3:46 (98% of matches) | INFO | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Siege turtle (siege range, Cover, Hold at home): reaches the final age (median) | reported, not gated | 5:04 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G5 | Cover ball (Cover, mass shooters, Hold at the flag): matches at the Final Bell vs the Balanced script (short) | ≤ 0% + 2 points (A18.17.14 G5) | 2% | PASS | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G6 | Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | no drop report yet |
| G7 | Matches that crashed (balance, g7.mirror.full) | 0 | 0 of 2000 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War median length | 15:00 ± 45 s (A18.12) | 14:13 | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War matches between 12:00 and 17:00 | ≥ 80% | 51.1% | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War Final Bell rate | ≤ 5% (A18.12) | 2.5% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War first clash (median) | 0:11-0:16 (A17.14) | 0:13 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War contact between the turret covers | reported, not gated | 68.6% | INFO | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json | share of seconds with a contact point (A17.14, reported) |
| G7 | Full War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:53 | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:53 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:14 | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:14 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:19 | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:19 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 5 (median) | 1:45-2:00 (A18.3.1) | 2:21 | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 5 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:21 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 6 (median) | 1:50-2:05 (A18.3.1) | 2:21 | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War stay in position 6 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:21 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 18.7 s | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: research share of gold | 15-25% (A18.12) | 17.5% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: research items per side (median) | reported, not gated | 9.0 | INFO | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json | reported |
| G7 | Full War first-mover advantage (side 0 score) | 47-53% | 49.8% [47.6, 52.0] | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War turret share of kills | reported, not gated | 6.5% | INFO | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json | reported only (A16.5) |
| G7 | Full War: power share of gold | 8-16% (A2.9.12) | 14.4% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: power share of enemy value killed | 5-12% (A2.9.12) | 17.0% | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 33.9% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 325 (max 550) | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 2.0 (mean 2.10) | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: age stays with a cast | ≥ 70% (A2.9.12) | 77.1% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: age stays with a Field cast | ≥ 50% (A2.9.12) | 68.6% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Full War: casts per side per match (median) | reported, not gated | 13.0 | INFO | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| G7 | Base time to kill, stone (60 pop of L1 Commons) | 40-60 s | 100.5 s | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Base time to kill, bronze (60 pop of L1 Commons) | 40-60 s | 95.0 s | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Base time to kill, medieval (60 pop of L1 Commons) | 40-60 s | 102.8 s | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Base time to kill, gunpowder (60 pop of L1 Commons) | 40-60 s | 73.0 s | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Base time to kill, industrial (60 pop of L1 Commons) | 40-60 s | 100.0 s | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Base time to kill, modern (60 pop of L1 Commons) | 40-60 s | 78.8 s | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Base time to kill, future (60 pop of L1 Commons) | 40-60 s | 111.2 s | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Base time to kill, cosmic (60 pop of L1 Commons) | 40-60 s | 62.3 s | FAIL | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, rockslide (sweep) | 80-100% of bonker / 20-30% of tuskback | 150 HP: 94% / 27% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, stampede (charge) | 60-95% of bonker / 15-27% of tuskback | 150 HP: 94% / 27% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, meteor_shower (bombard) | 80-100% of bonker / 20-30% of tuskback | 140 HP: 88% / 25% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sticky_tar (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of bonker | 19.2 unit-s per 100 g; damage 38% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, tangle_vines (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of bonker | 12.8 unit-s per 100 g; damage 35% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, pebble_hail (volley) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, hunt_cry (rally) | shields + heals ≤ 70% of bonker; stats within the A18.2 caps; ≤ 8 units | 0%; 8 units | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, hunters_spear (strike) | 55-65% of tuskback; never kills a full tuskback or sabertooth | 340: 61%; sabertooth takes 170 of 380 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, tidal_wave (sweep) | 80-100% of hoplite / 20-30% of war_chariot | 170 HP: 89% / 27% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, chariot_rush (charge) | 60-95% of hoplite / 15-27% of war_chariot | 160 HP: 84% / 25% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, zeus_bolts (bombard) | 80-100% of hoplite / 20-30% of war_chariot | 162 HP: 85% / 26% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, medusa_gaze (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of hoplite | 13.3 unit-s per 100 g; damage 0% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, charybdis (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of hoplite | 14.4 unit-s per 100 g; damage 38% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, aegis (ward) | shields + heals ≤ 70% of hoplite; stats within the A18.2 caps; ≤ 8 units | 63%; 8 units | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sandstorm (signal) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, apollo_arrow (strike) | 55-65% of war_chariot; never kills a full war_chariot or scorpion | 380: 60%; scorpion takes 190 of 330 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, arrow_storm (bombard) | 80-100% of footman / 20-30% of destrier_knight | 196 HP: 91% / 26% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, knights_charge (charge) | 60-95% of footman / 15-27% of destrier_knight | 180 HP: 83% / 24% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, caltrops (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of footman | 22.4 unit-s per 100 g; damage 37% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, boiling_oil (sweep) | 80-100% of footman / 20-30% of destrier_knight | 200 HP: 93% / 26% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, great_bell (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of footman | 13.3 unit-s per 100 g; damage 0% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, royal_decree (rally) | shields + heals ≤ 70% of footman; stats within the A18.2 caps; ≤ 8 units | 0%; 8 units | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, longbow_volley (volley) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, undermine (suppress) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, volley_fire (sweep) | 80-100% of corsair / 20-30% of cuirassier | 240 HP: 82% / 24% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, smoke_screen (cloud) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, broadside (bombard) | 80-100% of corsair / 20-30% of cuirassier | 270 HP: 93% / 26% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, boarding_nets (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of corsair | 12.8 unit-s per 100 g; damage 33% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, cannon_salute (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of corsair | 16.0 unit-s per 100 g; damage 45% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, rocket_volley (volley) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, horse_artillery (frontBarrage) | 60-95% of corsair / 15-27% of cuirassier | 230 HP: 79% / 23% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sharpshooter (strike) | 55-65% of cuirassier; never kills a full cuirassier or bronze_cannon | 610: 60%; bronze_cannon takes 305 of 500 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, gun_line (sweep) | 80-100% of riveter / 20-30% of steam_golem | 280 HP: 85% / 24% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, iron_horse (charge) | 60-95% of riveter / 15-27% of steam_golem | 260 HP: 79% / 22% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, zeppelin_raid (bombard) | 80-100% of riveter / 20-30% of steam_golem | 281 HP: 85% / 24% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, barbed_wire (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of riveter | 19.2 unit-s per 100 g; damage 36% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, great_magnet (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of riveter | 12.8 unit-s per 100 g; damage 34% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, shrapnel_shells (volley) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, railway_gun (strike) | 55-65% of steam_golem; never kills a full steam_golem or sapper | 710: 60%; sapper takes 355 of 560 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, field_hospital (mend) | shields + heals ≤ 70% of riveter; stats within the A18.2 caps; ≤ 8 units | 68%; 8 units | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, strafing_run (sweep) | 80-100% of trench_raider / 20-30% of tankette | 360 HP: 91% / 26% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, paratroopers (drop) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, carpet_bomber (bombard) | 80-100% of trench_raider / 20-30% of tankette | 360 HP: 91% / 26% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, aa_screen (flak) | ≤ 100% of gyrocopter at the centre | 720 of 740: 97% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, concussion_shells (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of trench_raider | 20.0 unit-s per 100 g; damage 45% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, creeping_barrage (volley) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, tank_rush (charge) | 60-95% of trench_raider / 15-27% of tankette | 340 HP: 86% / 25% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, sniper_team (strike) | 55-65% of tankette; never kills a full tankette or gyrocopter | 895: 65%; gyrocopter takes 447 of 740 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, orbital_lance (sweep) | 80-100% of photon_knight / 20-30% of walker_mech | 450 HP: 80% / 24% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, drone_swarm (frontBarrage) | 60-95% of photon_knight / 15-27% of walker_mech | 350 HP: 63% / 19% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, point_defense (bombard) | 80-100% of photon_knight / 20-30% of walker_mech | 540 HP: 96% / 29% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, stasis_field (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of photon_knight | 24.0 unit-s per 100 g; damage 0% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, nano_mesh (snare) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of photon_knight | 24.0 unit-s per 100 g; damage 32% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, nanite_surge (mend) | shields + heals ≤ 70% of photon_knight; stats within the A18.2 caps; ≤ 8 units | 60%; 8 units | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, target_painter (signal) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, emp_blackout (suppress) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, starfall (bombard) | 80-100% of star_legionnaire / 20-30% of hover_tank | 608 HP: 87% / 24% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, comet_run (charge) | 60-95% of star_legionnaire / 15-27% of hover_tank | 600 HP: 86% / 24% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, singularity (pull) | ≥ 12 disabled unit-s per 100 g; damage 30-40% of star_legionnaire | 12.0 unit-s per 100 g; damage 31% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, solar_flare (sweep) | 80-100% of star_legionnaire / 20-30% of hover_tank | 560 HP: 80% / 22% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, pulsar_pulse (stun) | ≥ 12 disabled unit-s per 100 g; damage 0-45% of star_legionnaire | 16.0 unit-s per 100 g; damage 24% | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, warp_strike (drop) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, meteor_drizzle (volley) | no static budget (gated through its ±3 row) | - | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Power budget, ion_cannon (strike) | 55-65% of hover_tank; never kills a full hover_tank or warp_stalker | 1500: 60%; warp_stalker takes 750 of 1600 | PASS | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Damage per gold per card | reported, not gated | 46 cards, see table | INFO | d20a3fe7 | 2026-12-25 08:18 | g7.mirror.full/balance.json |  |
| G7 | Matches that crashed (balance, g7.mirror.standard) | 0 | 0 of 2000 | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War median length | 10:30 ± 30 s (A18.12) | 10:23 | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War matches between 8:30 and 12:30 | ≥ 80% | 65.3% | FAIL | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War Final Bell rate | ≤ 8% (A18.12) | 7.0% | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War first clash (median) | 0:11-0:16 (A17.14) | 0:13 | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War contact between the turret covers | reported, not gated | 66.3% | INFO | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json | share of seconds with a contact point (A17.14, reported) |
| G7 | Standard War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 2 (median) | 1:30-1:45 (A18.3.1) | 1:56 | FAIL | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:56 | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 3 (median) | 1:35-1:50 (A18.3.1) | 2:04 | FAIL | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 3 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:04 | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 4 (median) | 1:40-1:55 (A18.3.1) | 2:14 | FAIL | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War stay in position 4 is not under 75 s | ≥ 1:15 (A18.3.1) | 2:14 | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: the winner's lead at the 3rd evolve (median) | ≤ 30 s (A18.12) | 15.4 s | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: research share of gold | 15-25% (A18.12) | 17.2% | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: research items per side (median) | 5-8 (A18.12) | 7.0 | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War first-mover advantage (side 0 score) | 47-53% | 48.9% [46.7, 51.1] | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War turret share of kills | reported, not gated | 5.3% | INFO | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json | reported only (A16.5) |
| G7 | Standard War: power share of gold | 8-16% (A2.9.12) | 13.2% | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: power share of enemy value killed | 5-12% (A2.9.12) | 18.9% | FAIL | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 41.2% | FAIL | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 300 (max 495) | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.04) | FAIL | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: age stays with a cast | ≥ 70% (A2.9.12) | 73.3% | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: age stays with a Field cast | ≥ 50% (A2.9.12) | 63.7% | PASS | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 1.04 | FAIL | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json |  |
| G7 | Standard War: casts per side per match (median) | reported, not gated | 10.0 | INFO | d20a3fe7 | 2026-12-25 08:15 | g7.mirror.standard/balance.json | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| G7 | Matches that crashed (balance, g7.mirror.short) | 0 | 0 of 2000 | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War median length | 7:00 ± 30 s (A18.12) | 7:15 | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War matches between 5:30 and 8:30 | ≥ 80% | 89.6% | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War Final Bell rate | ≤ 10% (A18.12) | 2.2% | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War first clash (median) | 0:11-0:16 (A17.14) | 0:13 | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War contact between the turret covers | reported, not gated | 66.7% | INFO | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json | share of seconds with a contact point (A17.14, reported) |
| G7 | Short War stay in position 1 (median) | 1:00-1:15 (A18.3.1) | 1:11 | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War stay in position 2 (median) | reported, not gated | 1:56 | INFO | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json | 1:30-1:45 (A18.3.1) |
| G7 | Short War stay in position 2 is not under 75 s | ≥ 1:15 (A18.3.1) | 1:56 | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: research share of gold | 15-25% (A18.12) | 16.9% | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: research items per side (median) | reported, not gated | 5.0 | INFO | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json | reported |
| G7 | Short War: power share of gold | 8-16% (A2.9.12) | 13.6% | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: power share of enemy value killed | 5-12% (A2.9.12) | 16.8% | FAIL | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: enemy army value touched by one cast (army ≥ 750, p50) | ≤ 40% (A2.9.12) | 36.2% | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: largest single cast, card value killed (p99) | ≤ 350 (A2.9.12) | 250 (max 550) | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: casts per side per age stay (median) | 1.5-3.5 (A2.9.12) | 1.0 (mean 2.49) | FAIL | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: age stays with a cast | ≥ 70% (A2.9.12) | 75.7% | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: age stays with a Field cast | ≥ 50% (A2.9.12) | 72.8% | PASS | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: value per gold of damaging casts (median) | 1.2-2 (A2.9.12) | 0.97 | FAIL | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json |  |
| G7 | Short War: casts per side per match (median) | reported, not gated | 8.0 | INFO | d20a3fe7 | 2026-12-25 08:12 | g7.mirror.short/balance.json | reported (A2.9.12: Short 5-11, Standard 9-18, Full 13-26) |
| G7 | Matches that crashed (exploits, g5.full) | 0 | 0 of 2800 | PASS | d20a3fe7 | 2026-12-25 08:05 | g5.full/exploits.json |  |
| G7 | Matches that crashed (exploits, g5.standard) | 0 | 0 of 2800 | PASS | d20a3fe7 | 2026-12-25 08:01 | g5.standard/exploits.json |  |
| G7 | Matches that crashed (exploits, g5.short) | 0 | 0 of 2800 | PASS | d20a3fe7 | 2026-12-25 07:58 | g5.short/exploits.json |  |
| G8 | stone: Heavy Commons vs bonker | ≥ 65.0% each | tuskback 77.2%, woolly_rhino 83.7% | PASS | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G8 | bronze: Heavy Commons vs hoplite | ≥ 65.0% each | war_chariot 79.2%, war_elephant 81.8% | PASS | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G8 | medieval: Heavy Commons vs footman | ≥ 65.0% each | destrier_knight 71.1%, greatsword_knight 76.3% | PASS | d20a3fe7 | 2026-12-25 08:24 | static |  |
| G9 | Worst-case Full War per unit-tick: the drop over the live content | ≤ +15% | +5.9% (0.89 against 0.84 µs; unit-ticks 721635 against 619755) | PASS | d20a3fe7 | 2026-12-25 08:23 | bench/bench.json |  |
| G9 | Worst-case Full War on the drop's content | ≤ 850 ms (B3) | 641 ms | PASS | d20a3fe7 | 2026-12-25 08:23 | bench/bench.json |  |
| G9 | Worst-case Full War with the Legion | ≤ 850 ms (B3) | 684 ms | PASS | d20a3fe7 | 2026-12-25 08:23 | bench/bench.json |  |
| G9 | Worst-case Full War, raw: the drop over the live content | reported, not gated | +23.4% (641 against 520 ms) | INFO | d20a3fe7 | 2026-12-25 08:23 | bench/bench.json | reported: the drop's battle keeps more troops alive, so the raw ratio counts the bigger armies as code |
| G9 | Worst-case Full War per unit-tick, fastest replays: the drop over the live content | reported, not gated | +8.2% (529 against 420 ms) | INFO | d20a3fe7 | 2026-12-25 08:23 | bench/bench.json | reported beside the gated medians: interference only ever adds time |
| G9 | Battle sizes (ticks, units spawned, unit-ticks) | reported, not gated | live content: 20380 ticks, 810 units, 619755 unit-ticks; drop content: 20920 ticks, 735 units, 721635 unit-ticks; drop content with the Legion: 20700 ticks, 761 units, 704765 unit-ticks | INFO | d20a3fe7 | 2026-12-25 08:23 | bench/bench.json |  |
| G10 | Readability | captures of every tell (SIG-VIEW) and the owner's video check | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | SIG-VIEW captures and the owner's video check |
| WP | War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | no drop report yet |
| RAID | New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | - | PENDING | d20a3fe7 | 2026-12-25 08:24 | static | no drop report yet |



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
| bonker | shove | tuskback | 77.2% | - | PASS |  |
| bonker | shove | woolly_rhino | 83.7% | - | PASS |  |
| bonker | shove | cave_bear | 82.0% | - | PASS |  |
| pebbler | ricochet | hide_shield | 71.2% | - | PASS |  |
| pebbler | ricochet | atlatl_thrower | 91.2% | - | PASS |  |
| pebbler | ricochet | sabertooth | 70.5% | - | PASS |  |
| tuskback | momentum | spear_hunter | 78.6% | - | PASS |  |
| tuskback | momentum | boulder_hurler | 77.3% | - | PASS |  |
| tuskback | momentum | hunting_wolves | 27.9% | charge: 89.2% | PASS | scenario charge: 89.2% (counter scores ≥ 60.0%); 15 × hunting_wolves holding at 450 vs 5 × tuskback charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| spear_hunter | reach | bonker | 72.6% | - | PASS |  |
| spear_hunter | reach | hunting_wolves | 66.8% | - | PASS |  |
| spear_hunter | reach | pebbler | 66.2% | - | PASS |  |
| drum_shaman | aura | sabertooth | 92.8% | - | PASS |  |
| drum_shaman | aura | atlatl_thrower | 100.0% | - | PASS |  |
| drum_shaman | aura | rockfall_shaman | 100.0% | - | PASS |  |
| sabertooth | leap | cave_bear | 77.7% | - | PASS |  |
| sabertooth | leap | woolly_rhino | 68.4% | - | PASS |  |
| sabertooth | leap | tuskback | 69.3% | - | PASS |  |
| mammoth_matriarch | riders | spear_hunter | 27.3% | - | FAIL | below 60 in the matrix; no scenario fits this family |
| mammoth_matriarch | riders | boulder_hurler | 43.7% | front: 38.8% | FAIL | scenario front: 38.8% (counter scores ≥ 60.0%); 7 × boulder_hurler vs 2 × mammoth_matriarch, both behind a front of 2 × bonker, both on Charge |
| hunting_wolves | squad | woolly_rhino | 72.5% | - | PASS |  |
| hunting_wolves | squad | cave_bear | 77.3% | - | PASS |  |
| hide_shield | cover | atlatl_thrower | 36.4% | G6's cut: value 0.0; equal gold 58.9% | PASS | breaker (G6's cut, cover.off.hide_shield): value 0.0 against it, 13.0 against pebbler (cut 13.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 58.9% |
| hide_shield | cover | rockfall_shaman | 23.4% | G6's cut: value 1.0; equal gold 28.4% | PASS | breaker (G6's cut, cover.off.hide_shield): value 1.0 against it, 13.0 against pebbler (cut 12.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 28.4% |
| hide_shield | cover | boulder_hurler | 27.5% | G6's cut: value 0.0; equal gold 20.7% | PASS | breaker (G6's cut, cover.off.hide_shield): value 0.0 against it, 13.0 against pebbler (cut 13.0; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 20.7% |
| hide_shield | cover | tuskback | 80.2% | - | PASS |  |
| torch_runner | raider | bonker | 47.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × bonker holding its gate; raid 0 of 3600 base HP per run; counter scores 83.4%; 0 run-pasts |
| torch_runner | raider | hide_shield | 45.2% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hide_shield holding its gate; raid 0 of 3600 base HP per run; counter scores 86.6%; 0 run-pasts |
| torch_runner | raider | hunting_wolves | 40.5% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × torch_runner vs 14 × hunting_wolves holding its gate; raid 0 of 3600 base HP per run; counter scores 87.1%; 0 run-pasts |
| bolas_thrower | snag | hide_shield | 89.6% | - | PASS |  |
| bolas_thrower | snag | atlatl_thrower | 97.6% | - | PASS |  |
| bolas_thrower | snag | sabertooth | 89.5% | - | PASS |  |
| woolly_rhino | hardened | boulder_hurler | 87.7% | - | PASS |  |
| woolly_rhino | hardened | spear_hunter | 86.7% | - | PASS |  |
| woolly_rhino | hardened | cave_bear | 72.3% | - | PASS |  |
| atlatl_thrower | longRange | sabertooth | 73.7% | - | PASS |  |
| atlatl_thrower | longRange | mammoth_matriarch | 91.1% | - | PASS |  |
| boulder_hurler | shatter | bonker | 73.2% | - | PASS |  |
| boulder_hurler | shatter | hunting_wolves | 71.2% | - | PASS |  |
| boulder_hurler | shatter | sabertooth | 74.6% | - | PASS |  |
| herbalist | heal | sabertooth | 93.5% | - | PASS |  |
| herbalist | heal | atlatl_thrower | 100.0% | - | PASS |  |
| herbalist | heal | rockfall_shaman | 89.3% | - | PASS |  |
| pelt_rager | frenzy | woolly_rhino | 81.8% | - | PASS |  |
| pelt_rager | frenzy | tuskback | 72.5% | - | PASS |  |
| pelt_rager | frenzy | cave_bear | 79.9% | - | PASS |  |
| beast_caller | summon | pebbler | 97.0% | - | PASS |  |
| beast_caller | summon | sabertooth | 89.1% | - | PASS |  |
| beast_caller | summon | atlatl_thrower | 100.0% | - | PASS |  |
| cave_bear | daze | spear_hunter | 76.7% | - | PASS |  |
| cave_bear | daze | boulder_hurler | 82.1% | - | PASS |  |
| cave_bear | daze | mammoth_matriarch | 81.1% | - | PASS |  |
| rockfall_shaman | callIn | sabertooth | 82.5% | - | PASS |  |
| rockfall_shaman | callIn | atlatl_thrower | 79.5% | - | PASS |  |
| elk_chieftain | warCry | spear_hunter | 85.3% | - | PASS |  |
| elk_chieftain | warCry | boulder_hurler | 91.5% | - | PASS |  |
| hoplite | shove | war_chariot | 79.2% | - | PASS |  |
| hoplite | shove | war_elephant | 81.8% | - | PASS |  |
| hoplite | shove | minotaur | 73.6% | - | PASS |  |
| javelineer | pierce | shield_bearer | 75.2% | - | PASS |  |
| javelineer | pierce | cretan_archer | 91.6% | - | PASS |  |
| javelineer | pierce | amazon_rider | 65.5% | - | PASS |  |
| war_chariot | momentum | phalangite | 80.2% | - | PASS |  |
| war_chariot | momentum | belly_bowman | 81.5% | - | PASS |  |
| phalangite | reach | hoplite | 68.7% | - | PASS |  |
| phalangite | reach | shield_bearer | 67.3% | - | PASS |  |
| phalangite | reach | javelineer | 66.2% | - | PASS |  |
| standard_bearer | aura | amazon_rider | 92.4% | - | PASS |  |
| standard_bearer | aura | cretan_archer | 100.0% | - | PASS |  |
| standard_bearer | aura | scorpion | 100.0% | - | PASS |  |
| scorpion | siegeRange | amazon_rider | 87.2% | - | PASS |  |
| scorpion | siegeRange | cretan_archer | 85.7% | - | PASS |  |
| bronze_colossus | deathBlast | belly_bowman | 89.6% | - | PASS |  |
| shield_bearer | cover | cretan_archer | 36.2% | G6's cut: value 0.0; equal gold 53.9% | PASS | breaker (G6's cut, cover.off.shield_bearer): value 0.0 against it, 12.2 against javelineer (cut 12.2; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 53.9% |
| shield_bearer | cover | scorpion | 6.7% | G6's cut: value 0.0; equal gold 13.6% | PASS | breaker (G6's cut, cover.off.shield_bearer): value 0.0 against it, 12.2 against javelineer (cut 12.2; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 13.6% |
| shield_bearer | cover | bronze_colossus | 88.6% | - | PASS |  |
| thracian_raider | raider | hoplite | 48.4% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × hoplite holding its gate; raid 0 of 3567 base HP per run; counter scores 85.0%; 0 run-pasts |
| thracian_raider | raider | shield_bearer | 51.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × thracian_raider vs 14 × shield_bearer holding its gate; raid 0 of 3567 base HP per run; counter scores 87.9%; 0 run-pasts |
| thracian_raider | raider | war_elephant | 67.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 15 × thracian_raider vs 5 × war_elephant holding its gate; raid 0 of 3567 base HP per run; counter scores 79.8%; 0 run-pasts |
| rhodian_slingers | squad | discus_thrower | 70.2% | - | PASS |  |
| rhodian_slingers | squad | cretan_archer | 96.0% | - | PASS |  |
| rhodian_slingers | squad | javelineer | 76.7% | - | PASS |  |
| discus_thrower | ricochet | shield_bearer | 89.3% | - | PASS |  |
| discus_thrower | ricochet | cretan_archer | 93.9% | - | PASS |  |
| discus_thrower | ricochet | amazon_rider | 83.5% | - | PASS |  |
| war_elephant | hardened | belly_bowman | 91.7% | - | PASS |  |
| war_elephant | hardened | phalangite | 87.0% | - | PASS |  |
| war_elephant | hardened | war_chariot | 66.4% | - | PASS |  |
| cretan_archer | longRange | amazon_rider | 82.4% | - | PASS |  |
| cretan_archer | longRange | scorpion | 14.3% | artillery: 97.8% | PASS | scenario artillery: 97.8% (counter scores ≥ 60.0%); 3 × scorpion vs 8 × cretan_archer behind a screen of 2 × hoplite (both sides screened) |
| belly_bowman | aimedShot | hoplite | 71.0% | - | PASS |  |
| belly_bowman | aimedShot | shield_bearer | 75.4% | - | PASS |  |
| belly_bowman | aimedShot | rhodian_slingers | 23.7% | aim: 77.1% | PASS | scenario aim: 77.1% (counter scores ≥ 60.0%); 8 × rhodian_slingers starting on 6 × belly_bowman; 0 aims spoiled over 5 runs |
| aulos_piper | warCry | amazon_rider | 93.3% | - | PASS |  |
| aulos_piper | warCry | cretan_archer | 100.0% | - | PASS |  |
| tragic_chorus | dread | amazon_rider | 90.4% | - | PASS |  |
| tragic_chorus | dread | cretan_archer | 100.0% | - | PASS |  |
| tragic_chorus | dread | scorpion | 100.0% | - | PASS |  |
| wooden_horse | siege | bronze_colossus | 85.8% | - | PASS |  |
| amazon_rider | leap | minotaur | 65.1% | - | PASS |  |
| amazon_rider | leap | war_elephant | 68.8% | - | PASS |  |
| amazon_rider | leap | war_chariot | 69.8% | - | PASS |  |
| minotaur | frenzy | belly_bowman | 94.9% | - | PASS |  |
| minotaur | frenzy | phalangite | 86.6% | - | PASS |  |
| hydra | cleave | belly_bowman | 96.9% | - | PASS |  |
| hydra | cleave | phalangite | 75.2% | - | PASS |  |
| legion | testudo | scorpion | 8.7% | G6's cut: value 0.0; equal gold 20.6% | PASS | breaker (G6's cut, testudo.off): value 0.0 against it, 6.6 against javelineer (cut 6.6; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario testudo): 20.6% |
| legion | testudo | war_elephant | 80.8% | - | PASS |  |
| legion | testudo | war_chariot | 79.5% | - | PASS |  |
| footman | cover | yeoman_archer | 39.3% | G6's cut: value 0.0; equal gold 98.8% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 9.9 against longbowman (cut 9.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 98.8% |
| footman | cover | flailman | 50.0% | G6's cut: value 0.0; equal gold 64.2% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 9.9 against longbowman (cut 9.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 64.2% |
| footman | cover | mangonel_cart | 11.3% | G6's cut: value 0.0; equal gold 34.6% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 9.9 against longbowman (cut 9.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 34.6% |
| footman | cover | alchemist | 19.2% | G6's cut: value 0.0; equal gold 29.1% | PASS | breaker (G6's cut, cover.off.footman): value 0.0 against it, 9.9 against longbowman (cut 9.9; passes at ≤ 0 or a cut ≥ 5); at equal gold (scenario cover): 29.1% |
| longbowman | snag | footman | 83.4% | - | PASS |  |
| longbowman | snag | yeoman_archer | 94.4% | - | PASS |  |
| longbowman | snag | kennel_master | 84.2% | - | PASS |  |
| destrier_knight | momentum | pikeman | 85.8% | - | PASS |  |
| destrier_knight | momentum | warhammer_sergeant | 81.5% | - | PASS |  |
| destrier_knight | momentum | squire_pair | 17.6% | charge: 83.5% | PASS | scenario charge: 83.5% (counter scores ≥ 60.0%); 15 × squire_pair holding at 450 vs 5 × destrier_knight charging in from p 250 at full run-up; 15 charge swings over 5 runs |
| pikeman | reach | footman | 72.2% | - | PASS |  |
| pikeman | reach | flailman | 72.2% | - | PASS |  |
| pikeman | reach | brigand | 63.2% | - | PASS |  |
| friar | heal | yeoman_archer | 100.0% | - | PASS |  |
| friar | heal | mangonel_cart | 100.0% | - | PASS |  |
| friar | heal | kennel_master | 92.9% | - | PASS |  |
| battering_ram | siege | pikeman | 98.6% | - | PASS |  |
| battering_ram | siege | warhammer_sergeant | 97.7% | - | PASS |  |
| battering_ram | siege | footman | 91.2% | - | PASS |  |
| ursa_paladin | daze | pikeman | 67.6% | - | PASS |  |
| ursa_paladin | daze | warhammer_sergeant | 69.3% | - | PASS |  |
| ursa_paladin | daze | kennel_master | 87.0% | - | PASS |  |
| squire_pair | squad | greatsword_knight | 82.7% | - | PASS |  |
| squire_pair | squad | ursa_paladin | 82.0% | - | PASS |  |
| squire_pair | squad | lindworm | 72.5% | - | PASS |  |
| flailman | shatter | destrier_knight | 71.1% | - | PASS |  |
| flailman | shatter | greatsword_knight | 76.3% | - | PASS |  |
| flailman | shatter | kennel_master | 74.0% | - | PASS |  |
| brigand | raider | footman | 58.1% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × footman holding its gate; raid 0 of 4368 base HP per run; counter scores 84.8%; 0 run-pasts |
| brigand | raider | squire_pair | 41.2% | raider: raid kept 0% | PASS | raider scenario (the matrix does not judge raiders): raid kept 0% (≤ 25% of the open raid); 14 × brigand vs 14 × squire_pair holding its gate; raid 0 of 4368 base HP per run; counter scores 88.6%; 0 run-pasts |
| crossbowman | aimedShot | footman | 83.6% | - | PASS |  |
| crossbowman | aimedShot | squire_pair | 82.0% | - | PASS |  |
| crossbowman | aimedShot | kennel_master | 88.1% | - | PASS |  |
| greatsword_knight | cleave | pikeman | 83.0% | - | PASS |  |
| greatsword_knight | cleave | warhammer_sergeant | 77.4% | - | PASS |  |
| greatsword_knight | cleave | kennel_master | 71.3% | - | PASS |  |
| yeoman_archer | longRange | mangonel_cart | 19.7% | artillery: 100.0% | PASS | scenario artillery: 100.0% (counter scores ≥ 60.0%); 3 × mangonel_cart vs 8 × yeoman_archer behind a screen of 2 × squire_pair (both sides screened) |
| yeoman_archer | longRange | destrier_knight | 81.0% | - | PASS |  |
| warhammer_sergeant | sunder | footman | 70.5% | - | PASS |  |
| warhammer_sergeant | sunder | flailman | 70.5% | - | PASS |  |
| warhammer_sergeant | sunder | kennel_master | 82.3% | - | PASS |  |
| herald | warCry | yeoman_archer | 100.0% | - | PASS |  |
| herald | warCry | mangonel_cart | 100.0% | - | PASS |  |
| herald | warCry | kennel_master | 93.8% | - | PASS |  |
| kennel_master | summon | yeoman_archer | 85.8% | - | PASS |  |
| mangonel_cart | siegeRange | yeoman_archer | 80.3% | - | PASS |  |
| mangonel_cart | siegeRange | kennel_master | 82.7% | - | PASS |  |
| siege_belfry | riders | kennel_master | 61.4% | - | PASS |  |
| alchemist | callIn | yeoman_archer | 79.4% | - | PASS |  |
| alchemist | callIn | kennel_master | 85.8% | - | PASS |  |
| lindworm | cone | warhammer_sergeant | 67.2% | - | PASS |  |
| lindworm | cone | kennel_master | 70.6% | - | PASS |  |
| lindworm | cone | ursa_paladin | 77.5% | - | PASS |  |
| war_hound | leap | greatsword_knight | - | - | SKIPPED | hidden card: no matrix row (its summoner is judged) |



## G3 answers



| Card | Age | Cost | Answers ≥ 55 | Verdict |
| --- | --- | --- | --- | --- |
| bonker | stone | 50 | mammoth_matriarch 90.3%, woolly_rhino 83.7%, cave_bear 82.0%, tuskback 77.2% | FAIL |
| pebbler | stone | 75 | atlatl_thrower 91.2%, mammoth_matriarch 80.1%, woolly_rhino 76.8%, cave_bear 75.3%, hide_shield 71.2%, sabertooth 70.5%, hunting_wolves 70.4%, tuskback 70.0%, pelt_rager 65.6%, bonker 59.7% | PASS |
| tuskback | stone | 150 | mammoth_matriarch 83.9%, spear_hunter 78.6%, boulder_hurler 77.3%, cave_bear 67.1% | PASS |
| spear_hunter | stone | 100 | mammoth_matriarch 72.7%, bonker 72.6%, pelt_rager 71.8%, torch_runner 70.0%, hide_shield 69.2%, hunting_wolves 66.8%, pebbler 66.2%, sabertooth 64.7% | PASS |
| drum_shaman | stone | 110 | pebbler 100.0%, atlatl_thrower 100.0%, rockfall_shaman 100.0%, mammoth_matriarch 95.5%, cave_bear 94.1%, hide_shield 93.5%, woolly_rhino 93.0%, sabertooth 92.8%, tuskback 91.5%, pelt_rager 90.9%, hunting_wolves 90.5%, bonker 90.0%, bolas_thrower 84.6%, elk_chieftain 83.1%, spear_hunter 74.9%, boulder_hurler 56.5% | PASS |
| sabertooth | stone | 200 | mammoth_matriarch 89.0%, cave_bear 77.7%, tuskback 69.3%, woolly_rhino 68.4%, torch_runner 62.5%, pelt_rager 59.3% | PASS |
| mammoth_matriarch | stone | 350 | - | FAIL |
| hunting_wolves | stone | 50 | mammoth_matriarch 89.8%, cave_bear 77.3%, woolly_rhino 72.5%, tuskback 72.1%, sabertooth 71.8%, bonker 61.7%, pelt_rager 60.6%, torch_runner 59.5%, hide_shield 55.2% | PASS |
| hide_shield | stone | 50 | mammoth_matriarch 91.7%, cave_bear 84.3%, woolly_rhino 84.1%, tuskback 80.2%, pelt_rager 58.5%, bonker 58.4% | PASS |
| torch_runner | stone | 50 | mammoth_matriarch 86.5%, cave_bear 82.7%, atlatl_thrower 74.6%, woolly_rhino 70.0%, pebbler 66.5%, tuskback 66.2%, rockfall_shaman 57.9%, bolas_thrower 57.8%, boulder_hurler 56.9% | FAIL |
| bolas_thrower | stone | 75 | atlatl_thrower 97.6%, woolly_rhino 92.0%, mammoth_matriarch 91.9%, cave_bear 91.3%, hide_shield 89.6%, sabertooth 89.5%, tuskback 87.9%, hunting_wolves 86.8%, rockfall_shaman 86.8%, pelt_rager 86.7%, pebbler 86.5%, bonker 85.6%, spear_hunter 78.8%, boulder_hurler 77.6%, elk_chieftain 73.7% | PASS |
| woolly_rhino | stone | 150 | boulder_hurler 87.7%, mammoth_matriarch 87.4%, spear_hunter 86.7%, cave_bear 72.3%, tuskback 60.3% | PASS |
| atlatl_thrower | stone | 75 | cave_bear 100.0%, mammoth_matriarch 91.1%, woolly_rhino 81.0%, tuskback 80.9%, elk_chieftain 80.8%, spear_hunter 75.0%, sabertooth 73.7%, pelt_rager 71.5%, bonker 68.4%, hide_shield 63.6%, hunting_wolves 58.5% | PASS |
| boulder_hurler | stone | 100 | atlatl_thrower 93.8%, herbalist 84.8%, pelt_rager 76.7%, pebbler 74.8%, sabertooth 74.6%, bonker 73.2%, hide_shield 72.5%, hunting_wolves 71.2%, spear_hunter 59.1%, mammoth_matriarch 56.3% | PASS |
| herbalist | stone | 110 | pebbler 100.0%, atlatl_thrower 100.0%, cave_bear 95.8%, mammoth_matriarch 95.5%, sabertooth 93.5%, woolly_rhino 92.5%, tuskback 91.2%, rockfall_shaman 89.3%, pelt_rager 87.6%, bonker 86.1%, hide_shield 84.3%, elk_chieftain 82.3%, hunting_wolves 67.9%, spear_hunter 59.4% | PASS |
| pelt_rager | stone | 50 | mammoth_matriarch 89.6%, woolly_rhino 81.8%, cave_bear 79.9%, tuskback 72.5% | FAIL |
| beast_caller | stone | 200 | atlatl_thrower 100.0%, herbalist 100.0%, mammoth_matriarch 98.5%, pebbler 97.0%, boulder_hurler 96.0%, spear_hunter 95.8%, cave_bear 93.6%, woolly_rhino 92.3%, tuskback 91.7%, sabertooth 89.1%, drum_shaman 86.5%, rockfall_shaman 82.7%, pelt_rager 81.4%, bonker 79.0%, hide_shield 73.0%, hunting_wolves 69.1%, bolas_thrower 60.5%, elk_chieftain 60.1% | PASS |
| cave_bear | stone | 200 | boulder_hurler 82.1%, mammoth_matriarch 81.1%, spear_hunter 76.7% | PASS |
| rockfall_shaman | stone | 200 | mammoth_matriarch 96.0%, cave_bear 90.8%, woolly_rhino 83.4%, elk_chieftain 83.3%, sabertooth 82.5%, tuskback 82.0%, atlatl_thrower 79.5%, pelt_rager 77.9%, hunting_wolves 77.7%, hide_shield 76.6%, bonker 72.8%, spear_hunter 64.5%, pebbler 63.5% | PASS |
| elk_chieftain | stone | 350 | boulder_hurler 91.5%, mammoth_matriarch 87.1%, spear_hunter 85.3%, cave_bear 80.8%, pebbler 75.9%, tuskback 75.5%, woolly_rhino 72.5%, torch_runner 70.7%, sabertooth 67.9%, bonker 67.4%, hunting_wolves 65.2%, pelt_rager 63.1% | PASS |
| hoplite | bronze | 50 | bronze_colossus 88.8%, war_elephant 81.8%, war_chariot 79.2%, minotaur 73.6%, wooden_horse 69.9% | FAIL |
| javelineer | bronze | 75 | cretan_archer 91.6%, war_elephant 76.6%, shield_bearer 75.2%, war_chariot 74.8%, bronze_colossus 74.7%, wooden_horse 70.1%, minotaur 69.9%, legion 68.7%, amazon_rider 65.5%, hoplite 61.8% | PASS |
| war_chariot | bronze | 150 | belly_bowman 81.5%, phalangite 80.2%, bronze_colossus 78.0%, wooden_horse 57.7% | PASS |
| phalangite | bronze | 100 | belly_bowman 71.7%, hoplite 68.7%, thracian_raider 68.0%, shield_bearer 67.3%, javelineer 66.2%, legion 62.7%, amazon_rider 62.6%, wooden_horse 58.1% | PASS |
| standard_bearer | bronze | 110 | javelineer 100.0%, discus_thrower 100.0%, cretan_archer 100.0%, belly_bowman 100.0%, scorpion 100.0%, shield_bearer 94.2%, bronze_colossus 94.0%, war_elephant 93.2%, amazon_rider 92.4%, hoplite 90.9%, war_chariot 90.8%, minotaur 89.6%, wooden_horse 87.7%, rhodian_slingers 86.5%, legion 85.6%, hydra 84.6%, phalangite 77.7% | PASS |
| scorpion | bronze | 200 | war_elephant 94.3%, bronze_colossus 93.7%, shield_bearer 93.3%, minotaur 92.7%, war_chariot 92.4%, wooden_horse 92.0%, hoplite 91.6%, hydra 91.3%, legion 91.3%, phalangite 87.5%, amazon_rider 87.2%, cretan_archer 85.7%, belly_bowman 85.5%, javelineer 69.5% | PASS |
| bronze_colossus | bronze | 350 | belly_bowman 89.6% | FAIL |
| shield_bearer | bronze | 50 | bronze_colossus 88.6%, war_elephant 84.7%, war_chariot 80.8%, minotaur 77.0%, wooden_horse 71.6%, hydra 67.0%, amazon_rider 59.7% | FAIL |
| thracian_raider | bronze | 50 | bronze_colossus 82.8%, cretan_archer 80.1%, javelineer 68.4%, war_chariot 67.3%, war_elephant 67.1%, wooden_horse 65.8%, scorpion 62.1%, minotaur 60.8%, belly_bowman 60.7%, rhodian_slingers 60.1%, discus_thrower 59.9% | FAIL |
| rhodian_slingers | bronze | 75 | cretan_archer 96.0%, shield_bearer 87.0%, bronze_colossus 84.4%, war_elephant 83.7%, hoplite 82.8%, wooden_horse 82.0%, war_chariot 80.0%, legion 79.2%, amazon_rider 79.0%, javelineer 76.7%, belly_bowman 76.3%, minotaur 74.0%, discus_thrower 70.2%, phalangite 65.6%, scorpion 60.3%, hydra 59.1% | PASS |
| discus_thrower | bronze | 75 | cretan_archer 93.9%, war_chariot 90.8%, shield_bearer 89.3%, war_elephant 89.0%, bronze_colossus 88.4%, minotaur 85.5%, belly_bowman 83.9%, javelineer 83.7%, amazon_rider 83.5%, legion 82.8%, hoplite 81.5%, wooden_horse 76.4%, phalangite 72.3%, hydra 69.1%, scorpion 60.6% | PASS |
| war_elephant | bronze | 150 | belly_bowman 91.7%, phalangite 87.0%, bronze_colossus 82.9%, war_chariot 66.4%, wooden_horse 57.5% | PASS |
| cretan_archer | bronze | 75 | minotaur 100.0%, bronze_colossus 89.6%, wooden_horse 87.3%, war_chariot 87.2%, hydra 85.6%, war_elephant 83.9%, amazon_rider 82.4%, phalangite 75.0%, legion 69.7%, hoplite 68.8%, shield_bearer 63.8% | PASS |
| belly_bowman | bronze | 100 | cretan_archer 90.8%, shield_bearer 75.4%, hoplite 71.0%, legion 70.3%, wooden_horse 56.7% | PASS |
| aulos_piper | bronze | 110 | javelineer 100.0%, discus_thrower 100.0%, cretan_archer 100.0%, belly_bowman 100.0%, scorpion 100.0%, bronze_colossus 94.7%, shield_bearer 94.7%, war_elephant 94.0%, amazon_rider 93.3%, hoplite 91.8%, war_chariot 91.8%, minotaur 90.8%, wooden_horse 88.8%, legion 87.4%, hydra 86.6%, rhodian_slingers 86.5%, phalangite 80.4% | PASS |
| tragic_chorus | bronze | 110 | javelineer 100.0%, discus_thrower 100.0%, cretan_archer 100.0%, belly_bowman 100.0%, scorpion 100.0%, bronze_colossus 94.0%, shield_bearer 93.9%, war_elephant 92.1%, hoplite 91.4%, amazon_rider 90.4%, war_chariot 90.2%, minotaur 90.2%, wooden_horse 88.5%, hydra 87.9%, legion 87.0%, rhodian_slingers 83.1%, phalangite 76.3% | PASS |
| wooden_horse | bronze | 200 | bronze_colossus 85.8% | FAIL |
| amazon_rider | bronze | 200 | bronze_colossus 86.9%, wooden_horse 69.9%, war_chariot 69.8%, war_elephant 68.8%, minotaur 65.1%, legion 59.6%, hoplite 57.0% | PASS |
| minotaur | bronze | 200 | belly_bowman 94.9%, phalangite 86.6%, bronze_colossus 78.3%, wooden_horse 64.6%, war_chariot 61.9% | PASS |
| hydra | bronze | 350 | belly_bowman 96.9%, bronze_colossus 76.7%, phalangite 75.2%, war_chariot 65.2%, war_elephant 62.5%, javelineer 62.4%, minotaur 62.4%, wooden_horse 58.6% | PASS |
| legion | bronze | 200 | bronze_colossus 92.7%, war_elephant 80.8%, war_chariot 79.5%, minotaur 77.9%, hydra 75.6%, wooden_horse 70.5%, hoplite 56.3%, shield_bearer 56.0% | PASS |
| footman | medieval | 50 | greatsword_knight 76.3%, ursa_paladin 76.0%, kennel_master 74.0%, lindworm 73.8%, destrier_knight 71.1%, siege_belfry 67.3% | FAIL |
| longbowman | medieval | 75 | yeoman_archer 94.4%, kennel_master 84.2%, footman 83.4%, mangonel_cart 81.5%, siege_belfry 81.4%, destrier_knight 79.8%, ursa_paladin 77.0%, greatsword_knight 76.7%, flailman 74.6%, squire_pair 70.4%, pikeman 65.0%, warhammer_sergeant 64.4%, lindworm 62.0% | PASS |
| destrier_knight | medieval | 150 | pikeman 85.8%, warhammer_sergeant 81.5%, kennel_master 77.3%, ursa_paladin 72.0%, siege_belfry 64.2%, greatsword_knight 57.6%, lindworm 56.7% | PASS |
| pikeman | medieval | 100 | kennel_master 78.4%, footman 72.2%, flailman 72.2%, brigand 63.2%, siege_belfry 59.0%, warhammer_sergeant 56.6% | PASS |
| friar | medieval | 110 | longbowman 100.0%, crossbowman 100.0%, yeoman_archer 100.0%, mangonel_cart 100.0%, ursa_paladin 93.0%, kennel_master 92.9%, destrier_knight 92.4%, footman 92.1%, alchemist 89.4%, siege_belfry 89.3%, flailman 88.2%, greatsword_knight 87.0%, lindworm 84.4%, warhammer_sergeant 75.0% | PASS |
| battering_ram | medieval | 200 | friar 100.0%, pikeman 98.6%, warhammer_sergeant 97.7%, ursa_paladin 97.1%, lindworm 95.9%, destrier_knight 95.7%, greatsword_knight 95.4%, siege_belfry 94.6%, brigand 92.8%, longbowman 92.8%, crossbowman 92.3%, kennel_master 91.6%, footman 91.2%, flailman 91.2%, herald 88.3%, squire_pair 87.5%, alchemist 81.8% | PASS |
| ursa_paladin | medieval | 350 | kennel_master 87.0%, warhammer_sergeant 69.3%, pikeman 67.6% | PASS |
| squire_pair | medieval | 50 | greatsword_knight 82.7%, destrier_knight 82.3%, ursa_paladin 82.0%, friar 80.0%, siege_belfry 78.1%, kennel_master 75.9%, lindworm 72.5%, footman 62.4%, flailman 62.4%, brigand 58.8% | PASS |
| flailman | medieval | 50 | greatsword_knight 76.3%, ursa_paladin 76.0%, kennel_master 74.0%, lindworm 73.8%, destrier_knight 71.1%, siege_belfry 71.0% | FAIL |
| brigand | medieval | 50 | kennel_master 80.5%, ursa_paladin 76.7%, yeoman_archer 73.1%, siege_belfry 71.8%, greatsword_knight 69.2%, longbowman 63.8%, mangonel_cart 62.3%, lindworm 60.3%, destrier_knight 59.7%, footman 58.1%, flailman 58.1%, crossbowman 57.7%, alchemist 57.6% | PASS |
| crossbowman | medieval | 75 | yeoman_archer 99.0%, kennel_master 88.1%, footman 83.6%, squire_pair 82.0%, mangonel_cart 81.7%, siege_belfry 81.7%, flailman 81.0%, destrier_knight 76.4%, greatsword_knight 76.1%, warhammer_sergeant 75.1%, ursa_paladin 74.6%, pikeman 65.4%, lindworm 60.1% | PASS |
| greatsword_knight | medieval | 150 | pikeman 83.0%, warhammer_sergeant 77.4%, kennel_master 71.3%, ursa_paladin 69.6%, siege_belfry 59.1% | PASS |
| yeoman_archer | medieval | 75 | ursa_paladin 100.0%, lindworm 100.0%, battering_ram 81.6%, siege_belfry 81.6%, destrier_knight 81.0%, warhammer_sergeant 80.6%, pikeman 79.0%, greatsword_knight 68.0%, squire_pair 61.4%, footman 60.7%, flailman 60.7% | PASS |
| warhammer_sergeant | medieval | 100 | kennel_master 82.3%, footman 70.5%, flailman 70.5%, brigand 64.0%, squire_pair 59.5%, siege_belfry 57.9% | PASS |
| herald | medieval | 110 | longbowman 100.0%, crossbowman 100.0%, yeoman_archer 100.0%, mangonel_cart 100.0%, alchemist 100.0%, footman 94.0%, kennel_master 93.8%, ursa_paladin 92.7%, flailman 92.7%, greatsword_knight 91.5%, destrier_knight 91.2%, siege_belfry 90.3%, squire_pair 87.9%, lindworm 84.5%, warhammer_sergeant 80.5%, pikeman 75.4% | PASS |
| kennel_master | medieval | 110 | yeoman_archer 85.8% | FAIL |
| mangonel_cart | medieval | 200 | ursa_paladin 100.0%, siege_belfry 90.9%, greatsword_knight 89.9%, destrier_knight 89.8%, footman 88.7%, flailman 88.7%, battering_ram 88.7%, lindworm 88.3%, warhammer_sergeant 85.3%, pikeman 82.7%, kennel_master 82.7%, yeoman_archer 80.3%, squire_pair 68.5% | PASS |
| siege_belfry | medieval | 200 | kennel_master 61.4% | FAIL |
| alchemist | medieval | 200 | siege_belfry 91.1%, ursa_paladin 90.0%, greatsword_knight 85.9%, kennel_master 85.8%, lindworm 85.7%, destrier_knight 83.5%, footman 80.8%, flailman 80.8%, yeoman_archer 79.4%, mangonel_cart 78.9%, squire_pair 77.3%, warhammer_sergeant 73.5%, pikeman 63.3% | PASS |
| lindworm | medieval | 350 | ursa_paladin 77.5%, kennel_master 70.6%, warhammer_sergeant 67.2%, pikeman 57.7% | PASS |



Matrix: sig1-b0c59377 (fresh). Reports read: 7.
