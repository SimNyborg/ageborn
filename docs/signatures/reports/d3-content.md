# Report: CONTENT-3, drop 3 content (`d3-content`)

**Status:** C3a (Modern) is merged. **C3b (the merged Future) is built, behind the switch, and READY FOR REVIEW**: see
"C3b: the merged Future" at the end. Two `poseDrops` tests wait for the merge-time re-file (ruling 4).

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
- Schema: an overrunner may pass troops of its own size (the Board Bandit, small over small); Sunder may come from a pulse.

**Nothing else moves:** live `ae96420f`, drop 1 `d4973043`, drop 2 `401860da`, drop 2 merged `5bda8648`, drop 2 with the
Samurai Age `7c714c7a`, all as before; goldens untouched. Drop 3 is now `3780a221` (with the Samurai Age `589a04e7`),
re-pinned in `shogun.test.ts`.

### Smoke reads (drop 2's merged matrix, no tuning; tier VII, `w1.future`)

| Read | Result | Gate |
|---|---|---|
| `overrun_rush`, the design's Board Bandit | **80% of 60** (seeds 21000+), 83% of 24 (9000+) | ≤ 25%: **fails** |
| the same without Overrun | 4% of 24 | |
| lever: `vsBaseDamage` at 50% of its hit | 17% of 60, 8% of 24 | passes |
| lever: `vsBaseDamage` at 75% | 30% of 60 | |
| lever: `trampleBp` 2,500 | 58% of 60 | |
| lever: HP × 0.8 and speed 75 | 60% of 60 | |
| `mono_air` | 4% of 24 (the reference 13%) | ≤ 35% |
| `heal_ball` | 0% of 24 | band 35-45: below |
| the other seven proxies | 2 matches each, too few to read | |
| G4, 511 fighting pairs | 24 at or above 0.92 (19 in the Future) | hard gate: **fails** |

- **G4's strongest Future pairs:** Deckhand / Rock Candy 0.996, Barrier Trooper / Rock Candy 0.995, White Knight / Deckhand
  0.993, Hover Biker / Board Bandit 0.991, Crab Mech / Moon Rock 0.990, Walker Mech / Crab Mech 0.988. The design's shape
  changes (the Walker Mech's heavier blows, the Barrier Trooper's wall) were not enough.
- **In real General play** (12 matches, tier VII each, three replayed hash-identical): tramples, raids past, charges,
  Phalanxes and glances happen; no dive locked and no wall was switched off. Both fire elsewhere: the strafe in the
  proxies (6 locks in 20 matches), the EMP switch in `hardlight_wall` (15 switch-offs in 5 pulses), where it did not change
  who won (4,107 with and without).
- **Scenarios that fail:** the four strafe set-ups fire 0 times (GATES-3's open question 5: a diver with no escort never
  reaches the held ball), and `death_blast` with the Needle Gunner (Shatter kills outside the burst). Shatter against the
  wall reads 45%.

### Waiting pieces this wakes up

AI-3's split wave (Clock Titan, Moon Whale), the healer-to-army match, the EMP tap and the ally-pulse power rule; ART-3's
Moonlings warm-up (Backstep); VIEW-3's and UI-3's Future beats on real content; GATES-3's six Future scenarios.

### The pose re-file (ruling 4's recipe, at merge)

`poseDrops.test.ts` names eight cards whose drop-3 pose sits in the `sig` sheet: `cosmic/crystal_guard`, `cosmic/graviton_halberdier`,
`cosmic/hover_tank`, `cosmic/moonlings`, `cosmic/star_fighter`, `cosmic/void_skimmer`, `future/barrier_trooper`,
`future/particle_cannon`. The Rock Candy's `shield_lock` is a drop-3 pose no drop-3 rule plays now: it left Cover for Death Blast.

### Questions for the lead (round 3)

6. **The Board Bandit:** I recommend `vsBaseDamage` at half its hit, and kept the design's row. It leaves the duel, the
   price and the Overrun alone, and its line makes no claim about bases. It is not one of A18.17.18's levers, so it is yours.
7. **G4:** the pairs above need shape levers at T3. Which pair first? I would start with the Rock Candy, which is in three
   of the strongest pairs: less HP and a larger burst.
8. **The Lance Corporal's Burn** is the design's 15% a second. Drop 2's own burns were tuned to 4%. I kept 15% for X3 to read.
9. **A mirror of Board Bandits** now passes through itself (each is small), so two rushes trade bases. Intended?

### The 40 lines, in crew order (the copy pass)

One gravity word in the age (the Sky Hermit's heavy air), no shard word, no dash. Each line was read against its card's art script.

| Crew | Card | Card text | Strong | Weak |
|---|---|---|---|---|


### Final checks

On ca561e77 (origin/main-ipy06f merged): typecheck, lint and `npm run build` clean; full suite 12,139 passed, 3 skipped, 2 failed
(both `poseDrops.test.ts`, the re-file above). The three longest card pages were read at 844x390 and 1280x720.

READY FOR REVIEW ca561e77
