## Item 61 P4 round 2 (5364c6f2): PASS

Reviewer: cloud REV-I61-p4, round 2, 2026-12-28. Branch `origin/item61-p4` at `5364c6f2` (code `5aee1e01`), compared with round 1's head `b8e5a2a0` and, where it matters, with the pre-P4 base `99bd7008`. All three were built and served with `vite preview` (head 8601, round 1 8602, base 8603). Shots: Playwright at 844x390 (touch, deviceScaleFactor 2), 1280x720 and 667x375, in the gallery states `army-first-open`, `army` (returning), `army-warn` and `army-fort-locked`, with the dev toolbar hidden as in `gallery.mjs`.

## Summary

All three round 1 FIX items are fixed, and the Auto-fill nit is taken. The builder chose the review's fallback for finding 1: slot names are off the band on phones again, as before item 61, so the band is 35 px shorter than in round 1 and the pool's first row is back where the base had it. The selection popover names a tapped slot card ("Bonker: Info, Remove"), so nothing is lost. The advisor now reads "Only 3 troops" in full on desktop, and the locked Fort slot fits its border on both phones; at 667x375 it keeps the padlock and "🏆 400", and a tap says both routes. The diff is small (CSS, one line of logic, tests and docs), every gate is green, and nothing in the core loop got slower. Two small nits below; neither blocks.

## Round 1 items

| # | Item | Status |
|---|---|---|
| 1 | FIX: phone pool's first row cut at the fold | **Fixed.** Band (`.army-slots`) at 844x390: 130 px in round 1, 95 px now; at 667x375: 110 → 75 (82 in `army-warn`). `army`: first pool tile bottom 321 inside the pool's 330 (round 1: 356). `army-warn`: names and levels of the first row are visible again (round 1: only the art). No slot name can wrap or clip on phones (none show). See nit A for the progress bars in Stone Age states. |
| 2 | FIX: advisor cut to "Only..." on desktop | **Fixed.** "Average level 6.0" now takes two lines at caption size, and the advisor text wraps (line clamp 2). At 1280x720, 844x390 and 667x375 `.army-issue__text` is not clipped ("Only 3 troops"). |
| 3 | FIX: locked Fort text over its border on phones | **Fixed.** The "Fort" label goes on phones; the routes sit inside the slot at 844x390 ("War Path Bronze 4 or 🏆 400") and at 667x375 (padlock and "🏆 400"; a tap shows "War Path Bronze 4 or 400 trophies"). Desktop is unchanged and inside. |
| 4 | Nit: far age jumps | Left for the orchestrator or owner, as the review allowed. Unchanged. |
| 5 | Nit: SkinOptions `data-tile` | Request sent: `docs/requests/item61-p4-skin-options-tile.md`. Correct, since the file is not P4's. |
| 6 | Nit: Auto-fill acting on ages out of view | **Taken.** Auto-fill shows only while the age on screen has a fillable slot (Stone Age in `army-warn`: shown; step to Bronze Age: hidden; step back: shown). A tap still runs the shared auto-fill over every age, see nit B. |
| 7 | Nit: `flow2.mjs` clicks `army-legend` | The orchestrator's script; not changed, correctly. |

## Targets (chrome controls, `tests/e2e/controls.ts`, dev toolbar hidden)

| State | 844x390 round 1 → round 2 | 1280x720 round 1 → round 2 | 667x375 round 2 | Target |
|---|---|---|---|---|
| Army header | 6 → 6 | 6 → 6 | 6 | 6 to 8 |
| Army header with Auto-fill (`army-warn`) | 7 → 7 | 7 → 7 | 7 | 6 to 8 |
| Army first open (`army-first-open`) | 5 → 5 | 5 → 5 | 5 | 5 (the tabs) |
| Army returning (`army`) | 12 → 12 | 12 → 12 | 12 | ≤ 14 |
| Army returning with advice (`army-warn`) | 14 → 14 | 14 → 14 | 14 | ≤ 14 |
| Card detail, Album | not changed by this diff; `simple-army` and `controls` specs green | | | ≤ 4 / 6 |

Core-loop walk at 844x390 (touch), round 1 and round 2 side by side: next age 1 tap, previous age 1 tap, deck switch 1 tap, slot swap 2 taps (slot, then pool card; Undo appears), Album 1 tap from the Album row, card info 2 taps. Identical counts, no page errors. The header controls stay at least 44 px on phones; nit C covers the advisor's sizes, which this round did not make worse.

## Gates

- `npm run typecheck`, `npm run lint`: clean.
- `npx vitest run src/ui src/app tests/integrity`: 171 files passed, 1 skipped; 1,927 tests passed, 2 skipped.
- e2e (`tests/e2e/playwright.local.config.ts`, `--project=chromium --workers=1`, `E2E_BASE_URL` at the head preview): simple-army, army, album, album-jump-engines, showcase, forts, flows, boot, onboarding and controls: **65 passed** (round 1's 61 plus the 4 new checks). This container's Playwright looks for a headless shell that is not installed, so I ran the same config through a scratch wrapper that only sets `executablePath: /opt/pw-browsers/chromium`. WebKit not run here; CI covers it.
- Scope: only P4 files (`warplan.css`, `WarPlanScreen.tsx`, its tests, `simple-army.spec.ts`), plus `docs/decisions.md`, `docs/ui-plan.md` (P4's block), the request and the report. No rules, saves, sim or strings changed.

## New findings

### FIX

None.

### Nits

A. **In Stone Age states the first pool row still loses its copy bars at the fold.** In `army-warn` and `army-first-open` at 844x390 the first row's tile ends at 369 against the pool's 330: art, level and name are visible, but the copy-progress bars and the second line of two-word names ("Hunting Wolves", "Mammoth Matriarch") are below the fold (at 667x375: 356 against 315). The pre-P4 base is the same (371 against 330), so this is not a regression, and a scroll shows them. The new e2e check only measures `army/mid` (Bronze Age, powers without copy bars), where the row fits. If the owner wants the bars above the fold on phones, that is a later layout task (for example one-line pool names on phones), not a blocker here.

B. **Auto-fill's toast can count slots in other ages.** The button now shows only for the age on screen, but `autoFill()` still fills every reached age and the toast counts all of them ("Filled 7 slots" while 5 land on screen). Harmless, since the arrows' counts point there, but the toast could say only what it filled here, or name the other ages.

C. **The advisor's hit sizes, unchanged from round 1.** On desktop the advisor chip is 80x42 (was 80x36) and its "+1" button 18x36; on phones the "+1" is 16x44. Desktop is a mouse target, but the plan asks for 44 px on every control; a 44 px minimum on desktop and a wider "+1" hit would settle it.

## Images for the owner

- `docs/reviews/item61-p4/r2-army-phone.png`: Army at 844x390, round 1 above, round 2 below. The pool's first row has its names and levels back.
- `docs/reviews/item61-p4/r2-advisor-desktop.png`: the advisor on desktop, "Only..." in round 1, "Only 3 troops" now.
- Also: `docs/reviews/item61-p4/r2-army-667.png` (the small phone: no broken names, the Fort slot inside its border).
