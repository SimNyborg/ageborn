# Track F1-SIM report: the formation grace, Momentum only on Charge, the spoiled stagger

Worktree `S/wt-sig`, branch `f1-sim` (from `2d0da75`), lock tag `SIG`. Brief: `docs/signatures/PLAN.md` 10.3, F1-SIM.
The lead runs this track (the coordinator's message of 2026-12-23); F1-TUNE follows on the same branch.

## Status (newest first)

- 2026-12-23 ~17:00 UTC: **F1-TUNE, part 1**:
  - The Wedge's numbers are in (e22b157).
  - The Destrier passes G1P (cc011ff).
  - The Wedge reads ~0 in bot play and +14.9 in the lane scenarios (G6 smoke).
  - The held balls wait for the ablation; the matrix is regenerated once, after them.
- 2026-12-23: **F1-SIM done.** All three rules are in, with tests, and the DESIGN text is applied. Goldens 01-17 are
  byte-identical and only `18-signatures-1` is re-recorded. `SIM_VERSION` stays 10.0.0. The commit hash is in the
  message to the coordinator.

## What changed (for the other tracks)

| Piece | Where | Notes |
|---|---|---|
| Contract `links.graceMs?` | `src/contracts/content.ts` `FormationLinkRules` | absent = 0: a formation ends the tick it breaks (every content but drop 1's) |
| Contract `knockback.spoiled?` | `src/contracts/events.ts` | `true` only when a shove's stagger cancelled a pending windup |
| Compiled grace | `src/sim/sigRules.ts` `LinkRules.graceTicks` | `msToTicks(graceMs)`, 10 ticks for 500 ms |
| State and hash | `UnitRt.graceForm`, `graceUntil` (`state.ts`, both unit literals in `units.ts`); `hashState.ts` marker −23 | set on members of a formation and kept through the grace; content with `graceMs` only, so goldens 01-17 keep their hashes |
| The grace | `src/sim/systems/formations.ts` `graceSide`, after each side's `passSide` | see "The rules as built" |
| Momentum on Charge only | `src/sim/signatures.ts` `runUpStep` | a side not on Charge empties the run-up (`charged { on: false }` if charging); levies and summons are exempt |
| The spoil flag | `src/sim/systems/impacts.ts` `applyKnock` (a push) and `stagger` (no push) | `windupPending`: an attack whose impact is pending at the knock |
| Data | `src/content/raw/signatures/drop1.ts` `links.graceMs: 500`; `tests/fixtures/signatures1.ts` `SIG1_LINKS.graceMs: 500` | golden 18 now plays the grace |
| Schema | `src/content/schema.ts` `FormationLinksSchema.graceMs?` (a non-negative integer); the pin in `src/content/test/signatures.drop1.test.ts` | the contract field's one-line follow-up in CONTENT's file |

## The rules as built

1. **The grace.**
   - Each tick, every member of a formation restarts its grace: `graceForm` = its kind and `graceUntil` = this tick + 10.
   - A troop of the file that no longer qualifies keeps its formation while `graceUntil` ≥ the tick, with its kind's
     bonus:
     - the Shield Wall's 100 lu and 3,500 bp, on a Cover troop that is not stunned;
     - the Phalanx's and the Firing Line's damage;
     - the Pack's pace and attack speed;
     - the Wedge's membership.
   - It also joins the pass's groups, so `events` sees it stay:
     - a blink shorter than the grace emits neither `unformed` nor a second `formed`;
     - a lasting break emits `unformed` on the 11th tick after the troop last qualified.
   - A troop that dies, is stunned, leaps or takes flight loses its grace at once. Its partners keep theirs.
2. **Momentum only on Charge.**
   - `runUpStep` empties the run-up of a troop whose side's stance is Hold or Fall back, and it emits `charged off`
     if the troop was charging. So the run-up never builds there, and a charge in progress ends when its side leaves
     Charge.
   - After a switch to Charge, the run-up builds from the troop's position.
   - Levies and summons (`UnitRules.levy`) march whatever the stance (A16.14.3), so they build it as before.
3. **The spoiled stagger.**
   - A shove's knock (`Knock.spoil`) checks for a pending windup before it cancels the windups.
   - The `knockback` event carries `spoiled: true` only then, on the push path and on the no-push stagger alike.
   - A charge knockback, a pull or a drag also cancels windups (A2.7), but never carries the flag. The view's tell
     belongs to Stagger, the player-facing keyword.

## Decisions made inside the brief

- **The kneel needs the line.** A Firing Line front in its grace keeps the line's damage but does not kneel.
- **The grace never lengthens the Square.** A Square member in its grace keeps the Square only while its own end
  timer (`squareUntil`) runs, so the Square's 2 s hold after the last threat stays as tuned.
- **Leaving Charge ends a charge.** A charger whose side leaves Charge loses its run-up at once, rather than keeping a
  charge it cannot use. The brief said "under Hold the charging state never starts". This also covers a switch made
  in the middle of a charge.
- **Only the troop that dies, is stunned or leaps leaves at once.** Its partners keep the formation for the grace,
  like any other break. A wall of two whose back troop is stunned keeps one wall troop for 500 ms.
- **`spoiled` is Stagger's alone.** It is never set on non-shove knocks, as above.

## Tests

| Test | File |
|---|---|
| A Shield Wall keeps its members, share and glyph through a 300 ms gap: no `unformed`, no second `formed` | `src/sim/test/signatures.formations.test.ts` |
| A lasting break ends the wall 500 ms after it last held, and the fields clear | same |
| A Phalanx spear keeps its +25% through a 300 ms step back and leaves 500 ms after a lasting one | same |
| A Pack keeps its pace through a gap | same |
| A stunned member leaves at once; its partner keeps the wall for the grace | same |
| A member that dies leaves at once | same |
| Without `graceMs` no grace state is kept and a break ends the formation at once | same |
| A stance other than Charge empties a charge | `src/sim/test/signatures.momentum.test.ts` |
| Under Hold the walk up to the flag (220 lu) builds no run-up and no charge | same |
| Under Fall back neither (a troop behind the fall-back line walks 160 lu up to it) | same |
| Hold, then Charge: the run-up builds from the switch and one ×2 charge lands on the held foe | same |
| The stall rule, now shown on Charge: stopped behind a front of three stunned allies, the charge ends 5 ticks later | same (it replaces "held at the flag", which the new rule makes impossible) |
| A charge knockback carries no `spoiled` | same |
| `spoiled` marks exactly the staggers that cost the target a swing (push and no-push paths) | `src/sim/test/signatures.shove.test.ts` |

A mutation check proved that the tests catch each rule. With each rule switched off in turn, 12 of the new tests fail:

| Rule switched off | Tests that fail |
|---|---|
| The grace | 6 |
| Momentum only on Charge | 4 |
| The spoil flag | 2 |

The control test without `graceMs` passes in both runs, as it should.

## Checks (on the commit)

- `tsc --noEmit`: `tsconfig.json` and `tsconfig.node.json` are clean.
- `eslint` on the changed files is clean.
- vitest on `src/sim`, `src/content`, `src/ai`, `src/contracts`, `src/render`, `tools` and `tests/integrity`: see the
  coordinator message.
- Goldens 01-17 re-simulate to their recorded hashes. `UPDATE_GOLDEN=1` rewrote only `18-signatures-1.json`; git
  shows no other golden file changed.
- Golden 18 still plays every drop-1 kind and every formation:

  | | Before | After |
  |---|---|---|
  | Content hash | `5c10bf62` | `dc80f491` |
  | Final hash | 3596477335 | 2881103935 |
  | Winner | side 1, tick 6280 | side 1, tick 5967 |

## Requests and notes for other tracks

- **VIEW (F1-VIEW 1):** the `spoiled` flag is live on `knockback`. The grace means fewer `formed` / `unformed` pairs, and
  `units[].formation` holds through a blink, so the view needs no change to stop the blink.
- **CONTENT (sent through the coordinator):**
  - `kw.momentum.rule` could say that the charge needs Charge, e.g. "After a clear run on Charge, it charges: ...".
  - The card descs can stay as they are.
- **AI (F1-AI):**
  - Held chargers build their run-up only after a switch to Charge.
  - The bot's charger release rule (the lane clear for the run-up plus the reach plus 30 lu) is still the right test.
  - Its "hold to form up" check ("could form and stand in none") now sees formations that hold through blinks.
- **GATES:**
  - G6 needs its release-size run after this (PLAN 10.1, decision 5).
  - G9 should be re-read. The grace adds one pass over each side's file per tick, on drop content only.
- **DESIGN (applied by the lead in this commit):**
  - A18.17.3: Momentum only on Charge, and the stall list without "held at the flag"; Shove's `spoiled` and the
    stagger pose.
  - A18.17.5: the grace paragraph, and the link break note.
  - A18.17.13: the inert-until-used list.
  - B15.3: `graceMs?`, `spoiled?`.

## F1-TUNE (same branch)

### The Wedge (e22b157)

- `links.wedge.behindBp` 5,000 → 10,000 (the whole hit on the troop behind) and `extraKnockbackLu` 20 → 30 (PLAN 10.1,
  decision 5). The change is data only; the Wedge's rule text names no number.
- G6 at smoke size on cc011ff (`formations --formations wedge`):
  - **Bot rows** (tier V Balanced): the Tuskback +0.3 [-0.2, 0.7], the War Chariot -0.3 [-1.4, 0.9], the Destrier -1.0
    [-2.4, 0.4]. No row was identical on and off, so no forced rows ran.
  - **The lane scenarios** (chargers that do charge together):

    | Age | Value against a neutral opponent | Breakers |
    |---|---|---|
    | Stone | +14.9 points (on 67.4%, off 52.5%) | the braced troop and the slow both pass |
    | Bronze | +14.9 | both pass |
    | Medieval (the Destrier against the Squires) | +2.1 | both fail: a cut of 5 is impossible from +2.1 |

- Reading: the Wedge now pays when it forms; the bots rarely form it. F1-AI's charger release is the other half. The
  owner's Wedge decision (decision 5) is read on the merged tree.

### The Destrier (cc011ff)

The Greatsword Knight probe (G1P), release size: 2,000 matches with the live rows. The live row is +2.5 [0.5, 4.5].
"Drop row" scans skip the live rows, and their drop minus live is unpaired.

| Tree and lever | Drop row | Drop − live |
|---|---|---|
| F1-SIM and the Wedge (e22b157), run-up 120, ×2 | -4.6 [-6.6, -2.7] | -7.2 [-9.9, -4.4] |
| run-up 160 | -3.4 [-5.5, -1.4] | -5.9 [-8.8, -3.1] |
| run-up 160, ×1.75 | -3.5 [-5.5, -1.5] | -6.0 [-8.8, -3.2] |
| today's Destrier on the drop content (`--variant revert.destrier_knight`) | +1.9 [0.0, 3.9] | about -0.6 |
| run-up 160, charge pace +25% (drop row only) | -2.3 [-4.3, -0.3] | about -4.8 |
| run-up 160, HP 756 → 700 (drop row only) | +1.9 [-0.1, 3.9] | about -0.6 |
| **run-up 160, damage 54 → 50** | +2.4 [0.3, 4.4] | **-0.1 [-3.0, 2.7], pass** |

What the table shows:
- The multiplier is no lever. Under the Charge-only rule few charge hits land, which is also why ×1.75 needs no string.
- The revert row shows that the gap is the Destrier's own: its Momentum and its charger role (the bots' pair training
  and release).
- Damage 50 brings it to about 0, and the lance still deals double.
- The Tuskback and the War Chariot keep their run-up of 120 and their damage.
- Pins: `src/content/test/signatures.drop1.test.ts`, and `src/ai/test/signatures.book.test.ts` (SIG-AI's file, one
  line: the Destrier's run-up 160).

## Next

F1-TUNE on this branch:
1. ~~The Destrier~~ (done) and ~~the Wedge~~ (done, the owner's decision on the merged tree).
2. The data side of the held balls, after the ablation (F1-AI's brief).
3. G6 at release size on the merged tree (the release-size table).
4. One matrix regeneration (`counters.sig1.json` has been stale since 144a362: `graceMs`, the Wedge and the Destrier
   change its input hash).
