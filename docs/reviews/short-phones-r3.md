## SHORT-PHONES round 3 (cacc6ace, work at 4140abca): PASS

Reviewer: REV-SHORT-PHONES (cloud). Scope: only what changed since round 2 (`968f2ec4`). I checked it against my round 2
verdict (`short-phones-r2.md`) and the rulings in `docs/feedback/short-phones.md` on main-ipy06f: round 2's text floor
and round 3's clip exception. The merge-base is now `a7cbcc1e`.

### Summary

Round 2's only blocker is settled the way the ruling asked. `ui-budget.spec.ts` skips the text floor for one element,
`.army-pool .army-cell--long .ui-card__name`, and only at ≥ 10.5 px. It skips the clip check only for that element when
it shows an ellipsis, overflows sideways only, and its card's accessible label holds the full name.
`short-phones.spec.ts` asserts the 10.5 px floor and pins the three ellipsized names at all four sizes. Each of the five
mutations below turns a test red. Nits 2 and 3 are done, and the report's corrected claims check out. All gates are
green in Chromium. **WebKit was not run** (this container has Chromium only).

### Gates (Chromium, worktree at `cacc6ace`)

- `tsc -p tsconfig.json` 0, `tsc -p tsconfig.node.json` 0 (main's `tools/` errors from round 2 are gone).
- `eslint` on `src/ui/screens/{warplan,collection,customize}`, `tests/e2e/ui-budget.spec.ts` and
  `tests/e2e/short-phones.spec.ts`: 0.
- `vitest run src/ui src/app tests/integrity`: 182 files passed (1 skipped); 2062 tests passed (2 skipped).
- Playwright `short-phones` + `overlap` + `ui-budget`, in full: **425 passed, 0 failed** (8.5 min). This matches the
  report.

### 1-2. The exceptions are narrow (mutations, each its own build, `ui-budget` + `short-phones` Army tests)

| Mutation | Result |
|---|---|
| M1: unstepped pool names at 10.56 px, stepped names at 10.4 px | 29 failed. `ui-budget`: `text: 10.56px "Sabertooth" at div.army-cell > …` (unstepped, no `--long`) and `text: 10.4px "Mammoth Matriarch" at div.army-cell.army-cell--long > …`. `short-phones`: "no stepped-down name under 10.5 px" at every size (8) |
| M2: a stepped name cut top to bottom (`height: 9px`) | 12 failed. `clip: "Mammoth Matriarch" 86x12 in 78x9`; the vertical cut voids the exception |
| M3: the card's accessible label without the full name (`c.name.slice(0, 4)` in `CardTile`'s aria) | 9 failed. `clip: "Mammoth Matriarch" 86x12 in 78x12` on `army-selected`, `army-slot` and `army-fort-locked` |
| M4: a fourth name ends in an ellipsis (`letter-spacing: 0.02em` on stepped names) | 4 failed: "no other pool name ends in an ellipsis" (`army/maxed`, all four sizes) |

Reading the code, both skips test `el.matches('.army-pool .army-cell--long .ui-card__name')` first. The text skip also
needs `px >= 10.5`. The clip skip also needs `text-overflow: ellipsis`, `scrollHeight <= clientHeight + 1` and the label
containing the trimmed text. Nothing else in the budget changed. As the round 3 ruling allows, the three-name pin lives
in `short-phones.spec.ts` (Chromium only, with a comment saying why), not in `ui-budget`.

### 3. Nits

- Nit 2: the layout effect now depends on `poolKey` (age, available and locked ids). It observes the UI root for
  resizes, re-marks once fonts are in, returns early above 480 px, and keeps the result as state so a re-rendered cell
  keeps `army-cell--long`. Checked live: tapping Mammoth Matriarch (`army-selected`'s prepare step) leaves the cell
  `army-cell is-selected army-cell--long` at 10.56 px, at 844x340 and 844x390. The CSS comment now says "measured by a
  layout effect in WarPlanScreen". Done.
- Nit 3: the `warplan.css` comment, the report and the decisions entry now name the single-group cost (5 cards instead
  of 6 at 800x360). Done.

### 4. Report claims

True as stated. 425 passed and 0 failed in full, as I reproduced. The round 2 misreport is owned and corrected.
`army/maxed` is added to the guard. The tightest Chromium margin is 7 px (`army/mid`, `army-first/new` at 844x390), as I
measured. The three ellipsized names (Mammoth Matriarch, Overclock Engineer, Warhammer Sergeant) are the ones I measured
in round 2 across all 391 names.

### 5. Merges

`d234a8eb` and `ebdee8eb` each conflicted only in `docs/decisions.md`. Against a fresh `git merge-tree` of their parents,
the only differences are the conflict markers. Neither merge deletes a line from either parent's `decisions.md`, so both
sides are kept. `82ffbfdb` is identical to an automatic merge.

Trial merge with `origin/main-ipy06f` (now `7a9f5265`, which is past `11c7c76d`; the same holds for `11c7c76d`): one
conflict, in `docs/decisions.md` (both sides append), and nothing in code. It is an append-both resolution.

### Screens

I reused the round 1 and 2 scripts on production builds of `a7cbcc1e` (merge-base) and `cacc6ace`. On Army's troop rows
at 844x340, 800x360, 667x375 and 844x390, the first row clears the pool's edge by 7 to 32.9 px, the same as round 2, and
only "Mammoth Matriarch" ends in an ellipsis in these saves. Army at 1280x720 is identical to the merge-base. Customize
margins are as in round 1.

In the element-geometry diff at 844x390 and 1280x720, the only changes are the announced ones: the skin tiles, and at
844x390 Army's pool cards (the copies bar over the frame, with the gem hidden under it). The rest is motion or timing,
on screens this branch does not touch (its code diff is five files under `src/ui/screens/{warplan,collection,customize}`
and two specs):

- Home's flock and road shine, and the Decorations slot's pulse (the screenshots look the same);
- the random general, random quests and lazily loaded album art;
- the Result screen caught at another step of its reveal (recap vs moment).

### Images

No new images this round: nothing visible changed since round 2's `r2-army-*.webp` sheets.
