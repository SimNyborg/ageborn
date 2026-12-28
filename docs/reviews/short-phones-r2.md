## SHORT-PHONES round 2 (968f2ec4): FIX

Reviewer: REV-SHORT-PHONES (cloud). Branch `short-phones` at `968f2ec4` (the orchestrator named `6a6b4c7e`; the branch has
since merged `origin/main-ipy06f` again at `35c58cb4` and re-stated READY at `968f2ec4`, so this reviews the head; the
code is the same `cbd28be9`). Diffed against its merge-base `682b53ef`. Checked against my round 1 FIX
(`short-phones-r1.md`) and the orchestrator's ruling in `docs/feedback/short-phones.md` on main-ipy06f.

### Summary

The Army work is what round 1 asked for, and it looks good. The copies bar now rides on the card frame's foot in
Army's pool on phones, with a dark rim, a green rim when an upgrade is ready, and the level and the ready arrow standing
on it. Every troop row I could find now clears the pool's edge by at least 7 px at 844x340, 800x360, 667x375 and
844x390 (it was cut by 14 to 83 px), and 1280x720 is untouched. Names keep one line. The step-down to 0.88x leaves
exactly the 3 ellipsized names the report gives (I re-measured all 391 card names). The guard now covers troop rows and
turns red when the overlay is removed. The skin tile nit and the doc fix are done.

It is FIX for one reason: **`ui-budget.spec.ts` is red in Chromium, 12 strict tests.** Its strict Army pages
(`army-maxed`, `army-selected`, `army-slot`, `army-fort-locked` at 844x390, 844x340 and 800x360) fail on the stepped-down
names at 10.56 px, under the budget's floor (11 px, or 12 px for text outside a `[data-tag]`). The same 28 Army budget
tests all pass on the merge-base. The report says "Army is not a strict page there, so nothing fails" and lists
`ui-budget` as passed; both are wrong (Army has been `strict: true` since before this branch's first merge). The fix is
small, but the call on the house floor is the orchestrator's (finding 1).

### How I checked

- Diff `682b53ef..968f2ec4`: `src/ui/screens/{collection/collection.css, customize/customize.css,
  customize/CustomizeScreen.tsx, warplan/warplan.css, warplan/WarPlanScreen.tsx}`, `tests/e2e/short-phones.spec.ts`,
  the report and four report images, and appends to `docs/decisions.md`. Nothing in `src/sim`, `src/ai`, `src/content`,
  `src/render`, `src/ui/hud`, `src/ui/screens/pause` or `src/i18n`. `WarPlanScreen.tsx` gains one layout effect that
  marks long names (`army-cell--long`); no logic or string change. Scope: ok.
- Production builds of the merge-base and the head, served side by side. The gallery's Army states (`army-first/new`,
  `army-warn/mid`, `army-fort-locked/mid`, `army/mid`, `army/maxed`, `army-fort/mid`) at 844x340, 800x360, 667x375,
  844x390 and 1280x720, settled (fonts ready, finite animations finished). I measured the first row, copies bar
  included, against the pool's own edge, plus name sizes, ellipses, bar height and whether the level pill overlaps
  the bar. The real game and every Customize screen were run again with round 1's capture script, with an element-geometry
  diff at 844x390 and 1280x720. Device scale 1, 2 and 3 give the same layout (checked at 844x340).
- All 391 card names, put one by one into a pool card at 844x340, 667x375 and 844x390 with the head's own rule:
  43 step down and 3 still ellipsize ("Mammoth Matriarch", "Overclock Engineer", "Warhammer Sergeant") at every size.
  This matches the report.
- **WebKit: not run.** This container has Chromium only (`/opt/pw-browsers`), and `playwright install` is not allowed.
  The orchestrator's CI WebKit run is the only WebKit evidence.

### Gates (Chromium)

- `npm run lint` 0. `npx vitest run src/ui src/app tests/integrity`: 182 files passed, 1 skipped; 2062 tests passed,
  2 skipped.
- `npm run typecheck` exits 2 with 4 errors, all in `tools/retarget{Probe,Reduel,Sides}.ts`. These files are not on this
  branch, and the merge-base gives the same 4 errors. They come from main-ipy06f (A2.7 retarget), not from this package,
  but the orchestrator should know main's typecheck is red.
- Playwright `short-phones` + `overlap` + `ui-budget`: **409 passed, 12 failed**. All 12 are `ui-budget` Army pages:
  `army-maxed`, `army-selected`, `army-slot`, `army-fort-locked`, each at 844x390, 844x340 and 800x360. Sample:
  `text: 10.56px "Sunball Thrower" at div.army-grid > div.army-cell.army-cell--long > button[cand-nova_thrower]…
  span.ui-card__name`. A second run of `ui-budget -g army` on the head gave the same 12 failed and 16 passed. On the
  merge-base the same 28 tests passed. `short-phones` (20) and `overlap` all pass.
- Mutation: I deleted the round 2 block of `warplan.css` (the bar overlay and the one-line names), rebuilt and reran
  `short-phones.spec.ts`. 8 failed and 12 passed: every troop-row case at every size, for example "Army's pool
  (army-first/new) at 844x340: the first row ends at 299.1, 6 px above 282 at the latest". The guard bites.

### Army troop rows: first-row margin to the pool's edge, base → head (px; negative = cut)

| State | 844x340 | 800x360 | 667x375 | 844x390 | 1280x720 | Ellipsized (head) | Verdict |
|---|---|---|---|---|---|---|---|
| `army-first/new` (troop row, bars) | -61 → 11.9 | -36.1 → 32.9 | -14.3 → 14.7 | -19 → 7.0 | 132.7 → 132.7 | none | ok |
| `army-warn/mid` (two-line names, bars) | -82.8 → 11.9 | -57.9 → 32.9 | -42.8 → 8.0 | -40.8 → 10.0 | 109.8 → 109.8 | Mammoth Matriarch | ok |
| `army-fort-locked/mid` | -82.8 → 11.9 | -57.9 → 32.9 | -36.1 → 14.7 | -40.8 → 10.0 | 109.8 → 109.8 | Mammoth Matriarch | ok |
| `army/maxed` (MAX bars, many long names) | -82.8 → 11.9 | -57.9 → 32.9 | -36.1 → 14.7 | -40.8 → 10.0 | 124.7 → 124.7 | none | ok |
| `army/mid` (Powers row) | -35 → 8.9 | -10.1 → 29.9 | 11.7 → 11.7 | 7.0 → 7.0 | 158.7 → 158.7 | none | ok |
| `army-fort/mid` (Forts) | -35 → 8.9 | -10.1 → 29.9 | 11.7 → 11.7 | 7.0 → 7.0 | 158.7 → 158.7 | none | ok |
| Customize, every group and segment; Album > Skins; real-game Army | as round 1 (e.g. Bases -10.4 → 20.1 at 844x340) | | | | unchanged | | ok |

In every head state on phones, the bar is 14 px tall and the level pill ends 2 px above it, so they do not overlap.
At 1280x720 names stay 13 px and two lines, the bar stays 16 px under the name, and the margins are identical: desktop
is untouched. At 844x390 the geometry diff changes only on the announced screens (Army pool cards, skin tiles). Other
differences are animation phase, the random general's name width, random quest bars and lazily mounted images.

Look and feel (`r2-army-warn-zoom-844x340.webp`): the bar reads as a plate on the art and the ready state is clear.
"Mammoth Matri…" is the only ellipsis in these saves. A row that mixes 12 px and 10.56 px names ("Sabertooth" beside
"Hunting Wolves") is visibly uneven, but that is the ruling's trade, not a defect.

### Findings

1. **`ui-budget` is red: the stepped-down names break the house text floor (blocking).**
   - Where: `src/ui/screens/warplan/warplan.css` (`.army-pool .army-cell--long .ui-card__name { font-size: calc(var(--ui-fs-caption) * 0.88) }`
     inside `@container ui-root (max-height: 480px)`) against `tests/e2e/ui-budget.spec.ts:289`
     (`px < 11 || (px < 12 && !tag)`), on the strict pages `army-maxed`, `army-selected`, `army-slot` and
     `army-fort-locked` at 844x390, 844x340 and 800x360.
   - Why: the orchestrator's ruling asks for about 0.88x, which is 10.56 px. The budget's rule is 12 px for text
     outside a tag and 11 px inside one. Both cannot hold. CI will fail on this branch as it stands. I also checked
     11 px: with -0.06em tracking it ellipsizes 4 names (adds "Greatsword Knight"), and with -0.045em it ellipsizes 10.
     Even so, an untagged name at 11 px is still under the 12 px floor. So no font size under 12 px gets past the
     budget without changing it, and putting `data-tag` on a name only to pass would misuse the tag.
   - Fix (once the orchestrator confirms the ruling stands): give `ui-budget.spec.ts` one narrow, documented exception.
     The text check skips an element that matches `.army-pool .army-cell--long .ui-card__name` when its size is
     ≥ 10.5 px, with a comment that names the ruling (feedback short-phones round 1) and the decisions line. No other
     text loosens: keep the 11/12 px rule for everything else, including unstepped pool names. Add a short assertion
     in `short-phones.spec.ts` that no stepped name renders under 10.5 px, so the exception cannot grow silently. Then
     rerun `ui-budget` in full. If the orchestrator would rather keep the floor, the only floor-proof answer is 12 px
     with an ellipsis (43 names cut), which the ruling ranked last. In that case the ruling should change, not the code.
   - Also correct the report: Army's budget pages are strict, and they failed until this is settled. Do not say
     `ui-budget` passed.

2. **The long-name layout effect runs after every render (nit).**
   - Where: `WarPlanScreen.tsx`, the new `useLayoutEffect` with no dependency list.
   - Why: on every WarPlan render (taps, drags, hints, the deck hint caret) it removes and re-adds classes on every
     pool cell. It reads `scrollWidth` for each (one forced layout per render). It also creates and disconnects a new
     `ResizeObserver` and a `document.fonts.ready` callback each time. That is harmless at today's pool sizes, but it is
     work on the drag path, and it also runs on desktop, where no CSS uses the class.
   - Fix: depend on what changes the names, for example the list of pool card ids and the age. Keep the
     `ResizeObserver` (a rotation) and the fonts promise. Optionally return early when the UI root is taller than 480 px.
   - The CSS comment above the round 2 block still says the class is "set in cell() from the name's length". Say it
     is measured in the layout effect.

3. **Doc detail (nit).** The decisions line says the side "Available · N" column costs "one class group fewer" per row
   at 844x340 and 800x360. It also costs a card in a single-group pool: `army/mid` and `army-fort/mid` show 5 cards
   instead of 6 at 800x360. One clause in the report covers it.

Not findings: `army-first/new` clears the 6 px margin at 844x390 by only 1 px (7.0 px). WebKit's taller metrics
could take a pixel or two there, so the CI WebKit run of `short-phones.spec.ts` is the thing to watch. The skin tile
nit is fixed: an owned tile's button now fills its tile (3 px border inset), and "Equipped" starts at the name's x at
every size. The round 1 doc fix is in `warplan.css` and `docs/decisions.md`.

### Images (each pair: upper = merge-base `682b53e`, lower = head `968f2ec`)

- `docs/reviews/short-phones/r2-army-844x340.webp`, `r2-army-800x360.webp`, `r2-army-667x375.webp`,
  `r2-army-844x390.webp`: Army with a troop row (`army-first/new`), two-line names (`army-warn/mid`), a maxed pool with
  stepped-down names (`army/maxed`) and the locked Fort (`army-fort-locked/mid`).
- `docs/reviews/short-phones/r2-army-warn-zoom-844x340.webp`: the bar over the frame's foot, the green ready state and
  the 10.56 px names, at 3x zoom.
