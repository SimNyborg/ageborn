# Cloud report: WP4-KILL-HOP (no more hanging in the air on a killing blow)

Branch `wp4-kill-hop`, from `main-ipy06f` at daea4ebe. View only: no sim, content, golden, save or hash change.

## What I did

1. **The atlas view folds a hop when its body dies** (`src/visuals/adapters/atlas.ts`: `dieWith` calls the new
   `foldAir`; `src/visuals/adapters/atlasCombat.ts`: `killHopFold`, `killHopDrop`, `KILL_HOP_SKID_LU`). What the arc
   becomes depends on where it is when the death arrives:
   - not yet off the ground (under 0.5 lu): a **skid** along the blow. The knockback's lean stays, but there is no
     lift, no backflip, no take-off stretch and no landing squash. The die clip plays from the ground, and its own fall
     step (with the death throw from it, the earlier death-fling fix) carries the fall;
   - still rising: it **stops rising and drops** from where it is with the arc's own gravity (from rest, landing after
     `ms * sqrt(h / (4 lift))`), turning back upright (or on round, if a backflip is past a quarter turn; round 1 fix) by the touch-down,
     with the landing squash;
   - past the top: it is already falling with that gravity, so it **carries on unchanged**.
   Live hops, leaps and pounces are unchanged. A flyer's crash keeps its own path (no fold).
2. **The battle view takes a body killed in its knockback's own tick at the knockback's x** (`src/render/battleView.ts`:
   `unitDie`, `knockToX`, `kb.toX`). A dead unit is compacted out of the sim at the end of its tick, so `syncUnits`
   never moved it to its new x. The eased jump then drew the corpse a whole knockback behind where it stood: 21-29 lu
   back toward its killer in one frame (it overlapped the attacker), then a slide back to where it had stood. I found
   this in the per-frame log while measuring the hop. It is the same path the brief gives me, so I fixed it.
3. Tests: `src/visuals/test/atlasCombat.test.ts` (new block "a body that dies under its hop": the fold modes and
   the drop curve; a killing knockback never lifts the body, has no turn, stretch or squash, and keeps its lean; a body
   killed while rising never goes higher and lands upright after the computed drop; past the top it matches a live hop
   frame by frame; Reduce motion; the shipped Herald and Friar stay on the ground until their fall step). The Friar's
   sheet joins the pinned sheets. `src/render/test/combatView.test.ts` (new block: the corpse only moves along the blow
   and lands 30 lu plus the death slide away; the view still gets the arc and the death). All four atlas tests fail
   without `foldAir`, and the battle view test failed with a 21 lu jump back before the fix.
4. `docs/decisions.md`: one appended entry.

## Decisions where the brief left a choice

- **Cap and fold rather than folding the hop into the death throw.** Folding it into the throw would mean jumping the
  die clip to its fall step, which cuts the authored stagger (the Herald's reel, the Friar's sit) and moves the KO
  stars. The death throw already starts at the fall step, so a body that stays on the ground through the stagger and
  is then thrown reads as one motion: shoved back on its feet, reeling, then over.
- **The fold covers every arc kind**, not only knockbacks: a pounce killed in mid-air would hang upright in the same
  way. Live arcs of every kind are unchanged.
- **The skid keeps the knockback's lean** (14, 9 or 5 degrees by mass, easing out over the 220 ms), so the blow still
  reads without the hop.
- No skid dust: I looked at it at game scale, and the knockback's own hit burst and the death's landing dust already
  frame the motion. A dust trail would need a mapper rule (not my file).

## An important finding about reach in the live sim

The live sim never knocks back a unit that the same tick kills: `applyKnock` (`src/sim/systems/impacts.ts`) skips a
unit that is not `alive` (HP 0), and knockbacks are applied after all damage. So the "hop and death in one tick" case
comes from scripted event streams (the sigfx scenes, which the review strips were most likely made on). In the live sim
the case is a death a few ticks into a hop from an earlier blow. I checked five real-sim scenes for 60 s each
(`r.shove`, `r.charge`, `r.chariot`, `r.knight`, `r.stagger`): two such deaths (a Bonker knocked at tick 66 and killed at
tick 70, a Hoplite at 63 and 70), both past the top of the hop and almost landed (0.7 lu and 0 lu left). The drop and
keep cases cover that, and the skid and the x fix keep scripted streams, replays of them and any later sim change safe.
The visible effect in live matches is therefore smaller than the review suggested.

## What I measured

A local-only sigfx scene (not committed): a Footman strikes the Herald, Friar, Footman or Longbowman (Medieval
backdrop) with a 40 lu knockback (and a 15 lu one), killing it in the same tick (`k`: kill tier, `m`: medium tier,
`s`: 15 lu), killing it two ticks into the hop (`late`), or not killing it (`a`). A Playwright script logged every
60 fps frame for 75 frames: the die clip's time and fall step, the view's lift (`airY`), the rotation and the drawn x.
"Upright and lifted" counts frames where the die clip is before its fall step and the body is more than 1 lu up.
Identical numbers at 844x390 and 1280x720.

| Case | Before: upright and lifted | Before: max lift, max turn | After: upright and lifted | After: max lift, max turn |
|---|---|---|---|---|
| Herald k / m / s | 12 frames (200 ms) | 12 lu, 365 degrees (backflip); s: 6 lu, 26 degrees | 0 | 0 lu, 26-28 degrees (lean) |
| Friar k / m / s | 12 frames (200 ms) | the same | 0 | the same |
| Footman, Longbowman k / m | 12 frames (200 ms) | 12 lu, 362-365 degrees | (fold is generic) | |
| Herald, Friar late (killed 117 ms in, past the top) | 6 frames | 12 lu | 6 frames, falling | 11.6 lu at death, falling with the arc's gravity; the half-done flip turns back upright |
| Herald, Friar a (alive) | | 12 lu | | logs byte-identical before and after |

Drawn x on a same-tick kill (Herald, 1280, before): 640, 611, 630, 643 ... 664, a jump back toward the killer and
then forward. After (the new `combatView` test, a 30 lu knockback): the body moves only along the blow, at most 9.4 lu
in a frame (the first, where the jump's ease-out and the death slide add up), and lies 30 lu plus the death slide
from where it stood. The after rows of the strips below show the same.

Sim timing, goldens, hashes: untouched (no file under `src/sim`, `src/content`, `src/core`).

## Checks

- `npm run typecheck`: 0. ESLint on the changed files: 0.
- `npx vitest run src/visuals src/render tests/integrity`: 155 files, 5639 passed, 1 skipped.
- Full `npx vitest run`: 619 files passed (1 skipped), 11936 tests passed, 3 skipped. `npm run build`: passes.
- AI-tells pass (Part 8): no strings, names, sounds or assets changed; the motion change removes a tell (a corpse
  floating upright and backflipping before it falls) and adds no generic effect.

## Screenshots

- `docs/reports/cloud-wp4-kill-hop/herald-kill-844-before-after.jpg`: before (top) and after (bottom), every second
  frame from the blow, cropped on the Herald at 844x390. Before: a backflip in the air, overlapping the Footman. After:
  shoved back on its feet with a lean, then its reel and fall.
- `docs/reports/cloud-wp4-kill-hop/friar-kill-844-before-after.jpg`: the same for the Friar.
- `docs/reports/cloud-wp4-kill-hop/friar-kill-1280-game-scale.jpg`: game scale at 1280x720, the Friar down next to
  the Footman, 500 ms after the blow.

## Not done, and questions

- No change to the hit-stop that holds the die clip on its first frame for about 100 ms after a killing blow (the
  director's freeze; not my path). With the fold, the body stands on the ground during it.
- Question: the live sim cannot produce the same-tick case. If the review strips came from a scripted scene, the
  orchestrator may want to re-judge this item on a real-sim capture; both cases are now handled either way.

## Round 1 (FIX, reviewed d2798a42)

1. **The drop no longer rewinds a backflip past a quarter turn.** `foldAir` now carries a tumble on round to upright
   from `spin >= 0.25` (was 0.5), so a body that dies 2-3 ticks into its hop keeps turning the way it spun. A flip that
   has barely started (under a quarter turn, the review's hop1: 79 degrees) still turns back as the body lands on its
   feet. New test in "a body that dies under its hop": a 220 ms, 12 lu tumbling knockback, `dieWith` at 100 ms; every
   frame's rotation change (modulo a whole turn) is zero or along the spin, and it ends at 0 modulo 2 pi. With the old
   0.5 threshold the test fails (a frame turns back by 0.064 rad); with 0.25 it passes.
2. **Nit:** `knockToX` now sits with its own comment above the A4 comment of `bodyLanded`.
3. **Note:** the live sim skips knockback for a unit killed in the same tick (`impacts.ts` `applyKnock` checks
   `alive`, and `forts.ts` likewise), so the skid branch and the battle view's x fix run only on scripted streams. Their
   tests stay.

Hop2 per frame, 844x390 (1280x720 gave the same numbers in round 0), the scratch sigfx scene `kh.late.*` (a 40 lu
tumbling knockback; the victim dies 2 ticks later, at frame 6, near the top and still rising). `h`: lu above the feet
line; `rot`: degrees. Base is main-ipy06f at daea4ebe, head is this push.

| f | ms | clip (Herald) | base h | base rot | head h | head rot |
|---|---|---|---|---|---|---|
| 0-5 | 0-85 | hit | 3.36 → 11.90 | 6 → 156 | same | same |
| 6 | 102 | die 0/532 | 11.96 | 196 | 11.63 | 168 |
| 7 | 119 | die 0/532 | 11.46 | 236 | 10.80 | 201 |
| 8 | 136 | die 0/532 | 10.41 | 274 | 9.42 | 244 |
| 9 | 153 | die 17/532 | 8.82 | 315 | 7.49 | 299 |
| 10 | 170 | die 33/532 | 6.67 | 344 | 5.01 | 341 |
| 11 | 187 | die 50/532 | 3.97 | 361 | 1.98 | 365 |
| 12 | 204 | die 67/532 | 0.72 | 367 | 0.00 | 367 (7) |
| 13-17 | 221-289 | die 83-150/532 | 0.00 | 5 → -1 | 0.00 | 5 → -1 |

The Friar gives the same heights and rotations frame for frame (the arc does not depend on the sheet); only his die
clip differs (fall step at 147 ms, so his own fall follows the touch-down at once). Head now turns forward on every
frame (156, 168, 201, 244, 299, 341, 365, 367) and lands one frame sooner than base, as a fall from rest near the top
does; it never rises above where it died. Strips, base row over head row, every frame from the blow:
`docs/reports/cloud-wp4-kill-hop/herald-hop2-844-base-over-head.jpg` and `friar-hop2-844-base-over-head.jpg`.

READY FOR REVIEW 55f9cfcd
