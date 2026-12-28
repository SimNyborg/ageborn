## Item 61 P6 round 2 (7a240da1): PASS

Reviewer REV-I61-p6, 2026-12-28. Scope: `git diff d4d9ee2b..origin/item61-p6` (code 7e6c7673, 5fec0572, 0416c669; report 7a240da1). Every round 1 FIX is resolved and verified in the browser with my own script (independent of the builder's spec), and every target is met. Equipping stays one tap, no control in view is under 44 px, and the gates are green. What remains is nits plus one change the orchestrator has to apply to `ui-budget.spec.ts` before merging (below).

Gates: `npm run typecheck` clean, `npm run lint` clean, `npx vitest run src/ui src/app tests/integrity` 172 files / 1924 tests passed (2 skipped). e2e (local config, Chromium, 1 worker, against `vite preview` of the branch head): simple-customize, customize, flagAtlas, darkMode, tester, flows, boot, controls: **52 passed**. `ui-budget -g customize`: 14 passed, 4 failed, all on the removed `.ui-tabs--age` strip in Backdrops (see O1).

## Round 1 items

| # | Item | Status | Evidence |
|---|---|---|---|
| FIX 1 | Bases/Backdrops chrome, cards under the tab bar | **Resolved** | The 8 age chips are replaced by one age chip that opens a sheet. Chrome is 15 for Bases (stage live, damage toggle counted) and 14 for Backdrops at 844, 800, 667 and 1280. The first card row ends above the tab bar at 844x390, 800x360 and 667x375; prices and names show whole (`after-bases_844.png`). Flags shows 5 whole tiles plus the next row peeking (it was cut in round 1). |
| FIX 2 | Focus drops to body | **Resolved** | ArrowRight x4, Home, End, ArrowLeft from `tab-bases`: focus stays on `cust-seg-tab-*` at every step, with and without reduced motion. The row is one DOM node (count 1) and no longer sits inside `#cust-seg-panel`. Tab leaves the row into the panel. |
| FIX 3 | Segment change does not fade | **Resolved** | `#cust-seg-panel` and `.cust-panel` run `ui-fade` 0.2 s, and 0.15 s under `prefers-reduced-motion: reduce` (the existing token and keyframes). |
| FIX 4 | Desktop mouse reach of General slots | **Resolved** | At 1280x720 a vertical wheel over the strip moves `scrollLeft` 0 to 400, `scrollbar-width` is `thin`, and repeated clicks on the strip's right edge step Top > Extras > Backdrop > Frame > Banner > Title > Portrait: all 15 slots reachable (`after-general-desk-reach_1280.png`). |
| FIX 5 | Face row cuts Mouth/Beard at 800/667 | **Resolved** | Face to Beard show 100 % at 844 (58 px each), 800 (54 px) and 667 (46 px) (`after-general_667.png`). Hat peeks 44-45 % at 844 and 800 but 0 % at 667 (nit N1). |
| FIX 6 | Spec misses its targets | **Resolved** | The spec caps Bases/Backdrops (15, stage live) and General after a change (19/22), checks the first seven part tabs at 844/800/667, the first card row against the tab bar, focus and fade after ArrowRight, and the age sheet. |
| 7 | Undo/Shuffle style | Resolved | Both are `Button secondary s`, icon over word; Undo 52 px wide (46 px under 700 px). A shared variant is requested in `docs/requests/i61-p6-edgefade.md`. |
| 8 | Group icons repeat segment icons | Resolved | New Battlefield (hill/sky/pennant) and Emotes-group glyphs; same stroke and palette as the neighbours. |
| 9 | Last segment only per visit | Resolved | Module map `lastSegment` for the session; a segment with NEW items still wins. |
| 10 | Unused class, dead branch | Resolved | |
| 11 | `useEdgeFade` duplicates `Tabs` | Resolved (request filed) | `docs/requests/i61-p6-edgefade.md`. |
| 12 | Unit tests in their own file | Resolved | `src/ui/screens/test/simple-p6.test.tsx`. |
| 13 | Orchestrator notes | Open, for the orchestrator | See O1 and O2. |
| 14 | Undo/Shuffle on the portrait at 667 | Resolved | Both sit clear of the frame at 667 (screenshot checked). |
| 15 | Notes for the lead | Unchanged | Not P6. The age strip overflow is gone with the strip. |

## Targets (re-measured with `tests/e2e/controls.ts`, real flow incl. tab bar)

| Screen | Target | 844x390 | 800x360 | 667x375 | 1280x720 |
|---|---|---|---|---|---|
| General, new visit | <=18 (desk 22) | 18 | 18 | 18 | 19 |
| General after a change | 19 (desk 22) | 19 | 19 | 19 | 20 |
| Troops | <=9 | 9 | 9 | 9 | 9 |
| Battlefield > Bases (stage live) | 15 accepted | 15 | 15 | 15 | 15 |
| Battlefield > Backdrops | 15 accepted | 14 | 14 | 14 | 14 |
| Battlefield > Flags, Decorations | <=13 | 13 | 13 | 13 | 13 |
| Emotes > Emotes, Quotes | <=11 | 11 | 11 | 11 | 11 |
| Group/segment tab cut | none | none | none | none | none |
| Face parts cut (first 7) | none | none | none | none | none |
| First card row under tab bar | none | none | none | none | none |
| Visible controls under 44 px (outside tiles) | none | none | none | none | none |
| Equip an owned item | 1 tap | yes (Flags: one tap on "Sun over Hills" equips it, no dialog; General: one tap on a part) | | | |

## New findings

No FIX.

For the orchestrator (files P6 may not edit; to apply when merging):
- O1. `tests/e2e/ui-budget.spec.ts` rows 507-508 still target `.ui-tabs--age` in Backdrops, which no longer exists, so 4 cases fail (I reproduced this). Apply the builder's replacement from the report (`strip: '[data-testid="cust-seg-battlefield"]'`). Without it, the item 55 check fails on main.
- O2. Record desktop General as 19, and 20 after a change, in the ui-budget rows and ui-plan 4.5. Add the DESIGN A9 Customize row text the report proposes.

Nits:
- N1. At 667 nothing of Hat shows (0 %), so the face row gives no cue that it scrolls. At 844 and 800 the peek (about 25 px) sits mostly under the 32 px fade. A slightly narrower clamp at 667, or a shorter fade, would leave a visible sliver.
- N2. `CustomizeScreen.tsx` writes the module map `lastSegment` during render (`if (GROUP_SEGMENTS[group] && lastSegment[group] !== tab) lastSegment[group] = tab`). It is harmless and idempotent, but a side effect in render. Move it into `setTab` or an effect.
- N3. The segment row is portalled into a screen-owned node that each `MockLayout` moves with `appendChild`. It works and is tested, but it is DOM handling outside Preact. If a future panel does not use `MockLayout`, the row silently disappears. A comment on `MockLayout`, or a test that every segment panel hosts the row, would guard it.
- N4. Backdrops labels its chip ("Scene"), Bases does not. This is defensible (the segment tab says Bases), but the two lines read differently side by side.
- N5. Pre-existing, not P6: at 844 the Quotes preview's lower two bubbles are cut by the tab bar (the same at 99bd700).

## Images for the owner

- Before/after Battlefield > Bases at 844x390: `docs/reviews/item61-p6/before-bases_844.png` (8 age buttons and a heading) and `docs/reviews/item61-p6/after-bases_844.png` (one age chip, cards and prices clear of the tab bar).
- Also: `docs/reviews/item61-p6/after-general_667.png` (all seven face parts whole at 667) and `docs/reviews/item61-p6/after-general-desk-reach_1280.png` (desktop: Backdrop reached with the mouse; half size).
