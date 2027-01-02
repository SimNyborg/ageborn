FIX (d3-gates 4a060bc95bd85b8f18c70a24c63992782bb45a2d)

# GATES-3 round 6 ("C3b is in", orchestrator 2027-01-01)

Reviewer REV-DEPTH-B, 2027-01-02. Smoke sizes only. There is one S2: the `hardlight_wall` EMP row measures nothing,
and the report blames the card for it. Everything else holds.

## How I checked

- `git diff origin/main-ipy06f 4a060bc9 -- src`: empty. The branch differs from main only in `tools/signatures/`
  (`drop3.ts`, `drop3Lane.ts`, `drop3Rows.ts`, `drop3Scenarios.ts`), two tools tests, the report and `decisions.md`.
- `tsc --noEmit`: pass. `eslint tools src tests`: clean. `vitest run tools/test`: 52 files, 650 tests passed.
- Reran the dive and hardlight scenarios on `--signatures 3`. Every number in the report's two tables for those rows
  reproduces: `dive_ball` strafe 3.0 points, 5 locks; `dive_aa` strafe 34.4% and 38.7%; a power on the diver 100% at
  once and late; `dive_bait` strafe 5 of 10; hardlight arcs 100%, Shatter 45.1%, EMP 41.1% against 41.1%.
- Played the EMP row by hand, seed by seed, on and off (below). Ran the drop 3 tools' entry points on live, drop 1,
  drop 2 and drop 2 merged, on the branch and on main. Generated drop 3's matrix in a scratch worktree (12,880 pairs,
  not committed) for G4. Read the shard table.

## (1) Do the scenarios measure what their row says?

- **Strafe rows on Charge: yes.** With the diver's side held at 900 a lone strafer never found a target. On Charge
  (`diverHold = null`, strafe only; the bomb rows keep 900) every strafe row locks (5, 5, 3, 5 and 10 cycles), and
  the new test asks all five to fire. It is also how a strafer plays. One consequence to know: in `dive_aa` the escort
  infantry now walk into the anti-air line too, so the row reads anti-air with an escort in front of it, which is
  the game's situation.
- **Late casts: sound.** `aimFor` schedules the cast at `max(next tick, impact − 10 ticks)` from the dive's
  `impactTick` and the fuse's `blastTick`, and each power is tried at once and late, with the best try judging the row
  and both shown in the note. That matches the lead's ruling that the catch is judged at the cast.
- **The off variants: the `hardlight_wall` EMP row is a row that measures nothing, and the report reads it wrong.**
  See S2-1.

## (2) `--merge15`

- `--signatures 3` and `--signatures 3 --merge15` give byte-identical output (`shards`), so the flag is implied.
  `--fixture --merge15` is refused with the stated reason.
- The changed modules are read only by the drop 3 CLI and tests. I dumped `drop3Scenarios` and a `runLane3` lane on
  live, drop 1, drop 2 and drop 2 merged, on the branch and on main `07f7a14e`: **byte-identical** (2,574 bytes each).
  The live hash is `ae96420f`, as on main.

## (3) G4

`drop3.ts g4 --signatures 3` on the freshly generated matrix: 511 fighting pairs, **13** at or above 0.92, the same
list as the report. Recomputed independently in Python from the matrix, with the tool's definition (the profile runs
over every visible card of the group in the matrix, pairs only among fighters): walker_mech / hover_tank 0.985,
photon_knight / star_legionnaire 0.979, trench_raider / bulldog_sergeant 0.966, pulse_trooper / ion_ranger 0.949,
plasma_lancer / graviton_halberdier 0.944, crystal_guard / void_skimmer 0.940. All match. chrono_titan / asteroid_golem
reads 0.918, under the line, as the report says.

## (4) The shard table

113 batches, about 310,100 matches, load 128 / 107 / 107 / 106 / 107 thousand units: the same on my run. The arithmetic
holds: 555k units at 0.09-0.16 s a unit is 14-25 CPU hours, and the largest shard (128k) is about 0.8-1.4 hours on four
cores. The per-match times were taken with the matrix running beside them, so they are on the slow side. As an
estimate for the first cloud round it is fair.

## (5) Checks

All green (above).

## FIX

**S2-1. The `hardlight_wall` EMP row cannot see the switch, and the report books that as card tuning (T3).**
Seed by seed (5 seeds, Barrier Trooper ×3 and Pulse Trooper ×3 held; EMP Saboteur + Pulse Trooper ×n attacking):

| | Score (bp) | Walls switched off | Pulses | Glances | Ticks |
|---|---|---|---|---|---|
| Switch on, every seed | 5893 | 3 | 1 | 72 | 1012-1013 |
| Switch off, every seed | 5893 | - | 1 | 78 | 1030-1036 |

The switch does land: 6 fewer glances, and the fight ends about 20 ticks sooner. But the Saboteur pulses once (its
cycle is 8 s and it walks in first, at 520 ahead of its shooters at 480), and the score only counts who is left at the
end. The same units are left, so on equals off to the basis point on every seed. The row can only register the switch
if it flips the outcome, so "41.1%, the same with the switch off" says nothing about the card. The plain control
(straight lasers, equal gold) reads 80.0%, so the EMP attacker is worse than no EMP in this setup.

Fix (tools only):
1. Judge the switch on what it does. For example: the damage the attacking shooters deal to the units behind the
   walls while the walls are off, against the same ticks with the switch off. Or: the glances a pulse removes, as a
   share of the glances in its window.
2. Give the Saboteur a fair chance to pulse more than once. Start it behind its shooters (or let the row play until
   its second pulse), as a player would send it.
3. In `judged`, report a row whose kind fired (`fired > 0`) but whose score equals its off score as "no signal" (a
   tool read), not as a card fail, so the next such row cannot be booked to T3.

Then read the row again and let T3 judge the card on that number.

## Nits

1. `dive_bait` strafe passes at exactly its bar (5 of 10 cycles, 50.0%) on 10 cycles. Say in the report that it is a
   10-cycle read on the line.
2. The G4 profile spans every visible card of the group, supports included, and r is sensitive to that. Profiles over
   fighters only give pulse_trooper / ion_ranger 0.910 instead of 0.949, and 16 pairs at or above 0.92 instead of 13.
   The tool's choice follows `static.ts` and is fine. Name it in the report, since X3's G4 list depends on it.

## Not checked

- The other scenario rows (fuse, heal tags, death blast, volley, pulse, charge, decoy): I reran only the dive and
  hardlight rows. The test suite covers the rest.
- No release-size run, by brief.

## Round 6 follow-up: PASS (d3-gates 6428e236b36a092adadd7a5c1d0fcec19d81a1ac)

Checked 2027-01-02. S2-1 is answered. The EMP row now compares the damage the attackers deal to the held side inside
the switch's windows with the same ticks of the same seed with only `hardlightOffMs` removed. I reran it on my own
block (seeds 101-120, content `760f5fa6`): +28.4% (544,000 against 423,600, 60 windows). I got the same with the
Saboteur starting at 440 or at 520. The row passes for the right reason. A full `drop3Scenarios` run on `--signatures
3` marks exactly one row "no signal": `splash_stagger` into a charge (0 against 0, with 23 staggers). That fits the
builder's reading: the charger dies before a stagger can cost it a swing. `pulse_window` now counts 65 hits on
marked troops.

Two notes, neither blocking:
1. This lane does not vary with the seed: every seed from 101 to 120 gives the same +28% (the held lanes have no
   randomness here). The row is one deterministic read, so five seeds or twenty add nothing. Say so in the note.
2. A "no signal" row becomes `skipped` in the gate (`static.ts`). "Fired but the same with it off" also describes a
   kind that is broken, and a skipped row does not fail the gate. Add one check before release: a G2 row that is
   still "no signal" fails (or at least is listed), as lesson 19 does for a kind that never fires.
