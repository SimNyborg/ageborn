SHIP (R8 CODE delta, main-ipy06f 545b4ed7)

## R8 CODE delta review: 7f458d2e..545b4ed7 (`src` and `tests`)

The four commits do what they claim, and nothing in them holds R8. Players see smaller changes than before: the
battle cannot stop on a story fault, the card stills sit clear of their rows, and the army badge and the power arrow
have more room. One limit: I cannot run WebKit here, so the Safari margin at 568x320 is confirmed only by the
geometry and by Chromium (see 3).

### Checks

- **Gates on 545b4ed7.** `npm run typecheck` (both configs): pass. `npm run lint`: pass. `npm run build`: pass.
  `src/app/test/matchStory.test.ts`: 25 passed (including the three new fault cases).
- **Targeted e2e.** `hud.spec.ts -g "new framing|army"` in Chromium against this build: 13 of 13 passed, including
  568x320 and the new step-by-step nudge check. No full e2e run, as asked.

### 1. GuardedStory (finding 1): fixed

- `GuardedStory` (`src/app/matchStory.ts`) wraps `update` and `finish` in `try/catch`. On the first fault it drops the
  source and reports once through `onFault`. After that, `update` does nothing and `finish` returns null.
- Both callers go through it. In `battle.ts` the tick listener and the end listener call it, and `onFault` writes
  `storyFault` to the event log. `metaUi.ts` takes `finish(...) ?? null` before it builds the Result, and includes
  `story` only when there is one. So a fault now means a Result without a ledger: the battle goes on and the reward
  stands.
- The tests cover a fault while recording and while finishing (no second try), and a clean recorder that passes
  straight through. My earlier probe (a recorder that throws at tick 201) would now run to the end.
- Left as it was, by choice: `session.ts:868` still runs the other tick listeners with no guard, as it has since
  R6/R7. That is optional hardening, not needed for R8.

### 2. The card stage's still portrait: good

The still is measured in `?dev=1#screens/card-<id>/mid/fill` with `is-live` removed, so the still shows:

| Card | 844x390 still / box | 1280x720 still / box | Still to copies label |
|---|---|---|---|
| Mammoth Matriarch (troop) | 195x157 / 195x157 | 320x320 / 320x320 | 9 px / 36 px |
| Rock Thrower (turret) | 195x157 / 195x157 | 320x320 / 320x320 | 9 px / 36 px |
| Rockslide (power) | 148x119 / 195x157 | 243x243 / 320x320 | no copies row |
| Palisade (fort) | 195x157 / 195x157 | 320x320 / 320x320 | no copies row |

- `bottom: max(18%, 58px)` with `max-height: calc(100% - 62px)` keeps the box above the Lv and copies row.
  `grid-template: minmax(0,1fr)/minmax(0,1fr)` makes the picture take the box's size, and it is not stretched (see
  `r8-code-delta/card-stills-844.webp`).
- The first forced upgrade (`FirstUpgrade.tsx`, the same `.cd-stage__figure`) fills its box exactly: 188x188 at 844x390
  and 255x255 at 1280x720. Nothing runs into "Lv 1" (`r8-code-delta/first-upgrade-844.webp`).
- The new `overlap.spec.ts` case sweeps the still's whole strike loop at four sizes. It is a good guard.

### 3. The army counter and the power arrow: good

- The nudge keyframes are now straight up (`translate: 0 -4px`, then `0 1px`), the way the arrow points.
- At 639 px and narrower, frame v2's army badge sits 5 px higher (`bottom: calc(100% + 59px)`). At 568x320 it reads
  "Army 4/60" clear above both powers and their arrows (`r8-code-delta/army-568.webp`).
- `hud.spec` now also measures `corner()` at every keyframe of the nudge, not wherever the animation happens to be.
  That removes the timing dependence behind the earlier flake.
- Not verified here: WebKit's own rounding. The 5 px added is larger than the overlap the CI message implied, but
  only the WebKit e2e run can confirm it.

### 4. Test fixes: good

- `overlap.spec.ts` skips the notch sizes outside Chromium (`test.skip(size.notch !== undefined && browserName !==
  'chromium', ...)`), so WebKit no longer calls `newCDPSession`.
- The `hud.spec.ts` army message now prints both boxes, which will make any future failure readable.

### Findings

None that block, and none to fix soon.

- **nit:** `session.ts:868` is still unguarded for the older trackers (see 1). It is worth the same `try/catch` when
  that file is next touched.
