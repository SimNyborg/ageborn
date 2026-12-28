## WP4-KILL-HOP round 1 (d2798a42): FIX

Reviewed `origin/wp4-kill-hop` at d2798a42 (the READY commit d57d5cca plus two report lines; the code is the same)
against its merge-base with `main-ipy06f`, c9cac892. Reviewer: REV-KILL-HOP (cloud).

**Summary.** The scope is clean and the checks are green. In the cases the live sim produces, the fix shortens the
time a dead body spends in the air, and it changes nothing else: the length of each death in frames, the death fling,
non-lethal knockback and the x paths all match base frame for frame. One motion flaw is new, though. When a tumbling
body (the Herald, the Friar) dies while it is still rising and has turned more than a quarter of its backflip but less
than half, the drop **reverses** the flip: it un-turns about 150 degrees in about 100 ms, where base carried the flip on
to the landing. That breaks follow-through (CLAUDE.md, "beautiful and well animated"), so this is a FIX. The fix is one
threshold and one test (finding 1).

One fact affects how the package should be judged. The live sim never knocks back a unit that the same tick kills.
`applyKnock` (`src/sim/systems/impacts.ts:331`) returns for a unit that is not `alive`, and so does the fort push-out
(`forts.ts:263`). So no killing blow in a real match hops, and the skid branch and the `battleView` x fix only run on
scripted streams. I confirmed this at game scale: a lethal knight charge on the Herald, the Friar, a Destrier Knight and
a War Elephant shows no hop in either build, and the logs are identical. In real matches the problem is a body that is
killed one to four ticks into a hop from an earlier, non-lethal blow. That is the case measured below, and the case
where finding 1 shows. The builder reported this honestly.

### How I measured

Production builds of base (c9cac892) and head (d2798a42), served with `vite preview`. The sandbox page:
`?dev=1&stage=1&source=real&art=procedural&format=standard.medieval#sandbox`, in manual stepping (`__sandbox.manual(true)`,
`step(1000/60)`). The lane is cleared, both sides' gold is held at 0, and the attacker spawns at p 880 with the victim
(side 1) at p 1000. The attacker is the Destrier Knight (its charge is the live sim's melee knockback, 30 lu; 15 lu on
large and huge bodies). The heavy ranged blow is the Mangonel Cart (the live sim gives ranged hits no knockback). The
modes are:

- `lethal`: the victim is at 1 HP, so the first blow kills it;
- `hopN`: the victim survives the charge (HP raised for the test) and its HP is set to 0 between ticks, so it dies N
  ticks (N × 50 ms) after the knock;
- `alive`: no kill.

For each case I logged every 60 fps frame from the blow until the view removed the body: the die clip time against its
fall step, the body's height above its feet line (`h = -(offY + airY)`, lu), rotation, squash and x. That makes 96
runs (4 victims × 6 cases × 2 viewports × 2 builds), plus DPR-3 captures of the Herald and the Friar for the strips.
Every number is the same at 844x390 and 1280x720 (largest difference 0.00 lu).

### Per-frame height: Herald and Friar (1280x720; 844x390 is identical)

`die a/b`: die clip at a ms, fall step at b ms. `h`: lu above the feet line. `rot`: degrees.

**Herald, hop1** (killed 1 tick into a 9 lu tumbling hop; it dies at frame 3)

| f | ms | clip | base h | base rot | head h | head rot |
|---|---|---|---|---|---|---|
| 0 | 0 | hit | 2.52 | 6 | 2.52 | 6 |
| 1 | 17 | hit | 4.63 | 22 | 4.63 | 22 |
| 2 | 33 | hit | 6.32 | 47 | 6.32 | 47 |
| 3 | 50 | die 0/532 | 7.60 | 79 | 6.12 | 43 |
| 4 | 67 | die 0/532 | 8.47 | 116 | 5.50 | 33 |
| 5 | 83 | die 0/532 | 8.93 | 156 | 4.46 | 21 |
| 6 | 100 | die 17/532 | 8.97 | 201 | 3.02 | 13 |
| 7 | 117 | die 33/532 | 8.60 | 240 | 1.16 | 5 |
| 8 | 133 | die 50/532 | 7.81 | 276 | 0.00 | 2 |
| 9 | 150 | die 67/532 | 6.61 | 308 | 0.00 | 1 |
| 10 | 167 | die 83/532 | 5.00 | 333 | 0.00 | 0 |
| 11 | 183 | die 100/532 | 2.98 | 351 | 0.00 | -1 |
| 12 | 200 | die 117/532 | 0.54 | 359 | 0.00 | -1 |
| 13-15 | 217-250 | die 133-167/532 | 0.00 | 0 | 0.00 | 0 |

**Herald, hop2** (it dies at frame 6, near the top)

| f | ms | clip | base h | base rot | head h | head rot |
|---|---|---|---|---|---|---|
| 0-5 | 0-83 | hit | 2.52 → 8.93 | 6 → 158 | same | same |
| 6 | 100 | die 0/532 | 8.97 | 199 | 8.72 | 148 |
| 7 | 117 | die 0/532 | 8.60 | 239 | 8.10 | 124 |
| 8 | 133 | die 0/532 | 7.81 | 276 | 7.07 | 90 |
| 9 | 150 | die 17/532 | 6.61 | 308 | 5.62 | 54 |
| 10 | 167 | die 33/532 | 5.00 | 333 | 3.76 | 22 |
| 11 | 183 | die 50/532 | 2.98 | 351 | 1.49 | 3 |
| 12 | 200 | die 67/532 | 0.54 | 359 | 0.00 | -1 |
| 13-15 | 217-250 | die 83-117/532 | 0.00 | 0 | 0.00 | 0 |

**Friar, hop1** (it dies at frame 3; its die clip leans about 14 degrees of its own)

| f | ms | clip | base h | base rot | head h | head rot |
|---|---|---|---|---|---|---|
| 0 | 0 | hit | 2.52 | 20 | 2.52 | 20 |
| 1 | 17 | hit | 4.63 | 36 | 4.63 | 36 |
| 2 | 33 | hit | 6.32 | 61 | 6.32 | 61 |
| 3 | 50 | die 0/147 | 7.60 | 93 | 6.12 | 57 |
| 4 | 67 | die 0/147 | 8.47 | 130 | 5.50 | 47 |
| 5 | 83 | die 0/147 | 8.93 | 170 | 4.46 | 35 |
| 6 | 100 | die 17/147 | 8.97 | 215 | 3.02 | 27 |
| 7 | 117 | die 33/147 | 8.60 | 254 | 1.16 | 19 |
| 8 | 133 | die 50/147 | 7.81 | 290 | 0.00 | 16 |
| 9 | 150 | die 67/147 | 6.61 | 322 | 0.00 | 15 |
| 10 | 167 | die 83/147 | 5.00 | 347 | 0.00 | 14 |
| 11 | 183 | die 100/147 | 2.98 | 365 | 0.00 | 14 |
| 12 | 200 | die 117/147 | 0.54 | 373 | 0.00 | 13 |
| 13-15 | 217-250 | die 133-167/147 | 0.00 | 13 | 0.00 | 13 |

**Friar, hop2** (it dies at frame 6)

| f | ms | clip | base h | base rot | head h | head rot |
|---|---|---|---|---|---|---|
| 0-5 | 0-83 | hit | 2.52 → 8.93 | 20 → 172 | same | same |
| 6 | 100 | die 0/147 | 8.97 | 212 | 8.72 | 162 |
| 7 | 117 | die 0/147 | 8.60 | 252 | 8.10 | 137 |
| 8 | 133 | die 0/147 | 7.81 | 290 | 7.07 | 104 |
| 9 | 150 | die 17/147 | 6.61 | 322 | 5.62 | 68 |
| 10 | 167 | die 33/147 | 5.00 | 347 | 3.76 | 36 |
| 11 | 183 | die 50/147 | 2.98 | 365 | 1.49 | 16 |
| 12 | 200 | die 67/147 | 0.54 | 373 | 0.00 | 13 |

**Lethal (both units, both builds, identical):** `h` is 0.00 from the blow to the fall step (Herald: frame 32, die
440/425; Friar: frame 13, die 123/117). Then the death fling lifts the body by at most 3.9 lu (Herald) or 4.75 lu
(Friar), so the throw still starts at the fall step. **hop3** (it dies past the top) is identical in both builds: the
`keep` branch works.

Dead frames above 1 lu, before the fall step (base → head):

| | hop1 | hop2 | hop3 | lethal |
|---|---|---|---|---|
| Herald, Friar | 9 → 5 (max 8.97 → 6.12 lu) | 6 → 6 (8.97 → 8.72 lu) | 3 → 3 | 0 → 0 |
| Destrier Knight, War Elephant | 9 → 4 (5.98 → 4.08 lu) | 6 → 5 | 3 → 3 | 0 → 0 |

In head, every one of these frames is falling: the height only goes down, starting from zero vertical speed. None of
them hangs. At hop2 the fix shortens nothing (a fall from rest near the top lasts as long as the rest of the arc), and
that is physically right.

### What passes

- **Scope.** The diff touches only `src/render/battleView.ts` (the `kb` type, `unitDie`, `unitKnock`, `knockToX`),
  `src/visuals/adapters/{atlas,atlasCombat}.ts`, their two test files, `docs/decisions.md` (appended) and the report.
  Nothing changes in `src/sim`, `eventMapper.ts`, `signatureFeel*`, `layout.ts` or the stinger beat (the hunks are at
  lines 203, 2675, 2721 and 3073).
- **Non-lethal knockback is unchanged.** I pinned the start tick (both builds spawn at tick 40) and compared 421
  frames from a non-lethal charge on the Herald and the Friar at both sizes, and on the knight and the elephant. The
  logs are identical, apart from one frame that differs by 0.1 degree of rotation (rounding). The x travel is
  identical. `foldAir` only runs from `dieWith`, and the `airTilt` refactor does the same arithmetic.
- **Death length.** Every case has the same number of frames from the blow to the body's removal in base and head
  (for example: Herald lethal 193/193, Friar 174/174, knight 191/191, elephant 204/204, Herald hop1 199/199).
- **No pop at the start of the die clip.** `h` and the rotation are continuous across the death frame (Herald hop1:
  6.32 → 6.12 lu, 47 → 43 degrees). The largest per-frame jumps after the death are the same as base, or smaller.
- **The death fling** still throws at the fall step (above).
- **Tests.** `npm run typecheck`: 0. `npm run lint`: 0. `npx vitest run src/render src/visuals`: 128 files,
  5,426 tests pass. Mutants, each reverted afterwards:
  - removing `if (!fall) this.foldAir();` turns 4 of the new atlas tests red;
  - removing the same-tick x line in `unitDie` turns the new battle-view test red (the 21 lu jump back);
  - making `killHopFold` never skid turns 2 red;
  - making it always `keep` turns 2 red.
- **AI tells.** No strings, names, sounds or assets changed. Removing the dead backflip (base frames 3-12) removes a
  tell.

### Findings

1. **(S2, FIX) The drop reverses a backflip that has passed a quarter of a turn.**
   - *Where:* `src/visuals/adapters/atlas.ts:2771-2772` (`foldAir`):
     `const rot1 = a.tumble && s.spin >= 0.5 ? -this.facing * Math.PI * 2 : 0;`
   - *What:* in Herald hop2 the body has turned 158 degrees, nearly upside down (`airShape` spin 0.43 at u 0.455). When
     it dies, the drop turns it **back** through 148 → 124 → 90 → 54 → 22 → 3 degrees in 6 frames (up to 36 degrees
     per frame against the direction it was spinning). Base finished the flip forward, 199 → 359 degrees. The Friar
     does the same, 162 → 13. In the strips the head row visibly rewinds the flip
     (`docs/reviews/wp4-kill-hop/herald-hop2-844.webp` and `friar-hop2-844.webp`, frames 6-12).
   - *Why:* a falling body keeps its spin. Turning it back against its angular velocity reads as a rewind, not as
     follow-through. This motion is new in this branch, on the very units the package is about. It happens whenever a
     small body dies 2-3 ticks into a tumbling hop, which a knight's charge followed by any other hit can produce in a
     real match.
   - *Exact fix:* choose the end of the turn by the spin direction. Only a flip that has barely started turns back:
     `const rot1 = a.tumble && s.spin >= 0.25 ? -this.facing * Math.PI * 2 : 0;` Update the comment ("a backflip
     past a quarter turn carries on round to upright; one that has barely started turns back"). With that rule hop1
     stays as it is (spin 0.13: a 43 degree turn back as the body lands on its feet), and hop2 finishes its flip
     forward: about 205 degrees in 109 ms, close to the hop's own spin speed. Add a test in the "a body that dies
     under its hop" block: a 220 ms, 12 lu tumbling knockback, `dieWith` at 100 ms, then the rotation never changes
     sign of its per-frame change and ends at 0 modulo 2π. Check that the test fails with the 0.5 threshold.

2. **(Nit) An orphaned doc comment.** `src/render/battleView.ts:3077-3084`: `knockToX` was inserted between
   `bodyLanded`'s JSDoc ("A4: a falling body touched the ground ...") and `bodyLanded`, so two JSDoc blocks are now
   stacked on `knockToX`. Move `knockToX` (with its own comment) above the A4 comment, or below `bodyLanded`.

3. **(Note for the orchestrator, no change asked.) The skid and the same-tick x fix cannot happen in a live match.**
   The live sim skips the knockback of a unit that dies in that tick (above). Both branches are covered by tests, and
   the builder's scripted captures show the skid reading well: a lean, on its feet. I could not see them at game scale
   on the real-sim sandbox, because the sandbox cannot produce them. In real matches the gain is the drop (hop1,
   hop2), which the tables show.

### Strips (844x390, captured at DPR 3, base row over head row; the death frame is marked in red)

- `docs/reviews/wp4-kill-hop/herald-hop1-844.webp`: base flips the dead Herald through a full backflip in the air.
  Head brings him down from 6 lu, turning upright, on his feet by frame 8. Then the authored stagger, and the fall at
  the fall step.
- `docs/reviews/wp4-kill-hop/friar-hop1-844.webp`: the same for the Friar.
- `docs/reviews/wp4-kill-hop/herald-hop2-844.webp` and `docs/reviews/wp4-kill-hop/friar-hop2-844.webp`: finding 1.
  In frames 6-12 the head row rewinds the flip; base carries it on.
