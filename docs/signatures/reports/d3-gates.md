# Signatures drop 3: GATES-3's report

**Status:** the "now" half of PLAN-3 6.10 is built and pushed on `d3-gates`: G3a (merged), the drop-3 fixture, the
kinds and their off variants, the event counts, "AI off", G2's scenarios, G5's proxies, the SK rows with the SK3
lever drivers, G4, G1's reported rows, G6's breakers, WP, the smoke event table, the shard table and a CLI. What waits
is listed below with what it waits for. Branch `d3-gates`, merged up to `main-ipy06f` 86d38206 (SIM-A3, SIM-B3, C3a, C3b
and item 15's merge overlay in).

Brief: PLAN-3 section 6.10, only the parts that run now behind the switch (PLAN-3 section 4). Everything plays a
drop-3-shaped fixture (`tools/test/drop3Fixture.ts`); none of it changes `src/`.

## Round 6 (REVIEW-DEPTH-B, checked at 4a060bc9): FIX S2-1 answered

**S2-1, the EMP switch row.** My round-5 reading booked it to T3 as the card's. That was wrong: the row could not see
the switch, because the end score only moves when the switch flips who is left. Three changes in `tools/signatures`:

1. **The switch is judged on what it does.** `runLane3` records the switch's windows (`hardlight` off events, from and
   until) and, with `watch`, the damage enemy troops deal to chosen groups. The row compares the damage the attackers
   deal to the held side inside the windows with the same ticks of the same seed with the switch off. I watch the
   whole held side, not only the shooters behind the walls: the attackers fight the front, and in a column of three
   walls they cover each other, so the troops behind took 0 damage on and off. Bar: at least 5% more (the existing
   `SWITCH_GAIN_MIN_BP`). The end score is still shown in the note.
2. **The Saboteur starts behind its shooters** (p 440 against 480). It still pulses once a run. I tried starts from
   440 back to 0: it is faster than its shooters (85 against 65), so it always reaches the walls first, pulses at
   its 120 lu trigger and dies before its 8 s cycle comes round (700 HP under three walls and three shooters). A second
   pulse needs a change to the card or to the row's army, so I left it at one and say so.
3. **"No signal" in `judged`:** a row whose kind fired and whose value equals its off value is reported (`pass: null`)
   with the note "no signal: ... (a tool read, not the card)", never failed. Tested.

Now it reads: **+28.4% damage to the held side in the 15 windows** (136,000 against 105,900, HP × 100), 5 pulses,
glances 360 against 390, end score 41.1% either way. It passes. T3 judges the card on that number.

**Other rows the mark catches, and what they read** (`--signatures 3`, every row rerun; only these three changed):

| Row | Reads now | What it means |
|---|---|---|
| `splash_stagger` into a charge | no signal: 23 staggers, 0 spoiled on and off, the Tankette dies either way | a tool read: the two Assault Guns kill the charger before a stagger can cost it a swing. The C3a smoke rows listed it as a fail; it is the set-up's, not the card's |
| `pulse_window` | 35.2% against 32.3% with the pulse off, 25 marks, **65 hits on marked troops** | a real signal. The "0 raised hits" in the C3b section was a bug in my counter: it read `modBp`, and the mark raises the damage after it. It now counts hits on a troop that is marked. The power inside and outside the pulse still waits |
| `decoy_bait` (the Stand-Ins), reported rows with no off run | EMP 0 of 5 on decoys alone and 0 touched one; Time Stop 0 of 5 alone, 5 of 5 touched one; dive 0 of 13 alone, 13 of 13 touched one; pulse 10 of 10 | the mark does not apply (no off value). The decoys spawn and die (3-4 a run) and every Time Stop and dive catches one, but always beside a real troop, so "decoys alone" stays 0. The Saboteur's EMP never touches one. The note now gives both counts |

**Nits.** 1: `dive_bait` strafe is marked in the C3b table as a 10-cycle read on the line. 2: G4's profile runs over
every visible card of the group, supports included, as in `static.ts`; over fighters only the reviewer gets 16 pairs at
or above 0.92 instead of 13 (pulse_trooper / ion_ranger 0.910 instead of 0.949). X3's G4 list depends on that choice.

**Notes from the orchestrator taken:** the Sky Hermit and Bug Nanny are read again after DROP2-BOTS lands; the 13 G4
pairs and the failing card rows are T3's list; drop 3's matrix is committed only when T3 asks.

**Checks:** typecheck clean, eslint clean on my paths, `tools/test/signatures3*` and `tests/integrity` pass (32
files, 273 tests); the whole suite (646 files passed and 1 skipped; 12,292 tests passed and 3 skipped) and `npm run
build` pass.

## C3b is in (orchestrator, 2027-01-01): the smoke rows on the real Future

Merged `main-ipy06f` 86d38206 (C3b and item 15's overlay). Everything below is a smoke read on `--signatures 3`, drop 3
with the merged Future as one age of 40 cards; no release-size run. Live, drop 1 and drop 2 are not touched: the only
code change is in `tools/signatures/`.

**1. The strafe rows lock.** The diver's side is on Charge in the five strafe rows (`diverHold`, bomb rows unchanged
at 900). Every one now fires: `dive_ball` strafe 5 locks, 5 strikes; `dive_aa` Pulse Trooper 5, Rail Gunner 3, the
power 5; `dive_bait` 10. A new test asks all five to lock on drop 3. Readings, bars unchanged, for T3:

| Row | Reads | Bar | Pass |
|---|---|---|---|
| `dive_ball` strafe (the held ball) | 3.0 points taken (5 locks, 5 strikes, 0 spoiled) | 5 | no |
| `dive_aa` strafe, `pulse_trooper` ×4 | 34.4% | 60% | no |
| `dive_aa` strafe, `rail_gunner` ×3 | 38.7% | 60% | no |
| `dive_aa` strafe, a power on the diver | 100% spoiled, every one of 11 powers at once and late | 90% | yes |
| `dive_bait` strafe, `photon_knight` ×2 at the flag | 5 of 10 cycles on the bait, 50.0% (a 10-cycle read on the line) | 50% | yes |

**2. The Future's scenarios and events on the real content.**

| Scenario (Future) | Reads | Pass | Cause and owner |
|---|---|---|---|
| `hardlight_wall` arcs (`arc_lobber`) | 100% | yes | |
| `hardlight_wall` Shatter (`needle_gunner`) | 45.1% | no | card, T3 (finding 3's G2 table: the Needle Gunner loses to the Barrier Trooper) |
| `hardlight_wall` the EMP switch | 41.1%, the same with the switch off; 5 pulses | no | **wrong, corrected in round 6:** a tool read, not the card (below) |
| `heal_tags` mech and bio | each heals its own tag only | yes | |
| `death_blast` melee squads, both named counters, mirror | 67.0%, 63.4%, 61.0%, 15 chain kills | yes | |
| `death_blast` shooters, `pulse_trooper` | 15.0% | no | card, T3 |
| `death_blast` shooters, `needle_gunner` | 7.6%, no guard dies (0 fired) | no | card: the counter is too weak (review finding 2) |
| `overrun` small, the Walker Mech behind a White Knight | 32.1%, 15 tramples | no | T3 |
| `volley_row` a held column (the Night Light) | -10.7 points against one point | no | **T3 by name**: it contradicts its Strong line |
| `volley_row` a Hardened front | -23.1 points | reported | |
| `pulse_window` shooters | 35.2% against 32.3% off; 0 raised hits (**a tool bug, 65 in round 6**) | yes | the power inside and outside the pulse still waits (below) |
| `charge` Hover Tank: slow, chaff, Brace | 17.6%, 8.3%, 73.3% | slow and chaff no | T3 |
| `decoy_bait` the Stand-Ins | EMP 0 of 5, Time Stop 0 of 5, dive 0 of 13, pulse 10 of 10 | reported | the claim is weak; the scenario is fair |

Events in real matches (the ten proxies against tier VII, 4 matches each, `w1.future`): strafe 11 locks, 9 strikes,
1 spoiled; primed 63. Silent: EMP pulses and the hardlight switch, the pulse status, decoy cycles, and the Modern
kinds (no Modern card plays in `w1.future`). None of these is a scenario fault; each works when placed (the rows
above). My reading of the owners, from the review's table: the bots never train the Sky Hermit or the Bug Nanny
(0 on drop 2 merged too), which is the bots' training picks, **DROP2-BOTS**; the Saboteur's pulse on a hardlight wall
and a power on pulse-marked enemies are A18.17.18's tier rules, **AI-3**. No scenario was changed for them.

`overrun_rush` with the Board Bandit (`vsBaseDamage` 35, half its 70): 2.5% over 40 matches in `w1.future` and 12.5%
over 40 in `full`, under the bar of 25%.

**3. `--merge15` and G4.** `tools/signatures/drop3.ts` takes `--merge15`: implied by `--signatures 3` (drop 3 always
carries the merge) and refused with `--fixture`, whose Future and Cosmic predate it. The reference is drop 2 merged.
The merged Future is one G4 group without a code change (`drop3AgeGroups` reads the ages from the content). G4 on drop
3's own matrix (`tools/counters.ts --signatures 3`, 12,880 pairs, measured here, not committed; X3 commits it):
511 fighting pairs, **13** at or above 0.92, **11 in the Future** and 2 in Modern.

| Future pair | r | Future pair | r |
|---|---|---|---|
| walker_mech / hover_tank | 0.985 | crab_mech / asteroid_golem | 0.957 |
| photon_knight / star_legionnaire | 0.979 | walker_mech / crab_mech | 0.957 |
| walker_mech / asteroid_golem | 0.975 | crab_mech / hover_tank | 0.952 |
| android_pair / star_legionnaire | 0.965 | pulse_trooper / ion_ranger | 0.949 |
| hover_tank / asteroid_golem | 0.959 | plasma_lancer / graviton_halberdier | 0.944 |
| crystal_guard / void_skimmer | 0.940 | | |

Modern: trench_raider / bulldog_sergeant 0.966, sandbag_carrier / bulldog_sergeant 0.950. This is the reviewer's
list less chrono_titan / asteroid_golem, which reads 0.918 here against their 0.921. G1 reported: the Rifleman, the
SMG Squad and the Ion Ranger.

**4. The shard table on the real content:** 113 batches, about 310,100 matches at release size (the fixture had 104
and 274,000). Load in thousands of units: shard 1 128, shards 2-5 107, 107, 106 and 107. Time, measured here on one
thread while the matrix ran beside it: 0.16 s a `w1.future` match, 0.22 s `w2.modern`, 0.54 s `full`, so about
0.09-0.16 s a load unit. That is 14-25 CPU hours for the whole run, or about 1-1.5 hours a shard on a four-core
runner (shard 1 the longest), plus `bench`. Tune it on the first cloud round. No release-size run was made.

**5. The lead's answers.** Question 2 (the vanguard skip): closed, the content rule stays. Question 3 (one loop): it
would need an `onEvents` hook on `runLane` in `tools/signatures/scenarios.ts`, F2's file, so it is not a small change
from here; `runLane3` stays separate until drop 3 ships. Question 5: answered by item 1.

**Checks:** typecheck and eslint on my paths clean; the whole suite after merging 86d38206 (646 files passed and 1
skipped; 12,290 tests passed and 3 skipped) and `npm run build` pass.

## Round 5 (REVIEW-D3S, checked at ba6ec51): PASS, merged; the two nits taken

- **`aa_screen`'s 0% was timing, not reach:** the catch is judged at the cast's start (ruling 14.1.1), and a cast on
  the lock tick finds the diver still over its own half. `castAt` now has `late`: the cast waits until
  `LATE_CAST_TICKS` (10 ticks, 0.5 s) before the blast or the impact, the player's timing inside the telegraph.
  Every power is tried at once and late, the best try judges the row, and the note names both. On `--signatures 3`:
  AA Screen late 100% spoiled (at once 0%); the Sniper Team on the planter 75% late (50% at once); every other try
  100%.
- **The battle test now asks every kind to fire:** with K3a and K3b both on main, the per-track clause is replaced by
  "every kind of both tracks fires" (fuse 19, bomb 6, strafe 9, switch 32, marks 14, primed 48, staggers 22).

## FIX round 4 (REVIEW-D3S, checked at 807145b): answered

Merged `main-ipy06f` f2ba3e4: SIM-A3 (6e54b9c), SIM-B3 (8c06af0) and C3a (e5f3f21) are all in.

1. **Round 3 item 1** was fixed in 475297c (below), which this round had not seen. On the full base it holds: the
   ten-card battle counts fuse 19, bomb 6, strafe 9, switch 32, marks 14, primed 48, splash staggers 22, EMP pulses
   16, charge swings 0 and glances 0 (the reviewer's numbers); both tracks fire every kind, and the Tankette lane
   lands 7 charge swings. Before SIM-A3 it held with K3a at 0/0/0 (475297c's measure).
2. **The power rows (nit 1)** are built, so no note says "waits for K3a" any more. `runLane3` has a `castAt` option:
   one side gets a power in its slot and casts it, as a real `power` command, at each enemy planter as its charge
   sticks (`fuse`) or each diver as it locks (`dive`), on the next tick, with gold, reload and lockout topped up so the
   row reads the rule. `catchPowers` lists the age's harmful powers whose effect can hit the source, as the sim's
   catch screens it (ground for a planter, air for a diver), starters first. Each is tried on every seed; the best
   judges the row (≥ 90% duds or spoiled, and more than without) and the note lists every power with its casts.
   On the fixture (5 seeds):
   - `fuse_dud`, a power on the Sticky Bomber: 100% duds against 16.7% unstunned (pass). Strafing Run, Creeping
     Barrage, Concussion Shells, Tank Rush and the Carpet Bomber each 100%; the Sniper Team 50% (its strike locks the
     unit it picks, not always the planter).
   - `dive_aa`, a power on the Dive Bomber: 100% spoiled against 0% without (pass): Creeping Barrage and the Sniper
     Team 100%. AA Screen read 0% here, and I called it out of reach; round 5 showed that was a timing artefact (see
     FIX round 5).
3. **The chip-key check (nit 2)** calls CONTENT-3's `kwChipKeys` and checks both the name and the rule key of every
   variant chip (a variant that reads its family's chip, Flying, is the family's check). Tested on hand-made rows
   (a missing `.rule` is named) and on every drop.

**Smoke rows on C3a (the brief's "once it merges"), `--signatures 3`, Modern only:** these are tool reads, not
numbers to tune. Reproduce with `npx tsx tools/signatures/drop3.ts <what> --signatures 3`.
- **G2 scenarios** play on real content: 15 Modern rows. `fuse_dud`, both rows pass (the stun and a power on the
  Sticky Bomber: 100% duds against 16.7%). `dive_ball` takes 5.2 points (pass, ≥ 5), `dive_aa` passes on the Rifleman
  (77.3%), the Bazooka Trooper (84.4%) and a power on the diver (100% spoiled), `dive_bait` 10 of 10, `overrun` 95.9%,
  `splash_stagger` into an aim passes (6 staggers). They fail: `fuse_window` (54.2%, light troops before a
  Tankette against two Sticky Bombers), `dive_spread` (the bomb takes more from troops on Charge, 13.6 points, than
  from the held ball), `splash_stagger` into a charge (0 windups spoiled with 23 staggers; I have not yet checked
  why: a charge swing that is never a spoilable windup is one guess, not verified), and `charge` against a slow (18.4%) and chaff (24.0%); Brace holds (78.8%). The
  six scenarios with no row are the Future's kinds (C3b).
- **G4 smoke** (on drop 2's matrix until X3): five Modern pairs at or above 0.92, all Infantry: Commando / Bulldog
  Sergeant 0.991, Trench Raider / Commando 0.958, Trench Raider / Bulldog Sergeant 0.954, Trench Raider / Sandbag
  Carrier 0.949, Commando / Sandbag Carrier 0.933.
- **G5 at smoke size** (2 matches a proxy, `w2.modern`, `overrun_rush` first): every proxy plays its matches. Against
  tier VII, `heal_ball` and `mono_mech` win 50% (the gate fails at smoke size); `mono_air`'s air share of base damage
  is 55.8%. The event table counts 1.6 stuck charges, 0.3 bomb locks, 1.0 Tankette charges and 0.35 primed a match.
  The splash stagger stays silent over 20 Modern matches, a smoke read to watch (I have not checked which
  proxies field the Assault Gun).
  Strafe, EMP, pulse and decoys stay silent, as expected: they are Future kinds.
- **The copy check on drops 1 and 2's previews** (PLAN-3 14.1 REVIEW-D3S 3): every card with a signature in drops
  1, 2 and 3 shows a chip name and rule that `kwChipKeys` gives and the English table holds, non-empty and with no raw
  key in it. The copy lint (`copyLint.test.ts`) already checks the words of every string, reworded rules included.

**A finding for the lead (question 5):** the fixture's strafe diver (the Star Fighter: `searchLu` 200, no escort)
never locks in any held set-up, so every strafe row (`dive_ball`, `dive_aa`, `dive_bait`, and now its power row)
fails by lesson 19. The cause is the set-up, not the rule: the Hold flag is clamped to own-side p 800, so two held
fronts stand at least 400 lu apart, and a diver with no escort waits at its own flag. On Charge it does lock (once in
30 s, then the fight resolves). The bomb diver reaches because its escort lets it fly ahead of its front. Real
content's strafe diver comes with C3b.

## FIX round 3 (REVIEW-D3S, checked at 1cdce2c): answered

1. **The dev-spawned battle failed once the sims were in.** With K3b, the EMP switch keeps the Barrier walls off and
   cuts every Tankette charge short, so the old `chargeHits + glanced > 0` read 0. The test is now two:
   - The built rules are read from a Tankette ×4 against Barrier Trooper ×4 lane that no drop-3 kind touches (the test
     asserts all seven kind counts are 0 there). The Tankette lands 7 charge swings, the same with and without K3a and
     K3b.
   - The ten-card battle asserts shots, deaths and EMP pulses (built rules), and the "once one kind fires, all must"
     clause now holds per sim track: K3a (fuse, dive bomb, dive strafe) and K3b (EMP switch, pulse marks, primed,
     splash stagger). Measured on this tree, merged with `main-ipy06f` b4be0cc (SIM-B3 in, SIM-A3 not): K3a 0/0/0,
     K3b switch 20, marks 24, primed 40, staggers 23; EMP pulses 13, glances 98, charge swings 0. So the test holds
     with only K3b, and with both it is the reviewer's combined read (every kind fires). The merge order cannot turn
     main red.
2. **Ruling 14.1 REVIEW-1, G6** and 3. **Ruling 14.1 CONTENT-3-1** were acted on in 807145b (below, "The lead's
   rulings round 1"): the +2 floor, the forced held-ball scenario trained in threes, invalid without a
   `dive { telegraph }` lock, the lock-count column, and the Conscript camp's G1 row.

## The lead's rulings round 1 (PLAN-3 14.1): acted on

- **G6 on a near-zero formation (REVIEW-D3S 1):** the breaker rows now play the forced scenario the ruling names, as
  whole matches: one seat trains the wall's Cover card in threes as a held ball, the other trains the age's straight
  Ranged Common in threes on Charge, both over the Balanced reference player, each seed in both seat orders, links on
  and off (`links.off.shieldWall`); the breaker row trains one breaker before each three shooters. A Dive row is gated
  only where the formation reads at least +2 points without the dive, and reported below that; a Dive row with no
  lock (`dive` telegraph) is `invalid` (the scenario is wrong); the lock count stands beside each Dive row. Two
  findings from building it: on plain Hold every match ran to the bell as a draw (value exactly 0), so the wall seat
  is a held ball (`flagBall`: it holds at the flag and pushes at the pop cap or in Siege); and that held ball wins
  about 15 of 16 matches on the fixture, so the win share nearly saturates. The rows therefore also report a base
  margin (0.5 plus half the wall seat's base HP lead at the end), which does not saturate; G6 judges the win share.
  On the fixture (20 seeds, 80 matches a value): the Sandbag wall reads +1.25 points on the win share (+1.05 on the
  margin), under the floor, so its Dive row would report; the Barrier Trooper reads 0.0 (margin +0.27); every Dive
  row is invalid today (no diver locks without K3a) and the EMP row fails (0 switches without K3b). If the real
  content keeps the Sandbag wall under +2 in this scenario, that is CONTENT-3's cover lever, as the ruling says.
- **The Conscript's camp (CONTENT-3 1):** a camp whose levy changed against the reference (the levy is derived from
  the Infantry Common at compile time) gets its own G1 row, `g1.<group>.<camp>`, beside the changed card's; the shard
  table lists it (`campsWithChangedLevy`). Tested on a fixture copy with the Conscript's damage lowered by 1: the
  Forward Base gets `g1.modern.forward_base`, and no camp gets a row while its levy is unchanged.
- **The variant chip key (CONTENT-3 3):** my integrity check already exempts Flying's variants (they read
  `kw.flying.name`). When CONTENT-3's helper `kwChipKeys(signature)` lands in `src/content/raw/signatures/keys.ts`,
  the check should call it instead of deriving the key itself. Done in FIX round 4: the check calls it.
- **The copy check on both drops' previews (REVIEW-D3S 3):** waits for C3a (in the table below).

## FIX round 2 (REVIEW-D3S, checked at 1ad1f6f): answered

Round 2 read the push before round 1's fixes (fcac8b7), so items 1-3 were already done there; what round 2 added:

1. **AI off:** the test is the twin check you describe (the off book against content with every drop-3 kind removed,
   in Modern). The book test no longer expects an empty list: each name `drop3OffBook` clears must be a `sig3*` name
   or a named drop-3 fact and read off afterwards, so it holds with d3-ai's `sig3Active` in.
2. **The tally** credits only the cycle's own event run and a stagger that moves nobody (fcac8b7).
3. **The pinned hashes are gone and the end-to-end count plays in drop 3's ages** (fcac8b7). It uses the fixture,
   not `--signatures 3`, since drop 3 is not on `main-ipy06f`; it asserts every kind fires once any one does.
4. **`splash_stagger` "into an aim" was a scenario bug.** Both sides held 600 lu apart, so the Assault Gun (range 90)
   never reached the Ghillie Sniper (range 360). Now the sniper holds at its flag and three guns walk into its range;
   on the fixture they reach and kill it (the row notes the aimer's hp left), so the stagger can land once K3b is in.
   "Into a charge" was right (the charger runs at the held guns).
5. **G6 on a near-zero wall:** reported as a question for the lead below, not as a pass or fail of Dive.

Nits: `Drop3Tally`'s doc says a dev-spawned lane must call `learn()` (also for `drop3Counts`); the `charge` rows' note
says the charger starts charged, so "0 charges begun" is expected, not a broken Momentum.

## FIX round 1 (REVIEW-D3S, checked at 046a418): answered

1. **The AI-off test now tests the book.** Bot A plays on `sigOffContent(fixture)` with `drop3OffBook`; bot B on
   `sigOffContent` of the fixture with all seven kinds switched off and `primed` and `variant` removed. Both are fed the
   stripped observation on one sim, in `w2.modern` so the match is in Modern from the start, for 4,000 ticks, and their
   commands must be equal at every tick. `drop3OffBook` now clears, besides any `sig3*` field, the facts A18.17.18 and
   6.5 name (`fuse`, `dive`, `hardlight`, `empSwitch`, `healTags`, `deathBlast`, `overrunSize`, `primed`) in the book
   and its unit entries; tested on a stand-in unit. **For AI-3:** please name your book facts with those names or a
   `sig3` prefix, or list yours in your report so the strip can follow.
2. **The request exists** (`docs/requests/sig3-gates-hooks.md`, pushed in 1ad1f6f) and now carries the exact diffs for
   `jobs.ts` (two lines and an import) and `variants.ts` (`isVariantId` needs the drop-3 check first, since its kinds
   are camelCase and today's `[a-z]+` pattern misses `healTags.off`).
3. **The tally credits only the cycle's own run.** An EMP stun or a pulse mark counts only inside the run of events
   right after the cycle's `abilityUsed` (`hardlight`, `statusApplied`, `testudo`); the first other event ends it. A
   splash stagger needs `fromX === toX`. Left: another knockback-0 knock (a drop-3 shover such as the Deckhand) on a
   unit the shell hit in the same tick still counts; the module doc says so. Tested with a Daze-style stun and a
   Spotting-style mark after the run, and a Momentum knock that moves the troop.
4. **The pinned live and drop-2 hashes are removed.** No `src` file is touched (the diff against `main-ipy06f` shows
   none under `src/`), and the goldens prove the sim.
5. **The end-to-end count now reaches drop 3's ages:** a 60 s dev-spawned battle of ten drop-3 kind cards (Modern, the
   Future and Cosmic) on both sides, the tally told every unit with `learn()`. It asserts the battle plays the built
   rules (charge swings or glances, EMP pulses above 0) and that once any drop-3 kind fires, every one of them does
   (fuse, both dive shapes, the EMP switch, the pulse marks, primed, splash stagger); today, without K3a and K3b on
   `main-ipy06f`, all seven are 0.

Nits: `tools/test/drop3Fixture.ts` and the `tools/test/signatures3*.test.ts` files are new files under F2-GATES's
`tools/**` (not `tools/signatures/`); they touch nothing F2 owns. `learn()` is documented in the tally's module doc
for scripted lanes (`runLane3` calls it for every dev-spawned unit).

## What was built

### G3a (merged as 27af94a, REVIEW-3 PASS)

The integrity test counts a family plus its `variant`; a family repeats in an age only with distinct variants on all
its cards (Flying keeps its exception); at least 20 signatures per age; the vanguard the sim sends is never a raider
or an overrunner. Proved on hand-made rows first. Files: `tests/integrity/signatures.test.ts`,
`tests/integrity/helpers/signatureRules.ts`.

**Added after the review (the nit):** every card with a `variant` needs its chip string `kw.<family>.<variant>.name`;
Flying's variants keep the Flying chip, so the Sky Fortress's `carpet` needs none. The check runs on every drop in
`SIGNATURE_DROP_IDS`, so it reads drop 3's keys as soon as CONTENT-3 and UI-3 land them (coordination: CONTENT-3
names the variants, UI-3 or CONTENT-3 adds the strings; the test says which key is missing).

### The fixture, kinds, variants, events, "AI off" (`tools/test/drop3Fixture.ts`, `tools/signatures/drop3Kinds.ts`, `drop3Events.ts`, `drop3AiOff.ts`)

- **The fixture** is drop 2 plus every drop-3 field M0 added (Fuse, both Dive shapes with the escort, hardlight Cover
  and the EMP switch, heal tags, the pulse status, the volley row, the splash stagger, `primed`), with drop-3 families
  and variants on every Modern, Future and Cosmic card (20 signatures per age; the Long Shot gets its Snag slow). Its
  hash is drop 2's plus `~drop3fixture`.
- **Kinds** are read from the data; `<kind>.off.<card>` and `<kind>.off` variants switch one kind off on one card or
  all (cached; null for any id they do not own, so they can sit in front of F2's `contentVariant`).
- **Event counts:** charges stuck, blasts and duds; dive locks, strikes and spoils per shape; EMP pulses and the walls
  switched off and on; pulses and marks; splash staggers (a knockback on a unit hit that tick by a splash-stagger
  card); charges per card; primed flips; cycles and cycles spent on decoys.
- **"AI off":** `stripDrop3` drops `units[].fuse`, `diving`, `coverOff` and `primed`; `drop3OffBook` clears the `sig3*`
  book facts AI-3 will add (none today). Tested: a bot fed dressed and plain observations gives the same commands over
  4,000 ticks against a bot on the same content with every drop-3 kind off (FIX round 1).
- **Nothing moved:** no file under `src/` differs from `main-ipy06f`. The pinned live and drop-2 match hashes were
  removed in FIX round 1 (they would fail on anyone's later number change); the goldens prove the sim.

### G2's scenarios (`tools/signatures/drop3Lane.ts`, `drop3Scenarios.ts`)

All fifteen: `fuse_window`, `fuse_dud`, `dive_ball`, `dive_spread`, `dive_aa`, `dive_bait`, `decoy_bait`,
`hardlight_wall`, `heal_tags`, `death_blast` (melee squads, shooters, the Crystal Guard mirror and its chain),
`overrun`, `volley_row`, `pulse_window`, `splash_stagger`, `charge` (both chargers: a slow, chaff, Brace). `runLane3`
is a smaller copy of `runLane` with drop 3's tallies and a scripted stun on the planter. **A row whose kind fires 0
times fails**, report-only rows included (lesson 19). 38 rows on the fixture in about 3 s.

### G5's proxies (`tools/signatures/drop3Proxies.ts`)

`overrun_rush`, `hardlight_ball`, `heal_ball`, `decoy_screen`, `mono_dive`, `mono_fuse`, `mono_air`, `mono_mech`,
`air_base_share`, `form_then_charge`, each a copied strategy of `tools/proxies.ts` with drop 3's plan; the mono ones
through a `MonoDriver` that keeps training to the group. Gates as DESIGN's G5 table: `overrun_rush` and
`raider_rush` ≤ 25%; `hardlight_ball`, `decoy_screen` ≤ 45%; `heal_ball` in the turtle band (35-45%); the monos ≤ 35%;
the air share within +5 points of live; `form_then_charge` reported; the earlier held balls within +5 of live and
under 45%. Formats `short.industrial`, `full`, `w2.modern`. `playProxy3` plays a proxy against tier VII and returns
the score, drop 3's counts and the air share of the base damage.

### The SK rows (`tools/signatures/drop3Skill.ts`)

SK1 (200) and the two-rule-script row (`steady_ctrbank` against `steady`, 800 paired) in `w2.modern` and `w1.future`,
also on the reference; the five SK3 levers as drivers over the reference script (`dive_hold`: break the hold under the
shadow; `emp_window`: charge while a foe wall is off; `fuse_snipe`: the Field power on the planter; `bait_cycle`: hold
the wave and send one cheap troop per glint; `split_wave`: the banked wave in two halves 3 s apart), each with its SK13
row (3 s decisions) and a human-latency row (1.2-2.5 s decisions, 0.5-1.0 s drag on a cast). Targets: a lever +3 to
+12; the pace rows within 10 points of the fast one. SK2 stays the board's round robin on `--signatures 3`.

### G4, G1 reported, G6 breakers, WP, smoke events (`drop3Rows.ts`, `drop3Breakers.ts`)

- **G4** as a hard gate (0.92) over Modern and the merged Future (the Future and Cosmic as one group until the merge),
  fighters only, with item 51's watch list by card id; a Modern pair of two unchanged cards reports only.
- **G1 reported:** the unchanged Commons that hit air in drop 3's ages.
- **G6:** Dive (both shapes) and the EMP switch on G6's forced row with the wall held as a ball (the lead's ruling,
  above): the value with the breaker must be ≤ 0 or 5 points lower where the formation reads at least +2; a breaker
  that fires 0 times fails, and a diver that never locks makes the row invalid.
- **WP:** the Modern and Future regions at Normal tier, every level within 10 points of the reference.
- **The smoke table's event rows** per kind and per match, with the silent kinds listed (lesson 14).

### The shard table (`drop3Shards.ts`) and the CLI (`tools/signatures/drop3.ts`)

`drop3Batches` lists the release-size batches in `run.sh`'s names plus drop 3's own (`g2.scenarios3`,
`g6.breakers3`, `g1r.<card>`, `sk3.<row>.<format>`, G5 in its three formats); `drop3ShardTable` spreads them over five
shards with one `grep -E` expression each, `w1.future` split over shards 3 and 4 by load, the bench last on shard 5.
`npx tsx tools/signatures/drop3.ts <scenarios|breakers|g4|proxies|skill|shards> --fixture` prints each table
(`--signatures 3` once drop 3 exists).

## Decisions

Recorded in `docs/decisions.md` under "Signatures drop 3 (GATES-3)". The ones that shape results:

- Drop 3's tools live in `tools/signatures/drop3*.ts` beside F2's; `docs/requests/sig3-gates-hooks.md` lists the five
  shared places that should call them after F2 (jobs.ts "AI off", variants.ts, proxies.ts, scenarios.ts, sim-cli,
  the skill board and the gates scripts).
- Lesson 19 is strict everywhere, including report-only rows and the G6 breakers.
- The scenario set-ups were corrected after a dry run (threats only from drop 3's ages; `heal_tags` one troop kind at a
  time; `overrun` both on Charge; `volley_row` inside the mortar's range). These were tool bugs, not numbers.
- "The `primed` event from AI stats": the bots read only observations and no AI stat counts `primed` today, so
  stripping `units[].primed` is the whole switch (see the question below).

## Measured (on the fixture: drop 2's matrix, sim without K3a and K3b)

These are tool checks, not numbers to tune (PLAN-3: smoke rows before X3 find broken things).

- **Scenarios:** every scenario has a row. Rows that fire today: `overrun` (15 tramples a sub-row), `volley_row` (150
  and 330 shells), `charge` (5-10 charge swings a row), `death_blast` (melee squads 1 blast kill, mirror 13 chain
  kills), `heal_tags` (heals land; tags are ignored by the sim until SIM-B3, so both rows fail as they should),
  `hardlight_wall` (345 glances against lasers; Shatter 45%), `decoy_bait` (the EMP, Time Stop and pulse cycles; the
  EMP spends 5 of 5 on decoys). Rows that fire 0 times and fail: the Fuse, Dive, EMP switch, pulse status and splash
  stagger rows, all waiting for K3a and K3b's rules.
- **G4 on drop 2's matrix:** 483 fighting pairs (Modern 105, the merged Future 378); 12 at or above 0.92, led by the
  Deckhand and Crystal Guard (0.996), the Arc Lobber and Star Mortar (0.996), the Commando and Bulldog Sergeant (0.991)
  and the Walker and Crab Mech (0.982), as item 51 predicted. All 17 watch-list pairs are found. This is the starting
  point before C3a's numbers and X3's matrix.
- **G1 reported on the fixture:** the Rifleman, the SMG Squad and the Lens Ranger.
- **G6 breakers (forced row, 20 seeds):** the Sandbag wall +1.25 points, the Barrier Trooper 0.0; the Dive rows are
  invalid and the EMP row fails until K3a and K3b (see the rulings section).
- **G5 smoke (2 matches a proxy, `w2.modern`):** every proxy plays a full match; the air share is 33-55% for
  `mono_dive` and `mono_air`; the Tankette charged 17 times over the 20 matches. Too few matches to read a rate.
- **Shard table on the fixture:** 104 batches, about 274,000 matches at release size (the fixture changes 15 Future
  cards, drop 3 changes 25, so the real table is nearer section 9's 300,000-350,000). Shards 2-5 carry 97-98k load
  units each; shard 1 (G7's fixed rows) 128k. The per-format costs are a first guess, to tune on the first cloud
  round.
- **Tests:** `tools/test/signatures3*.test.ts` (6 files, 48 tests) and `tests/integrity` pass; typecheck and eslint
  on my paths clean. Before the last push: the whole suite (501 files, 10,422 passed, 3 skipped, after merging main-ipy06f ab0539ad) and `npm run build` pass.

## What waits, and for what

| Waits | For |
|---|---|
| Committing drop 3's matrix and G4 as a gate on it | X3 (CONTENT-3); read at smoke size above |
| The rows that fail on the real Future (the table in the C3b section) | T3 |
| The hooks (jobs.ts "AI off", variants, proxies registry, `runLane`'s event hook, sim-cli, the skill board, `run.sh`/`lists.ts`) | F2 closing (`docs/requests/sig3-gates-hooks.md`) |
| Agreeing the AI-off fact names | AI-3's report (`drop3OffBook` clears any `sig3*` field and the named facts; the twin test does not rest on names) |
| X3, T3 and the release runs (go files, the README's shard table on the measured commit) | the lead's batch lists after C3a/C3b and the orchestrator's go |
| `pulse_window`'s power inside and outside the pulse | a `castAt` trigger on a mark (`castAt` aims at a planter or a diver today); not asked for in round 4 |

## Questions for the lead

1. **The `primed` event in AI stats:** settled by REVIEW-D3S round 1 (bots read no events, so stripping the
   observation's flag is enough). Kept here only as a record.
2. **The overrunner vanguard skip:** the sim skips only raiders when it picks a vanguard; the test catches an
   overrunner as a content error. Should the sim's skip widen to overrunners, or is the content rule enough?
3. **`runLane`'s event hook:** after F2, may the two scenario runners share one loop (an `onEvents` hook on `runLane`),
   or should `runLane3` stay separate until drop 3 ships?

4. **G6's rule on a near-zero formation:** ruled (PLAN-3 14.1), acted on above. A new one from building it: the held
   ball wins about 15 of 16 forced-row matches on the fixture, so its win share saturates and a formation's value can
   hardly show on it. The rows report a base margin beside it. Should G6 judge the margin where the win share
   saturates (for example above 90%), or should the pressure seat be stronger (a tier bot that also trains the
   shooters)?
5. **The strafe diver's set-ups (FIX round 4 finding):** with the Hold flag clamped to own-side p 800, a diver with no
   escort and a 200 lu search never reaches a held ball, so its rows cannot fire. Should the strafe rows put the
   diver's side on Charge (the dive then happens on the walk-up, once or twice a run), or should the set-up move the
   ball forward past the held flag, or is a strafe diver without an escort itself the thing to fix (C3b's data)?

## Requests written

- `docs/requests/sig3-gates-hooks.md` (to F2-GATES, then GATES-3): the five shared places that should call drop 3's
  tools.

READY FOR REVIEW 6428e236
