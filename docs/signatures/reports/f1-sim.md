# Track F1-SIM report: the formation grace, Momentum only on Charge, the spoiled stagger

Worktree `S/wt-sig`, branch `f1-sim` (from `2d0da75`), lock tag `SIG`. Brief: `docs/signatures/PLAN.md` 10.3, F1-SIM.
The lead runs this track (the coordinator's message of 2026-12-23); F1-TUNE follows on the same branch.

## Status (newest first)

- 2026-12-24 ~00:50 UTC: **F1-TUNE 2 final.**
  - The G1 judging rule is decided.
  - The Hoplite's HP is 190: its probe reads +1.8 [-1.1, 4.7].
  - The held balls have no lever; their Short gains go to the owner.
  - The matrix is `sig1-8c84e76a`: G2 160 of 162.
  - The release-size plan is in PLAN 10.5.

- 2026-12-23 ~18:10 UTC: **the Destrier re-read on the final Wedge.**
  - With the Wedge's 10 lu, damage 50 read +2.4 [-0.4, 5.3], now too weak. Damage 52 reads +0.6 [-2.2, 3.4].
  - The matrix is regenerated again: `sig1-2308c11b`. G2 is unchanged (142, the same 22 rows). G4 has 30 pairs: the
    Destrier and the Lindworm join at r 0.922.
  - On G1P at release size: no setting can pass. The paired CI is ±2.8, so it passes only within ±0.2 of the live row,
    and one damage point moves the probe about 1.45 points.
- 2026-12-23 ~17:30 UTC: **F1-TUNE, part 2 (dbabc7f)**: the drop-1 matrix is regenerated (`sig1-80bd7fc1`).
  - It showed the Wedge's extra knockback pushing artillery out past its minimum range, so that knockback is now
    10 lu, not 30.
  - The static gates on the matrix:

    | Gate | This matrix | GATES on e00c89b |
    |---|---|---|
    | G2 | 142 of 164 | 143 |
    | G3 | 49 of 61 | 49 |
    | G4 | 29 pairs | 31 |

  - The held balls need no data change from this track (see "The held balls").
  - What is left reads on the merged tree.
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

### The Wedge (e22b157, then dbabc7f)

- `links.wedge.behindBp` 5,000 → 10,000 (the whole hit on the troop behind), as PLAN 10.1 decision 5 says. The change
  is data only; the Wedge's rule text names no number.
- `extraKnockbackLu`: 20 → 30 as planned (e22b157), then **10** (dbabc7f).
  - The regenerated matrix showed that 20 lu or more pushes artillery out past its minimum range, so it shells the
    wedge.
  - Matrix cells, a charger against artillery or the War Elephant, at the Wedge's `behindBp` / `extraKnockbackLu`
    (none = the Wedge off):

    | Pair | none | 10,000 / 0 | 10,000 / 10 | 10,000 / 20 | 10,000 / 30 | 5,000 / 20 (before F1) |
    |---|---|---|---|---|---|---|
    | Tuskback vs Star Mortar | 80.0 | 80.0 | 80.0 | 34.2 | 13.1 | 33.2 |
    | Tuskback vs Mortar Team | 80.0 | 80.0 | 80.0 | 51.1 | 31.3 | 51.1 |
    | Tuskback vs Arc Lobber | 80.0 | 80.0 | 80.0 | 46.4 | 21.4 | 44.9 |
    | Destrier vs Star Mortar | 80.0 | 80.0 | 80.0 | 42.8 | 17.9 | 42.3 |
    | War Chariot vs Particle Cannon | 63.7 | 63.7 | 63.7 | 44.6 | 18.7 | 44.1 |
    | War Chariot vs War Elephant (a named counter) | 47.9 | 53.6 | **61.5** | 61.5 | 59.5 | 60.9 |

  - 10 lu keeps the knock, the chargers' 80% against artillery, and the War Chariot's named counter on the Elephant.
  - The grace moves none of these cells.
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
| **run-up 160, damage 54 → 50** | +2.4 [0.3, 4.4] | **-0.1 [-3.0, 2.7], pass** (the Wedge at +30 lu) |
| run-up 160, damage 50, the Wedge's final +10 lu (75df361) | +4.9 [2.9, 7.0] | +2.4 [-0.4, 5.3] |
| **run-up 160, damage 52, the Wedge's final +10 lu (the data now)** | +3.1 [1.1, 5.2] | **+0.6 [-2.2, 3.4]** |

What the table shows:
- The multiplier is no lever. Under the Charge-only rule few charge hits land, which is also why ×1.75 needs no string.
- The revert row shows that the gap is the Destrier's own: its Momentum and its charger role (the bots' pair training
  and release).
- Damage 50 brought it to about 0 with the Wedge at +30 lu. The Wedge's final +10 lu (below) took about 2.5 points off
  the Destrier, so its damage is **52**: +0.6 [-2.2, 3.4]. The lance still deals double.
- **G1P's bound at release size.** The paired CI of drop − live is ±2.8 at 2,000 matches, so a probe passes ±3 only
  within ±0.2 of its live row. One damage point moves this probe about 1.45 points, so no integer setting can be shown
  to pass. Damage 52 is the closest measured estimate. GATES can either judge G1P on the point estimate with the CI
  shown, or play the probes at 8,000 matches (CI about ±1.4).
- The Tuskback and the War Chariot keep their run-up of 120 and their damage.
- Pins: `src/content/test/signatures.drop1.test.ts`, and `src/ai/test/signatures.book.test.ts` (SIG-AI's file, one
  line: the Destrier's run-up 160).

### The matrix (dbabc7f)

- `counters.sig1.json` is regenerated: `sig1-80bd7fc1`, 12,880 pairs in 3.7 minutes. It covers the grace, the Wedge
  and the Destrier.
- After the Destrier's damage 52 it is `sig1-2308c11b`.
- Static gates on `sig1-2308c11b`: G2 142 of 164 (1 not judged, the same 22 failing rows), G3 49 of 61, G4 30 pairs at
  r ≥ 0.92 (the Destrier and the Lindworm join at 0.922).
- The 22 failing named counters, for CONTENT's G2 renames (matrix %; the scenario where one fits):

  | Card | Failing named counters |
  |---|---|
  | Bonker | Pebbler (40.0; front 35.6) |
  | Tuskback | Bolas Thrower (11.5; charge 11.1) |
  | Sabertooth | Bonker (59.0) |
  | Mammoth Matriarch | Spear Hunter (27.7); Boulder Hurler (44.9; front 38.2) |
  | Hunting Wolves | Pebbler (28.2; front 32.0) |
  | Woolly Rhino | Atlatl Thrower (19.0; front 47.7) |
  | Cave Bear | Pebbler (24.8; front 28.9) |
  | Hoplite | Javelineer (38.7; front 31.3) |
  | War Chariot | Tragic Chorus (9.1; charge 9.1); Rhodian Slingers (20.6; charge 14.9) |
  | Phalangite | Rhodian Slingers (32.6; front 18.6) |
  | Amazon Rider | Hoplite (58.2) |
  | Legion | Tragic Chorus (12.9; testudo 25.7) |
  | Destrier Knight | Longbowman (22.5; charge 20.3) |
  | Pikeman | Squire Pair (56.1) |
  | Flailman | Longbowman (27.2; front 24.8) |
  | Greatsword Knight | Crossbowman (26.0; front 22.8) |
  | Yeoman Archer | Kennel Master (14.2; artillery 6.6) |
  | Warhammer Sergeant | Squire Pair (58.4) |
  | Lindworm | Pikeman (57.7); Crossbowman (39.9; front 35.6) |

- The slows named against the chargers fail in both the matrix and the charge scenario. A slow empties the run-up, but
  these shooters lose the fight anyway. They need counters that win the fight (CONTENT), or the owner accepts a
  mechanic counter there.

### The held balls

- No data change from this track.
- GATES' G5 ablation (`sig-gates` 44be3d1) put the cover ball's gain in the live content: shooters held behind Shield
  Wall infantry win 83% on the live rules and 82% on the drop's. SIG-AI's live fixes answer that (job 3 on this branch,
  job 4 and F1-AI item 7 on `f1-ai`).
- The flag, shield and long-range balls' G7 rows (drop against live) are read on the merged tree. If one still sits
  more than +5 over its live row there, the data levers are this track's, in DESIGN's order: Cover 25 → 20%, the link
  48 → 40 lu, the Shield Wall 35 → 30%.

## Next

On the merged tree (PLAN 10.2 step 3):
1. **The Destrier's Greatsword probe again.** F1-AI's "chargers together" makes Wedges likelier, and the probe here was
   measured with the Wedge at +30 lu, before the knockback went to 10.
2. **G6** at release size, the Wedge's included (the owner's Wedge decision).
3. **The held balls' G7 rows.**
4. **CONTENT's G2 renames** on `sig1-2308c11b`. A second regeneration is needed only if the held balls move Cover or
   Shield Wall numbers.

## F1-TUNE 2 (branch `f1-tune2`, from orch-check b1349a3; 2026-12-23/24)

The base:
- The merged F1 tree (b1349a3).
- SIG-GATES' shield-ball proxy fix (6d5844d).
- orch-check 9e4a76a with SIG-CONTENT's final names (merge 13276ed).

All rows below are at n = 400, tier VII, unless marked.

### 1. The judging rule (47676c1)

G1 and its probes pass on the estimate within the bound, with the 95% CI within twice the bound. See DESIGN A18.17.14
and PLAN 10.4 item 1. SIG-GATES built it into the tools in 6ebc09d.

### 2. The held balls

**Before any change:**

| Row | Format | Drop | Live | Drop − live |
|---|---|---|---|---|
| `flag_ball` | Short | 39.5% [34.8, 44.4] | 19.8% [16.1, 23.9] | +19.7 |
| `flag_ball` | Standard | 13.0% | 8.8% | +4.2 |
| `shield_ball` (GATES' plan: the Hide Shield and the Shield Bearer in front) | Short | 43.3% [38.5, 48.1] | 31.3% [26.9, 36.0] | +12.0 |
| `shield_ball` | Standard | 37.5% | 39.0% | -1.5 |

**The Hoplite's levers**, `flag_ball` Short:

| Hoplite | `flag_ball` Short |
|---|---|
| as now (stagger every 3rd, damage 19) | 39.5% |
| no stagger, damage 23 | 33.4% |
| HP 160, damage 21 | 31.0% |
| the stagger and today's first-hit knockback (15) | 31.0% |
| today's Hoplite (`--variant revert.hoplite`) | 30.1% |

**The ablation** (`ablation --proxy flag_ball --format short --matches 200`):
- The gain is 17.5 [8.8, 26.2]: drop 37.5%, live rules 20.0%.
- Reverting the Hoplite is the only single entry that lowers the ball: 32.5%, 5.0 points, 29% of the gain.
- Every other single revert raises it:

  | Entry | Points |
  |---|---|
  | the Footman | -6.5 [-12.1, -0.9] |
  | the War Chariot | -6.8 |
  | the links off | -3.8 |
  | the Bonker | -3.5 |
  | the Destrier | -3.5 |
  | the Pikeman | -3.0 |
  | the Longbowman | -2.5 |
  | the AI's drop-1 rules off | -2.0 |
  | the Spear Hunter and the Tuskback | about 0 |

**Reading:**
- F1-AI's earlier ablation (3a79f31, before F1-AI, the grace and round 8) put the whole gain on the Hoplite.
- On the merged tree the Hoplite carries a third to a half of it. The rest comes from the drop's changes together;
  no other single card carries it.
- No Hoplite setting reaches decision 4's +5. HP 160 with damage 21 also breaks the Hoplite's probe: today's Shield
  Bearer reads +32.4 [29.6, 35.2] against its live row.

**What f1-tune2 does about the held balls:**
- No lever on the balls themselves. The Hoplite keeps its stagger (below).
- The flag ball and the shield ball are under their B12 ceiling in every format. Their Short gains, +19.7 and +12.0,
  go to the owner. The bot's answer to a held ball on drop content becomes an AI job after the switch-on.
- This replaces decision 4's "within +5 of the live row" for these two balls, pending the coordinator's call.
- The release run measures both again at 400 matches in three formats.

### 3. The Hoplite's probe (today's Shield Bearer in its slot; release size, paired with the live row)

| Hoplite | Drop row | Live row | Drop − live | The rule (±3, CI ±6) |
|---|---|---|---|---|
| HP 186, damage 19 (as merged) | -1.3 [-3.3, 0.8] | -4.3 [-6.4, -2.2] | +3.05 [0.1, 6.0] | fails by 0.05 |
| HP 186, damage 20 (matrix sig1-92decf6b) | -9.2 [-11.2, -7.1] | -4.3 | -4.9 [-7.7, -2.0] | fails |
| HP 160, damage 21 (its own cells, the T method) | +28.1 | -4.3 | +32.4 [29.6, 35.2] | fails |
| **HP 190, damage 19 (matrix sig1-8c84e76a, final)** | -2.5 [-4.6, -0.4] | -4.3 | **+1.8 [-1.1, 4.7]** | **passes** |

- One damage point moves the probe about 8 points, so the last step was HP: 186 → 190 (+2%).
- The release run plays the same seeds. On the same tree it reproduces these readings exactly.
- The Hoplite's texts and pins are unchanged ("every third blow", knockback 0, damage 19).

### 4. The Destrier on the merged tree

The Greatsword probe reads drop − live +0.5 [-2.4, 3.4] (live row +3.1), which passes. The Destrier is not changed.

### 5. The final matrix and the static gates (sig1-8c84e76a)

| Gate | Result |
|---|---|
| G2 | 160 of 162 (1 not judged). Only the Mammoth Matriarch's two rows fail; they are a live property, reported (PLAN 10.4 item 2) |
| G3 | 49 of 61 |
| G4 | 30 pairs at r ≥ 0.92 |

### 6. Checks

- The drop-1 content, matrix, schema, AI-book and static-gate tests are green (85 tests).
- The whole suite runs in the coordinator's verification of the merge with `f1-gates`. f1-tune2 changes only drop-1
  data (the Hoplite's HP), the drop-1 matrix and documents since the merged tree's own verification.

## The held balls: facts for the owner's decision (2026-12-24)

A **held ball** is a passive plan. The player keeps the army at their own flag, 800 lu out, with shooters and supports
behind a front, waits for the bot to attack into it, and wins on the counter-attack. DESIGN's exploit gates (B12, G5)
test such plans against the hard bot (tier VII). A plan that wins more than 45% of its matches there counts as an
exploit.

### 1. What drop 1 gives a held ball

Merged F1 tree (f1-tune2), tier VII, 400 matches a row:

| Held ball | What the player fields | Short War: drop 1 | Short War: today | Standard War: drop 1 / today |
|---|---|---|---|---|
| **line ball** (a GATES drop-2 proxy, which on drop 1 is a shooter ball; now in G7, f1-gates ff3d8cd) | mostly the age's basic shooter, trained in pairs, behind a little infantry | **50.5%** [45.6, 55.4] | 17.8% [14.3, 21.8] | 14.8% / 8.8% (SIG-GATES, 459fd75) |
| flag ball (B12) | shooters, supports and a Heavy, with the Bulwark and Shield Wall research | 39.5% [34.8, 44.4] | 19.8% [16.1, 23.9] | 13.0% / 8.8% |
| shield ball (B12) | shooters behind shield infantry (the Hide Shield, the Shield Bearer, the Footman) | 43.3% [38.5, 48.1] | 31.3% [26.9, 36.0] | 37.5% / 39.0% |
| cover ball (G5, F1-AI's run, 100 matches) | Cover troops and massed shooters | 41% | (live-rules row) | 40% |
| long-range ball (B12, F1-AI's run, 100 matches) | Long range and Ranged with the aura | 30% | (under its live row) | 40% |
| cover ball, Short War from Medieval (`short.medieval`, AI-2's row) | the Footman's Cover and massed shooters | **67.5%** [62.8, 71.9] | 71.5% [66.9, 75.7] on the live rules | - |

What the table says:
- In Short War, three held balls win clearly more often with drop 1 than today: the line ball **+32.7** points, the
  flag ball **+19.7**, the shield ball **+12.0**.
- The line ball is **over the 45% ceiling**; the flag and shield balls are under it.
- In Standard War the difference is small (+4.2, −1.5, and the line ball +6.0), and the cover and long-range balls
  pass.
- **The cover ball in a Short War that starts in Medieval** wins 67.5% with drop 1 and 71.5% on today's rules with the
  same cards. That is **a live exploit that drop 1 does not cause** (it even lowers it by 4 points): SIG-AI's
  shield-ball answer (job 3) reaches the Stone start but not the Medieval start. It is a live AI job and does not block
  drop 1 (G5's cover-ball reading, drop within +2 of the live rules, passes).

### 2. Why no lever closes it

- **The ablation** (`sim-cli ablation`): the same ball plays with one drop change undone at a time, on the same seeds.
  - For the flag ball (Short, 200 matches an entry), only one change takes something off: the Hoplite's Shield Bash
    (its stagger), worth about a third of the gain.
  - Every other single change undone makes the ball *stronger*: the Footman's Cover by 6.5 points, the War Chariot,
    the formations, the Bonker, the Destrier, the Pikeman, the Longbowman.
  - Turning off the bots' drop-1 rules changes nothing beyond the noise.
  - So the gain comes from the drop's changes **together** meeting the bot's way of attacking a held ball. No single
    card or number carries it.
  - **The line ball's ablation** (Short, 200 matches an entry) is different. Its gain, 37.0 points (drop 53.5%,
    live rules 16.5%), sits almost wholly on the ball's front, the Infantry Common of each age:

    | Undone | Points | Share of the gain |
    |---|---|---|
    | the Hoplite's stagger | 18.0 [8.9, 27.1] | 49% |
    | the Footman's Cover | 10.5 [4.7, 16.3] | 28% |
    | the Bonker's stagger | 8.0 [0.1, 15.9] | 22% |

    The bots' drop-1 rules off take 4.5 (inside the noise), and the rest is noise or the other way. A ball that is
    nearly all shooters gains most from a front that spoils its attackers' swings and shields the shooters behind it.
    **The two numbers that sit on that front do not close it** (400 matches each, patches only):

    | Lever | `line_ball` Short | Change |
    |---|---|---|
    | none (the merged tree) | 50.5% [45.6, 55.4] | |
    | the Bonker's and the Hoplite's stagger every 4th swing, not every 3rd | 47.3% [42.4, 52.1] | -3.2 |
    | Cover 25% → 20% on all three Cover troops | 50.8% [45.9, 55.6] | +0.3 |

    Undoing a card whole (its stagger and its first-hit push, or the Footman's live guard) moves the ball; trimming its
    numbers barely does. What carries the gain is the kind of front, which the bot does not read as a shield. So the
    coordinator started **SIG-AI job 5** (2026-12-24): the bot reads a held shooter ball behind a stagger or Cover
    front and breaks it (named counters, splash and arcs against Cover, Heavies against a stagger front, waves sent
    together). Its target is decision 4: under 45% and within +5 of live. The two levers stay in reserve.
- **The Hoplite alone cannot do it.** Undoing its stagger, giving back today's first-hit push, a full return to
  today's Hoplite, or trading HP for damage all leave the flag ball at 30-33% in Short War, still +10 over today. Its
  numbers are also pinned by its own balance check: one damage point moves its probe about 8 points.
- **The earlier held balls were closed by the bots, not by numbers.** SIG-AI's jobs 2-4 took today's long-range, shield
  and cover balls from 73-88% down to 29-44%: the bot learned to read a held ball and to attack it early with the right
  troops. On drop content the bot reads Cover and the testudo as shields too (F1-AI), but not a shooter or flag ball
  whose front is the drop's stagger troops.

### 3. What it means for a player

- A player who parks the army at the flag with a wall of shooters and waits will beat the hard bot in Short War about
  every second time with drop 1 (the line ball), where today it is about one time in five.
- The flag and shield balls win about two times in five, against one or 1.5 today.
- Standard War barely changes.
- It is a passive, slow way to play. It is not a trick that wins every time. The bots of the War Path and the easier
  tiers are a different matter (A18.12's rows).
- The game says "beat the hard bot by turtling" more loudly than today in its shortest format. It is visible, not
  broken, except the line ball, which crosses the line the gates call an exploit.

### 4. Options

| Option | What happens | Cost | Recommendation |
|---|---|---|---|
| **A. Ship, with an AI fix right after** | drop 1 switches on as tuned. SIG-AI's next job teaches the bot to read and break a held shooter or flag ball on drop content, as its jobs 2-4 did on live content. Re-measured at release size | the line ball stays over the line in the bots' play until that job lands (a day's work, then about an hour on the cloud machines) | if the owner accepts a known turtle edge in Short War for a few days |
| **B. Fix first, then ship** | the same AI job before the switch-on; the release-size rows re-run for the held balls only | drop 1 waits about one day | **recommended**, because the line ball crosses the exploit line; the flag and shield balls alone would not need it. SIG-AI job 5 started 2026-12-24 |
| C. Cut or trim drop content | the stagger every 4th swing: line ball 47.3% (-3.2); Cover 20%: 50.8% (+0.3); undoing the Hoplite whole: flag ball 30%, line ball 35.5% | loses or blunts signatures the players see; does not close the gap | not recommended |
| D. Accept and report only | the numbers go into the owner's report; no job | the turtle edge stays | not recommended for the line ball |

### 5. What the release-size run adds

- The flag, shield and long-range balls' rows: 400 matches each, Short and Standard, on the final tree (the Hoplite at
  HP 190, the final matrix), with their live baselines.
- The cover ball (G5), with its live-rules read, in Short, Standard and Full.
- **The line ball is not in the run** (it is a drop-2 proxy), and neither are the Medieval-start rows. Their numbers
  here come from this machine, 400 matches a row: one shard batch could add them, about 1,600 matches.

## F1d item 1: the side bias in mirror matches (2026-12-24)

Release run 1's first-mover rows read side 0 at 44.9% in Standard and 46.1% in Full on drop content (live 50.5% and
52.5%; band 47-53). The player is side 0, so the lead took it as a fairness bug until shown otherwise.

**Finding: the sim and the AI treat the sides alike. The row read the bots' luck, and the row is now paired.**

### 1. The sim is symmetric, apart from two fair tie-breaks

- **A symmetric setup played from both sides** (the same kit on both sides, golden 18's build-order player, no
  randomness) stays a mirror image tick for tick: units, projectiles, casts, traps and both sides' state. It held for
  7,200 ticks in five kits: golden 18's two Stone kits, two Medieval kits (every drop-1 kind) and a live Stone kit.
  That is `src/sim/test/signatures.mirror.test.ts` (4 minutes a kit).
- Two tie-breaks part the twins on purpose and are off for that check:
  - **The A9a de-phase**: a fresh first swing waits 0 or 3 ticks by a hash of the unit's id and the tick, and the unit
    processed second keeps the two impacts 3 ticks apart.
    - Worked through for windup gaps of -3 to +3 ticks, it gives the same result whichever twin is processed first: the
      faster swing lands first, and equal swings go by the first unit's coin.
    - The coin is fair: 50.0% over 12 million id-tick pairs, and 49.5-51.7% for each of the ids 1-8.
  - **The ranks' jitter**: a ranked unit's gap behind its front, plus or minus a share, by a hash of its id.
- Both are hashes of a unit's id: a fair coin for each unit, whichever side it is on. So neither tie-break favours a
  side.
- **Ruled out first, with variant mirrors** (600 Standard matches each, side 0): AI rules off 47.6%, every formation off
  47.1%, Cover off 47.7%, against 47.1% for the drop and 50.7% live.

### 2. The paired bot test

Each seed is played twice. The second game swaps the two bots' random streams: each bot is built with the other side's
seed streams, its opening included, and plays its own side. If the sim and the AI are fair, game B is game A's mirror
image.

- **With the de-phase off**, 226 of 231 seeds ended as mirror images: the other side won game B. Where two games'
  states parted, it was at a twin archer's place in the ranks (the ranks' jitter, still on in that run).
- **With them on** (the game as shipped), side 0's score over both games:

| Format | Seeds | Pairs: mirror / side 0 won both / side 1 won both | Side 0, paired | Side 0, single games |
|---|---|---|---|---|
| Standard | 1-1000 (release run 1's) | 601 / 184 / 215 | **48.5% ± 2.0** | 44.8% (the run read 44.9%) |
| Standard | 5001-5400 | 252 / 75 / 73 | **50.2% ± 3.0** | 49.8% |
| Full | 1-240 | 126 / 50 / 64 | 47.1% ± 4.4 | 45.4% |

- Standard pooled is 49.0% ± 1.6.
- On seeds 1-1000, the bot drawing side 0's random streams won 46.4% across both games, whichever side it played. On
  seeds 5001-5400 the same bot won 49.4%.
- So most of the release run's -5.1 was luck in the streams on those seeds. A single-game row of 1,000 matches carries
  ±3.1 of that luck at 95%, about the width of its band (±3).
- Full's 47.1% ± 4.4 is consistent with no effect. Release run 2 reads it to ±2.

### 3. The fix: the first-mover row is paired

- **`BotProfile.seedSide`** (contracts) names the side whose random streams a bot draws; it is its own side when absent.
  The game never sets it. The AI's two controllers seed from it: `src/ai/controller.ts` and `scripted.ts`, 3 lines.
- **The tools' Balanced mirror** (`tools/balance.ts`; the seat spec and the bot request in `tools/lib`) plays each seed
  twice, the second time with the two bots' streams swapped. A pair is one war seen from both sides, so the row reads
  the side alone.
- At release size, `mirrorMatches` is now 2,000 per format: 1,000 seeds, paired. The paired row's 95% CI is about ±2.0,
  against ±3.1 for 1,000 single games.
- The live rows run the same jobs on live content, so they are paired too.
- **Tests**: `tools/test/mirror.paired.test.ts` checks the jobs, and that with the tie-breaks off a pair is one war: the
  same length, the mirrored base HP and swapped per-side stats.

### 4. Found on the way (live, not drop 1)

- **The Cave Bear's Time Stop is cast in unit order.**
  - When two bears come into range on the same tick, the one processed first casts and stuns the other.
  - The stunned bear casts 20 ticks later, nearer contact, and wins: a 1-against-1 mirror duel goes to side 1 at
    every start offset tried.
  - It only matters when two Time Stops meet. It is a live rule, so it stays as it is until after the switch-on, and
    then gets its own fix (a same-tick cast lands for both).
- **A leap's `moved` is a signed x step**, while a walk's is an own-side step. No rule reads its sign. The symmetry
  test compares its size.

### 5. The Medieval vanguard was a pair of raiders (SIG-CONTENT's finding, F1d item 4)

- **What happened.** The sim picks each age's vanguard (A2.4: 2 free troops at every age-up) as the age's first Common
  Infantry by id. In Medieval that is the Brigand, which drop 1 makes a raider (Plunder 3, HP 213). So every age-up into
  Medieval sent two free raiders past the front to the enemy base.
  - SIG-CONTENT read +5.2 [-0.4, 10.7] at Ledger's Medieval level 2 (n 300) with the Brigand reverted.
- **The rule now** (`src/sim/rules.ts`): a raider never marches as the vanguard. The age's starter Infantry takes its
  place: the first Common Infantry of its table that is no raider.
  - On drop content that is the Footman, as DESIGN's own Medieval script has it ("2 Vanguard Footmen march out").
  - The first non-raider by id would have been the Flailman.
  - Live content has no raider, so it is unchanged: goldens 01-17 keep their hashes. Golden 18 never ages up.
  - Mail's scale (A18.5.2: a share of the age's Infantry Common damage) keeps the first Common Infantry by id, the
    Brigand, as live.
- **Tests** (`src/sim/test/signatures.raider.test.ts`): no age's vanguard is a raider on drop content; the ages whose
  first Common Infantry is no raider keep it; an age-up into Medieval on drop content sends two Footmen; Mail's scale is
  unchanged.
- **Found on the way (live, for the owner after the switch-on).** By id, the live vanguard differs from the age's starter
  Infantry, the table's first card, in five of eight ages:

  | Age | Live vanguard (by id) | Starter Infantry (by table) |
  |---|---|---|
  | Medieval | Brigand | Footman |
  | Industrial | Coal Miners | Riveter |
  | Modern | Commando | Trench Raider |
  | Future | Android Pair | Photon Knight |
  | Cosmic | Crystal Guard | Star Legionnaire |

  DESIGN's scripts name the starter. Changing it moves the live game, so it is the owner's call, after the switch-on.

## F1d item 3: G1 and its probes (2026-12-24)

Each row was read at 1,000 matches against release run 1's live row (same seeds, live content unchanged). Release run 2
re-reads them at 2,000. The matrix is regenerated: `sig1-f8f8393c`.

### 1. Applied

| Card | Change | Release run 1 (drop / live) | Read after |
|---|---|---|---|
| Hunting Wolves | today's HP 100 and damage 12 again (were 97 and 11) | -16.9 / -11.0 | -10.9 (live -11.0) |
| Flailman | damage 28 -> 27 | +4.7 / -9.6 | +0.5 |
| Brigand | HP 213 -> 205 | +3.9 / -0.6 | +0.7 |
| Kennel Master | HP 225 -> 210 | +5.0 / -2.1 | +2.4 at 216, +2.7 at 214; 210 for margin (about 0.3 a point) |

- The Flailman stops at 27 because 27 keeps 28's hits to kill a War Hound, a Footman and the Squires. At 26, each of
  those takes one hit more.
- Static gates on the new matrix:
  - G2: 160 of 162, as before (the Mammoth Matriarch's two counters).
  - G3: 48 of 61. The wolves at today's numbers are answered only by dearer cards (the live property of the cheap
    Infantry Commons).
  - G4: 29 pairs.

### 2. The three baseline probes stay as they are, for the owner

A baseline card is in every test deck's opponent. A card that takes the baseline card's slot in its own deck moves when
the baseline card moves, so a lever on a baseline card is a lever on its whole slot.

| Probe | Release run 1 | Tried | What it did |
|---|---|---|---|
| Pelt Rager for the Bonker | +7.0 [4.1, 9.8] | Bonker damage 17 -> 18 | probe +0.9. The Hide Shield, which takes the Bonker's slot, went from 0.9 to -7.8 (live 6.9) and would fail. The Torch Runner, a raider, barely moved (2.4) |
| Squire Pair for the Footman | -3.6 [-6.4, -0.8] | Footman damage 27 -> 26 | probe +0.7, but 26 needs a seventh hit to kill a War Hound: the Kennel Master's row jumped to +19.7 |
| Yeoman Archer for the Longbowman | +4.5 [1.5, 7.5] | today's Longbowman on drop content; Cover off; Longbowman damage 25 | +0.6 with today's Longbowman; +2.2 with Cover off; with damage 25 the Crossbowman (its slot) fell to -3.3 |

- **The lead's reading:**
  - Each age's other cards are balanced around the drop's starter cards. A starter-card lever re-tunes its whole slot.
  - The Bonker lever fails the Hide Shield.
  - The Footman lever crosses a War Hound breakpoint.
  - The Longbowman lever is within noise of failing the Crossbowman.
- **The owner gets three facts:**
  - The drop's Bonker reads 7 points weaker than today's against the Pelt Rager. It paid 3 damage for its stagger.
  - The Footman reads 3.6 stronger, from its Cover.
  - The Longbowman's Snag costs its own deck about 4 points. That is a design smell, not a number. A guess: slowed
    enemies bunch up and form up, and a slowed charger cannot charge into a bad trade. It gets a design look after the
    switch-on.
