## Item 61 P3A round 2 (db2111d2): PASS

Reviewer: REV-I61-p3a (cloud), 2026-12-28. Branch `origin/item61-p3a` at `db2111d2` (code `a5427352`), reviewed against
round 1 (`ca20279d`); the merge of `main-ipy06f` was not re-reviewed. Branch head and `ca20279d` built and served with
`vite preview`; counts measured with `tests/e2e/controls.ts` through the item 61 `gallery.mjs` and `flow.mjs`.

### Summary

The FIX is done and tested: the two training VS screens show no level on either side and are back to their text
counts, every other AI VS keeps its tier and level plate. The new desktop Profile glance is read-only content in one quiet
panel (the favourite card and results by AI tier), shows only from 1000x600 up, adds no chrome (4 at every size) and
leaves the phone page unscrolled. The history panel now runs the column. All gates are green. Three small nits remain,
none blocking.

### Round 1 items

| Item | Status |
|---|---|
| FIX 1: training VS gained a level line | **Fixed.** `g-vs-grogg` 10 / 10 (baseline 10 / 10, round 1 11 / 11); `r-16-vs-match2` (onboarding flow, phone) 9 (baseline 12). Other AI VS unchanged: `g-vs-general` 11 / 11, `g-vs-warden` 12 / 12, `g-vs-daily` 14 / 14, `g-vs-commander` 10 / 10, `g-vs-player` 10 / 10. `simple-vs.test.tsx` asserts no `vs-ai-level` on matches 1 and 2 and the plate on general, commander, warm-up, Warden, Daily and Echo; it bites (forcing the plate back fails it). Only matches 1 and 2 exist in `mode: 'tutorial'`, so the `tutorial` guard is exact. ui-plan 4.8, the VsScreen header and decisions say so. |
| Nit 2: bare desktop column | **Taken.** See the glance below. |
| Nit 3: short empty history box | **Taken.** History panel spans the column (68 to 708 px at 1280x720, also for the two-match new player). |
| Nit 4: literal durations | **Mostly taken.** The three row/frame transitions use `var(--ui-dur-small-out)`; the new glance adds a literal `300ms` (new nit 2). |
| Nit 5: "Lv" beside "Level" on the Daily | Left for the words pass, as agreed. |
| Nit 6: back with a panel open; robot icon plus AI chip on tier rows | Pre-existing, unchanged; the second now also shows on the desktop main view (new nit 3). |

### The Profile glance

Captured for a returning (`mid`) and a new player at 1280x720, 1000x600, 844x390 and 667x375. Chrome is 4 / 4 everywhere
(Back, flag, Edit, More stats); tiles 12 on desktop (the glance adds the favourite card, which opens card detail as it
does in More stats), 5 on phone. No page scroll at any size, no element under 44 px, nothing clipped in the glance, key
figures or history (the profile and match names at 667x375 are as in round 1). The panel uses the screen's surface,
rim and radius tokens and sits cleanly between the key figures and More stats; the test ids stay on the More stats copy
only, so tests are unambiguous. Below 600 px high or 1000 px wide it is hidden, so phones are exactly as in round 1.

### New findings

No FIX.

1. Nit: in the tier rows the bars end at different x (627, 620, 613 px at 1280x720) because the W/L figure has no fixed
   width. It was in More stats before; on the main desktop view it reads as misaligned. A fixed or grid column for
   `.prof-tier__wl` lines them up.
2. Nit: `.prof-glance` enters with `animation: ui-enter 300ms var(--ui-ease-out)`; `var(--ui-dur-medium)` is the same
   300 ms and carries the reduced-motion value.
3. Nit (pre-existing nit 6, now more visible): the robot icon and the AI chip repeat on all six tier rows of the glance.
   One of the two would do.

### Gates

| Check | Result |
|---|---|
| `npm run typecheck` | green |
| `npm run lint` | green |
| `npx vitest run src/ui src/app tests/integrity` | 173 files passed, 1 skipped (1934 tests passed, 2 skipped) |
| Mutation: the training guard removed in `VsScreen.tsx` | `simple-vs.test.tsx` fails 1 test (bites) |
| e2e `simple-vs`, `simple-profile`, `modes`, `flows`, `boot`, `controls` (local config, chromium, 1 worker, against the branch preview) | 43 passed |

The e2e run needed the pre-installed Chromium as `executablePath` (the pinned Playwright looks for headless shell 1194);
done through a scratch config, not committed.

### Images for the owner

- `docs/reviews/item61-p3a/vs-training-before-after-844x390.png`: training match 1 VS, round 1 (top, "Level 1" under
  Old Grogg) and now (bottom).
- `docs/reviews/item61-p3a/profile-desktop-before-after-1280x720.png`: Profile on desktop, round 1 (top, bare column)
  and now (bottom, the glance).
