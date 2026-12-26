# Track SIM-B3 report: the EMP switch and the small kinds (signatures drop 3, milestone K3b)

Branch `d3-sim-b` from `main-ipy06f` at 6159b8b (M0 merged: `src/contracts/content.ts` has `AttackDef.fuse`). Brief:
`docs/signatures/PLAN-3.md` 6.3. Spec: DESIGN A18.17.18 (the kinds, the interactions, the tie-breaks), A18.17.13.

## Status (newest first)

**DONE d3-sim-b.** K3b is complete behind the switch. Review round 4 PASS; bf2a9ad is on `main-ipy06f` (8c06af0e).
Still to review and merge: the K3a follow-ups in f46f8a21 (tests and docs only, no rule changed).

- 2026-12-25 ~19:05 UTC: Review round 4 PASS. Merged `main-ipy06f` (8c06af0e) into this branch (1d7a5ce5), no
  conflict; `src/sim`, `src/ai`, `src/content`: 130 files, 2,124 tests green; typecheck and `eslint src/sim` clean.
- 2026-12-25 ~18:30 UTC: **Merged K3a** (`main-ipy06f` baa4de7d, SIM-A3's Fuse and Dive). Only conflict:
  `docs/decisions.md` (SIM-A3's section kept). Both tracks' hooks stand in `abilities.ts` (A's `diveSearch` before my
  `primedStep`), `observe.ts` (my `sig3bView`, then A's `sig3aView`, as on main), `state.ts` and `rules.ts`.
  `primedReady` matches the real dive: `diveReadyTick` is the cooldown end, `diveLockTick` the lockout end (lock tick
  plus lockout), and the search locks in step 7 before `primedStep`, so a lock turns primed off on its own tick.
  K3a follow-ups done: the dive primed test uses a real dive (bomber locks, its side's lockout holds the strafer; off
  both on the lock tick, the strafer back at +40, the bomber at +120) and a new test keeps a diver with too small a
  crowd primed; the every-tick agreement battle no longer touches a timer and checks real dives happen; the 80-unit
  battle gains a primed Dive Bomber per side every 12 s (22 dives). Mutations: dropping the lockout or the cooldown
  check in `primedReady` fails the tests.
- 2026-12-25 ~17:35 UTC: **Review round 3 PASS**; e0656c2 is merged on `main-ipy06f` (c371bf58). Merged
  `main-ipy06f` (b4be0cc0) into this branch as asked (only conflict: `docs/decisions.md`, main's new sections kept).
  The ruling-7 comment nit was already done in 81c90e42 and is in this push. Against main the branch now differs only
  in those comments (`rules.ts`, `units.ts`) and this report. K3a is not on main yet.
- 2026-12-25 ~16:00 UTC: **Merged `main-ipy06f` (06266742)** and acted on the lead's rulings (PLAN-3 14.1, SIM-A3
  items 6 and 7, which name SIM-B3 too). Item 7: the stale M0 comments in `rules.ts` (the stub block, the volley row,
  the compile section) and `units.ts` (the slot block) now say K3b's rules read the hardlight, heal-tag, pulse,
  primed and volley-row stubs. Item 6: I keep `signatures3.m0.test.ts` as it is: its `coverOffUntil` check still
  holds with K3b (the slot appears only where an EMP switches hardlight off) and guards the inert rule. Only conflict:
  `docs/decisions.md` (both kept, main's lines first). `src/sim`, `src/ai`, `src/content`: 119 files, 1,931 tests green.
- 2026-12-25 ~15:30 UTC: **Review round 2** checked 23f34d6, pushed before round 1's answer; both items and the nits
  were fixed in 7f3bf659. Re-checked on a trial merge with `main-ipy06f` at 06266742: `src/sim`, `src/ai` and
  `src/content` green (119 files, 1,931 tests), the only conflict `docs/decisions.md`. K3a is not on `main-ipy06f` yet.
- 2026-12-25 ~14:00 UTC: **Review round 1 answered** (see "Answers to review round 1"). The drop-1 and drop-2 digests
  are gone from the inert test (structural checks kept and widened); mirror, order and twin tests for heal tags, the
  pulse status, the splash stagger and primed; a mech-wall order test; the splash stagger guarded to splash shots.
  64 tests. Checked on a trial merge with today's `main-ipy06f`: all K3b tests green there too.
- 2026-12-25 ~13:10 UTC: **Event counts in a scripted 80-unit battle** (lesson 22): `signatures3b.battle.test.ts`
  on a fixture that turns every K3b kind on (no dive yet; that waits for K3a). Every kind fires; the counts are
  pinned in the test and listed under Tests. 56 tests now.
- 2026-12-25 ~13:00 UTC: **K3b built behind the switch, first push.** All six rules with 55 tests
  (`src/sim/test/signatures3b.*.test.ts`), each inert on content without its field. Goldens 01-18 byte-identical,
  `SIM_VERSION` unchanged (10.0.0), the live hash test green, `src/sim`, `src/ai`, `src/content` and `src/render`
  green (158 files, 2,857 tests). Live, drop-1 and drop-2 matches and scripted wars hash exactly as on 6159b8b (the
  digests in `signatures3b.inert.test.ts` were recorded on 6159b8b before any K3b line). **Waits for K3a** (SIM-A3's
  Fuse and Dive) to land on `main-ipy06f`; then I merge it, resolve the shared hooks keeping both, and re-check
  primed on the real dive search.

## Commits

| Commit | What |
|---|---|
| 702e6f0b | The six rules, their hooks, 55 tests, this report, the decisions entry |
| 65780637 | The 80-unit battle with pinned event counts (56 tests) |
| 172c7039, 23f34d6d | Report: full suite and build results |
| 7f3bf659 | Review round 1: items 1 and 2 and the nits |
| e0656c2f | Report: round 2 answered |
| 81c90e42 | Merge of `main-ipy06f` 06266742; the lead's rulings 14.1 (items 6 and 7) |
| bf2a9ad6 | Report: full suite and build on the merged tree |
| fd8be91c | Merge `main-ipy06f` (b4be0cc0), after review round 3 PASS |
| 39c5954e | Report: round 3 PASS, full suite and build on the new merge |
| 8156c312 | Merge `main-ipy06f` (baa4de7d) with K3a |
| f46f8a21 | K3a follow-ups: real dives in the primed tests and the 80-unit battle |
| 1d7a5ce5 | Merge `main-ipy06f` (8c06af0e), after round 4 PASS |
| (this push) | Report: DONE |

## How to use each kind (for CONTENT-3, VIEW-3, AI-3, GATES-3)

Every field is M0's contract; the sim compiles it in `rules.ts` (M0's stubs) and the rules below read it.

### The EMP switch (`cover.hardlight`, `emp.hardlightOffMs`)

- Data: the trooper's `{ kind: 'cover', behindLu, bp, stops, hardlight: true }`; the Saboteur's `emp { …,
  hardlightOffMs: 3000 }`. A trooper carries `coverOffUntil` (0 at spawn, hashed under −81) only when some EMP in the
  content has `hardlightOffMs`; without one, hardlight Cover is plain Cover.
- Step 7, inside each EMP pulse, per enemy in the pulse's order: strip shields, switch, stun mechs. The switch sets
  `coverOffUntil = tick + offTicks` if that is later than the current end (never shorter), zeroes the trooper's
  `coverBp` and `coverStops` and takes it out of `ctx.coverers`, so shots landing this tick (step 13) pass. Its wall
  partners keep this tick's values, then their grace. Underground troops and forts are never in the pulse (built).
- While off (`tick < coverOffUntil`) the formation pass treats it as a stunned member: no shield, no link, no role,
  no grace. It still fights and still blocks raiders. On again on the first tick ≥ the end, no reboot delay; another
  stun keeps the built rule.
- Events: `hardlight { id, on: false, by, untilTick }` when a pulse moves the end later; `hardlight { id, on: true }`
  in step 6 of the end tick. Observation: `units[].coverOff: true` while off (both sides).
- **VIEW-3:** the off event comes after the pulse's `abilityUsed { ability: 'emp' }` and before its stuns' 
  `statusApplied`; the trooper's own `unformed` follows on the next tick (keep the glyph 0.5 s, lesson 6). An extension
  is a second off event with a later `untilTick`.
- **AI-3:** `coverOff` is the public switch; `primed` on the Saboteur says its next pulse is ready.

### Heal tags (`heal.tags`)

A healer with `tags` picks only damaged allies carrying one of them (any one); the amount rule, the split and Burn's
half are unchanged. A tagged healer with one eligible ally gives it the whole pool, as a healer with one hurt ally does
today (tested: the Repair Drone's pool goes to the one mech).

### The pulse status (`timeStop.statuses`)

A `timeStop` with `statuses` applies them to every enemy in its radius (air included, Legendaries at full, forts and
underground troops never), from the pulser, and stuns nobody whatever its freeze values (the schema requires 0 for
both: CONTENT-3). The cooldown, trigger and `abilityUsed { ability: 'timeStop' }` are the built ones. A timed `mark`
counts for Spotting and raises every hit, power hits included (pipeline step 6). Tested: the mark on ground, air and a
Legendary at full; a mortar spots the marked foe from 50 lu beyond its range and not without the mark; a power hit on
a marked troop is ×1.2.

### The volley row (`AttackDef.volleyStepLu` with `volley` ≥ 2)

Shell v of a volley lands v × step further along the shooter's forward direction than the aim point (kept on the lane;
a shot at the base lands on the base). Each shell is its own splash. No RNG is drawn (`scatter` 0; the schema refuses
`scatter` beside it: CONTENT-3). `projectileFired.toX` carries each shell's own point, so the view draws the row.

### The splash stagger (a `shove` on a splash attack)

The shove shot's `shove` and knockback ride onto its splash impact (`collectProjectileImpact`), so `impacts.ts`
staggers the impact's primary (the enemy nearest the impact) by the built path: its windup spoiled
(`knockback { spoiled: true }`, zero length), Focus reset, no push with knockback 0; the other splash targets get
nothing extra. No live, drop-1 or drop-2 attack is a splash shover (tested over every content and the fixtures).

### Primed (`SignatureDef.primed`; event `primed`; `Observation.units[].primed`)

- One helper (`primedReady` in `src/sim/primed.ts`): the first of the card's `dive`, `emp` or `timeStop`; ready when its
  next-use tick has come (`diveReadyTick` for a diver, else the ability's timer) and, for a diver, its side's lockout is
  over (`SideState.diveLockTick`, read as the tick the lockout ends). Timers only: a stunned card stays primed.
- At the end of step 7 (`primedStep`, after every cycle fired) each living primed card, in id order, emits
  `primed { id, on }` when its readiness differs from the last pass: on at spawn (every cycle is ready at spawn), off on
  the tick it fires, on when it is back. A cycle that comes back and fires on the same tick (a foe still close) emits
  nothing. A card that dies leaves without an event.
- The observation reads the list the last pass wrote (`ctx.primedOn`, presentation state, never hashed), so it always
  says what the last event said (tested on every tick of a 2,400-tick battle on both sides).

## Shared-file hunks (for the merge with SIM-A3)

| File | Hunk |
|---|---|
| `src/sim/state.ts` | `Ctx.primedOn?` after `shells?` |
| `src/sim/systems/abilities.ts` | imports; `primedStep(ctx)` at the end of `abilitySystem`; `healPicks` in the heal pick loop; `switchHardlight` in `emp` between the strip and the stun; `pulseStatuses(…)` after the Time Stop's `abilityUsed` |
| `src/sim/systems/formations.ts` | import; `shieldDown` in place of `isStunned` in the grace check, the cover check and the member flag; `hardlightOn` after the alive check |
| `src/sim/systems/combat.ts` | import; `+ volleyRowX(…)` on the volley's `toX` |
| `src/sim/systems/projectiles.ts` | import; `else splashStagger(imp, p)` in the splash branch |
| `src/sim/observe.ts` | import; `...sig3bView(ctx, u)` after `burrowed` |

New files: `src/sim/sig3bRules.ts`, `src/sim/primed.ts`, `src/sim/systems/hardlight.ts`,
`src/sim/test/signatures3bHelpers.ts`, `src/sim/test/signatures3b.{hardlight,small,primed,inert}.test.ts`.
`rules.ts`, `units.ts` and `hashState.ts` are untouched: M0's stubs, slots and tags are enough.

## Tests (65)

- **Hardlight (12):** a mech trooper is switched before it is stunned (strip, switch, stun; review round 1); a shot in the switch tick passes (no glance, the full laser) while the built EMP leaves it
  glancing; the off event's fields, its place after the pulse, the slot, the coverers and the observation; on again on
  the first tick ≥ the end (59 off ticks after the switch tick, one on event, a shot on the end tick glances); every
  trooper in the radius and only those; two Saboteurs in one tick (one event, the lower id) and a shorter switch inside
  a longer one (never shortens; extends once its end is later); the wall re-forms without it (no grace for it,
  `unformed` with its id only); the partner's grace and the rejoin; another stun keeps the built rule; still blocks a
  raider and hits it while off; a fort in the radius is untouched; both sides and both spawn orders give one result.
- **Small kinds (17):** a shove on a line or gate-zone shot is left alone; heal tags (no tags heal all; `mech` passes bio, `bio` passes mech; the lone pick gets the pool;
  Burn halves it); the pulse (marks ground, air and a Legendary at full, no stun, the cooldown; the built Time Stop
  still freezes; both freezes 0 compile to no stun; Spotting; the power hit); the volley row (0, +40, +80 lu and one
  foe hit per shell, against the heap; side 1 mirrored; no RNG drawn; compiles only with volley ≥ 2); the splash
  stagger (primary only, spoiled, Focus reset, no push; every third shell; none without a shove; no splash shover in
  any content).
- **Primed (10):** the EMP Saboteur, the Clock Titan and the Sky Hermit (on at spawn, off on the fire tick, on after 8,
  15 and 14 s, the observation agreeing each tick); the Dive Bomber and the Strafer on a real dive (SIM-A3's search: off
  both on the lock tick, the strafer back when the side lockout ends, the bomber when its cooldown ends); a diver
  with too small a crowd stays primed; a same-tick refire emits nothing; a stunned card stays primed; a
  dying card leaves silently; unprimed cards emit nothing; event and observation agree on every tick of a 2,400-tick
  two-sided battle with deaths and real dives (no timer set by hand).
- **Inert (21):** twelve scripted wars (live, drop-1 and drop-2 content; Modern, Future, Cosmic and a five-age mix,
  which run the live EMP Saboteur, Clock Titan, healers and Gravity Sage) and six full scripted matches: no
  `hardlight` or `primed` event, no `coverOff` or `primed` field, no `coverOffUntil` slot and no `ctx.primedOn` in any
  of them, and the wars reach the EMP, Time Stop and heal cycles on all three contents. The live runs also hash exactly
  as on 6159b8b (re-record on the merge base if a live number change lands; drop-1 and drop-2 carry no digest).
- **Mirror (4):** heal tags, the pulse status, the splash stagger and primed, each with its subject on side 0, on
  side 1, in both spawn orders and as a twin on both sides at once: the same picks and heals, marks (no stun),
  staggers (primary only, every second shell) and flips (with the observation agreeing each tick). The splash twin
  times from each scene's first shell, as the built de-phase (`combat.ts`) may move a first swing a few ticks when
  another unit starts one on the same tick.
- **Battle (1):** 80 units over 4,800 ticks, both sides spawning a 12-card roster every 60 ticks (troopers, Saboteur,
  mech and bio healers, Sky Hermit, Clock Titan, a volley-row Grenadier, a staggering cannon), plus a primed Dive
  Bomber per side every 12 s (8 in all). Counts: dives 22, diver primed on 15, off 14, hardlight off 7, on 6, primed
  on 37, off 35, pulse marks 35, splash staggers 11, mech heals 882, bio heals 313, star shells 63, glances 98. Each must be above 0, and the whole table is pinned so a later change shows up.

## Checks

- `npx tsc -p tsconfig.json --noEmit`, `npx tsc -p tsconfig.node.json --noEmit`, `npx eslint src/sim`: clean.
- `npx vitest run src/sim src/ai src/content src/render`: 158 files, 2,857 tests green (goldens 01-18 included).
- Whole suite `npx vitest run` on the K3a merge with the follow-ups: 521 files, 10,713 tests green (1 file and 3 tests
  skipped, none in K3b files). `npm run build`: green. Typecheck and `eslint src/sim`: clean.
- Saves: no save change (`SAVE_VERSION` stays 17; no field of `SaveDoc` touched). `SIM_VERSION` stays 10.0.0.

## What waits, and for what

- **Drop-3 content** (CONTENT-3's `drop3Modern`, then C3b): the rules read it with no change; the schema's two
  refusals (`scatter` beside `volleyStepLu`, non-zero freezes beside `statuses`) are CONTENT-3's.
- **M20** (golden `signatures-3`, the lead, after drop 2's switch-on) plays these kinds.

## Answers to review round 1

1. **The stale pin:** fixed. The drop-1 and drop-2 digests are gone; those runs keep the structural checks, now also
   no `coverOffUntil` slot and `ctx.primedOn` undefined, and the "wars reach the cycles" check runs on all three
   contents. Live digests stay, with a note in the test to re-record them on the merge base if a live number changes.
   On a trial merge with `main-ipy06f` at e5f0529b all 64 K3b tests pass (the only conflict is `docs/decisions.md`).
2. **Mirror and order:** `signatures3b.mirror.test.ts` adds them for heal tags, the pulse status, the splash stagger
   and primed (side 0, side 1, both spawn orders, and a twin on both sides at once). A one-line mutation that
   staggers side 0 only fails it.
- **Nit, strip, switch, stun:** a new test makes the wall a mech and asserts `abilityUsed`, then `hardlight`, then
  its `statusApplied stun`. Moving `switchHardlight` after the mech stun now fails it.
- **Nit, `line` and `gateZone`:** `splashStagger` now checks `imp.area === 'splash'` itself (same hook), with a test.
- **Nit, the status pulse's freeze:** noted below for readers of the rules.
- **Nit, the merge note:** on the d3-sim-a merge I keep both `observe.ts` lines, A's then mine.

## Answers to review round 2

Round 2 checked 23f34d6, before round 1's answer. Items 1 and 2 and both nits are in 7f3bf659 (see round 1 above).

## Questions for the lead

1. **Extension events.** A pulse that moves a trooper's end later emits a second `hardlight { on: false }` with the
   new `untilTick`; one that does not move it emits nothing. Fine for VIEW-3's timer?
2. **Primed and the stun.** Timers only, so a stunned Saboteur whose pulse is ready still glints. The design says
   "from the timers"; say if a stun should dim it.
3. **Primed on a same-tick refire.** A cycle that is ready again with a foe still in reach fires on that very tick, so
   no `on` event comes between the two pulses: the glint stays off. That matches "ready and spent" but a player never
   sees it lit; fine?
4. **The volley row's direction** is the shooter's side's forward direction, not the line from shooter to aim point
   (they differ only for a target behind the shooter, which a min-range mortar never shoots).
5. **`diveLockTick`** is read as the tick the side's lockout ends (as `callStrikeReadyTick`). Confirmed on K3a's
   merge: `dive.ts` sets it to the lock tick plus the lockout.

## Notes for the other tracks

- **CONTENT-3:** the schema must refuse `scatter` beside `volleyStepLu` and non-zero `freezeMs` or
  `legendaryFreezeMs` beside `statuses` (the sim ignores the freezes then). `hardlightOffMs` only on an `emp`;
  `hardlight` only on a `cover`.
- **VIEW-3:** the volley row's shells come as three `projectileFired` with their own `toX`; the splash stagger's spoil
  is the built `knockback { spoiled: true }` on the primary; the pulse's mark is the built `statusApplied { kind:
  'mark' }` (no stun events).
- **Anyone reading the rules:** a status pulse's compiled `timeStop.freeze` still reads 1 tick (M0's `msToTicks(0)`
  is 1); the sim never reads it on that path (the pulse returns before the stun), so it means nothing there.
- **GATES-3 / AI-3:** `coverOff` and `primed` are public observation fields; heal tags change who a healer picks, so a
  healer's value depends on its army's tags (the book fact `healTags`).
