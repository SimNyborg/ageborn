# Track SIG-CONTENT report: drop 1's content behind its release switch (queue items 51 and 52)

Worktree `S/wt-sig-content`, branch `sig-content` (from `main-ipy06f` abbe8b5). Briefs: `docs/signatures/content-1.md`
(job 1), `docs/signatures/content-2.md` (job 2, from `main-ipy06f` 98481c4 with SIM M2 and M3); job 3 came as the
orchestrator's message of 2026-12-21 (from `main-ipy06f` ec1f521, then 499a680 with the shove in reach).

## Status (kept current; newest first)

- 2026-12-21 12:24 UTC: **job 4 closed.** The tests that read the new drop-1 matrix are green on 62bae6a (content,
  AI, VIEW's real battles, GATES: 16 files, 149 tests; `S/sig-content/job3/checks2b.log`).
- 2026-12-21 12:21 UTC: **job 4, task 3 done** (62bae6a): `counters.sig1.json` with riders counted, through `heavy.sh`
  (479 s under a load of 30); hash sent at once. Checks on 9c808fb green (both `tsc` projects, `eslint`, 34 vitest files
  with 971 tests; `S/sig-content/job3/checks4.log`).
- 2026-12-21 11:52 UTC: **job 4, tasks 1-2 committed** (21c0fe2): riders count with their carrier in the drop
  matrices' duel; the Wooden Horse, Siege Belfry and Kennel Master name the one card that beats each. The matrix run
  (task 3) and the checks wait in the heavy queue (matrix runs go through `heavy.sh` since 12:00 UTC, the
  orchestrator's rule: a deterministic batch).

- 2026-12-21 11:33 UTC: **job 3 closed.** The tests that read the new drop-1 matrix are green: the content's
  counters and drop-1 tests, AI's signature tests, VIEW's real battles and GATES' static, duels, formations,
  proxies, report and scenarios tests (16 files, 149 tests; `S/sig-content/job3/checks2.log`).
- 2026-12-21 11:07 UTC: **job 3, task 4 done** (9686669): `counters.sig1.json` on 499a680 (the shove in reach) with
  summons counted; hash sent to the orchestrator at once.
- 2026-12-21 ~11:00 UTC: **job 3, tasks 1-3 committed** (b2e9e0a, ccd72c4): summons count in the drop matrices'
  duel, the raider and Q10 renames with their strings, the shove texts. Checks green (both `tsc` projects, `eslint`,
  34 vitest files with 971 tests; `S/sig-content/job3/checks.log`).

- 2026-12-15 ~21:02 UTC: the slower test files that only changed their `contentFor` import (AI signatures, VIEW's
  real battles, GATES' duels, formations, proxies, report and scenarios tests) are green too: 13 files, 115 tests.
- 2026-12-15 ~20:55 UTC: **job 2, tasks 2 and 3 done** (1c7be73). Task 2: G2 with the scenarios is 128 of 171 named
  pairs; no drop-1 row of mine needs a change, and the failures that are rule questions go to the lead (below).
  Task 3: `@/content/drops` is a lazy entry; the boot content chunk lost the drop-1 overlay (774,436 → 764,628 B) and
  holds no drop data; the proof build puts the drops in their own 518 KB lazy chunk.
- 2026-12-15 20:30 UTC: **job 2, task 1 done** (2e10a86): the drop-1 matrix regenerated on SIM M1, M2 and M3.
- 2026-12-08 ~21:45 UTC: **C5 done**: `generated/counters.sig1.json` (12,880 pairs in 136 s through
  `S/bin/quiet.sh`), registered for `contentFor({ signatures: 1 })`; input hash `sig1-2a90d572`. The raider hold-back is
  now a true one-line change (`HELD_BACK` in `drop1.ts`). All CONTENT tasks of job 1 are done; next: regenerate the
  drop-1 matrix after each SIM milestone (M1, M2, M3) and tuning pass, and answer the other tracks' key requests.
- 2026-12-08 ~21:40 UTC: **C3 and C4 done**: the drop-1 rows (60 cards, the Legion, the War Hound), the formation
  table, the meta patches and the strings. `contentFor({ signatures: 1 })` validates (hash `bf98ade1`); the live
  hash stays `7261ed9b`. Next: C5, the drop-1 counter matrix (waits for the quiet lock; before SIM's kinds land it
  shows today's behaviour for the changed mechanics, see C5 below).
- 2026-12-08 ~21:20 UTC: **C2 done** (da46a4c): the schema and the semantic checks.
- 2026-12-08 ~21:15 UTC: **C1 done** (4697ad7): the switch (`contentFor`), the empty drop-1 overlay, the live-hash
  tests.

## Job 4 (2026-12-21): riders count with their carrier

The lead's decision (e403743; DESIGN A18.17.14, G2's readings; `docs/decisions.md`, SIG-LEAD "riders count with
their carrier"), sent by the orchestrator: riders count with their carrier exactly as summons with their summoner.

| # | Task | State | Commit |
|---|---|---|---|
| 1 | Riders on in `tools/counterDuel.ts`, with tests | done | 21c0fe2 |
| 2 | Rename the named counters that lose to a carrier with its riders (and, per e403743, the Kennel Master's); G3 findings where one card or none wins | done | 21c0fe2 |
| 3 | `counters.sig1.json` regenerated with riders counted | done | 62bae6a |
| 4 | The live content and the live matrix unchanged | on every commit | - |

### Task 1: riders on

`runSummonDuel` now counts every unit a side spawns during the duel: a summoner's summons and the riders that jump off
a fallen carrier (the Mammoth Matriarch's two Pebblers, the Wooden Horse's two Hoplites, the Siege Belfry's two
Footmen, and three later Legendaries' riders), each from its spawn, HP left over HP fielded, and a duel ends only when
a side's cards and everything they spawned are down. `riders: false` leaves the riders out (job 3's duel), for
comparison. `counterDuelFor` uses the default from drop 1 on; drop 0 keeps the plain duel. Tests
(`signatures.summons.test.ts`): a pair that spawns nothing still duels exactly as the plain harness, and so does a
carrier with riders left out; the Wooden Horse against the Phalangite and the Siege Belfry against the Pikeman count
both riders of every carrier from their spawn (HP fielded = the carriers plus their riders), and the duel runs on after
the carriers fall; `counterDuelFor` gives drop 1 the duel with summons and riders (a Kennel Master pair and a Wooden
Horse pair differ from the plain duel).

### Task 2: the renames

Every same-age card against the carrier with its riders (M of the counter, summons and riders counted, on 499a680;
script `S/sig-content/job3/candidates.mts`, output `candidates-riders.txt`):

| Card | Was (job 3) | Now | Score | The others |
|---|---|---|---|---|
| Wooden Horse (E siege, riders 2 Hoplites) | Phalangite, Belly Bowman, War Elephant | Bronze Colossus | 85.2 | War Elephant 50.0, Hydra 41.7, Phalangite 40.4, War Chariot 40.1, Belly Bowman 38.8; every other card below 41 |
| Siege Belfry (E riders, 2 Footmen) | Pikeman, Warhammer Sergeant | Kennel Master | 60.8 | Ursa Paladin 45.5, Lindworm 44.5, Destrier Knight 42.7, Warhammer Sergeant 41.9, Greatsword Knight 41.6, Pikeman 41.5 |
| Kennel Master (R summoner; e403743) | Greatsword Knight, Mangonel, Yeoman Archer | Yeoman Archer | 98.3 | Siege Belfry 39.2, Lindworm and Footman 30.7, Greatsword Knight 29.9, Mangonel 21.3 |
| Mammoth Matriarch (L, riders 2 Pebblers) | Spear Hunter, Boulder Hurler | unchanged (tuning) | none ≥ 60 | Boulder Hurler 44.9, Spear Hunter 27.7 |

**All three renamed cards have one answer each: G3 findings for the lead's tuning** (G3 wants two answers ≥ 55, one
costing no more; the Colossus costs more than the horse). The braced Anti-heavies still break both carriers, but the
riders that jump out are light infantry, the Anti-heavy's weakness, and they win the duel. The Kennel Master vs the
Siege Belfry sits within a point of the line (60.8).

Strings: "Weak:" Wooden Horse "The Bronze Colossus: its stomps crush the horse and the Hoplites that jump out.",
Siege Belfry "The Kennel Master's hounds: they keep coming at the tower and the Footmen that jump out.", Kennel Master
"The Yeoman Archer: its arrows reach it at the back, then pick off the hounds."; "Strong:" Phalangite "Heavies and
chariots: braced, it strikes for triple." and Pikeman "Knights and the Battering Ram: braced, it strikes for triple."
(they no longer claim the carriers). The renamed-counters test pins the three new names at ≥ 60.

### Task 3: the matrix with riders counted

- Run 2026-12-21 12:13-12:21 UTC through `S/bin/heavy.sh SIGC` (matrix runs are heavy jobs since 12:00 UTC, the
  orchestrator's rule) on 21c0fe2's tree (the sim as `main-ipy06f` 499a680; the orchestrator's pending round changes no
  file the matrix reads): 12,880 pairs in 479 s. Log `S/sig-content/job3/counters-sig1-job4.log`; job 3's file
  `S/sig-content/job3/counters.sig1.job3.json`; the moves `S/sig-content/job3/moves4.txt` (script `moves4.mts`).
- Input hash unchanged (`sig1-2a90d572`); `counters.json` still up to date (53203c9e).
- **568 of 12,880 pairs moved, every one a rider carrier's** (Mammoth Matriarch, Wooden Horse, Siege Belfry and three
  later Legendaries). The biggest, the carrier's M, job 3 → job 4: Wooden Horse vs Belly Bowman 16.3 → 61.2, vs
  Phalangite 15.9 → 59.6, vs War Chariot 36.6 → 59.9, vs Minotaur 44.8 → 63.2, vs War Elephant 32.7 → 50.0, and outside
  its age vs Pikeman 9.6 → 53.4; Siege Belfry vs Pikeman 19.9 → 58.5, vs Warhammer Sergeant 24.8 → 58.1; Mammoth vs
  Boulder Hurler 52.6 → 55.1. Averages against their own age: Wooden Horse 59.2 → 68.3, Siege Belfry 67.2 → 72.1
  (Phalangite, Belly Bowman, Pikeman and Warhammer Sergeant lose about 2 points each).
- The renamed counters hold: Bronze Colossus vs Wooden Horse 85.2, Kennel Master vs Siege Belfry 60.8, Yeoman Archer
  vs Kennel Master 98.3; job 3's five unchanged (67.0-86.0).
- **G2 on the matrix alone: 119 of the 164 named pairs pass.** The 45 below 60 are job 3's list less the Kennel
  Master's two summoner pairs: 38 scenario pairs (raider 7, Cover and testudo breakers 11, `front` 12, `charge` 6,
  `aim` 1, `artillery` 1), the two leap pairs, the Mammoth's two (tuning) and three near misses.

### For the lead (job 4)

1. **G3 findings:** the Wooden Horse (one answer, the Bronze Colossus, which costs more), the Siege Belfry (one answer,
   the Kennel Master at 60.8) and the Kennel Master (one answer, the Yeoman Archer), besides job 3's Mammoth Matriarch
   (none) and Bronze Colossus (one).
2. **DESIGN A18.17.7** can take: Wooden Horse "Weak vs" Bronze Colossus; Siege Belfry "Weak vs" Kennel Master; Kennel
   Master "Weak vs" Yeoman Archer; the Phalangite's "Strong vs" without the Wooden Horse and the Pikeman's without
   the Belfry.

## Job 3 (2026-12-21): summons in the duel, the G2 renames, the shove texts, the matrix on the shove in reach

The lead's decisions on questions 5-10 (DESIGN A18.17.3, A18.17.7, A18.17.14; `docs/decisions.md`, SIG-LEAD
2026-12-21) and GATES' report ("CONTENT's questions 5-10").

| # | Task | State | Commit |
|---|---|---|---|
| 1 | Summons count with their summoner in the drop matrices' duel (Q9), with tests | done | b2e9e0a, ccd72c4 |
| 2 | The renames: the raiders (Q6) and the nine pairs no duel shows (Q10), with every Strong and Weak line they touch | done | b2e9e0a |
| 3 | The shove texts: "shoves the target and spoils its swing" | done | b2e9e0a |
| 4 | `counters.sig1.json` on the shove in reach (499a680) and the summon duel | done | 9686669 |
| 5 | The live content (7261ed9b) and the live matrix (53203c9e) unchanged | on every commit (tests; `counters.ts --check`) | - |

### Task 1: summons count with their summoner (Q9)

- **`tools/counterDuel.ts`** (new; a split of `tools/counters.ts`, pure, so the content tests import it):
  `runSummonDuel` is the sim's duel (`src/sim/duel.ts`) step for step (the same lane, start, spawn, ticks and limit,
  built on `createSim`, `devSpawn` and `sim.step`), except that a summoner's summons count with their side from their
  spawn. A summon's full HP joins its side's HP fielded when its `unitSpawned` event arrives (a unit gone within its
  spawn tick gets the HP the sim spawns it with, `hpAtSpawn`); its HP counts in the side's HP left while it lives;
  a side is down only when its cards' units and their summons are all dead. The score stays HP left over HP fielded
  (bp). A run also ends when a base falls, as before (a summon that finds nothing to hit marches on). The result
  also reports the HP fielded, the summons per side and the tick each side's own cards fell.
- **Which matrix uses it:** `counterDuelFor(content, drop)` gives `tools/counters.ts` the summon duel from drop 1 on
  (`SUMMONS_COUNT_FROM_DROP`) and the plain sim duel before it, so the live matrix of drop 0 stays the plain duel's
  output until the switch-on regenerates it on drop 1. The input hash scheme is unchanged (GATES' `matrixFreshness`
  computes the same one): the harness, like the sim, sits outside the hash until `SIM_VERSION` moves.
- **Riders are not counted** (`riders: true` counts them). The fighters that jump off a fallen carrier (Mammoth
  Matriarch, Wooden Horse, Siege Belfry and three later Legendaries) are spawned units, but no summoner's: the sim
  spawns them without a `summoner`, and the lead's rule names summons. Counted, they would move the carriers' duels
  a lot (below), so I left the choice to the lead.
- **What it moves** (drop-1 ages, fresh duels on 499a680, M of the spawner, both side orders averaged; script
  `S/sig-content/job3/spawnerpairs.mts`, output `spawnerpairs-postshove.txt`):

  | Pair | plain duel | summons counted | riders too |
  |---|---|---|---|
  | Kennel Master vs Footman | 100.0 | 69.3 | 69.3 |
  | Kennel Master vs Greatsword Knight | 91.6 | 70.1 | 70.1 |
  | Kennel Master vs Mangonel | 72.6 | 78.7 | 78.7 |
  | Kennel Master vs Yeoman Archer | 0.0 | 1.7 | 1.7 |
  | Beast Caller vs Sabertooth | 9.2 | 16.0 | 16.0 |
  | Beast Caller vs Torch Runner | 53.7 | 47.1 | 47.1 |
  | Wooden Horse vs Phalangite | 15.9 | 15.9 | 59.6 |
  | Wooden Horse vs Belly Bowman | 16.3 | 16.3 | 61.2 |
  | Wooden Horse vs War Elephant | 32.7 | 32.7 | 50.0 |
  | Siege Belfry vs Pikeman | 19.9 | 19.9 | 58.5 |
  | Siege Belfry vs Warhammer Sergeant | 24.8 | 24.8 | 58.1 |

  A summoner now carries the hounds and pups it loses, so the Kennel Master's wins shrink (it fields 41 hounds against
  six Greatsword Knights), and a Beast Caller's pups score where they outlive it. In GATES' artillery scenario the
  Kennel Master scored 4% while its hounds killed every archer; the matrix duel is a different set-up (300 lu apart,
  no screen: the archers kill the nine Kennel Masters in 2.5 s, half a second after their first hounds, and then
  the nine hounds), so that pair stays with GATES' scenario.
- **Tests** (`src/content/test/signatures.summons.test.ts`): a pair that summons nothing duels exactly as the plain
  harness (drop 1 and live, riders included, both side orders); each summon's full HP joins its side's HP fielded
  (Kennel Master vs Greatsword Knight); a duel ends only when cards and summons are all down (Beast Caller vs
  Sabertooth: the plain duel ends when the callers fall, the summon duel runs on with pups standing at the end);
  riders count only when asked (Wooden Horse vs Phalangite); the HP rule for a unit gone within its spawn tick
  matches the sim's spawn for every summon and rider card at L1 and L7; `counterDuelFor` picks the summon duel for
  drop 1 and the plain one for drop 0; and two live summoner pairs still read as the plain harness wrote them.

### Task 2: the renames (Q6, Q10)

A named counter must beat its card (G2: ≥ 60 in the drop's matrix, or its scenario where duels cannot show it). The
raiders take the melee troops the lead named. For the nine Q10 pairs I picked, among the same-age cards that score
≥ 60, the one that is the family's counter (A18.17.8: big hits break Hardened, splash, cleave, pierce and dazes
break squads and Packs), then the cheaper one, and never a card whose own lines say the opposite (the Destrier Knight
beats the Squires 83, but its "Weak:" line says Squires eat its charge; the Tuskback likewise names the Hunting
Wolves). Scores are M[new name][card] on 499a680 with summons counted (the regenerated matrix confirms them, task 4).

| Card | Was | Now | Score | Why |
|---|---|---|---|---|
| Torch Runner (raider) | Bonker, Hide Shield, Bolas Thrower | Bonker, Hide Shield, Hunting Wolves | raider scenario | the lead's decision (Q6) |
| Thracian Raider (raider) | Hoplite, Shield Bearer, Tragic Chorus | Hoplite, Shield Bearer, War Elephant | raider scenario | the lead's decision (Q6) |
| Brigand (raider) | Footman, Longbowman | Footman, Squires | raider scenario | the lead's decision (Q6) |
| War Elephant (Hardened) | ... Scorpion (6) | ... War Chariot | 67.0 | a charge is a big hit; same cost |
| Squires (squad) | ... Mangonel (33) | ... Ursa Paladin | 86.0 | its roar and cleave hit the pair; its "Strong:" line already names Squires |
| Wooden Horse (siege) | ... Hoplite (43) | ... War Elephant | 67.3 | a heavy blocker that wins; cheaper than the horse |
| Rhodian Slingers (squad) | ... Hydra (44) | ... Javelineer | 75.5 | pierce hits squads in file; same cost |
| Hunting Wolves (squad) | ... Elk Chieftain (33) | ... Cave Bear | 73.8 | a daze breaks a Pack (A18.17.5) |
| Mammoth Matriarch (L) | Spear Hunter (29), Boulder Hurler (47), Tuskback (15) | Spear Hunter, Boulder Hurler | none ≥ 60 | **G3 finding**: no Stone card beats her; the braced Anti-heavies stay as the tuning target, the Tuskback (a blocker that loses) goes |
| Bronze Colossus (L) | Belly Bowman (72), Phalangite (46) | Belly Bowman | 72.3 | **G3 finding**: only the Belly Bowman beats it (next: Javelineer 25) |

Strings: the "Weak:" lines of the ten cards name the new counters ("Any melee troop in its way, such as the Bonker,
Hide Shield or Hunting Wolves."; "Big hits: ... and the War Chariot's charge."; "The Belly Bowman: triple damage from
range, clear of its death blast."); the slows keep raiders in their "Strong:" lines ("The Tuskback (no charge while
slowed), and raiders it slows for a blocker to catch.", likewise the Tragic Chorus and the Longbowman); the Mangonel's
"Strong:" line drops squads ("Walls and held lines: big splash from very far back."), as siege range cannot hit a
squad that walks in. Tests: the raiders' counters are the melee troops that stop them (the sim's `raidPassable`
rule), the slows' lines, and every "Weak:" line names its counters (the existing test).

### Task 3: the shove texts

`card.bonker.sig.desc` "Every third bonk shoves the target and spoils its swing.", `card.hoplite.sig.desc` "Every
third blow is a shield bash that shoves the target and spoils its swing." (the lead's texts; they already meet the
copy guide), and the keyword rule to match: `kw.shove.rule` "Every third blow shoves the target and spoils its swing
or aim." A test checks all three.

### Task 4: the drop-1 matrix on the shove in reach and the summon duel

- Run 2026-12-21 11:03-11:06 UTC through `S/bin/quiet.sh SIGC 15 "counters sig1 ..."` on `main-ipy06f` 499a680 (the
  lead's 1a9a78a: the push never takes the target out of the shover's reach) with summons counted: 12,880 pairs in
  169 s. Log `S/sig-content/job3/counters-sig1.log`; job 2's file `S/sig-content/job3/counters.sig1.job2.json`; the
  moves `S/sig-content/job3/moves.txt` (script `moves.mts` beside it).
- **The input hash stays `sig1-2a90d572`** (no drop-1 input changed: the renames are presentation, and the harness and
  the sim sit outside the hash while `SIM_VERSION` is 10.0.0). Tell the files apart by commit: 9686669 is the first on
  the shove in reach with summons counted. `counters.json` is still up to date (53203c9e).
- **1,124 of 12,880 pairs moved, every one through a cause:** a summoner's pair 781, a shove card's 326 (the Bonker,
  the Hoplite and the Wooden Horse, whose riders are Hoplites), both 17; no other pair moved.
- **The biggest moves** (M of the first card, job 2 → job 3):
  - *The shove no longer costs its user:* Bonker vs Herbalist 0.0 → 89.4 (and Hoplite vs Herbalist 5.3 → 93.0): a
    shoved healer can no longer spread out of reach and out-heal it; Hoplite vs Shield Bearer 37.5 → 59.9, Hoplite vs
    Cretan Archer 31.2 → 51.2, Bonker vs Hide Shield 42.8 → 62.0, Bonker vs Atlatl Thrower 33.2 → 50.5, Bonker vs
    Hunting Wolves 43.4 → 59.8, Hoplite vs Legion 41.5 → 55.5. Averages against their own age: Bonker 47.8 → 58.8 and
    Hoplite 55.2 → 60.3 (live 60.3 and 59.9). The other side: Woolly Rhino vs Bonker 84.7 → 74.1, Torch Runner vs
    Bonker 65.2 → 55.0, Hydra vs Hoplite 65.6 → 54.4.
  - *The Wooden Horse's Hoplite riders shove too:* Wooden Horse vs Hydra 32.8 → 55.5, War Elephant vs Wooden Horse
    74.5 → 67.3 (still its named counter).
  - *The Kennel Master carries the hounds it loses:* its average against Medieval 90.0 → 75.3 (Footman 100 → 69.3,
    Squires 100 → 75.2, Greatsword Knight 91.6 → 70.1, Siege Belfry 88.7 → 62.0), but hounds that outlive it now count:
    Kennel Master vs Mangonel 72.6 → 78.7, and outside the drop's ages Kennel Master vs Particle Cannon 10.8 → 69.6.
  - *The Beast Caller's pups count:* Sabertooth vs Beast Caller 90.8 → 84.0, Torch Runner vs Beast Caller 46.3 → 52.9.
- **G2 on the matrix alone:** 122 of the 169 named pairs score ≥ 60 (all five Q10 replacements: 67.0-86.0). Of the
  47 below 60, 38 belong to a scenario under the lead's readings (raider 7; Cover and testudo breakers, judged by
  G6's cut, 11; `front` 12; `charge` 6; `aim` 1; `artillery` 1), 3 are near misses for tuning (Pikeman vs Lindworm
  57.7, Squires vs Warhammer Sergeant 58.4, Squires vs Pikeman 56.1), 2 are the Mammoth's (the G3 finding) and 4 fail
  outright: the two leap pairs of question 5, which the shove in reach did not lift (Bonker vs Sabertooth 44.3 →
  47.4, Hoplite vs Amazon Rider 56.1 → 53.5), and the Kennel Master's two summoner pairs (Greatsword Knight 29.9,
  Mangonel 21.3).
- **G2 with GATES' scenarios as they stand on 499a680** (`g2Rows`, 5 seeds, before GATES builds the lead's readings:
  the G6 cut for breakers, `front`, `charge`, summons in the scenarios; 3 s, log `S/sig-content/job3/g2.log`): **134 of
  169 judged pairs pass** (job 2: 128 of 171). All seven raider pairs pass the raider scenario (raid kept 0%: Bonker,
  Hide Shield and Hunting Wolves against the Torch Runner, Hoplite and Shield Bearer against the Thracian Raider,
  Footman and Squires against the Brigand; the War Elephant passes on the matrix, 67.7).

### For the lead (job 3)

1. **The two leap pairs still fail on the shove in reach** (task 4): Bonker vs Sabertooth 47.4 and Hoplite vs Amazon
   Rider 53.5 (job 2's lever table had them at 62.5 and 63.1 with the push at 0).
2. **Riders** (task 1): counted or not? I left them out (the rule names summons). Counted, the Wooden Horse would beat
   all three of its named counters (Phalangite 40, Belly Bowman 39, War Elephant 50) and the Siege Belfry both of
   its own (Pikeman 42, Warhammer Sergeant 42). GATES' scenarios should count the same units as the matrix.
3. **G3 findings:** the Mammoth Matriarch (no Stone card scores 60 against her; best Boulder Hurler 47, Spear Hunter
   29) and the Bronze Colossus (one answer: Belly Bowman 72).
4. **The summoner pairs, judged again with summons counted, still fail:** Greatsword Knight vs Kennel Master 8 → 30
   and Mangonel vs Kennel Master 27 → 21. Only the Yeoman Archer beats the Kennel Master (98), so it has one answer
   (a G3 finding too), and the Kennel Master and the Mangonel name each other while the matrix says the hounds win
   (A18.17.14's siege-range reading would drop the Mangonel from the Kennel Master's line). Not renamed: the brief's
   nine pairs did not include them.
5. **DESIGN A18.17.7** can take the new "Weak vs" names above, the Mangonel's "Strong vs" without Squires, the Mammoth
   without the Tuskback and the Bronze Colossus with the Belly Bowman alone.
6. **Outside my file list:** `tools/counterDuel.ts` is new (the drop matrices' duel, split out of `tools/counters.ts`
   so the content tests can import it); `docs/decisions.md` has my job 3 entry.

## Job 2 (2026-12-15): the matrix after M2 and M3, the rows checked, a lazy drops entry

| # | Task | State | Commit |
|---|---|---|---|
| 1 | Regenerate `counters.sig1.json` on the merged tree (SIM M1, M2, M3 and the lead's "a shove spoils a braced windup") | done | 2e10a86 |
| 2 | Check every row's `signature.counters` against the new matrix and the G2 scenarios | done: no row of mine to fix; the rule questions (5-10 below) went to the lead through the orchestrator | 3a874fb, 1c7be73 |
| 3 | `src/content/drops.ts`, a lazy entry for the drops; the boot content chunk without drop data | done | 1c7be73 |

### Task 1: the drop-1 matrix after M1, M2 and M3

- Run 2026-12-15 20:25-20:28 UTC through `S/bin/quiet.sh SIGC 15 "counters sig1 ..."`: 12,880 pairs in 183 s (the
  machine was loaded). Log: `S/sig-content/job2/counters-sig1.log`; the old file: `S/sig-content/job2/counters.sig1.old.json`;
  the moves: `S/sig-content/job2/moves.txt` (script `matrixmoves.mts` beside it).
- **The input hash stays `sig1-2a90d572`.** The hash covers the drop's rows, economy, battle rules and `SIM_VERSION`; no
  drop-1 row changed and `SIM_VERSION` is still 10.0.0, so the hash cannot tell this file from the pre-M1 one (GATES'
  `matrixFreshness` reads both as fresh). Tell the files apart by commit: 2e10a86 is the first matrix on M1-M3.
- 1,879 of the 12,880 pairs moved (159 of 161 cards have a moved pair). The live content (`7261ed9b`) and the live
  matrix (`53203c9e`) are unchanged.
- **The biggest moves** (the old file predates M1, so every drop-1 kind enters at once; M is the first card's score):
  - **Raiders lose to everything they run past:** Scorpion vs Thracian Raider 8 → 62, Mangonel vs Brigand 11 → 61,
    Cretan Archer vs Thracian Raider 32 → 80, Aulos Piper vs Thracian Raider 7 → 54; averages against their own age
    Thracian Raider 64.7 → 44.5, Torch Runner 66.1 → 47.0, Brigand 62.3 → 46.6. A raider never targets ranked troops or
    supports, and a duel has no base for it to raid, so they shoot it down unopposed. The G2 `raider` scenario, not the
    matrix, judges a raider's counters; the AI's counter scores now read raiders as weak against shooters (SIG-AI).
  - **Shove costs its user uptime:** Herbalist vs Bonker 12 → 100 and vs Hoplite 8 → 95, Friar vs Bonker 29 → 100,
    Atlatl Thrower vs Bonker 31 → 67, Cretan Archer vs Hoplite 31 → 69, Yeoman Archer vs Bonker 42 → 82; Bonker 60.3 →
    47.8 and Hoplite 59.9 → 55.2 against their ages. Every third swing pushes the target 20 lu out of reach: a shoved
    shooter keeps shooting while the shover walks back in, and shoved healers spread out and out-heal it (trace:
    `S/sig-content/job2/trace.mts`). A rule question for the lead (task 2).
  - **Hardened pays off against small hits:** War Elephant 57.6 → 66.4 (vs Wooden Horse 39 → 75, vs Hoplite 66 → 83),
    Woolly Rhino 58.6 → 65.2 (vs Torch Runner 44 → 67).
  - **Momentum reaches the shooters:** Tuskback vs Atlatl Thrower 55 → 80, War Chariot vs Cretan Archer 64 → 87.
  - **Beasts form a Pack among themselves** (three Sabertooths, a duel's eight Hunting Wolves, the Beast Caller's
    pups): Hunting Wolves 53.4 → 59.0; Elk Chieftain vs Beast Caller 78 → 58; Sabertooth vs Bonker 37 → 56.
  - **The Wooden Horse's riders are drop-1 Hoplites** (no first hit, the shove): Wooden Horse 60.9 → 57.2, Hydra vs it
    46 → 67.
  - **The Legion hardly moves** (58.7 against Bronze before and after; Javelineer vs Legion 28 → 27): its shell closes in
    duels (38 glanced shots against Javelineers in one trace), but it already beat shooters at equal gold.

### Task 2: the named counters on the new matrix

G2 asks M[counter][card] ≥ 60 for every name in a card's `signature.counters`, or a passing scripted scenario where
duels cannot show the counter (GATES' `tools/signatures/scenarios.ts`). On the matrix alone (script
`S/sig-content/job2/matrixmoves.mts`, the G2 part):

- **117 of the 171 named pairs score ≥ 60** (115 on the old file); 22 below 60 belong to a scenario (below); 32 below
  60 have none; the War Hound's one pair is not judged (hidden).
- **With the scenarios** (GATES' `g2Rows`, 5 seeds, run 20:49 UTC through `quiet.sh` in 2 s; log
  `S/sig-content/job2/g2.log`): **128 of 171 pass, 43 fail**. Eleven of the 22 scenario pairs pass: Atlatl Thrower,
  Cretan Archer and Yeoman Archer against the walls (76, 82, 100%), the five melee blockers against their raiders (raid
  kept 0%), Scorpion vs Cretan Archer and Mangonel vs Yeoman Archer (artillery, 98 and 100%), Rhodian Slingers vs
  Belly Bowman (aim, 85%).
- **Broke with M1-M3 (≥ 60 before, below now):** Bonker vs Sabertooth 63 → 44 and Hoplite vs Amazon Rider 63 → 56.
  Both are leap cards whose "Weak:" line names a shove card, and both break on the shove's push (the lever table
  below: with the push at 0, the spoil alone, they score 62.5 and 63.1 again; the Sabertooths' Pack costs under 1
  point).
- **Pass now:** Longbowman vs Brigand 22 → 64 (a raider cannot fight a shooter), Sabertooth vs Pebbler 58 → 71 (the
  Pack), War Elephant vs Amazon Rider 49 → 63 and Woolly Rhino vs Hunting Wolves 56 → 66 (Hardened).
- **Below 60 before and after, with no scenario** (30; the predecessor's preview listed them): duels start two
  groups 300 lu apart at equal gold, so they cannot show
  - a slow or chaff against a charger (the `square` scenario covers only a `line` counter): Bolas Thrower vs Tuskback
    12, Tragic Chorus vs War Chariot 9, Rhodian Slingers vs War Chariot 21, Longbowman vs Destrier Knight 23, Hunting
    Wolves vs Tuskback 32, Squires vs Destrier Knight 18;
  - a shooter that wins from behind a front: Atlatl Thrower vs Pelt Rager 28 and vs Woolly Rhino 19, Pebbler vs Bonker
    33, vs Cave Bear 25 and vs Hunting Wolves 27, Javelineer vs Hoplite 36, Longbowman vs Flailman 30, Crossbowman vs
    Greatsword Knight 26 and vs Lindworm 40, Rhodian Slingers vs Phalangite 33; siege range against a troop that walks
    inside 150 lu: Scorpion vs War Elephant 6, Mangonel vs Squires 33;
  - a summoner that stays back: Greatsword Knight vs Kennel Master 8, Mangonel vs Kennel Master 27;
  - a cheaper card against a Legendary or an Epic at equal gold: Spear Hunter vs Mammoth 29, Tuskback vs Mammoth 15,
    Boulder Hurler vs Mammoth 47, Phalangite vs Bronze Colossus 46, Hoplite vs Wooden Horse 49, Hydra vs Rhodian
    Slingers 44, Elk Chieftain vs Hunting Wolves 33;
  - near misses: Pikeman vs Lindworm 58, Squires vs Warhammer Sergeant 58, Squires vs Pikeman 56.

**The scenario pairs that fail** (11):

- *A slow named against a raider:* Bolas Thrower vs Torch Runner and Tragic Chorus vs Thracian Raider keep 97% of the
  raid (pass line 25%; 43% and 52% on M1). Since M2 a raider runs past ranked troops and supports, so a slow card
  alone can never stop one; A18.17.3 lists slows among a raider's counters as help for a blocker.
- *Cover's costly breakers at equal gold* (the wall scenario): Rockfall Shaman 29%, Boulder Hurler 22% (22% on M1
  too), Scorpion 8%, Flailman 55%, Mangonel 34%, Alchemist 22%. The cheap arcs pass (above); two Epics or four
  Anti-heavies against a wall of Commons with shooters do not.
- *The testudo's named counters:* Scorpion vs Legion 19% and Tragic Chorus vs Legion 29% (the shell closed 50 and 75
  times over the 5 runs).
- *Kennel Master vs Yeoman Archer* (artillery scenario) 4%: the hounds do their job (one seed traced: 21 leaps, all
  13 archers dead within the minute), but the archers shoot the nine Kennel Masters first, and the scenario counts the
  summoner, not its hounds (`S/sig-content/job2/hounds.mts`).

**The shove's push, measured** (fresh duels on drop 1 with only the shove changed, both sides averaged as the
matrix does; script `S/sig-content/job2/shoveprobe.mts`; M of the shove card against the other):

| Pair | knockback 20 (drop 1) | 10 | 0 (the spoil alone) | no shove | live |
|---|---|---|---|---|---|
| Bonker vs Sabertooth | 44.3 | 46.9 | 62.5 | 62.5 | 63.3 |
| Bonker vs Herbalist | 0.0 | 0.0 | 88.4 | 88.4 | 88.4 |
| Bonker vs Atlatl Thrower | 33.2 | 30.3 | 68.8 | 68.8 | 68.8 |
| Bonker vs Hunting Wolves | 43.4 | 59.6 | 56.6 | 56.6 | 62.5 |
| Bonker vs Tuskback | 27.1 | 38.4 | 27.4 | 27.4 | 25.8 |
| Hoplite vs Amazon Rider | 56.1 | 54.4 | 63.1 | 63.1 | 51.2 |
| Hoplite vs Cretan Archer | 31.2 | 50.1 | 69.1 | 69.1 | 60.9 |
| Hoplite vs Belly Bowman | 76.8 | 76.8 | 75.9 | 75.9 | 72.1 |
| Hoplite vs War Chariot | 26.5 | 32.1 | 22.3 | 22.3 | 23.1 |

The push, not the spoil, moves the duels: a 0 lu shove plays like no shove at all, and the spoil adds about a point
against the Belly Bowman. In a duel the push only sends the target out of reach (a shooter keeps shooting, a healer
keeps healing, a melee troop walks back in while the shover's file waits); its strength, holding the front for the
troops behind, needs a lane with shooters behind the shover, which no duel or scenario stages yet.

### Task 3: a lazy drops entry

- **`src/content/drops.ts`** holds `contentFor`, `counterFileFor`, `applySignatures(raw, meta, drop)`,
  `SIGNATURE_DROPS`, `LATEST_SIGNATURE_DROP`, `SIGNATURE_DROP_IDS`, `dropOverlays`, `ageFlavourKeyFor`, `albumFor`,
  `albumNoFor`, `dropFlavourKeys` and `signatureStringKeys`, and imports the overlays (`drop1.ts`) and the matrices
  (`counters.sig1.json`). `src/content/index.ts` neither imports nor re-exports it (its old exports of these names are
  gone); `album.ts` and `raw/signatures/keys.ts` lost their drop helpers to it.
- **`raw/signatures/index.ts`** keeps the switch and the mechanics with an explicit overlay list:
  `applyOverlays(raw, meta, drop, overlays)` and `overlaysUpTo(drop, overlays)`, and the new `LIVE_OVERLAYS` (the
  overlays the live game plays: none). The live content compiles from `LIVE_OVERLAYS`, so the content index reaches no
  drop module at all. **At the switch-on** the lead sets `LIVE_SIGNATURE_DROP` 1 and `LIVE_OVERLAYS` `[drop1]` together
  (a test fails while they disagree) and drops the `counters.sig1.json` import from `drops.ts` when that file becomes
  `counters.json`.
- **Every importer moved** to `@/content/drops` (an import line each): the app's preview loader (`src/app/sigPreview.ts`),
  the signature dev page (`src/dev/sigfx/scenes.ts`, comment updated), `tools/counters.ts`, GATES' `tools/lib/signatures.ts`
  and `tools/signatures/report.ts`, and the tests of AI, UI, VIEW, SIM, TEACH and GATES that compile drop 1.
- **A test guards it** (`signatures.test.ts`): it walks the content index's static imports (Vite's raw import of the
  sources) and fails if they reach `drops.ts`, a drop overlay beyond the live ones or a `counters.sig<n>.json`, and it
  checks that `@/content` exports none of the drop entry points.
- **The production builds** (2026-12-15 20:48 UTC, through `heavy.sh`; `S/sig-content/job2/builds.sh`, the chunk
  reader `chunks.mjs`, outputs `S/sig-content/job2/dist-{base,after,proof}`; `public/` left out of the copies):
  - *Before* (HEAD 3a874fb): the boot content chunk is 774,436 B and holds `raw/signatures/drop1.ts` (the old default
    overlay list kept it there); no chunk holds the matrix.
  - *After:* the boot content chunk is **764,628 B (−9,808 B)**; its modules are the same 42 but for `drop1.ts`, and
    no drop data is left in it. `index.html` preloads the same chunks as before.
  - *Proof* (the same tree with `services.ts`'s dev gate lifted, so a production build reaches the preview loader;
    not committed): the content chunk keeps the same 42 modules (764,668 B), and **`drops.ts`, `drop1.ts` and
    `counters.sig1.json` sit in a chunk of their own, `drops-*.js`, 518,288 B**, imported only by the lazy
    `sigPreview-*.js` (666 B) and the signature dev page; `index.html` never preloads it.
  - A side note: in a build that never reaches `contentFor` (today's), the signature dev page's lazy chunk still carries
    `drops.ts` and `drop1.ts` (19 KB, not the matrix), as the bundler keeps their top-level code; harmless (dev page
    only).
- **Checks** (through `heavy.sh`, 20:46-20:48 UTC; `S/sig-content/job2/checks.log`): both `tsc` projects, `eslint` on
  the 35 changed files and `src/content`, and `vitest` on `src/content`, golden 01-17, `tests/integrity`
  (signatures, aimData, layers), the switch and static tools tests, and the UI, TEACH, VIEW-showcase and SIM signature
  tests that compile drop 1: 33 files, 964 tests, green.

## Milestones

| # | Item | State | Commit |
|---|---|---|---|
| C1 | `contentFor({ signatures })`, `LIVE_SIGNATURE_DROP` 0, the overlay type and `applySignatures`, tests | done | 4697ad7 |
| C2 | Schema for the new fields and the semantic checks; `stripPresentation` drops `signature` and `aim` | done | da46a4c |
| C3 | The drop-1 rows (60 cards, the Legion, the War Hound), `formation.links`, the meta patches | done | b4a75eb |
| C4 | The strings in `src/i18n/content.en.json` | done | b4a75eb |
| C5 | `tools/counters.ts --signatures 1` and `generated/counters.sig1.json` | done | see git log |

## How to use the switch (for GATES, AI, UI and VIEW)

Since job 2 (task 3) the drops are an entry of their own, `@/content/drops`; `@/content` holds only the live game.

- `import { contentFor } from '@/content/drops'` (tools: `../src/content/drops`). `contentFor({ signatures: 0 })` is
  the live `content` (the same object). `contentFor({ signatures: 1 })` is drop 1, compiled once on its first call and
  frozen. A drop that is not defined throws.
- `LIVE_SIGNATURE_DROP` (0 until the switch-on) from `@/content`; `LATEST_SIGNATURE_DROP` (1), `SIGNATURE_DROP_IDS`
  and `SIGNATURE_DROPS` from `@/content/drops`.
- From `@/content/drops`: `applySignatures(raw, meta, drop)`, the patched raw and meta tables (copies; drop 0 returns
  the inputs), for tools that compile their own content; `counterFileFor(drop)`, the drop's counter file
  (`generated/counters.sig<drop>.json`, else the live one); `albumFor(drop)` / `albumNoFor(drop)` (the Legion is No.
  321; `ALBUM` / `ALBUM_NO` in `album.ts` stay live); `ageFlavourKeyFor(age, drop)` (drop 1:
  `age.bronze.sig.flavour`); `signatureStringKeys(content, drop)`.
- The overlay mechanics with an explicit list (`raw/signatures/index.ts`): `applyOverlays(raw, meta, drop, overlays)`,
  `overlaysUpTo(drop, overlays)`, `patchUnit`, `LIVE_OVERLAYS`.
- **The drop matrices' duel** (job 3, `tools/counterDuel.ts`): `runSummonDuel(content, a, b, na, nb, { riders? })`
  counts a summoner's summons with their side from their spawn (`unitSpawned` with a `summoner`; riders only with
  `riders: true`) and returns the HP fielded, the summons per side and the tick each side's own cards fell;
  `counterDuelFor(content, drop)` is the duel `tools/counters.ts` uses; `hpAtSpawn` and `duelSim` are its helpers.
  GATES' scenarios can count summons the same way.
- Keys (`@/content`): `kwNameKey(family)`, `kwRuleKey(family)`, `formationNameKey(kind)`, `formationRuleKey(kind)`,
  `FORMATIONS_OF_ROLE`, `formationsIn(content)` (the formations a content switches on: drop 1 has `testudo`,
  `shieldWall`, `phalanx`, `wedge`, `pack`) and `formationsOfRole(content, role)` (for the "Forms: ..." chip).
- **Strings (UI):** `card.<id>.strong` and `card.<id>.weak` are plain sentences **without** a "Strong:" / "Weak:" label;
  the screens add the label (from `ui.en.json`), so it can be styled and translated. `card.<id>.sig.desc` is the new card
  text of the 28 cards whose text changes (the card's `descKey` points at it in drop 1). Keyword names are at most
  12 characters (chip width).
- **The Legion is `released: false`** (until its model, clips and sounds ship): it is in `contentFor(1).units` but not
  in `order.units`; Kettle's and Rook's War Plans name it, and the release gate refills their slot as for every held
  card (Javelineer, War Chariot). Tools that need it in a plan (GATES' `mono_legion`, `legion_screen`, `value.legion`)
  build their plans themselves; `released` is presentation and outside the hash.
- Bundle note for UI: a module that imports `@/content/drops` puts the drops' data (the overlays and the 509 KB
  matrix) into its own chunk, never into the boot content chunk; loaded through `import()` (as `buildServices` loads
  `sigPreview.ts`), that chunk is lazy. So the `?dev=1&sig=1` preview can be opened on the live site at no boot cost
  once the dev-build gate in `services.ts` goes (task 3's proof build).

## The overlay (`src/content/raw/signatures/`)

- `index.ts`: `LIVE_SIGNATURE_DROP`, `LIVE_OVERLAYS` (job 2), the types (`SignatureOverlay`, `UnitPatch`,
  `AttackPatch`, `DeepPatch`, `MetaPatch`, `PlanSwap`), `applyOverlays`, `patchUnit`, `overlaysUpTo`. The list of every
  drop (`SIGNATURE_DROPS`) and `applySignatures` live in `src/content/drops.ts` since job 2.
- A unit patch is a shallow merge over the live row (an array field replaces the whole array; a field set to
  `undefined` is removed), then `attackPatches` merge into single attacks by index: a patch names only what the drop
  changes; every other number stays today's (a test proves it for every patched row).
- Economy patches deep-merge (`{ formation: { links } }` keeps the ranks' fields). Meta patches: `rosterShape` (ages
  replaced whole), `cardArena` (added), `planSwaps`.
- `drop1.ts`: the rows below, `links`, the meta patches, the album entry and the lore line. **The raider hold-back**
  (A18.17.12) is one line: add the raider's id to `HELD_BACK` (order: Torch Runner, Thracian Raider, Brigand). Its
  patch then loses the `raider` ability and its new text, so it keeps today's row and text under its Raider chip (the
  schema accepts a Raider family on a runner with extra base damage); its `card.<id>.sig.desc` string then goes unused
  and the content strings test names it for deletion. A test proves each of the three holds back cleanly.
- `keys.ts`: the key helpers above.

## Every card's patch (drop 1)

Family = the keyword chip; Changes = the patch over today's row ("kept" = the row unchanged but for the signature);
Text = `sig.desc` where the card text changes; Counters = `signature.counters` (gate G2).

**Stone**

| Card (id) | Family | Changes | Role | Text | Counters |
|---|---|---|---|---|---|
| bonker | shove | attack 0: shove {"every":3,"knockback":20} | shove | sig.desc | tuskback, woolly_rhino, pebbler |
| pebbler | ricochet | kept |  | kept | hide_shield, atlatl_thrower, sabertooth |
| tuskback | momentum | abilities → firstHitBonus {"multBp":20000,"knockback":30,"idleResetMs":2000,"runUpLu":120,"chargeSpeedBp":5000} | charger | sig.desc | spear_hunter, bolas_thrower, hunting_wolves |
| spear_hunter | reach | kept | reach | kept | bonker, hunting_wolves, pebbler |
| drum_shaman | aura | kept |  | kept | sabertooth, atlatl_thrower, rockfall_shaman |
| sabertooth | leap | kept | beast | kept | cave_bear, woolly_rhino, bonker |
| mammoth_matriarch | riders | kept |  | kept | spear_hunter, boulder_hurler (job 3: tuskback dropped) |
| hunting_wolves | squad | kept | beast | sig.desc | pebbler, woolly_rhino, cave_bear (job 3) |
| hide_shield | cover | abilities → cover {"behindLu":60,"bp":2500,"stops":["blunt","pierce","slash"]} | cover | sig.desc | atlatl_thrower, rockfall_shaman, boulder_hurler, tuskback |
| torch_runner | raider | abilities → raider {} |  | sig.desc | bonker, hide_shield, hunting_wolves (job 3) |
| bolas_thrower | snag | attack 0: onHit [{"kind":"slow","magnitudeBp":3500,"durationMs":2000}] |  | sig.desc | hide_shield, atlatl_thrower, sabertooth |
| woolly_rhino | hardened | abilities → hardened {"perHit":5}; attack 0: cleave removed |  | sig.desc | boulder_hurler, spear_hunter, atlatl_thrower |
| atlatl_thrower | longRange | kept |  | kept | sabertooth, mammoth_matriarch |
| boulder_hurler | shatter | attack 0: shatter true |  | sig.desc | bonker, hunting_wolves, sabertooth |
| herbalist | heal | kept |  | kept | sabertooth, atlatl_thrower, rockfall_shaman |
| pelt_rager | frenzy | kept |  | kept | atlatl_thrower, tuskback, cave_bear |
| beast_caller | summon | kept |  | sig.desc | pebbler, sabertooth, atlatl_thrower |
| cave_bear | daze | kept |  | kept | spear_hunter, boulder_hurler, pebbler |
| rockfall_shaman | callIn | kept |  | kept | sabertooth, atlatl_thrower |
| elk_chieftain | warCry | abilities → periodicShieldAura {"everyMs":12000,"radius":200,"maxTargets":8,"shield":0,"durationMs":4000,"statuses":[{"kind":"speedBuff","magnitudeBp":2000,"durationMs":4000},{"kind":"damageBuff","magnitudeBp":1500,"durationMs":4000}]} |  | sig.desc | spear_hunter, boulder_hurler |
| cave_pup | - | kept | beast | kept |  |

**Bronze**

| Card (id) | Family | Changes | Role | Text | Counters |
|---|---|---|---|---|---|
| hoplite | shove | abilities → [] (none); attack 0: shove {"every":3,"knockback":20} | shove | sig.desc | war_chariot, war_elephant, javelineer |
| javelineer | pierce | kept |  | kept | shield_bearer, cretan_archer, amazon_rider |
| war_chariot | momentum | abilities → firstHitBonus {"multBp":20000,"knockback":30,"idleResetMs":2000,"runUpLu":120,"chargeSpeedBp":5000} | charger | sig.desc | phalangite, tragic_chorus, rhodian_slingers |
| phalangite | reach | kept | reach | kept | hoplite, shield_bearer, rhodian_slingers |
| standard_bearer | aura | kept |  | kept | amazon_rider, cretan_archer, scorpion |
| scorpion | siegeRange | attack 0: range 560, minRange 150, intervalMs 5000, vsBaseDamage 16, coverPass true |  | sig.desc | amazon_rider, cretan_archer |
| bronze_colossus | deathBlast | kept |  | kept | belly_bowman (job 3: phalangite dropped) |
| shield_bearer | cover | abilities → cover {"behindLu":60,"bp":2500,"stops":["blunt","pierce","slash"]} | cover | sig.desc | cretan_archer, scorpion, bronze_colossus |
| thracian_raider | raider | abilities → raider {} |  | sig.desc | hoplite, shield_bearer, war_elephant (job 3) |
| rhodian_slingers | squad | kept |  | kept | discus_thrower, cretan_archer, javelineer (job 3) |
| discus_thrower | ricochet | kept |  | kept | shield_bearer, cretan_archer, amazon_rider |
| war_elephant | hardened | abilities → hardened {"perHit":6}; attack 0: cleave removed |  | sig.desc | belly_bowman, phalangite, war_chariot (job 3) |
| cretan_archer | longRange | kept |  | kept | amazon_rider, scorpion |
| belly_bowman | aimedShot | attack 0: windupPct 70, aim true, intervalMs 2800, damage 93 |  | sig.desc | hoplite, shield_bearer, rhodian_slingers |
| aulos_piper | warCry | abilities → periodicShieldAura {"everyMs":10000,"radius":180,"maxTargets":8,"shield":0,"durationMs":4000,"statuses":[{"kind":"speedBuff","magnitudeBp":3000,"durationMs":4000}]} + followSupport {"behindFront":60,"soloMaxP":200} |  | sig.desc | amazon_rider, cretan_archer |
| tragic_chorus | dread | kept |  | kept | amazon_rider, cretan_archer, scorpion |
| wooden_horse | siege | kept |  | kept | phalangite, belly_bowman, war_elephant (job 3) |
| amazon_rider | leap | kept |  | kept | minotaur, war_elephant, hoplite |
| minotaur | frenzy | abilities → frenzy {"belowHpBp":5000,"damageBp":3000,"attackSpeedBp":2000} |  | sig.desc | belly_bowman, phalangite |
| hydra | cleave | kept |  | kept | belly_bowman, phalangite |
| legion | testudo | new row (A18.17.6): squad 4, HP 195, 21 / 1.0 s pierce, speed 65, testudo (7,000 bp, stops blunt/pierce/slash, splash ≤ 35, pace 5,000, link 40, open 50, 400 / 300 / 1,500 / 2,000 ms), released: false |  | legion.desc | scorpion, war_elephant, tragic_chorus |

**Medieval**

| Card (id) | Family | Changes | Role | Text | Counters |
|---|---|---|---|---|---|
| footman | cover | abilities → cover {"behindLu":60,"bp":2500,"stops":["blunt","pierce","slash"]} | cover | sig.desc | yeoman_archer, flailman, mangonel_cart, alchemist |
| longbowman | snag | attack 0: onHit [{"kind":"slow","magnitudeBp":2000,"durationMs":1500}] |  | sig.desc | footman, yeoman_archer, kennel_master |
| destrier_knight | momentum | abilities → firstHitBonus {"multBp":20000,"knockback":30,"idleResetMs":2000,"runUpLu":120,"chargeSpeedBp":5000} | charger | sig.desc | pikeman, longbowman, squire_pair |
| pikeman | reach | kept | reach | kept | footman, squire_pair, flailman |
| friar | heal | kept |  | kept | yeoman_archer, mangonel_cart, kennel_master |
| battering_ram | siege | kept |  | kept | pikeman, warhammer_sergeant, footman |
| ursa_paladin | daze | abilities → timeStop {"everyMs":15000,"radius":110,"freezeMs":1000,"legendaryFreezeMs":500,"frozen":false} |  | sig.desc | pikeman, warhammer_sergeant, kennel_master |
| squire_pair | squad | kept |  | kept | greatsword_knight, ursa_paladin, lindworm (job 3) |
| flailman | shatter | attack 0: cleave removed, shatter true |  | sig.desc | destrier_knight, greatsword_knight, longbowman |
| brigand | raider | abilities → raider {"plunderGold":3} |  | sig.desc | footman, squire_pair (job 3) |
| crossbowman | aimedShot | attack 0: windupPct 70, aim true |  | sig.desc | footman, squire_pair, kennel_master |
| greatsword_knight | cleave | kept |  | kept | pikeman, warhammer_sergeant, crossbowman |
| yeoman_archer | longRange | kept |  | kept | mangonel_cart, kennel_master |
| warhammer_sergeant | sunder | kept |  | kept | footman, squire_pair, flailman |
| herald | warCry | kept |  | kept | yeoman_archer, mangonel_cart, kennel_master |
| kennel_master | summon | kept |  | sig.desc | greatsword_knight, mangonel_cart, yeoman_archer |
| mangonel_cart | siegeRange | attack 0: range 580, minRange 150, intervalMs 5000, vsBaseDamage 20 |  | sig.desc | yeoman_archer, kennel_master |
| siege_belfry | riders | kept |  | kept | pikeman, warhammer_sergeant |
| alchemist | callIn | kept |  | kept | yeoman_archer, kennel_master |
| lindworm | cone | kept |  | kept | pikeman, warhammer_sergeant, crossbowman |
| war_hound | leap | abilities → pounce {"searchRange":150,"cooldownMs":10000,"leapMs":500,"firstBiteBp":15000} | beast | kept | greatsword_knight |

Plus: `economy.formation.links` = `linkLu` 48, Shield Wall { min 2, 100 lu, 3,500 bp }, Phalanx { 2,500 bp }, Wedge
{ min 2, 5,000 bp, +20 lu }, Pack { min 3, 1,500 / 1,500 bp } (no Firing Line or Square until drop 2); Bronze's roster
shape 8 / 6 / 5 / 2; `cardArena.legion` 4; Kettle's Amazon Rider and Rook's Discus Thrower swapped for the Legion; album
No. 321; the Bronze lore line.

## Numbers I chose where the design gives a range or leaves a gap

| Where | Design | Chosen | Why |
|---|---|---|---|
| Scorpion, Mangonel interval | 5-6 s | 5,000 ms | keeps the most of today's 3.0 / 3.5 s; G1 tunes |
| Scorpion, Mangonel damage | not given | today's (64, 82) | "starting stats are today's" (A18.17.1) |
| Mangonel splash | 50-60 | 50 (today's) | today's value is in the range |
| Base damage | "a quarter of its damage" | 16 and 20 | 64 / 4 and 82 / 4 rounded down |
| Siege windup | not given | today's 50% | a 2.5 s windup at 5 s |
| **Belly Bowman** | windup 70% and "about 2 s" of aim; aims run 1.4-2.8 s | interval 1.2 → 2.8 s, damage 40 → 93 | 70% of 1.2 s is 0.84 s, which breaks its card text and the family's range; 93 keeps today's damage per second. **Open question 1** |
| Ursa Paladin roar radius | "the Cave Bear's daze as the model" | 110 lu, every 15 s, 1 s, Legendaries 0.5 s, not frozen | the Cave Bear's numbers |
| War Cry `durationMs` (no shield) | not given | 4,000 (its boons' duration) | the field is required |
| War Hound leap | search 150, cooldown 10 s, ×1.5 | leap 500 ms | the Sabertooth's leap time |
| Momentum `idleResetMs` | unused | today's 2,000 | kept so the row stays valid |
| Legion attack sound | `gladius_thrust` (A18.17.10) | `gladius_thrust` | AUDIO registers it; nothing live checks it until the switch |

## Strings (C4)

225 keys in `src/i18n/content.en.json`: `card.<id>.sig.desc` (28 cards), `card.<id>.strong` and `.weak` (62 cards:
the 60, the Legion and the War Hound), `card.legion.name` and `.desc`, `kw.<family>.name` and `.rule` (the 30 families
drop-1 cards use), `formation.<kind>.name` and `.rule` (Shield Wall, Phalanx, Wedge, Pack, Tortoise), and
`age.bronze.sig.flavour`. Deviations from the roster's card text: "after a **clear** run" for "after a free run"
(Pillar 4's copy test bans "free" in every string file); the Beast Caller's text merges the added sentence into today's
("... always march and join a Pack with other beasts") and drops "pay no bounty" and "Stays behind the front line" so
it fits the phone card detail (139 characters; the longest new text). The "Weak:" lines name the Kennel Master's hounds where the
roster names War Hounds. No line names the Legion while it is held back.

Tests check every key exists, numbers in the texts match the data (slows, Hardened, War Cry timings and boons, the roar,
pierce count, minimum ranges, Plunder, the crossbow's ×1.25, Frenzy, summon timings, the aims of "about 2 s" and "about
1.7 s", the Legion's 70%, half pace and ×4, shove "every third", the formations' minimum counts), each "Weak:" line names
its counters by display name, and chip names fit 12 characters.

## C5: the drop-1 counter matrix

- `npx tsx tools/counters.ts --signatures 1` (or the env `AGEBORN_SIGNATURES=1`) duels every collectable unit of
  `contentFor({ signatures: 1 })` (161, the Legion included) and writes `src/content/generated/counters.sig1.json`; its
  input hash names the drop (`sig1-<hash>`). `--check` and `--report` work per drop too. Without `--signatures` the
  tool is the live run, unchanged (`counters.json` still up to date, `53203c9e`).
- Run 2026-12-08 21:37-21:39 UTC through `S/bin/quiet.sh SIG-CONTENT 10 "counters sig1 (CONTENT C5)"`: 12,880 pairs in
  136 s. Log: `S/sig-content/counters-sig1.log`; the live-vs-drop table: `S/sig-content/matrixdiff.txt`.
- `contentFor({ signatures: 1 })` compiles with it (`counterFileFor(1)`), so drop 1's `counters`, Strong vs / Weak vs
  chips and the AI's counter scoring use it. Staleness is reported, not a test failure (unlike the live matrix): the
  drop's matrix lags on purpose while the sim's drop-1 kinds land with `SIM_VERSION` unchanged.
- Production builds tree-shake it (checked with `vite build`: no chunk holds `sig1-`), as long as only tests, tools
  and `import.meta.env.DEV`-gated code call `contentFor`; a production path or a dev page that calls it would put the
  500 KB matrix into the boot-loaded content chunk. (Job 2 task 3 ends that: the matrix now lives behind
  `@/content/drops`, a lazy entry.)
- **What it shows before SIM's kinds land (M1-M3):** the sim ignores the new fields today, so only the stat changes
  show. Average M against the card's own age, live → drop 1: Woolly Rhino 67.1 → 58.6 and War Elephant 65.9 → 57.2
  (cleave gone, Hardened not yet live), Flailman 59.5 → 52.6 (cleave gone, Shatter not yet), Scorpion 38.2 → 30.4 and
  Mangonel 40.7 → 34.0 (slower shots, minimum range 150; duels start 300 lu apart), Belly Bowman 70.7 → 65.2 (slower,
  heavier shot), Elk Chieftain 47.0 → 45.1 (aura and first hit gone, War Cry boons not yet), Hide Shield 55.0 → 53.9
  (resist gone, Cover not yet); Momentum, Shove, Raider, War Cry, Cover and the testudo do not act yet. The Legion
  (58.7) fights as plain infantry. Regenerate after M1, M2 and M3.
- G2 preview (GATES owns the gate): 56 named-counter pairs score below 60 in this matrix, many of them the scenario
  cases duels cannot show (arcs against Cover, a raider against a blocker, siege range against a leap, the Kennel
  Master's hounds). The list is in `S/sig-content/matrixdiff.txt`.

## Tests

- `src/content/test/signatures.test.ts` (C1): the switch is off; the live hash pinned (`7261ed9b`); the live content
  compiles from the live tables themselves; `contentFor({ signatures: 0 }) === content`; every drop compiles once,
  frozen; undefined drops throw; a synthetic overlay reaches the compiled content; frozen inputs are never mutated.
- `src/content/test/signatures.schema.test.ts` (C2): the live content and every drop validate; every drop-1 shape is
  accepted; each check catches its mistake; `signature` and `aim` never move a hash, a formation role does.
- `src/content/test/signatures.drop1.test.ts` (C3, C4): the roster, the rows, the unchanged numbers, the roles and links,
  the Legion and its meta patches, the raider hold-back, plain levies, the strings.
- `src/content/test/signatures.counters.test.ts` (C5): drop 1's own file, its hash names the drop, it covers every
  collectable drop-1 unit (the Legion included) and is a full antisymmetric matrix.
- Green: `src/content` (21 files), `src/sim/test/golden.test.ts`, `tests/integrity` (strings, ids, copy review),
  `src/meta`; both `tsc` projects; `eslint` on `src/content`.

## Changes outside the brief's file list (tell the lead)

- `src/content/test/strings.test.ts`: two lines, so the keys every defined drop references count as used (the test
  asserted that `content.en.json` holds only live keys, which C4 cannot meet). No other track owns the file.
- `docs/decisions.md`: my entry "Signatures drop 1 (CONTENT)", appended.

## Open questions for the lead

Job 1's four are answered (`docs/decisions.md`, SIG-LEAD, 2026-12-15). Job 2's, from task 2 (numbers in "Task 2"
above):

5. **The shove's push costs its user more than the spoil gains in every duel.** Bonker 60.3 → 47.8 and Hoplite 59.9 →
   55.2 against their ages; Bonker vs Sabertooth (63 → 44) and Hoplite vs Amazon Rider (63 → 56) broke G2. With the
   push at 0 (the spoil alone) both pass again and the shove plays like no shove at all. Options: a shorter push
   (10 lu still loses to shooters and healers), the push on melee targets only (does not save the two leap pairs), a
   lane scenario where the shove holds a front for shooters (GATES), or G1 stats. A18.17.3's knockback is 20-25.
6. **A slow cannot be a raider's named counter any more.** Bolas Thrower vs Torch Runner and Tragic Chorus vs
   Thracian Raider keep 97% of the raid (≤ 25% passes): the raider runs past both. Name a melee card, or let the
   scenario stage the slow with a blocker (A18.17.3 lists slows as a counter).
7. **The costly breakers fail the wall scenario at equal gold:** Rockfall Shaman 29%, Boulder Hurler 22%, Scorpion 8%,
   Flailman 55%, Mangonel 34%, Alchemist 22% against a Cover wall with shooters (the cheap arcs pass at 76-100%).
8. **The testudo's named counters lose its scenario:** Scorpion 19%, Tragic Chorus 29%.
9. **Summoners as named counters:** the scenarios and duels count a summoner, not its summons (Kennel Master vs Yeoman
   Archer 4% while its hounds kill every archer; Greatsword Knight vs Kennel Master 8% in the matrix).
10. **30 named pairs that no duel or scenario can show** (listed under "Task 2"): slows and chaff against chargers,
    shooters that win from behind a front, siege range inside 150 lu, cheaper cards against Legendaries and Epics.
    They need new scenario kinds (GATES) or other names (DESIGN A18.17.7); no content row changes until the lead
    decides, and then the "Weak:" strings follow the new names.

Job 1:

1. **The Belly Bowman's aim** (above): interval 2.8 s and damage 93 (follows A18.17.3's 1.4-2.8 s and its card text),
   or keep 1.2 s (a 0.84 s aim) and change the text to "about 1 s"? I chose the first; it is one line in `drop1.ts`.
2. **The War Hound's signature:** it is hidden, so it has no counter-matrix row. I gave it a Leap signature (Greatsword
   Knight) because the roster names its strength and counter; GATES should skip hidden cards in G2/G3 and in the
   "20 distinct signatures per age" check (Bronze has 21 with the Legion, Medieval 21 with the War Hound).
3. **"Free run"** is now "clear run" in the strings (Pillar 4's copy test); A18.17.7's card texts could follow.
4. **At the switch-on:** tests that compile `raw` directly and compare with `content.hash` (`compile.test.ts`,
   `signatures.schema.test.ts`) assume the live drop is 0; with `LIVE_SIGNATURE_DROP` 1 they need the patched tables
   (`applySignatures(raw, metaTables, 1)`). `signatures.test.ts` pins `LIVE_SIGNATURE_DROP` 0 on purpose. (Job 2: the
   call is now `applySignatures(raw, baseMetaTables, 1)` from `@/content/drops`, since `metaTables` itself carries the
   live drops once `LIVE_OVERLAYS` lists drop 1.)
