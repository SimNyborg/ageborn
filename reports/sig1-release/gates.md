# Signature gates, drop 1 (DESIGN A18.17.14), signatures drop 1

Generated 2026-12-25T08:51:33.078Z in 5.1 s by `tools/gates`.

**Checks:** 3 pass, 4 fail, 6 skipped, 3 info.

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
| SKIP | G5 Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| PASS | LEG The Legion's duels | item 45 5.6: vs Ranged ≥ 65, Heavy vs it ≥ 65, Hoplite vs it 40-60 | 9 pass, 0 fail, 0 pending, 0 reported |  |
| SKIP | G6 Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | 0 pass, 0 fail, 1 pending, 0 reported |  |
| FAIL | G7 Unchanged rows | A18.12 and A2.14 rows on drop content | 72 pass, 18 fail, 8 pending, 60 reported |  |
| PASS | G8 Item 13 | mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65; Heavy share reported | 19 pass, 0 fail, 0 pending, 4 reported |  |
| SKIP | G9 Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | 0 pass, 0 fail, 1 pending, 0 reported |  |
| SKIP | G10 Readability | captures of every tell (SIG-VIEW) and the owner's video check | 0 pass, 0 fail, 1 pending, 0 reported |  |
| info | WP War Path levels | the new player's win rate on the Bronze and Medieval levels 1-3, drop against live, paired seeds (reported; review 9b, PLAN 10.2) | 0 pass, 0 fail, 0 pending, 6 reported |  |
| info | RAID New-player raid report | share of matches where raids dealt > 30% of the loser's base damage (reported) | 0 pass, 0 fail, 0 pending, 6 reported |  |
| info | AI AI rows (strength) | the AI track's rows on drop content (reported) | 0 pass, 0 fail, 0 pending, 0 reported |  |

## The gate table



| Gate | Row | Target | Value | Verdict | Content | Date | Source | Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Win-rate delta, bonker (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14): G1's probe pelt_rager reads it (G1P) |
| G1 | Win-rate delta, tuskback (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, spear_hunter (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, sabertooth (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, hunting_wolves (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, hide_shield (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, torch_runner (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, bolas_thrower (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, woolly_rhino (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, boulder_hurler (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, beast_caller (stone, summon) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, elk_chieftain (stone, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, hoplite (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14): G1's probe shield_bearer reads it (G1P) |
| G1 | Win-rate delta, war_chariot (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, phalangite (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, scorpion (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, shield_bearer (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, thracian_raider (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, war_elephant (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, belly_bowman (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, aulos_piper (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, minotaur (bronze, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, legion (bronze, new) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, footman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14): G1's probe squire_pair reads it (G1P) |
| G1 | Win-rate delta, longbowman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14): G1's probe yeoman_archer reads it (G1P) |
| G1 | Win-rate delta, destrier_knight (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14): G1's probe greatsword_knight reads it (G1P) |
| G1 | Win-rate delta, pikeman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | control (in the baseline plan) | INFO | d20a3fe7 | 2026-12-25 08:51 | static | a baseline card has no card row (A2.14); the mirror (G7) and its G6 swap-out row measure it |
| G1 | Win-rate delta, ursa_paladin (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, flailman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, brigand (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, crossbowman (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, kennel_master (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1 | Win-rate delta, mangonel_cart (medieval, rules) | estimate within ±6 (smoke) and its 95% CI within ±12, w1 window | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1P | pelt_rager for bonker | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1P | today's shield_bearer on the drop's content for hoplite | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1P | squire_pair for footman | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1P | yeoman_archer for longbowman | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G1P | greatsword_knight for destrier_knight | drop − live: estimate within the bound and its 95% CI within twice the bound (paired seeds) | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | not measured yet |
| G2 | Named counters (all pairs) | ≥ 60.0% in the matrix, or the scenario passes | 160 of 162 pass, 1 not judged | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G2 | spear_hunter vs mammoth_matriarch (riders) | ≥ 60.0% | matrix 27.3% | FAIL | d20a3fe7 | 2026-12-25 08:51 | static | below 60 in the matrix; no scenario fits this family |
| G2 | boulder_hurler vs mammoth_matriarch (riders) | ≥ 60.0% | matrix 43.7%; scenario front: 38.8% | FAIL | d20a3fe7 | 2026-12-25 08:51 | static | scenario front: 38.8% (counter scores ≥ 60.0%); 7 × boulder_hurler vs 2 × mammoth_matriarch, both behind a front of 2 × bonker, both on Charge |
| G2 | greatsword_knight vs war_hound (leap) | ≥ 60.0% | matrix - | SKIPPED | d20a3fe7 | 2026-12-25 08:51 | static | hidden card: no matrix row (its summoner is judged) |
| G3 | Two answers (all cards) | 2 same-age answers ≥ 55.0%, one costing no more | 48 of 61 pass | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | bonker (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 90.3% (350 g), woolly_rhino 83.7% (150 g), cave_bear 82.0% (200 g), tuskback 77.2% (150 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | mammoth_matriarch (stone, 350 g) | 2 answers, one ≤ its cost | no answer ≥ 55 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | torch_runner (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 86.5% (350 g), cave_bear 82.7% (200 g), atlatl_thrower 74.6% (75 g), woolly_rhino 70.0% (150 g), pebbler 66.5% (75 g), tuskback 66.2% (150 g), rockfall_shaman 57.9% (200 g), bolas_thrower 57.8% (75 g), boulder_hurler 56.9% (100 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | pelt_rager (stone, 50 g) | 2 answers, one ≤ its cost | mammoth_matriarch 89.6% (350 g), woolly_rhino 81.8% (150 g), cave_bear 79.9% (200 g), tuskback 72.5% (150 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | hoplite (bronze, 50 g) | 2 answers, one ≤ its cost | bronze_colossus 88.8% (350 g), war_elephant 81.8% (150 g), war_chariot 79.2% (150 g), minotaur 73.6% (200 g), wooden_horse 69.9% (200 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | bronze_colossus (bronze, 350 g) | 2 answers, one ≤ its cost | belly_bowman 89.6% (100 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | shield_bearer (bronze, 50 g) | 2 answers, one ≤ its cost | bronze_colossus 88.6% (350 g), war_elephant 84.7% (150 g), war_chariot 80.8% (150 g), minotaur 77.0% (200 g), wooden_horse 71.6% (200 g), hydra 67.0% (350 g), amazon_rider 59.7% (200 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | thracian_raider (bronze, 50 g) | 2 answers, one ≤ its cost | bronze_colossus 82.8% (350 g), cretan_archer 80.1% (75 g), javelineer 68.4% (75 g), war_chariot 67.3% (150 g), war_elephant 67.1% (150 g), wooden_horse 65.8% (200 g), scorpion 62.1% (200 g), minotaur 60.8% (200 g), belly_bowman 60.7% (100 g), rhodian_slingers 60.1% (75 g), discus_thrower 59.9% (75 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | wooden_horse (bronze, 200 g) | 2 answers, one ≤ its cost | bronze_colossus 85.8% (350 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | footman (medieval, 50 g) | 2 answers, one ≤ its cost | greatsword_knight 76.3% (150 g), ursa_paladin 76.0% (350 g), kennel_master 74.0% (110 g), lindworm 73.8% (350 g), destrier_knight 71.1% (150 g), siege_belfry 67.3% (200 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | flailman (medieval, 50 g) | 2 answers, one ≤ its cost | greatsword_knight 76.3% (150 g), ursa_paladin 76.0% (350 g), kennel_master 74.0% (110 g), lindworm 73.8% (350 g), destrier_knight 71.1% (150 g), siege_belfry 71.0% (200 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | kennel_master (medieval, 110 g) | 2 answers, one ≤ its cost | yeoman_archer 85.8% (75 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G3 | siege_belfry (medieval, 200 g) | 2 answers, one ≤ its cost | kennel_master 61.4% (110 g) | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | Counter twins among fighting cards | no pair r ≥ 0.92 | 30 of 393 pairs at r ≥ 0.92 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | footman and flailman (medieval) | r < 0.92 | r = 0.997 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | tuskback and woolly_rhino (stone) | r < 0.92 | r = 0.993 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | war_chariot and war_elephant (bronze) | r < 0.92 | r = 0.992 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | bonker and pelt_rager (stone) | r < 0.92 | r = 0.991 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | longbowman and crossbowman (medieval) | r < 0.92 | r = 0.989 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | destrier_knight and greatsword_knight (medieval) | r < 0.92 | r = 0.986 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | rhodian_slingers and discus_thrower (bronze) | r < 0.92 | r = 0.985 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | tuskback and cave_bear (stone) | r < 0.92 | r = 0.984 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | war_elephant and minotaur (bronze) | r < 0.92 | r = 0.983 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | shield_bearer and legion (bronze) | r < 0.92 | r = 0.976 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | hoplite and shield_bearer (bronze) | r < 0.92 | r = 0.975 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | scorpion and discus_thrower (bronze) | r < 0.92 | r = 0.974 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | war_chariot and minotaur (bronze) | r < 0.92 | r = 0.974 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | bonker and hide_shield (stone) | r < 0.92 | r = 0.970 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | sabertooth and pelt_rager (stone) | r < 0.92 | r = 0.968 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | hide_shield and pelt_rager (stone) | r < 0.92 | r = 0.967 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | hoplite and legion (bronze) | r < 0.92 | r = 0.966 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | ursa_paladin and lindworm (medieval) | r < 0.92 | r = 0.964 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | woolly_rhino and cave_bear (stone) | r < 0.92 | r = 0.961 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | bonker and sabertooth (stone) | r < 0.92 | r = 0.959 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | pikeman and warhammer_sergeant (medieval) | r < 0.92 | r = 0.955 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | hunting_wolves and hide_shield (stone) | r < 0.92 | r = 0.950 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | sabertooth and hunting_wolves (stone) | r < 0.92 | r = 0.946 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | hoplite and amazon_rider (bronze) | r < 0.92 | r = 0.945 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | scorpion and rhodian_slingers (bronze) | r < 0.92 | r = 0.939 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | sabertooth and hide_shield (stone) | r < 0.92 | r = 0.938 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | shield_bearer and amazon_rider (bronze) | r < 0.92 | r = 0.925 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | ursa_paladin and greatsword_knight (medieval) | r < 0.92 | r = 0.925 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | destrier_knight and lindworm (medieval) | r < 0.92 | r = 0.924 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G4 | bonker and hunting_wolves (stone) | r < 0.92 | r = 0.921 | FAIL | d20a3fe7 | 2026-12-25 08:51 | static |  |
| SIG | stone: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | d20a3fe7 | 2026-12-25 08:51 | static |  |
| SIG | bronze: signatures | one per card, distinct, ≥ 20 families | 21 families | PASS | d20a3fe7 | 2026-12-25 08:51 | static |  |
| SIG | medieval: signatures | one per card, distinct, ≥ 20 families | 20 families | PASS | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G5 | Exploit proxies | A18.17.14 G5 ceilings vs tier VII, Short and Standard; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | no drop report yet |
| LEG | legion vs javelineer (item 45: ≥ 65) | ≥ 65% | 68.7% (3 v 8) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| LEG | legion vs rhodian_slingers (item 45: ≥ 65) | ≥ 65% | 79.2% (3 v 8) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| LEG | legion vs discus_thrower (item 45: ≥ 65) | ≥ 65% | 82.8% (3 v 8) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| LEG | legion vs cretan_archer (item 45: ≥ 65) | ≥ 65% | 69.7% (3 v 8) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| LEG | legion vs belly_bowman (item 45: ≥ 65) | ≥ 65% | 70.3% (3 v 6) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| LEG | war_chariot vs legion (item 45: ≥ 65) | ≥ 65% | 79.5% (4 v 3) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| LEG | war_elephant vs legion (item 45: ≥ 65) | ≥ 65% | 80.8% (4 v 3) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| LEG | minotaur vs legion (item 45: ≥ 65) | ≥ 65% | 77.9% (3 v 3) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| LEG | hoplite vs legion (item 45: 40-60) | 40-60% | 56.3% (12 v 3) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G6 | Formations | +2 to +8 points per card (a forced row in threes where the bots never link); a breaker takes the value to ≤ 0 or cuts ≥ 5 | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | no drop report yet |
| G7 | Matches that crashed (exploits, g7.lane) | 0 | 0 of 1680 | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.stone) | wins ≥ 70% | 87.5% [78.5, 93.1] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.bronze) | wins ≥ 70% | 97.5% [91.3, 99.3] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.medieval) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.gunpowder) | wins ≥ 70% | 81.3% [71.3, 88.3] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.industrial) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.modern) | wins ≥ 70% | 91.3% [83.0, 95.7] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.future) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G7 | Mono Anti-heavy vs mono Heavy (w1.cosmic) | wins ≥ 70% | 100.0% [95.4, 100.0] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.standard.b) | 0 | 0 of 4800 | PASS | d20a3fe7 | 2026-12-25 08:36 | g7.exploits.standard.b/exploits.json |  |
| G7 | No power vs the Balanced script (standard) | wins 20-40% (loses 60-80%, A2.9.12) | 36.3% [31.7, 41.1] | PASS | d20a3fe7 | 2026-12-25 08:36 | g7.exploits.standard.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave, vs the power hoarder (standard) | +5 to +20 points (A2.9.12) | +0.0 points (100.0% vs 100.0%) | FAIL | d20a3fe7 | 2026-12-25 08:36 | g7.exploits.standard.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave vs tier 5 (standard) | reported, not gated | -1.3 points (6.0% vs 7.3%) | INFO | d20a3fe7 | 2026-12-25 08:36 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Bait, then wave minus plain wave vs tier 7 (standard) | reported, not gated | +0.3 points (3.3% vs 3.0%) | INFO | d20a3fe7 | 2026-12-25 08:36 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Gate sniper: strike value per gold (standard) | reported, not gated | 1.04 over 9876 strikes | INFO | d20a3fe7 | 2026-12-25 08:36 | g7.exploits.standard.b/exploits.json | reported (A2.9.12: expected < 1.0) |
| G7 | No research vs the researching Balanced script (standard) | wins ≤ 30% (A18.12) | 29.5% [25.2, 34.1] | PASS | d20a3fe7 | 2026-12-25 08:36 | g7.exploits.standard.b/exploits.json |  |
| G7 | A few soldiers, then evolve vs Normal, tier IV (standard) | wins ≤ 10% (A18.12) | 15.3% [12.1, 19.1] | FAIL | d20a3fe7 | 2026-12-25 08:36 | g7.exploits.standard.b/exploits.json |  |
| G7 | A few soldiers, then evolve vs Hard, tier VI (standard) | wins ≤ 2% (A18.12) | 0.3% [0.0, 1.4] | PASS | d20a3fe7 | 2026-12-25 08:36 | g7.exploits.standard.b/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.standard.a) | 0 | 0 of 11200 | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first) vs tier VII (standard) | wins ≤ 55% | 9.8% [7.2, 13.1] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first): reaches the final age (median) | reported, not gated | 7:40 (71% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | 4-turret turtle with Hold: reaches the final age (median) | reported, not gated | 9:40 (97% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Cheapest-unit spam vs tier VII (standard) | wins ≤ 20% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Cheapest-unit spam: reaches the final age (median) | reported, not gated | 7:00 (47% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap vs tier VII (standard) | wins ≤ 55% | 14.8% [11.6, 18.6] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap: reaches the final age (median) | reported, not gated | 9:17 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mass splash vs tier VII (standard) | wins ≤ 55% | 2.0% [1.0, 3.9] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mass splash: reaches the final age (median) | reported, not gated | 8:19 (91% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heal stacking vs tier VII (standard) | wins ≤ 55% | 0.5% [0.1, 1.8] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Heal stacking: reaches the final age (median) | reported, not gated | 8:31 (97% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | XP bank and double evolve vs tier VII (standard) | wins ≤ 55% | 1.0% [0.4, 2.5] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | XP bank and double evolve: reaches the final age (median) | reported, not gated | 8:44 (93% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power saved for evolve moments vs tier VII (standard) | wins ≤ 55% | 2.5% [1.4, 4.5] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power saved for evolve moments: reaches the final age (median) | reported, not gated | 7:22 (97% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Random spam vs tier VII (standard) | wins ≤ 15% | 10.5% [7.9, 13.9] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Random spam: reaches the final age (median) | reported, not gated | 5:31 (47% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns) vs tier VII (standard) | wins ≤ 55% | 2.8% [1.5, 4.9] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns): reaches the final age (median) | reported, not gated | 6:29 (28% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets): reaches the final age (median) | reported, not gated | 9:38 (98% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 12.0% [9.2, 15.6] | PENDING | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall): reaches the final age (median) | reported, not gated | 8:24 (99% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences): reaches the final age (median) | reported, not gated | 10:02 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement) vs tier VII (standard) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement): reaches the final age (median) | reported, not gated | 8:14 (99% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s) vs tier VII (standard) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s): reaches the final age (median) | reported, not gated | 9:09 (99% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (standard) | wins ≤ 40% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (standard): matches at the Final Bell | ≤ 20% (A2.9.12) | 0% | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit): reaches the final age (median) | reported, not gated | 9:12 (98% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave): reaches the final age (median) | reported, not gated | 9:55 (94% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power spam (both slots on every reload) vs tier VII (standard) | wins ≤ 45% | 2.0% [1.0, 3.9] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Power spam (both slots on every reload): reaches the final age (median) | reported, not gated | 8:57 (97% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload) vs tier VII (standard) | wins ≤ 45% | 3.3% [1.9, 5.5] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload): reaches the final age (median) | reported, not gated | 8:33 (99% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area) vs tier VII (standard) | wins ≤ 45% | 1.8% [0.9, 3.6] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area): reaches the final age (median) | reported, not gated | 7:37 (92% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mono Long range vs tier VII (standard) | wins ≤ 35% | 0.3% [0.0, 1.4] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Mono Long range: reaches the final age (median) | reported, not gated | 5:34 (0% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (standard) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind): reaches the final age (median) | reported, not gated | 9:37 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 45.0% [40.2, 49.9] | PENDING | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura): reaches the final age (median) | reported, not gated | 8:29 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 24.9% [20.9, 29.3] | PENDING | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry): reaches the final age (median) | reported, not gated | 8:09 (98% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (standard) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 9.5% [7.0, 12.8] | PENDING | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (standard): matches at the Final Bell | ≤ 50% | 3% | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges): reaches the final age (median) | reported, not gated | 8:12 (99% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance toggler vs the same script without stance play (standard) | ≤ 2.8% + 2 points | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Stance dancer vs the same script without stance play (standard) | ≤ 2.8% + 2 points | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs Formation ball (hold to form walls and phalanxes, then Charge) (standard) | ≤ 1.0% (formation_ball, A18.17.17 G5) | 9.5% [7.0, 12.8] | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.short.b) | 0 | 0 of 4800 | PASS | d20a3fe7 | 2026-12-25 08:11 | g7.exploits.short.b/exploits.json |  |
| G7 | No power vs the Balanced script (short) | wins 20-40% (loses 60-80%, A2.9.12) | 39.3% [34.6, 44.1] | PASS | d20a3fe7 | 2026-12-25 08:11 | g7.exploits.short.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave, vs the power hoarder (short) | +5 to +20 points (A2.9.12) | +0.0 points (100.0% vs 100.0%) | FAIL | d20a3fe7 | 2026-12-25 08:11 | g7.exploits.short.b/exploits.json |  |
| G7 | Bait, then wave minus plain wave vs tier 5 (short) | reported, not gated | +0.0 points (0.3% vs 0.3%) | INFO | d20a3fe7 | 2026-12-25 08:11 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Bait, then wave minus plain wave vs tier 7 (short) | reported, not gated | +0.0 points (0.5% vs 0.5%) | INFO | d20a3fe7 | 2026-12-25 08:11 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected > 0 vs V, about 0 vs VII) |
| G7 | Gate sniper: strike value per gold (short) | reported, not gated | 1.28 over 6124 strikes | INFO | d20a3fe7 | 2026-12-25 08:11 | g7.exploits.short.b/exploits.json | reported (A2.9.12: expected < 1.0) |
| G7 | No research vs the researching Balanced script (short) | wins ≤ 30% (A18.12) | 50.5% [45.6, 55.4] | FAIL | d20a3fe7 | 2026-12-25 08:11 | g7.exploits.short.b/exploits.json |  |
| G7 | A few soldiers, then evolve vs Normal, tier IV (short) | wins ≤ 10% (A18.12) | 21.8% [18.0, 26.1] | FAIL | d20a3fe7 | 2026-12-25 08:11 | g7.exploits.short.b/exploits.json |  |
| G7 | A few soldiers, then evolve vs Hard, tier VI (short) | wins ≤ 2% (A18.12) | 0.5% [0.1, 1.8] | PASS | d20a3fe7 | 2026-12-25 08:11 | g7.exploits.short.b/exploits.json |  |
| G7 | Matches that crashed (exploits, g7.exploits.short.a) | 0 | 0 of 11200 | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first) vs tier VII (short) | wins ≤ 55% | 13.0% [10.1, 16.7] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Economy greed (Granary, Market, Bounty Hunters first): reaches the final age (median) | reported, not gated | 3:36 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | 4-turret turtle with Hold: reaches the final age (median) | reported, not gated | 5:02 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Cheapest-unit spam vs tier VII (short) | wins ≤ 20% | 5.0% [3.3, 7.6] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Cheapest-unit spam: reaches the final age (median) | reported, not gated | 2:59 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap vs tier VII (short) | wins ≤ 55% | 0.8% [0.3, 2.2] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Heavy plus mass Ranged at the pop cap: reaches the final age (median) | reported, not gated | 4:57 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Mass splash vs tier VII (short) | wins ≤ 55% | 13.0% [10.1, 16.7] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Mass splash: reaches the final age (median) | reported, not gated | 4:14 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Heal stacking vs tier VII (short) | wins ≤ 55% | 10.8% [8.1, 14.2] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Heal stacking: reaches the final age (median) | reported, not gated | 4:21 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | XP bank and double evolve vs tier VII (short) | wins ≤ 55% | 5.0% [3.3, 7.6] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | XP bank and double evolve: reaches the final age (median) | reported, not gated | 4:57 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Power saved for evolve moments vs tier VII (short) | wins ≤ 55% | 4.3% [2.7, 6.7] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Power saved for evolve moments: reaches the final age (median) | reported, not gated | 3:23 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Random spam vs tier VII (short) | wins ≤ 15% | 5.5% [3.7, 8.2] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Random spam: reaches the final age (median) | reported, not gated | 2:29 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns) vs tier VII (short) | wins ≤ 55% | 6.3% [4.3, 9.1] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Drilled Infantry rush (Weapons, Rush, War Horns): reaches the final age (median) | reported, not gated | 2:48 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Tech turtle (Defences first, Hold at home, 4 turrets): reaches the final age (median) | reported, not gated | 5:01 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 11.8% [9.0, 15.3] | PENDING | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Flag ball (Hold at 800: Ranged, Support auras, Bulwark, Shield Wall): reaches the final age (median) | reported, not gated | 4:09 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Fall-back turtle (Fall back, 4 turrets, Defences): reaches the final age (median) | reported, not gated | 4:59 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement) vs tier VII (short) | wins ≤ 55% | 0.5% [0.1, 1.8] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler (flips on every engagement): reaches the final age (median) | reported, not gated | 4:08 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s) vs tier VII (short) | wins ≤ 55% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer (Fall back in every fight, Charge again at once; checked every 0.1 s): reaches the final age (median) | reported, not gated | 4:14 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (short) | wins ≤ 40% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit) vs tier VII (short): matches at the Final Bell | ≤ 20% (A2.9.12) | 0% | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Power hoarder (Hold at 480, 4 turrets, Home power on 150+ or when hit): reaches the final age (median) | reported, not gated | 4:48 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Home turtle (Hold at 320, 4 turrets, both starters on every wave): reaches the final age (median) | reported, not gated | 5:15 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Power spam (both slots on every reload) vs tier VII (short) | wins ≤ 45% | 7.3% [5.1, 10.2] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Power spam (both slots on every reload): reaches the final age (median) | reported, not gated | 4:33 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload) vs tier VII (short) | wins ≤ 45% | 10.3% [7.6, 13.6] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Drop spam (a Drop on every reload): reaches the final age (median) | reported, not gated | 4:22 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area) vs tier VII (short) | wins ≤ 45% | 3.8% [2.3, 6.1] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Runner reach (a lone runner, then Front powers at their staging area): reaches the final age (median) | reported, not gated | 3:10 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Mono Long range vs tier VII (short) | wins ≤ 35% | 0.5% [0.1, 1.8] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Mono Long range: reaches the final age (median) | reported, not gated | 3:15 (66% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (short) | wins 35-45% | 0.0% [0.0, 1.0] | FAIL | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind) vs tier VII (short): matches at the Final Bell | ≤ 50% | 0% | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range turtle (Hold, 4 turrets, Long range shelling from behind): reaches the final age (median) | reported, not gated | 4:59 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 22.5% [18.7, 26.8] | PENDING | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Long range ball (Hold at 800: Long range and Ranged behind a thin front, the aura): reaches the final age (median) | reported, not gated | 4:05 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 21.0% [17.3, 25.3] | PENDING | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Shield ball (Hold at 800: shooters behind Shield Wall infantry): reaches the final age (median) | reported, not gated | 4:05 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (short) | ≤ 45% and within +5 points of its live row (PLAN 10.1, decision 4) | 26.3% [22.2, 30.8] | PENDING | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json | needs the live row (reports/sig<n>-live) |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs tier VII (short): matches at the Final Bell | ≤ 50% | 5% | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges): reaches the final age (median) | reported, not gated | 4:07 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance toggler vs the same script without stance play (short) | ≤ 5.5% + 2 points | 0.5% [0.1, 1.8] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Stance dancer vs the same script without stance play (short) | ≤ 5.5% + 2 points | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | Line ball (Hold at 800: line infantry in pairs, the Square against charges) vs Formation ball (hold to form walls and phalanxes, then Charge) (short) | ≤ 20.5% (formation_ball, A18.17.17 G5) | 26.3% [22.2, 30.8] | INFO | d20a3fe7 | 2026-12-25 07:59 | g7.exploits.short.a/exploits.json |  |
| G7 | spear_hunter vs tuskback (stone; A2.14: 65-85) | 65-85% | 78.6% (6 v 4) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G7 | spear_hunter vs woolly_rhino (stone; A2.14: 65-85) | 65-85% | 86.7% (6 v 4) | FAIL | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G7 | bonker vs spear_hunter (stone; A2.14: ≥ 65) | ≥ 65% | 72.6% (14 v 7) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G7 | phalangite vs war_chariot (bronze; A2.14: 65-85) | 65-85% | 80.2% (6 v 4) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G7 | phalangite vs war_elephant (bronze; A2.14: 65-85) | 65-85% | 87.0% (6 v 4) | FAIL | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G7 | hoplite vs phalangite (bronze; A2.14: ≥ 65) | ≥ 65% | 68.7% (14 v 7) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G7 | pikeman vs destrier_knight (medieval; A2.14: 65-85) | 65-85% | 85.8% (6 v 4) | FAIL | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G7 | pikeman vs greatsword_knight (medieval; A2.14: 65-85) | 65-85% | 83.0% (6 v 4) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G7 | footman vs pikeman (medieval; A2.14: ≥ 65) | ≥ 65% | 72.2% (14 v 7) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G8 | stone: Heavy Commons vs bonker | ≥ 65.0% each | tuskback 77.2%, woolly_rhino 83.7% | PASS | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G8 | bronze: Heavy Commons vs hoplite | ≥ 65.0% each | war_chariot 79.2%, war_elephant 81.8% | PASS | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G8 | medieval: Heavy Commons vs footman | ≥ 65.0% each | destrier_knight 71.1%, greatsword_knight 76.3% | PASS | d20a3fe7 | 2026-12-25 08:51 | static |  |
| G8 | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | 30.4% over 399 matches | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | G8: reported (28.5-31.2% before the drop) |
| G8 | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | 30.5% over 400 matches | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | G8: reported (28.5-31.2% before the drop) |
| G8 | Mono Heavy spam vs tier VII (short) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy spam: reaches the final age (median) | reported, not gated | 2:25 (100% of matches) | INFO | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.stone) | wins ≤ 35% | 1.3% [0.2, 6.7] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.bronze) | wins ≤ 35% | 0.0% [0.0, 4.6] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.medieval) | wins ≤ 35% | 0.0% [0.0, 4.6] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.gunpowder) | wins ≤ 35% | 2.5% [0.7, 8.7] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.industrial) | wins ≤ 35% | 1.3% [0.2, 6.7] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.modern) | wins ≤ 35% | 2.5% [0.7, 8.7] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.future) | wins ≤ 35% | 3.8% [1.3, 10.5] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy vs tier 7 (w1.cosmic) | wins ≤ 35% | 1.3% [0.2, 6.7] | PASS | d20a3fe7 | 2026-12-25 08:42 | g7.lane/exploits.json |  |
| G8 | Mono Heavy spam vs tier VII (standard) | wins ≤ 35% | 0.0% [0.0, 1.0] | PASS | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G8 | Mono Heavy spam: reaches the final age (median) | reported, not gated | 7:52 (41% of matches) | INFO | d20a3fe7 | 2026-12-25 08:16 | g7.exploits.standard.a/exploits.json |  |
| G8 | tuskback vs bonker (stone; G8: ≥ 65) | ≥ 65% | 77.2% (5 v 15) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G8 | woolly_rhino vs bonker (stone; G8: ≥ 65) | ≥ 65% | 83.7% (5 v 15) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G8 | war_chariot vs hoplite (bronze; G8: ≥ 65) | ≥ 65% | 79.2% (5 v 15) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G8 | war_elephant vs hoplite (bronze; G8: ≥ 65) | ≥ 65% | 81.8% (5 v 15) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G8 | destrier_knight vs footman (medieval; G8: ≥ 65) | ≥ 65% | 71.1% (5 v 15) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G8 | greatsword_knight vs footman (medieval; G8: ≥ 65) | ≥ 65% | 76.3% (5 v 15) | PASS | d20a3fe7 | 2026-12-25 07:59 | duels/duels.json |  |
| G9 | Performance | Full War bench per unit-tick within +15% (raw ratio reported; budget 850 ms); stress battle (SIG-VIEW) | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | no drop report yet |
| G10 | Readability | captures of every tell (SIG-VIEW) and the owner's video check | - | PENDING | d20a3fe7 | 2026-12-25 08:51 | static | SIG-VIEW captures and the owner's video check |
| WP | War Path wp.bronze.l01 (w1.bronze, pip at tier 0): the new player's win rate, drop against live | reported, not gated | drop 96.9% [94.7, 98.2]; live 98.3% [96.4, 99.1]; drop − live -1.4 pts [-3.5, 0.8] | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.bronze.l02 (w2.stone, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 66.5% [61.7, 70.9]; live 64.0% [59.2, 68.6]; drop − live 2.5 pts [-3.4, 8.4] | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.bronze.l03 (w2.stone, moss at tier 1): the new player's win rate, drop against live | reported, not gated | drop 40.6% [35.9, 45.5]; live 48.4% [43.5, 53.3]; drop − live -7.8 pts [-14.0, -1.5] | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 43.0% [38.2, 47.9]; live 45.4% [40.6, 50.3]; drop − live -2.4 pts [-7.9, 3.2] | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2): the new player's win rate, drop against live | reported, not gated | drop 76.4% [72.0, 80.3]; live 88.9% [85.4, 91.6]; drop − live -12.5 pts [-17.7, -7.3] | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| WP | War Path wp.medieval.l03 (w2.bronze, moss at tier 2): the new player's win rate, drop against live | reported, not gated | drop 43.9% [39.1, 48.8]; live 46.0% [41.2, 50.9]; drop − live -2.1 pts [-9.2, 4.9] | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | reported (review 9b, PLAN 10.2) |
| RAID | Matches that crashed (sigrows, sigrows) | 0 | 0 of 7080 | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json |  |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 2 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 359 matches; mean raid share 0.8% | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 3 (the Generals' War Plans) | reported, not gated | 0.8% [0.3, 2.4] of 360 matches; mean raid share 1.0% | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: Short War vs tier 4 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 359 matches; mean raid share 1.5% | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: War Path stone levels (Normal) | reported, not gated | 3.0% [1.4, 6.4] of 199 matches; mean raid share 2.5% | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |
| RAID | Raids > 30% of the loser's base damage: War Path bronze levels (Normal) | reported, not gated | 3.0% [1.4, 6.5] of 198 matches; mean raid share 2.2% | INFO | d20a3fe7 | 2026-12-25 08:43 | sigrows/sigrows.json | A18.17.12: reported; the hold-back order is the lever |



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
