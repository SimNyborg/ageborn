# Signatures drop 3: the lead's report (M0 and I15)

**Status:** phases 1 to 4 done; rulings round 1 written (PLAN-3 14.1); M0 passed review (REVIEW-3) and is merged into `main-ipy06f`; the I15 proposal is revised after REVIEW-3's round 1 and waits for item 15's lead to agree. Branch `d3-lead` from `main-ipy06f` at 3cbcaf8.

Brief: PLAN-3 section 6.1 items 1-4 (M0 and the I15 proposal). SIM-A3, SIM-B3, CONTENT-3, GATES-3, AI-3, VIEW-3 and
UI-3 start from the merged M0.

## Phase 1: the contracts (types only)

DESIGN B15.5 lists them; A18.17.18 "Contracts" and `item15-samurai-age.md` B15.5 are the source.
- `ids.ts`: `PendingAgeId` (`'shogun'`), `PendingGeneralId` (`'angler'`).
- `content.ts`: `AttackDef.fuse`, `AttackDef.volleyStepLu`; `AbilityDef` `dive` (with `escortLu?`, new type
  `DiveShape`) and `draw`; `cover.hardlight`, `emp.hardlightOffMs`, `heal.tags`, `timeStop.statuses`;
  `SignatureFamily` `draw`; `SignatureDef.variant`, `SignatureDef.primed`.
- `sim.ts`: `UnitState.coverOffUntil`, `diveReadyTick`, `diveAt`, `draw` (`DrawState`, `DrawPhase`);
  `SideState.diveLockTick`.
- `events.ts`: `fuse`, `dive`, `hardlight`, `primed`, `drawCaught`, `drawSheathe`, `drawReady`; `attackStarted.draw`,
  `hit.draw`.
- `observation.ts`: `units[].fuse`, `diving`, `coverOff`, `primed`, `ready`.
- The event mapper's no-op cases (phase 3's code) landed in this commit, because the mapper's exhaustive `never`
  check does not compile without them.

No change to commands, `ReplayDoc`, `SideConfig` or `SaveDoc`: **no save version is needed** (the save is unchanged).
`SIM_VERSION` stays.

## Phase 2: the shared slots, hash tags, compile stubs and the dispatch hook

- **Slots** (`units.ts`, `state.ts`), set only where the content needs them: `coverOffUntil` 0 on hardlight Cover
  troops when some EMP in the content has `hardlightOffMs` (on from the start); `diveReadyTick` = the spawn tick on
  divers (ready at spawn) and `diveAt` absent until a lock; the Samurai's `draw` `{ phase: 'ready', tick: spawn }` on
  Draw troops; `SideState.diveLockTick` 0 on both sides when some unit dives. Both unit literals list the four slots as
  `undefined`, so every unit keeps one object shape (the G9 note in `units.ts`).
- **Hash** (`hashState.ts`): −81 `coverOffUntil`, −82 `diveReadyTick`, −83 `diveAt` (x, tick), −84 `diveLockTick`
  (side), −91 `draw` (phase, tick), each only when present.
- **Compile stubs** (`rules.ts`, read and unused): `AttackRules.fuse` (`FuseRules`: delay ticks, now and blast bp,
  radius mlu, needsPlanter), `AttackRules.volleyStep` (mlu, only with a volley of 2 or more; 0 = none);
  `UnitRules.dive` (`DiveRules`, the ability slot, ticks and mlu; `escort` −1 = no escort rule), `hardlight`
  (`HardlightRules { cover, offTicks }`, null when neither), `healTags` (tag bits, 0 = every ally), `pulseStatuses`
  (empty = the stun as before), `primed` (from `SignatureDef.primed`), and the Samurai's `draw` (`DrawRules`);
  `SimRules.sig3 { dive, hardlightOff }`. `sigActive` is untouched: the SIM tracks decide when their kinds switch the
  signature passes on.
- **The dispatch hook:** `projectileSystem` (step 10) ends with `stepDelayed(ctx)`, an empty step in a new
  `systems/delayedImpact.ts` that SIM-A3 owns and replaces. The stub lives in SIM-A3's own file, so SIM-A3 never needs to
  edit `projectiles.ts` unless its arrivals must interleave with the shots by pid (tie-break 1); then it moves the call
  into the arrival loop.
- **Tests:** `src/sim/test/hashTags.test.ts` (no tag twice, with a check that the scan catches a repeat; the assigned
  drop-3 and Samurai tags present; no stray tag in −81 to −99 outside the two blocks); `src/sim/test/signatures3.m0.test.ts`
  (every stub empty and `sig3` false on live, drop-1, drop-2 and both fixtures; a 4,000-tick scripted war on live, drop 1
  and drop 2 with no slot on any unit or side on any tick; on a fixture copy with every field: the stubs' runtime values,
  the slots at spawn on their troops only, each slot moving the hash, no switch slot without an EMP switch, a whole war
  with the slots inert). The name avoids SIM-A3's and SIM-B3's `signatures3a*` and `signatures3b*` globs.
- **Merge content:** item 15's `merge15` overlay does not exist yet (no code), so the "merge content" row of the
  inertness test cannot run; the test's header says so. It needs one line in the `contents` list when M15 lands.

## Phase 3: the event mapper's no-op cases

- `src/render/eventMapper.ts` handles `fuse`, `dive`, `hardlight`, `primed` and the Samurai's `drawCaught`,
  `drawSheathe` and `drawReady` with `return` (landed in phase 1's commit, as the exhaustive check needs them).
- `src/render/test/eventMapperDrop3NoOp.test.ts`: one of each event and phase maps to no action, and a stream of all
  thirteen beside a built `attackStarted` maps exactly like the built event alone. VIEW-3 replaces the drop-3 cases and
  this test's expectation for them; the file name avoids VIEW-3's `signatures3*` glob.

## Phase 4: the I15 proposal

`docs/requests/sig3-item15-interface.md`, written from PLAN-3 7a for item 15's lead to agree (status: proposed). It
fixes:
- **The order:** drops 1 and 2, then `merge15` (item 15's own overlay kind), then `drop3Modern` and `drop3Future`.
  `drop3Future` refuses unmerged content with an error; until item 15's overlay exists, `contentFor({ signatures: 3 })`
  compiles Modern alone. The `byDrop` cache and `counterFileFor` key on `(drop, merge15)`.
- **What item 15 provides** from `src/content/raw/merge15/`: `merge15`, `applyMerge15` (patched copies, as
  `applyOverlays`), `mergedFutureRows` (all 40 troops and the hidden unit rows) and a live flag; at the switch-on
  `mergedFutureRows` re-exports the live rows, so `drop3.ts` does not move.
- **Ids:** unchanged on both sides; the 43 unit ids drop 3's Future rows name are listed.
- **Field ownership:** the merge owns `age` and every rescaled or tuned number; drop 3 owns `signature`, `formation`,
  its strings, the kind fields and the two-row tag audit, and writes every number change as a delta over the merged
  row (drop 2's `plus()` pattern), checked by a proposed perturbation test for CONTENT-3.
- **ArtAge:** item 15's `artAgeOf`-style helper; VIEW-3 and UI-3 key per-age variants by it through a shim from their
  first commit; ART-3 renders ex-Cosmic cards from their `cosmic` sheets; the Future's V3, U3 and A3 work waits for C3b
  and the helper.
- **Shared files and merge order**, and seven questions for item 15's lead.

### I15 round 1 (REVIEW-3's three gaps), answered

1. **The levy row:** named (`star_recruit`, today "Space Cadet", the Shuttle Pad `warp_barracks`'s levy) and marked
   never written by drop 3; it stays in `mergedFutureRows` only so the perturbation test reads one table, and a content
   test fails if `drop3Future` patches it.
2. **Numbers drop 3 sets on purpose:** a table of 21 fields (section 4), each a *ratio* over the merged base (Walker
   Mech damage, Barrier Trooper HP and damage, Hover Biker and Star Mortar `vsBaseDamage`, Deckhand, Star Mortar and
   Strafer damage) or *set* (Walker Mech interval, Dish Crawler windup, Board Bandit speed, Star Mortar splash, the
   removed resists, cleave, summon and `vsBaseDamage`, the Sky Hermit's freeze, the two tags). They are drop 3's from
   C3b on; the patch-only test checks ratios against the perturbed base and exempts the set rows, reading the list from
   one exported table in `drop3.ts`.
3. **Display names:** the id list is now a table with today's names and an R/P mark per row; item 15 reports name
   changes as it reports id changes, and CONTENT-3's names test checks, per line, that each named card's current name
   appears in it word for word (the ids listed beside the line in `drop3.ts`).

## Rulings, round 1

The orchestrator relayed the open questions of SIM-A3 (7), CONTENT-3 (4) and REVIEW-D3S (3). All are answered in
PLAN-3 14.1. The lead's own actions:
- `src/sim/test/signatures3.m0.test.ts`: the last case no longer checks `diveAt` and `diveLockTick` (SIM-A3's
  request `sig3-sim-a-m0-test.md`); the file's 9 tests and `hashTags.test.ts` pass.
- DESIGN A18.17.18: the Tankette's and the Hover Tank's `idleResetMs` 0 → 2,000 (unused by Momentum; the schema refuses
  0).
- Actions for others: SIM-A3 (the cast mark, the comment fixes, a standing test per displacement kind), CONTENT-3
  (drop `kw.flying.carpet.name`, one chip-key helper), ART-3 (the pose re-file, merged with C3a), GATES-3 (Dive's G6
  scenario and lock counts).

## Decisions (also in `docs/decisions.md`, "Signatures drop 3 (LEAD, M0)")

- `WINDOW_XP_8` is a content value, not a type: it lands with the Samurai's content work in
  `src/content/raw/economy.ts`.
- `drawCaught { id, by }` (not `unit`), as every unit event names its unit `id`.
- `units[].ready`, `coverOff` and `primed` are `true` or absent; `diving.p` is milli-lu in the observer's frame, like
  the unit's own `p`.
- **A hunk outside the lead's paths:** `SignatureFamily` `draw` makes the complete glyph table fail to compile, so the
  lead drew a `draw` glyph in `src/core/keywordGlyphs.ts` (UI's file) and moved `src/render/test/signaturesGlyphs.test.ts`'s
  family count 46 → 47 (VIEW's file). Checked at 96 px and 24 px beside Frenzy, Cleave, Fuse, Dive, Stagger and
  Momentum: it reads as a sheathed sword with a line of blade at the mouth and a glint. The Samurai's UI track owns it
  from here.
- Hash tags: drop 3 −81 `coverOffUntil`, −82 `diveReadyTick`, −83 `diveAt`, −84 `diveLockTick`, −85 reserved for
  SIM-A3's pending delayed impacts, −86 to −89 free by request; the Samurai −91 `draw`, −92 and −93 free.

## Measured

- `tsc` on both configs clean; `src/contracts` and `src/render` tests green (946).
- Phase 2: `src/sim`, `src/ai` and `src/content/test/signatures.test.ts` green (86 files, 964 tests), goldens 01-18
  byte-identical (no golden file touched), the live content hash unchanged, eslint clean on `src/sim` and
  `src/contracts`.
- Before the final push: `npm run typecheck` and `npm run lint` clean; the whole vitest suite green (468 files,
  10,116 tests passed, 2 skipped); `npm run build` green (only the usual chunk-size warning).

## Not done yet

- I15's agreement: item 15's lead answers the seven questions and signs the "Agreed by" line; C3b waits for it.
- The "merge content" row of `signatures3.m0.test.ts`'s inertness test: one line once item 15's overlay lands.
- M20 (PLAN-3) and everything after M0 belong to the other drop-3 tracks.
