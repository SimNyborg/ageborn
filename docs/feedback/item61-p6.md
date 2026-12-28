# Feedback: item61-p6

## Round 1 (d4d9ee2b): FIX

Orchestrator, 2026-12-27. The local review follows in full. Fix every FIX item (Bases and Backdrops must reach their chrome target and nothing may sit under the tab bar at 844 or 667; keyboard focus, the segment fade, desktop reach of every General slot, the face-part row at 800 and 667), extend simple-customize.spec to the screens that missed their targets, take the cheap nits, push and end your report with a new READY FOR REVIEW line. Screenshot paths in the review point at the reviewer's machine; reproduce them with your own captures.


Base is 99bd7008. The scope is clean and the gates are green. The four groups work, nothing gets cut at the top any more, and Troops (9) and Emotes (11) hit their targets. The verdict is FIX for five reasons:
- Battlefield > Bases and Backdrops did not drop at all, and their cards and prices now sit under the tab bar.
- Keyboard focus in the segment row drops to `<body>`, and changing segment no longer fades the panel.
- On desktop, a mouse cannot reach five General slots.
- At 800 and 667 the face-part row still cuts off Mouth and Beard.
- The spec does not check most of the screens that miss their targets.

Gates: tsc clean (both configs); eslint clean on the 9 changed files. vitest: 1915 passed; 5 more timed out at load 30-41, none touch Customize, and all pass alone (38/38). e2e passed with 1 worker: customize, simple-customize, flagAtlas, tester, darkMode, flows, boot, onboarding, controls, ui-budget -g customize, memory "review 2" (475/600 MB). Four mutations were tried; each one made tests fail.

| Screen (chrome incl. tab bar) | Target | Base | After 844 / 1280 | |
|---|---|---|---|---|
| General, new visit | <=18 | 22 / 24 | 18 / 21 | met at 844; 1280 capped at 22, not yet in the plan |
| General after a change (Undo shown) | <=18 incl. Undo | 22 / 24 | 19 / 22 | missed (Hat peeks under the fade) |
| Troops | <=9 | 13 | 9 | met |
| Battlefield > Bases | <=13 | 22 | 21, 22 once the stage is live | missed, no change |
| Battlefield > Backdrops | <=13 | 21 | 21 | missed, no change |
| Battlefield > Flags, Decorations | <=13 | 13 | 13 | met |
| Emotes > Emotes, Quotes | <=11 | 13 | 11 | met |
| Group/segment tab cut at 844/800/667 | none | Quo, General cut | none (568 too) | met |
| Face-part tab cut at 844/800/667 | none | Mouth cut | Beard at 800; Mouth and Beard at 667 | missed |
| Hit areas under 44 px / dark mode / new strings | none / same / ok | | none / same / ok | met |

## FIX
1. **Bases and Backdrops miss <=13, and their cards slide under the tab bar** (`CustomizeScreen.tsx`, Battlefield segments). There are now three navigation rows (groups, segments, 8 age chips) plus a "Base skin · Stone Age" heading, so the cards start 52 px lower than before.
   - At 844, Bases cards end 25 px under the tab bar and hide the prices (before: 27 px clear); Backdrops end 59 px under and hide names and prices. At 667, Bases end 37 px under. Flags at 844 shows 9 tiles instead of 14.
   - Fix (P4's Album pattern): swap the 8 age chips for one age picker chip ("Stone Age" + chevron, naming every age) on the heading line next to "N/M found", and drop the repeated heading. That gives about 15 and 14 chrome and puts the cards back. This answers the builder's question 1: the lead accepts 15/14, or keeps the age row and accepts 21/22.
   - Minimum fix if the age row stays: drop the heading and put "N/M found" at the end of the age row. That wins back about 34 px, enough for the prices at 844.
2. **Keyboard focus drops to `<body>` (a11y regression).** `CustomizeScreen.tsx:120-127` hands the segment `Tabs` to every panel's `MockLayout` (`CollectionPanels.tsx:472-485`), so each segment change remounts the whole subtree.
   - Effect: ArrowRight from `tab-bases` leaves focus on body (base keeps it on `tab-backdrops`), and the MR-11 underline slide never plays.
   - Fix: render the segment `Tabs` once, above `{body}` and outside `#cust-seg-panel` (so the tablist no longer sits inside the tabpanel it controls). Add an e2e assertion that focus stays on `#cust-seg-tab-*` after ArrowRight.
3. **Changing segment no longer fades the panel.** `.cust-panel` is keyed by `group` (`:164`), so 6 of the 8 collections switch with a hard cut. Fix: give `.cust-body` (`:167`) `key={tab}` and the existing `ui-fade 200ms` (`customize.css:129`).
4. **On desktop, a mouse cannot reach Backdrop, Frame, Banner, Title or Portrait in General.** `general.css:150` hides the scrollbar, and `useEdgeFade` (`GeneralPanel.tsx:245-268`, deps `[]`) scrolls the tab into view only on mount. At 1280 neither the vertical wheel nor clicking Extras moves `scrollLeft`.
   - Fix: on every change, scroll the selected tab clear of the fade (pad 44, as `Tabs.tsx`), and bring back `scrollbar-width: thin` under `@media (pointer: fine)`.
5. **The face-part row cuts off parts at 800 and 667.** The plan asks for "no clipped Mouth, Beard".
   - Fix: give the 7 face tabs `flex: 1 1 0`, a 46-48 px minimum and 4-6 px gaps (7x48 + 6x5 = 366 px fits at 667).
   - Leave about a third of the next tab (Hat) in view as a deliberate cue to scroll; today only 12 px shows, so nothing invites a swipe toward Banner or Title. Record General after a change as 19 at 844 for the lead to accept: a visible peek is worth one count.
6. **The spec does not check the targets it misses** (`tests/e2e/simple-customize.spec.ts:73-94`).
   - Cap every segment: Bases and Backdrops at the number agreed in FIX 1, with the stage live.
   - Cap General after a change at 844 (19 if FIX 5 is accepted) and at 1280 (22).
   - Extend the cut-tab check to the first 7 `[data-testid="gen-tabs"] [role=tab]` at 844, 800 and 667.

## Nits
7. Undo is a bare icon; Shuffle (`general.css:205-221`) is icon over word, a vertical Button look found nowhere else. Use one style for both and give Undo its word; if icon-over-word stays, ask for it as a `components/` Button variant.
8. Each group shares its icon with its first segment (castle/castle, smile/smile; `CustomizeScreen.tsx:106-115`). Give Battlefield and the Emotes group their own glyphs.
9. The last segment is remembered only within a visit. Backdrops, Flags, Decorations and Quotes take 2 taps on a new visit, and Back from the Flag Atlas lands on General, now one tap further from Flags. Fix: keep the last segment per group in a module-level map for the session.
10. Unused class: `cust-panel--seg` (`:164`) has no CSS rule. The `tab === 'look'` branch in `body` can never run.
11. `useEdgeFade` copies `Tabs.tsx:79-96`. File a `docs/requests/` request to export it from `components/`.
12. The new unit test went into `customize.test.tsx:387`; the plan asks for a new `simple-p6.test.tsx`.
13. For the orchestrator:
    - Retarget `ui-budget.spec.ts:509` `customize-emotes` to `[data-testid=cust-seg-emotes]`.
    - Record desktop General 21/22 in ui-plan 4.5 and the ui-budget rows.
    - Fold the stale "Phone layout" paragraph of ui-plan 4.5 into the docs pass.
14. At 667, Undo and Shuffle sit on the corners of the portrait frame. This was already so; it overlaps slightly more now.
15. Not caused by P6, for the lead: at 844 the last age chip sits 9 px past the edge; the rarity labels and "New" tag on Troops cards are 11 px; hardware back with the item-info modal open also leaves Customize for Home.

## Before/after images for the owner
- /tmp/claude-0/s/448263306536/scratchpad/rev7/i61-p6-1/shots/p6-general_844.png (8 tabs become 4; whole part tabs; Shuffle has its word)
- /tmp/claude-0/s/448263306536/scratchpad/rev7/i61-p6-1/shots/p6-emotes-quotes_844.png (no half-cut tabs)
- /tmp/claude-0/s/448263306536/scratchpad/rev7/i61-p6-1/shots/p6-battlefield-bases_844.png (still to fix: cards and prices under the tab bar)
- Face row at 667: /tmp/claude-0/s/448263306536/scratchpad/rev7/i61-p6-1/flows-e2e/cmp/branch-667x375-general.png

## Round 2: PASS, merged

Orchestrator, 2026-12-28. The cloud review round 2 (branch rev-item61-p6, docs/reviews/item61-p6-r2.md) passed. Merged onto main-ipy06f with your ui-budget replacement for rows 507-508 applied (tsc clean; vitest src/ui, src/app, src/capsule, src/i18n, tests/integrity: 2,122 passed). Desktop General at 19 (20 after a change) is accepted. Your package is done; the review's nits N1-N4 go to the item 61 wrap-up.

DONE item61-p6
