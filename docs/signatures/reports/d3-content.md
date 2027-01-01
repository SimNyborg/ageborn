# Report: CONTENT-3, drop 3 content (`d3-content`)

**Status:** C3a (Modern) is merged. **C3b (the merged Future) is built, behind the switch, and READY FOR REVIEW**: see
"C3b: the merged Future" at the end.

## C3a: what is built

- `src/content/raw/signatures/drop3.ts`: `drop3Modern`, a `SignatureOverlay` with `drop: 3` patching all 20 Modern cards
  (19 families, Flying twice: the Gyrocopter plain, the Sky Fortress `variant: 'carpet'`; Fuse and Dive new; the Dive
  Bomber `primed`). Patches name only the changed fields (A18.17.18's "changed" rows); the six "kept" cards get their
  signature, Strong/Weak keys and named counters only. The Sandbag Carrier joins `cover`. The raider hold-back order
  (6 Commando, 7 Hover Biker) is a comment beside an empty `HELD_BACK` set, as in drops 1 and 2.
- `src/content/drops.ts`: `SIGNATURE_DROPS = [drop1, drop2, drop3Modern]`, so `contentFor({ signatures: 3 })` compiles
  Modern alone; the Future and Cosmic stay live and unsigned. Drop 3 uses drop 2's matrix until X3 (no sig3 file yet).
  `kwVariantNameKey`/`kwVariantRuleKey`; `signatureStringKeys` adds a variant's chip key (and its rule key outside Flying).
- `src/content/schema.ts`: accepts every drop-3 field (`fuse`, `volleyStepLu`, `dive`, `cover.hardlight`,
  `emp.hardlightOffMs`, `heal.tags`, `timeStop.statuses` with zero freezes, `variant`, `primed`) and refuses: a volley
  row beside a scatter or without a volley of two; a time stop with statuses that also freezes, or one with neither; an
  escort without the bomber ability; a dive that cannot start or fire, or that is not on an air unit; a fuse on a shot or
  shorter than a tick; a primed card without a dive, EMP or time stop; hardlight cover that lets lasers pass; repeated
  heal tags; a family repeated without a distinct variant on each card (G3a's rule).
- `src/content/compile.ts` `plainLevy`: strips cleave, fuse and the volley row as well; the levies keep an onHit slow.
- `src/i18n/content.en.json`: the 14 new Modern lines (A18.17.18's text; the Gyrocopter and Sky Fortress gain only the
  mech suffix), Strong/Weak for all 20, `kw.fuse`, `kw.dive`, `kw.flying.carpet.name` ("Flying"), and the rewordings of
  Momentum, Daze, Volley, Overrun, War Cry, Sunder and Riders.
- Tests: `src/content/test/signatures.drop3.test.ts` (23: roster, patch scope, levies, plans, mechanics, numbers read
  from data, counters named, chips, the mech suffix against the `mech` tag on every Modern card, the reworded rules
  against every card of drops 1-3 that uses them, the live/drop-1/drop-2 content hashes and two live and two drop-2
  matches hash-identical to f40ed382) and `signatures.drop3.schema.test.ts` (7: acceptances and refusals).

## Measurements

- Pins on origin/main-ipy06f f40ed382 (scripted full-format matches, balanced vs rush, 12,000 ticks max): content
  live `7261ed9b`, drop 1 `d20a3fe7`, drop 2 `05253a87` (F2 round 2; was `f3b63269` at 6159b8bb). Matches: live seed 11
  12,000 ticks `1588339755`, seed 12 8,193 `613357037`; drop 2 seed 11 12,000 `416596347`, seed 12 10,211 `3384959889`.
  All unchanged by C3a.
- Checks on 209c5c14 plus this report: typecheck and lint clean; content, i18n, golden, m0 and tools tests green (1,386);
  the whole suite 10,230 passed, 2 failed (both `tests/integrity/poseDrops.test.ts`, see below), 2 skipped.

## Decisions

In `docs/decisions.md` under "Signatures drop 3 (CONTENT-3)": the Tankette's `idleResetMs` 2,000, no plan swap, the
Conscript's 17 → 16, the carpet chip key, the number-free shared rules and the drop-1 test hunk, the schema's variant
rule.

## Outside my paths

- `src/content/test/signatures.drop1.test.ts`: one hunk. It read a range from `kw.warCry.rule`; the rule now has no
  number, so the test reads each crier's own line (drops 1 and 2) for its timer.
- **Request** `docs/requests/sig3-content-pose-drops.md`: the pose table and eight Modern pose sheets must move to drop 3
  (`.sig.x` → `.sig3.x`). The split tool needs Blender's `bpy`; not in this container and not my paths. Until it lands,
  `tests/integrity/poseDrops.test.ts` fails on any branch that carries C3a.

## Not done

- C3b (the Future, its variants Repair, Mend, Decoys and Brood with their strings): waits for I15 and item 15.
- `counters.sig3.json` and `tools/counters.ts` changes: X3's.
- `npm run build` passes on this push.

## Questions for the lead

1. The Conscript's damage follows the Trench Raider (17 → 16) because the levy is derived at compile time. Keep it, or
   pin the levy's damage?
2. The Tankette's Momentum `idleResetMs` is 2,000, not 0 (the schema refuses 0). Fine?
3. `kw.flying.carpet.name` reads "Flying", with no rule key. Is a chip key for Flying's variant what the UI wants?
4. Who runs the pose split for drop 3 (the request above), and should C3a merge with it in one step?

## Round 1 (REVIEW-D3S FIX)

- **Numbers no test read:** a new test, "spells out the counts and multipliers in the other drop-3 lines", ties each to
  the data: the Sticky Bomber's "triple" (armored and mech mods 30,000) and "half to troops beside it"
  (`economy.areaSecondaryBp` 5,000); the SMG Squad's "three bodies" and "all three" (squad count); the Combat Medic's
  "two soldiers" (heal targets); the Bulldog Sergeant's "past half" (frenzy `belowHpBp`); the Tankette's Weak "triple
  damage" (the Bazooka's and Sticky's mods, which must agree) and "double shell" (`multBp`); the Trench Raider's "two
  deep" (cleave count); the Sky Fortress's "two gunners" and "bail out as two Riflemen" (riders count and spawn).
- **Pins:** the four match pins are gone (no sim code changes here, so equal content hashes mean equal play). The test
  header now says the orchestrator re-pins the drop-1 and drop-2 hashes at the merge when F2 changes a number or drop 1
  switches on.
- **Pose request:** `docs/requests/sig3-content-pose-drops.md` now holds the reviewer's checked recipe, says the
  orchestrator runs it with C3a's merge, and carries the note for MOTION-LIB.
- The drop-1 test hunk stays for the orchestrator to accept with the merge (noted; next time it goes as a request).
- Questions 1-3 are D3-LEAD's; question 4 is answered (the orchestrator runs the recipe).

## Round 2 (D3-LEAD rulings, PLAN-3 14.1)

- Merged origin/main-ipy06f (the rulings). Ruling 3: `kw.flying.carpet.name` is gone, and `kwChipKeys(signature)` in
  `src/content/raw/signatures/keys.ts` (exported from `@/content`) picks a chip's name and rule key: the family's for a
  card without a variant or with a Flying variant, `kw.<family>.<variant>.*` otherwise. `signatureStringKeys` calls it;
  `kwVariantNameKey`/`kwVariantRuleKey` are removed. **For UI-3:** read a chip's keys from `kwChipKeys`.
- Rulings 1 and 2 keep the Conscript's 17 → 16 and the Tankette's 2,000; ruling 4: ART-3 runs the pose split and the
  orchestrator merges it before C3a. The two `poseDrops.test.ts` failures remain on this branch until then.
- `npm run lint` now reports `no-explicit-any` in seven files under `docs/design-history/item55-audit-2/` and
  `docs/reviews/d1r2-ui/` that came in with the merge; not mine, and lint on `src` and `tests` is clean.

## Round 3 (merge with main-ipy06f b4be0cc0)

- REVIEW-D3S round 2's FIX (ruling 14.1 CONTENT-3 3) is the round-2 push 2dd95d84. GATES-3's integrity test reads
  `carpet` only as a variant for the count, not as a chip key, so it needs no change.
- Merged origin/main-ipy06f b4be0cc0 (merge15 phase 1, K3b, AI-3). One conflict in `src/content/drops.ts` (imports
  and the `contentFor` doc), both sides kept. `contentFor({ signatures: 3, merge15: true })` compiles and validates
  (hash `1ca14df7`, Modern signed). The live, drop-1 and drop-2 hash pins still hold.
- Checks: typecheck and lint clean; full suite 10,598 passed, 2 failed (the known `poseDrops.test.ts` pair, ruling 4),
  3 skipped; `npm run build` passes.

## Round 3 verdict: PASS, merged

- C3a is on main-ipy06f (REVIEW-D3S's drops.ts resolution d1ce540d, merge e5f3f215, ART-3's pose re-file after it).
  This branch merged main-ipy06f f2ba3e4e back; `src/content/drops.ts` now equals main's. On the merged tree:
  typecheck and lint clean, the full suite 10,712 passed with no failures (3 skipped), `npm run build` passes.
- **Carried to C3b:** `buildTables` applies drops 1..n and then merge15, so drop 3 lands before the merge. Before
  `drop3Future`, fix the order to drops 1 and 2, merge15, then drop 3 (PLAN-3 7a), with a test that pins it, together
  with item 15's track. Not done now: Modern is untouched by merge15, and C3b waits for I15 and item 15.

## After the merge: the overlay order (orchestrator, 2026-12-25 18:56)

- Merged origin/main-ipy06f e08ca62a. `buildTables` now applies drops 1 and 2, then item 15's merge, then drop 3
  (PLAN-3 7a), through the newly exported `applyOverlay` in `src/content/raw/signatures/index.ts` (one export, the
  function `applyOverlays` already chained). New test `src/content/test/signatures.drop3.order.test.ts` (6 tests): the
  merge receives drops 1 and 2 exactly, with no drop-3 patch; drop 3 lands on the merge's output; unmerged builds and
  item 15's measuring builds are as before; an unknown drop throws before anything runs. Checked against the old order:
  the test fails on it. All content hashes unchanged.
- Checks: typecheck and lint clean; full suite 10,728 passed, 0 failed, 3 skipped; `npm run build` passes.
- **C3b not started.** Item 15's answer (`docs/requests/sig3-item15-interface-answer.md`) agrees "with the changes
  below" (four changes), but the proposal's "Agreed by" still has item 15's line open and D3-LEAD has not confirmed the
  four changes, so I15 is not confirmed by both leads (PLAN-3 milestone table). My brief says C3b waits for I15.

## Questions for the lead (round 2)

5. Answered: yes (the orchestrator, 2027-01-01, `docs/feedback/d3-content.md`; the owner said the same in this session).

## C3b: the merged Future (2027-01-01)

**Built** (PLAN-3 6.4 item 2, in full):
- `futurePatches(rows)` in `raw/signatures/drop3.ts` builds the 40 cards' patches, the Stand-In's tag and the Nipper's
  Pack role over item 15's merged rows. `drop3Future` is that over `mergedFutureRows`; `drop3` is both halves, and each
  half stays exported so the switch-on can ship one alone. 38 families, Heal and Summon twice as variants.
- `contentFor({ signatures: 3 })` implies the merge (`isMerged`); on unmerged tables the overlay throws "drop 3's Future
  patches need merged rows" (`SignatureOverlay.mergedRows`).
- Plan swaps: Rook the EMP Saboteur for the Lance Corporal, Kettle the Hover Tank for the Walker Mech. Every other card
  the design names is in its General's plan already.
- Strings: 29 new card lines, 11 kept, 40 Strong and 40 Weak lines, and six chips (`kw.emp`, `kw.barrier`, Repair, Mend,
  Decoys, Brood). The design never listed `kw.emp` and `kw.barrier`; both families had no string.
- Tests: `signatures.drop3.future.test.ts` (21), with the patch-only test: the patches are rebuilt over perturbed rows, every
  ratio must follow its base, and only `MERGE15_DROP3_FIELDS`, the Crab Mech's cleave and the new kinds' fields may be set.

**Small changes outside the drop's own files, each needed by "drop 3 is always merged":**
- `tools/lib/signatures.ts`: a drop-3 run counts as merged, and its reference is drop 2 merged. `tools/signatures/drop3.ts`
  reads the same reference.
- `src/app/sigSwitch.ts`: the `sig=3` preview is merged, so it gets the merged save shim and its own storage.
- `src/content/mint.ts`, `raw/mint`: the Mint builds on a merged drop (the Gold Printer joins the Album's City heading).
- The owner preview's "all in" link plays drops 1 and 2: the Mint and paths previews do not run on the merge.
- Schema: a small overrunner may pass small troops (the Board Bandit); Sunder may come from a pulse.

**Nothing else moves:** live `ae96420f`, drop 1 `d4973043`, drop 2 `401860da`, drop 2 merged `5bda8648`, drop 2 with the
Samurai Age `7c714c7a`, all as before; goldens untouched. Drop 3 is now `95c1688e` (with the Samurai Age `45432cb8`),
re-pinned in `shogun.test.ts`.

### Smoke reads (round 2; tier VII, `w1.future`)

Duels are read on drop 3's own matrix, measured with `npx tsx tools/counters.ts --signatures 3` (7 minutes here) and not
committed: X3 writes the file. Round 1 read G4 on drop 2's duels, which hold none of drop 3's changes, and drew a wrong
conclusion from it. `drop3G4` now refuses another drop's matrix.

| Read | Result | Gate |
|---|---|---|
| `overrun_rush`, the Board Bandit at half damage to bases, overrunners blocking each other | 17% and 13% of 60 (seeds 21000, 41000) | ≤ 25%: passes |
| the same, the design's row (round 1) | 80% of 60 | fails |
| `mono_air` | 4% of 24 (the reference 13%) | ≤ 35% |
| `heal_ball` | 0% of 24 | band 35-45: below |
| G4, 511 fighting pairs | 11 in the Future and 2 in Modern at or above 0.92 | hard gate: **fails**, T3 |
| G2, 82 named counters in the Future | 23 under 60%, 18 under 50% | **fails**, T3 |

**G4, the Future's pairs:** Walker Mech / Hover Tank 0.985, White Knight / Deckhand 0.979, Walker Mech / Moon Rock 0.975, Android
Pair / Deckhand 0.965, Hover Tank / Moon Rock 0.959, Crab Mech / Moon Rock 0.957, Walker Mech / Crab Mech 0.957, Crab Mech / Hover
Tank 0.952, Long Shot / Lens Ranger 0.949, Lance Corporal / Can Opener 0.944, Rock Candy / Board Bandit 0.940. Modern: Trench
Raider / Bulldog Sergeant 0.966, Sandbag Carrier / Bulldog Sergeant 0.950. The Barrier Trooper's wall worked: 0.821 against
the White Knight, 0.565 against the Rock Candy. The heavies and the Deckhand are what is left.

**G2, the named counters under 50%** (win share at equal gold), for T3. A support's duel is a poor measure; its scenario decides.

| Card | Named counters that lose | Best measured answers |
|---|---|---|
| White Knight | Android Pair 37, Needle Gunner 15 | Board Bandit 95, Clock Titan 87, Crab Mech 82, Walker Mech 80 |
| Long Shot | Sunball Thrower 32 | Arc Lobber 96, Board Bandit 96, Night Light 92, Rock Candy 87 |
| Clock Titan | Lance Corporal 45 | Projectionist 79, Rail Gunner 78, Tank Popper 77, Jetpack Trooper 63 |
| Android Pair | Lens Ranger 38 | Board Bandit 100, Moon Rock 84, Walker Mech 82, Sunball Thrower 82 |
| Barrier Trooper | Needle Gunner 16, EMP Saboteur 10 | Clock Titan 90, Tendril Nurse 90, Moon Rock 86, Crab Mech 85 |
| Hover Biker | White Knight 50, Deckhand 40 | Clock Titan 78, Arc Lobber 77, Sunball Thrower 76, Projectionist 75 |
| Crab Mech | Needle Gunner 13 | Lance Corporal 89, Can Opener 87, Rail Gunner 85, Clock Titan 84 |
| Projectionist | Lens Ranger 29 | Arc Lobber 100, Sunball Thrower 94, Board Bandit 87, Queue Jumper 86 |
| Jetpack Trooper | Needle Gunner 22 | Rail Gunner 88, Lens Ranger 84, Moonlings 82, Projectionist 80 |
| Deckhand | Lens Ranger 35 | Board Bandit 99, Hover Tank 87, Clock Titan 85, Crab Mech 83 |
| Lens Ranger | Queue Jumper 34 | Board Bandit 95, Arc Lobber 94, Rock Candy 86, Crab Mech 78 |
| Hover Tank | Android Pair 19 | Rail Gunner 87, Tank Popper 86, Projectionist 80, Can Opener 80 |
| Board Bandit | Hover Biker 35, Can Opener 33 | Clock Titan 74, Moon Rock 68, Hover Tank 65, Walker Mech 64 |
| Strafer | Needle Gunner 24 | Rail Gunner 96, Moonlings 81, Lens Ranger 79, Overclock Engineer 79 |

The Long Shot and the Sunball Thrower name each other; only the Long Shot's win is true (68%).

**The Future's scenarios that fail, with their causes:**

| Scenario | Reads | Cause |
|---|---|---|
| `dive_ball`, `dive_aa` (Long Shot, Rail Gunner, a power) and `dive_bait`, all strafe | 0 dives in five rows | the set-up: no escort, and its side is held too far back to see the ball. On Charge it locks (the review's reading) |
| `volley_row`, a held column | the row of three does **10.7 points worse** than three stars on one point | **T3, by name:** the Night Light's Strong line claims exactly this |
| `death_blast`, Long Shot | 15% | the guards reach the shooters |
| `death_blast`, Needle Gunner | 8%, no guard dies | the counter is too weak; its burst is never tested |
| `hardlight_wall`, Shatter | 45% | the needles ignore the wall but lose the fight behind it |
| `hardlight_wall`, the EMP switch | 41%, with and without the switch | the walls go off (15 times) and it changes no winner |
| `overrun`, small: a Walker Mech behind a White Knight | 32% | one Walker Mech does not stop the riders |
| `charge`, Hover Tank against a slow; against chaff | 18%; 8% | the slow and the Android Pair lose to the tank itself |

Modern's own failing rows (`fuse_window`, `dive_spread`, `splash_stagger` into a charge, the Tankette's two `charge` rows) are C3a's.

**In real General play** (12 matches at tier VII in round 1, three replayed hash-identical): tramples, raids past, charges,
Phalanxes and glances happen; no dive locked and no wall was switched off.

### Round 2: the FIX list (docs/feedback/d3-content.md, "C3b round 1")

1. G4 on drop 3's own matrix, above.
2. All failing scenarios with causes, above; `volley_row` carried to T3.
3. **The Rock Candy's Weak line** names the Moon Rock and the Crab Mech, not the Hover Tank the review proposed: at exactly equal
   gold (2 against 6) they win 63% and 61% in `death_blast` and 61% and 60% in duels; the Hover Tank wins 54% and 62%. The
   scenario has a row per named counter now. Departure from A18.17.18 in `docs/decisions.md`.
4. **The pose re-file is in this push:** eight cards, 48 files, each frame proved pixel-identical by the split tool. There is no
   Blender here, so `bpy` was an empty stand-in module outside the repo; the tool only re-packs PNGs.
   Three followers moved with the file names: the eight cards' sheet hashes in `public/art/marks` (re-stamped, not re-measured: the
   pixels and clips are the same, and each old hash matched the sheets the re-file started from) and the sheet names in
   `levelMarksStale.test.ts` and `hardlightScreens.test.ts`.
5. The 40 lines, below. Round 1's table was empty: my script read the wrong constant and I did not check the output.
6. The patch-only test moves every numeric leaf. The own-size exception is `small` over `small` only.
7. **The Mech Bay's levy follows the Walker Mech** (`mini_mech`: damage 35 to 46, every 1,500 to 2,000 ms), as the Conscript
   follows the Trench Raider (ruling 14.1).
8. **Rulings:** the Board Bandit does 35 to bases and its card says so; the Lance Corporal burns at drop 2's 4%; overrunners block
   each other (`overrunPassable`). Nothing earlier moves: no overrunner of drops 0 to 2 could pass another (a test), and 24
   matches on drops 0, 1 and 2 end on the same hash before and after.

### Waiting pieces this wakes up

AI-3's split wave (Clock Titan, Moon Whale), the healer-to-army match, the EMP tap and the ally-pulse power rule; ART-3's
Moonlings warm-up (Backstep); VIEW-3's and UI-3's Future beats on real content; GATES-3's six Future scenarios.

### Questions for the lead

None open: 6 to 9 are ruled (round 2, above). G4, G2 and `volley_row` are T3's.

### The 40 lines, in crew order (the copy pass)

One gravity word in the age (the Sky Hermit's heavy air), no shard word, no dash. Each line was read against its card's art script.

| Crew | Card | Card text | Strong | Weak |
|---|---|---|---|---|
| City | White Knight (`photon_knight`) | Its bubble shield soaks the first 90 damage and starts to refill after 3 s without a hit. Blunt: deals less damage to armored targets. | Fights with pauses in them: one short rest and the bubble is back. | The Android Pair, whose two batons never let it rest, and the Needle Gunner, whose needles burst the bubble. |
| City | Android Pair (`android_pair`) | Squad ×2: one card trains two androids who spin their batons in mirrored strikes. Each is weak alone; splash and sweeps hit them both. Blunt: deals less damage to armored targets. *(kept)* | The Rail Gunner and the Tank Popper: two cheap bodies to soak their slow, heavy shots. | Whatever hits both at once: the Lens Ranger's jumping bolt and the Moon Rock's uppercut. |
| City | Barrier Trooper (`barrier_trooper`) | Its hardlight wall covers it and the troops just behind it from bolts and bullets. Lobs pass, and the EMP Saboteur switches it off for 3 s. It hits softly. Blunt: deals less damage to armored targets. | The Long Shot's bolts and the Lens Ranger's, for itself and the shooters behind it. | The Sunball Thrower's lobs over the top, the Needle Gunner's needles straight through it, and the EMP Saboteur, who turns it off. |
| City | Hover Biker (`hover_bike`) | Raider on a hover bike: runs past enemy shooters for the base, where its lance deals double. Anything that blocks it wins. | Armies of shooters: it slips past the Long Shot and the Arc Lobber to the gate. | Any melee troop parked in its lane: the White Knight or the Deckhand. |
| City | Long Shot (`pulse_trooper`) | Each bolt from its long-barrelled pulse rifle slows the target by 20% for 1 s, which also breaks a charge. Hits ground and air. | Stopping a Hover Tank's run with one bolt, and bringing down the Jetpack Trooper. | The Barrier Trooper, whose hardlight takes the bolts, and the Sunball Thrower, who lobs from behind a friend's back. |
| City | Needle Gunner (`needle_gunner`) | Its needles slip through bubbles and hardlight: hits ignore cover and armor and strip shields. Hits ground and air. | The White Knight's bubble, the Barrier Trooper's hardlight and the Crab Mech's shell. | The Sunball Thrower, which reaches further, and the Walker Mech: too much hull for small needles. |
| City | Arc Lobber (`arc_lobber`) | Long range: lobs a glowing shell high over the battle from far behind the front, splashing a small area where the target stood. Cannot hit units closer than 90, or air. Half damage to bases. *(kept)* | Queues behind a held front: the shell lands on whoever waits there. | The Jetpack Trooper, out of its reach overhead, and the Queue Jumper, who appears closer than the shell can fall. |
| City | Walker Mech (`walker_mech`) | Its long piston arm strikes over the troop in front, in slow, heavy blows. Behind a Barrier Trooper or a Deckhand it forms a Phalanx and hits 25% harder. Armored and mech. | Infantry brawls: it hammers them from the second rank, over a friend's shoulder. | The Rail Gunner, from far beyond its arm, and the Lance Corporal (braced, triple damage). |
| City | Crab Mech (`crab_mech`) | Crab shell: every hit it takes is 16 weaker, so pellets and drone fire do little. Big hits still hurt. Armored and mech. | Moonling pellets, drone guns and anything else that hits often and lightly. | The Needle Gunner, whose needles ignore the shell, and the Tank Popper, whose shots are big enough to crack it. |
| City | Rail Gunner (`rail_gunner`) | Anti-heavy. An instant rail shot pierces two enemies and deals double damage to armored and mech targets. Brace: immune to knockback and charge bonuses. Hits ground and air. *(kept)* | Hulls in a line: the shot goes through the first and into the second. | The White Knight and the Android Pair: light troops take half damage from it. |
| City | Lance Corporal (`plasma_lancer`) | Melee anti-heavy: its plasma lance sets targets burning for 3 s, and burning troops heal half as much. Deals triple damage to armored and mech targets. Brace: immune to knockback and charge bonuses. | Hulls with a healer behind them: a burning mech is a slow repair. | The Android Pair and the White Knight: light troops with no hull to burn through. |
| City | Repair Drone (`repair_drone`) | Flying support. Its little wrench arm repairs the two most hurt mechs nearby; other troops get nothing. It does not attack. Mech. | Long fights between hulls: it keeps a Walker Mech on its feet. | Anything that shoots up, such as the Needle Gunner and the Lens Ranger, and an army with no mechs to fix. |
| City | Overclock Engineer (`overclock_engineer`) | Support. Overclocks nearby allies so they attack 20% faster, and zaps enemies with a multitool beam. Stays behind the front line. *(kept)* | Fast shooters at a held front: everyone near it attacks 20% faster. | The Queue Jumper, who blinks straight to it, and the Night Light's stars falling at the back. |
| City | Projectionist (`holo_projector`) | Summoner: projects a Stand-In every 6 s (up to 3 at a time). Stand-Ins deal almost no damage, but they draw fire, block raiders and soak aimed shots. Stays behind the front line. | Slow, heavy shots: the Dish Crawler and the Tank Popper waste theirs on a hologram. | The Lens Ranger, whose bolt jumps from a Stand-In to somebody real, and the Queue Jumper, who goes for the one holding the projector. |
| City | EMP Saboteur (`emp_saboteur`) | Fast saboteur. Every 8 s its EMP strips enemy shields, stuns mechs for 1.5 s, even in the air, and switches hardlight walls off for 3 s. | Mechs, bubbles and hardlight walls: one pulse, and the shooters behind it have their opening. | The Deckhand and the Long Shot: nothing on either of them to switch off. |
| City | Jetpack Trooper (`jetpack_trooper`) | Air gunship: hovers over the lane and fires a beam rifle at ground and air. Only attacks that hit air can hit him. *(kept)* | Crews that cannot shoot up: the Arc Lobber, the Night Light and the Lance Corporal. | The Long Shot and the Needle Gunner, firing up at him all the way in. |
| City | Dish Crawler (`particle_cannon`) | Charges its dish for about 2.5 s (a glowing line shows the path), then fires a beam through three enemies in a line. A stun or a stagger spoils it. Cannot hit units closer than 60, or air. Armored and mech. | Enemies queued up at a blocked front: one beam, three holes. | The Queue Jumper, who turns up mid-charge, and the EMP Saboteur, whose stun wastes the shot. |
| City | Overload Android (`overload_android`) | Brawler with two energy fists. Frenzy: below half health its vents flare, dealing 35% more damage and punching 25% faster. Armored and mech. | Light troops that cannot finish the job: past half health it only hits harder. | The Tank Popper and the Lance Corporal: triple damage leaves it little time to be angry. |
| City | Drone Carrier (`drone_carrier`) | Legendary carrier: two drones hover over its deck and shoot ground and air, and when it falls they fly on. Its point-defence laser hits both too. Armored and mech. | Swarms and small craft: three light guns that hardly ever pause. | The Tank Popper, just outside the laser's reach, and the Lance Corporal, once he is at its tracks. |
| City | Clock Titan (`chrono_titan`) | Stops time when an enemy first comes close and every 20 s after: nearby enemies freeze for 1.5 s (Legendaries half as long). Its swings hit three enemies. Armored and mech. | An army sent all at once: it stops the clock and swings at three of them at a time. | The Tank Popper and the Lance Corporal between two stops, and the Projectionist, whose Stand-Ins make it waste one. |
| Fleet | Deckhand (`star_legionnaire`) | Every third blow is a bash with its deflector disc: it staggers the target and spoils its swing. Blunt: deals less damage to armored targets. | Slow swingers: the third blow lands and the Walker Mech starts its swing over. | The Moon Rock, whose uppercut takes two at once, and the Lens Ranger, who never comes within reach of the disc. |
| Fleet | Board Bandit (`void_skimmer`) | Skates its hover board over small troops and kicks each one it passes. Anti-heavies, Heavies, the Hover Biker, other Board Bandits, most Epics and forts stop it. Half damage to bases. | Screens of small infantry: it skates over the White Knights and keeps going. | The Hover Biker and the Can Opener, both too big to skate over. |
| Fleet | Lens Ranger (`ion_ranger`) | Ion bolts arc to one more enemy nearby. Hits ground and air. *(kept)* | Pairs and trios: the bolt hits one Moonling and jumps to the next. | The Barrier Trooper, whose hardlight takes the bolt, and the Queue Jumper, who lands right beside it. |
| Fleet | Sunball Thrower (`nova_thrower`) | Lobs a small nova orb that bursts where it lands, hurting a small group. Good against clumps. Cannot hit air. *(kept)* | Crowds behind a wall: the sunball drops over the Barrier Trooper and bursts among them. | The Long Shot, who reaches further, and the Jetpack Trooper, whom no sunball can hit. |
| Fleet | Night Light (`star_mortar`) | Long range: lobs three tiny stars in a row, on the target and just behind it, from far behind the front. Cannot hit units closer than 90, or air. Half damage to bases. | Columns and held groups: the stars land one behind the other, all the way down the queue. | The Queue Jumper, who lands too close for the stars, and the Strafer, out of their reach above. |
| Fleet | Hover Tank (`hover_tank`) | After a clear run on Charge it skims in: faster, and its first shot deals double. A slow or a stop ends the run. Armored and mech. | Shooters in the open with nothing in front of them to slow it. | The Can Opener (braced, triple damage), and the Android Pair, which gives the double shot a cheap target. |
| Fleet | Can Opener (`graviton_halberdier`) | Its hooked halberd pulls the first enemy of each fight in, like the ring on a can. Reach; deals triple damage to armored and mech targets. Brace: immune to knockback and charge bonuses. | A Hover Tank that wants to keep its distance: one pull and it is within reach. | The Deckhand and the Android Pair: light troops, nothing to open. |
| Fleet | Tank Popper (`antimatter_rifler`) | Ranged anti-heavy: each hit on the same target bites 30% harder, up to ×2.5; a new target, a stun or a stagger resets it. Deals triple damage to armored and mech targets. Cannot hit air. Brace: immune to knockback and charge bonuses. | One big hull that cannot get away, such as the Clock Titan or the Moon Whale. | The Android Pair and the Projectionist: with every new body it starts counting again. |
| Fleet | Beacon Keeper (`starwarden`) | Support. Every 8 s in a fight its beacon shields the four nearest allies for 5 s. Stays behind the front line. | Fronts that are about to take a beating: four shields, every time the lamp comes round. | The Needle Gunner, whose needles strip the shields, and the Queue Jumper, who goes straight for the lamp. |
| Fleet | Queue Jumper (`warp_stalker`) | Fast skirmisher. Blink: when blocked, warps past the front to strike an enemy ranged or support unit for double damage. *(kept)* | Mortars, healers and everyone else who thought the back was safe. | The Moon Rock and the Deckhand, if they are the ones standing where it lands. |
| Fleet | Strafer (`star_fighter`) | Air gunship. Every 8 s it marks a strip under the biggest group of standing enemies nearby: a dotted line for 2 s, then it strafes the strip and up to four enemies on it take 70 each. Shoot it down first and the run is lost. Its twin lasers hit ground and air. Mech. | Queues at a blocked front, and troops told to hold. | The Rail Gunner and the Needle Gunner, if they bring it down while the line is still dotted. |
| Fleet | Mothership (`mothership`) | Legendary air gunship. Fires on ground and air and every 10 s calls a drone strike on a ground enemy. Crashes with a big explosion when shot down. Mech. | Ground armies with nothing that shoots up: it has all day, and a strike every 10 s. | The Rail Gunner (double damage to mechs) and the Needle Gunner, from the moment it drifts into range. |
| Moon | Moonlings (`moonlings`) | Squad ×3: one card trains three moon aliens who spit pellets and hop back when melee closes in. Each is weak alone; splash and sweeps hit them all. Hits ground and air. | Slow melee troops, who swing at the spot they just hopped away from. | The Lens Ranger, whose bolt jumps along the three of them, and the Walker Mech, whose arm is as long as their hop. |
| Moon | Rock Candy (`crystal_guard`) | Its crystal slab cracks as it is hit; when the guard falls, the slab bursts and hits every enemy close around it for 120. Blunt: deals less damage to armored targets. | Melee crowds: whoever finishes it is standing too close. | The Moon Rock and the Crab Mech, big enough to finish it and shrug off the burst. |
| Moon | Moon Rock (`asteroid_golem`) | Armored rock heavy with a boulder fist: its uppercut hits 2 enemies at once. *(kept)* | Infantry in pairs: one uppercut, two of them in the air. | The Tank Popper and the Lance Corporal: triple damage, even to a rock. |
| Moon | Tendril Nurse (`bio_weaver`) | Support. Its tendrils mend the two most hurt allies nearby, but never mechs. Stays behind the front line. | Drawn-out fights around a Moon Rock: rock is alive up there, so it mends. | The Lance Corporal, whose burns halve the healing, and the Queue Jumper, who goes for healers. |
| Moon | Hush Monk (`void_whisperer`) | Support. Dread: enemy ground units within a short radius move 20% slower. Whispers a void ripple at enemies. Stays behind the front line. *(kept)* | Runs on Charge: near it a Hover Tank slows down and loses its double shot. | The Night Light, whose stars fall from far outside the hush, and the Queue Jumper, who skips the walk through it. |
| Moon | Sky Hermit (`gravity_sage`) | Every 14 s the old hermit sighs and the air turns heavy: nearby enemies take 20% more damage for 4 s and can be shelled from further away. Stays behind the front line. | Crowds that come close: after the sigh, every gun behind him counts for more. | The Queue Jumper, who strikes between two sighs, and the Night Light, from much too far away to hear one. |
| Moon | Bug Nanny (`swarm_matron`) | Summoner: hatches a Nipper every 7 s at no gold cost (up to 3 at a time) and spits globs at ground and air. Three Nippers side by side hunt as a Pack. Nippers use no population, pay no bounty and always march. | Guns that take one target at a time: there is always another Nipper. | The Lens Ranger and the Sunball Thrower, who clear a whole brood together. |
| Moon | Moon Whale (`star_leviathan`) | Legendary void beast that swims just above the ground: its song hits the target and up to 4 enemies close behind it, while two Moonlings on its back spit at ground and air. When it falls the Moonlings hop off. *(kept)* | Troops in a file: its song carries on into the ones behind. | The Tank Popper, whose every shot bites harder than the last, and the Bug Nanny, who keeps feeding it Nippers. |

### Final checks (round 2)

On 53a1ac2b (origin/main-ipy06f merged): typecheck, lint and `npm run build` clean; the full suite is green: 12144 passed | 3 skipped (12147).

READY FOR REVIEW 53a1ac2b
