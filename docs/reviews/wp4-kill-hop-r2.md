## WP4-KILL-HOP round 2 (c6787a94): PASS

I reviewed `origin/wp4-kill-hop` at c6787a94 against my round 1 findings (`docs/reviews/wp4-kill-hop-r1.md`). Its
merge-base with `main-ipy06f` is fd6c1ace. That base has the same `src`, `public` and `package.json` as round 1's base,
c9cac892, so I compared against the same base build. Since round 1, the branch changes four code files: the threshold
and its comment in `atlas.ts`, a comment in `atlasCombat.ts`, the JSDoc move in `battleView.ts` and one new test. Every
other change comes in from `main-ipy06f` and is docs only.

**Summary.** All three round 1 items are done. The drop no longer turns a backflip against its spin. Nothing else
moved: in every case I could measure in both builds, the number of frames to the body's removal is the same, and so
are the fling, non-lethal knockback and lethal blows. All the gates are green. I have one nit, which does not block.

### Round 1 items

1. **The spin threshold (fixed).** `atlas.ts:2771-2772` now reads `s.spin >= 0.25`, and the comment matches.
   - I captured hop2 again in production builds of base and head, the same way as round 1. On the real-sim sandbox,
     a Destrier Knight's charge knocks the victim, its HP is set to 0 two ticks later, and every 60 fps frame is
     logged from the blow until the body is removed. This time both builds spawn at tick 40, so the runs line up frame
     for frame.
   - At death the Herald and the Friar have turned 184 degrees. The head then carries the flip on to upright in 6
     frames. **Every frame turns with the spin** (per-frame steps from the death: +12.7, +32.6, +43.6, +44.8, +38.9,
     +24.5, +4.1 degrees). The numbers are the same at 844x390 and 1280x720, and the Friar's match the Herald's to
     0.1 degree.
   - The new test (`atlasCombat.test.ts`, "a backflip past a quarter turn ... never turns back against its spin")
     passes. With the threshold set back to 0.5 it **fails**, and it is the only test that fails (1 of 63).
2. **The orphaned JSDoc (fixed).** `knockToX` keeps its own comment, and the A4 comment is back on `bodyLanded`
   (`battleView.ts:3077-3090`).
3. **The live sim skips same-tick knockback (noted).** The report's section "An important finding about reach in the
   live sim" says so and cites `applyKnock`.

### Per-frame rotation, hop2 (1280x720; 844x390 is identical)

`die a/b`: die clip at a ms, fall step at b ms. `h`: lu above the feet line. `rot`: degrees. `step`: the head's change
from the frame before. The Herald is shown; the Friar differs by at most 0.4 degrees, with its own clip (fall step at
147 ms).

| f | ms | clip | base h | base rot | head h | head rot | head step |
|---|---|---|---|---|---|---|---|
| 0 | 0 | hit | 2.52 | 19.3 | 2.52 | 19.3 | |
| 1 | 17 | hit | 4.63 | 35.7 | 4.63 | 35.7 | +16.4 |
| 2 | 33 | hit | 6.32 | 60.8 | 6.32 | 60.8 | +25.1 |
| 3 | 50 | hit | 7.60 | 97.4 | 7.60 | 97.4 | +36.6 |
| 4 | 67 | hit | 8.47 | 133.3 | 8.47 | 133.3 | +35.9 |
| 5 | 83 | hit | 8.93 | 171.5 | 8.93 | 171.5 | +38.2 |
| 6 | 100 | die 0/532 | 8.97 | 212.3 | 8.72 | 184.2 | +12.7 |
| 7 | 117 | die 0/532 | 8.60 | 252.4 | 8.10 | 216.8 | +32.6 |
| 8 | 133 | die 0/532 | 7.81 | 289.8 | 7.07 | 260.4 | +43.6 |
| 9 | 150 | die 17/532 | 6.61 | 321.4 | 5.62 | 305.2 | +44.8 |
| 10 | 167 | die 33/532 | 5.00 | 346.9 | 3.76 | 344.1 | +38.9 |
| 11 | 183 | die 50/532 | 2.98 | 364.6 | 1.49 | 368.6 | +24.5 |
| 12 | 200 | die 67/532 | 0.54 | 372.5 | 0.00 | 372.7 (12.7) | +4.1 |
| 13-15 | 217-250 | die 83-117/532 | 0.00 | 12.8-13.3 | 0.00 | 12.8-13.3 | +0.1 to +0.3 |

In round 1 the head row ran 148 → 124 → 90 → 54 → 22 → 3 degrees against the spin. It now runs with the spin, as base
does, and lands one frame earlier. Strips (DPR 3, base row over head row, the death frame in red):
`docs/reviews/wp4-kill-hop/herald-hop2-844-r2.webp` and `docs/reviews/wp4-kill-hop/friar-hop2-844-r2.webp`.

### Nothing else changed

I ran 60 cases in both builds: the Herald, the Friar and the War Elephant, each in five modes (`lethal`, `hop1`, `hop2`,
`hop3`, `alive`) at both sizes.

- **Frames to the body's removal**, base and head: the same in every case. Herald 193, 199, 202, 205; Friar 174, 177,
  180, 183; War Elephant 204, 206, 209, 212 (lethal, hop1, hop2, hop3).
- **Non-lethal knockback (`alive`):** all 421 logged frames are identical for all three units at both sizes.
- **Lethal blows and the death fling:** the logs are identical. The throw still starts at the fall step.
- **hop3 (the keep branch):** identical, apart from 0.1 degree of rounding on single frames.
- **hop1:** the same as in round 1. At death the spin is 0.13, under a quarter turn, so the drop turns back about 43
  degrees as the body lands on its feet, which round 1 accepted.
- **One small mismatch, not caused by this branch:** the War Elephant's hop2 shows up to 1.24 lu of x difference and
  one squash value before its death frame. That is the sim's own x (`syncUnits`) differing between the two runs, before
  any view code of this branch runs. The x fix only acts when the knockback and the death share a tick, which these
  runs never have.
- **What I could not repeat:** the knight-on-knight case. With the pinned start tick the victim knight charges first,
  so no knock lands in either build. Round 1 measured that case, and it was identical apart from the fold.

### Gates

- `npm run typecheck`: 0.
- `npm run lint`: 0.
- `npx vitest run src/render src/visuals`: 128 files, 5,427 tests pass (round 1 plus the new one).
- Production builds of base and head both pass.

### Nit (no change needed for this package)

- **N1. The spin slows for one frame at the death frame.** The drop eases its turn in from rest (`killHopDrop`:
  `turn = smoothstep(w)`). So on the death frame the flip slows from +38 to +13 degrees a frame, then speeds back up to
  +45. At game speed this one frame falls under the hit flash and the hitstop, and I did not see it in the strips. If
  the throw is tuned again later, start the turn at the arc's own spin speed (a Hermite ease with that start speed) in
  place of easing it in from rest.
