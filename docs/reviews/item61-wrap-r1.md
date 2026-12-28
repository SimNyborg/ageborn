## Item 61 wrap round 1 (7a1b8d61): PASS

Reviewer: REV-I61-WRAP (cloud), 2026-12-28. Branch `origin/item61-wrap` at 7a1b8d61 against its merge-base with
`origin/main-ipy06f`, 7aea4fe1 (the branch merged main at that commit, so the diff is the package alone). Brief: the
session prompt as summarised in `docs/reports/cloud-item61-wrap.md` (there is no `docs/briefs/item61-wrap.md`), plus
`docs/feedback/item61-wrap.md` on main-ipy06f.

The package does what it was asked. All four requests are done, every part-2 item is either done or left with a reason
that holds, the 47 deleted keys have no reader left, `ui.quest.queueInfo` is kept (now "How quests arrive"), and the
DESIGN and ui-plan text matches the code. Every gate is green. No change reaches P1's area, the sim, AI, rules, economy
or save. What is left are four small nits (two owner-note wordings, one visual repeat, one pre-existing cut-off the
report already names); none blocks a merge.

### How it was checked

- Production builds of base (7aea4fe1) and head (7a1b8d61), served with `vite preview` side by side. Shots from the
  screens gallery (`?dev=1&hold=1#screens/<variant>/mid/fill`, dev toolbar hidden) at 844x390 (touch, scale 2), 667x375
  (touch) and 1280x720, 23 variants on each build (138 shots), with `tests/e2e/controls.ts` counting controls on every
  shot and a scan for visible controls under 44 px in either side (no new one on head anywhere).
- Real-app probes for the Escape and "Show less" items, and the code paths of the capsule summary's Back (including the
  question whether a tab tap from Card detail could bring a parked summary back over another tab: it cannot, since Card
  detail hides the tab bar and the 1-5 keys work only on a tab root; its only exits are Back and `replace`).
- No missing-key warnings in the browser console on any of the 138 page loads.

### Gates (head)

| Gate | Result |
|---|---|
| `npm run typecheck` | clean |
| `npm run lint` | clean |
| `npx vitest run src/ui src/app src/capsule src/i18n tests/integrity` | 194 files passed, 1 skipped; 2,170 tests passed, 2 skipped |
| strings, hardcoded-strings, copyLint (rerun on their own) | 4 files, 27 passed, 1 skipped |
| e2e, chromium, one worker, against a preview of head: simple-home, simple-result, simple-army, simple-customize, simple-capsules, modes, flows, controls, ui-budget, darkMode, overlap, onboarding, tester, plus capsule-card-back | 507 passed, 1 skipped (the Conquest board, fold off), 29.9 min |

### Scope

`git diff --name-only 7aea4fe1 7a1b8d61` touches nothing under `src/ui/hud/**`, `src/ui/screens/pause/**`,
`src/sim`, `src/ai`, `src/meta`, `src/core`, `src/content` or the save. In `src/app` it touches `capsules/CapsuleHost.tsx`,
`capsules/capsuleFlow.ts` (with its test) and `ui/AppRoot.tsx`; the AppRoot lines are the capsule summary's label and
card-tile path and one router subscription for the parked summary, not the battle or onboarding parts.

### Parts 1 and 2, item by item

Counts are chrome controls (tiles in brackets) from `controls.ts`, base → head.

| Item | Status | Evidence |
|---|---|---|
| 1a Shell wins on the next locked tab | done | `home-unlock` 844x390: "2 wins" → "1/2 wins" under the locked Capsules tab; same at 667 and 1280; chrome 10 → 10. Shot `locked-tab-wins_844.webp`. |
| 1b Result next battle without a request goes Home | done | `nextBattle()` now only `router.reset({ id: 'home' })`; unit test in `simple-result.test.tsx`; router comment updated. |
| 1c Skin options as tiles, tightened simple-army spec | done | `card-bonker` 1280x720: chrome 6 → 4 (2 tiles), the two skin buttons now tiles; `card-mammoth_matriarch` 7 → 6 (1 tile). Phones unchanged. `simple-army.spec.ts` caps Card detail at 4; green. |
| 1d Shared strip fade from Tabs in GeneralPanel | done | `useStripFade` exported from `Tabs.tsx`, the local `useEdgeFade` deleted, `Button stacked` replaces the local CSS. General's chrome 14/14/15 on both builds; strip and tools look the same at 844 and 1280. |
| Replay cue on Profile's match rows | done | Chevron → play-glyph pill (glyph only where the list is 420 px or narrower). Profile chrome 4 → 4 at every size. Shot `profile-replay-pill_667.webp`. |
| One chip for several quests done | done | `result-win` 844x390: two "Quest done" chips on two lines → one "2 quests done" chip, row no longer wraps. Shot `result-quests-chip_844.webp`. |
| Try Easy after the capsule | done | `resultOffersTryEasy` is one rule for the bar and the summary; `resultPathAfterCapsule(info, tryEasy)` returns `tryEasy`; the Result's back-from-summary effect runs `run.tryEasy()`. Unit test. |
| Tilt card scroll | done | `result-tilt` 844x390: base shows a sliver of a reward row above the Clay row; head starts on the whole Clay row. Shot `tilt-card_844.webp`. |
| Profile's record at 667x375 | done | `KeyStats` passes `--chars`; the value takes `min(size, fit)` inside its `keystat` container. The gallery record fits at 667 on both builds; the code path for longer records is sound (container query on `.ui-keystat`). |
| Army power badges at 667x375 | done | `army/maxed` 667x375: "Home" and "Field" tags overlapped; head shows glyph-only tags that sit apart. Chrome 11 → 11. Shot `army-power-tags_667.webp`. |
| The difficulty chip's word | done | Home Quick and Daily: "Normal" → "Normal difficulty" / "Veteran difficulty", one line at 667; aria name "Normal difficulty. Change" starts with the visible text. Home chrome 17 → 17. |
| Esc on an open tooltip | done | Real app, Progress: tap the Quests title, Escape. Base: the toast stays; head: the toast closes and the screen stays. Capture-phase listener in `ToastHost`, anchored toasts only. Unit test. |
| Quote tiles | done (code and report) | The capsule summary has no gallery route, so this was checked in the CSS only: the bubble takes the tile's width, `overflow-wrap: normal`, `hyphens: auto`, 3-line clamp. |
| Customize new-dot clip | done (code and report) | `[data-testid='cust-groups'] .ui-tab__badge { top: 2px; right: 2px; }`, exactly the fix the flows review asked for. No gallery state shows a NEW dot on a group tab. |
| Back from a summary card returns to the summary | done | `capsule-card-back.spec.ts` (real app: open, tap Bonker, Back, the summary with Done and no Skip, Done closes and clears the record) green; `capsuleFlow.test.ts` covers park, Back, close and a jump away. |
| Three strings | done | "How quests arrive", "Average level: none yet", "Star {n} of 3" in `ui.en.json`. |
| P2 r2 nit 1, Standard levels at 667 | done | Mode select 667x375: chrome 10 → 11; the "Standard levels" title and the top of its toggle now show above the action bar as the scroll hint the review asked for. |
| P4 r2 nit B (auto-fill toast), C (advisor 44 px), P3b nits 4-5, P3a r2 nits 1-3, P3a r1 nit 5, P5 r2 nits 1 and 3, P6 r2 N1-N3 | done | Checked in code and shots ("Show less" verified in the real page at 844x390, shot `capsules-show-less_844_after.webp`; General's Hat sliver at 667). |
| P2 r2 nit 2, P3a r1 nit 6, P4 r2 nit A, P4 far age jumps, P6 r2 N4, N5 | left, reasons hold | Harmless, pre-existing and larger than a nit, an owner question, or tried and worse (N4). |

### Part 3: retired strings

47 keys are deleted (a flattened JSON diff of base and head): 42 in `ui.en.json`, `avatar.ui.edit`, and four
`warPath.ui.*`. Each full key was grepped over `src`, `tests` and `tools`, and each key's last two segments over `src`:
no reader is left (the only hits were longer keys with the same prefix, such as `ui.capsules.sundialNextIn`). The only
template-built keys in those namespaces (`ui.mode.daily.${difficulty}`, `warPath.ui.unlock.${feature}`) do not reach a
deleted key. `ui.quest.queueInfo` is kept and still read by `home/parts.tsx`. No missing-key warning in any page load.

### Part 4: DESIGN and ui-plan

Spot-checked against the code: the Modes panel's five rows (`switcher.tsx`, `ladderAi` as "Ladder · vs AI"), the
unlock order (`UNLOCK_ORDER` and `featureOpen`), the Profile row cue (`prof-matches` container at 420 px), VS's
"Every card at level {n}" and "Tier III · Level 4" (shot), the Capsules tab's one sentence and "+N"/"Show less", and
the Settings panels (shot). Nothing invented; where an older report and the code disagree, the text follows the code.

### Part 5: owner pairs

All 28 files in `owner-pairs.json` exist, each pair is the same fixture at 844x390 on both builds, and 12 of the 14
notes describe their pair correctly with counts that match. Two notes need a word changed (finding 1).

## Findings

No FIX items.

1. **Nit, two owner notes.** `docs/design-history/item61/owner-pairs.json`.
   - Profile: "Change name and the pencil became one Edit button". The before shot has two pencils (beside the name and
     on the portrait) and no "Change name" text. Fix: "The two pencils (beside the name and on the portrait) became one
     Edit button, and ...".
   - Customize: General: "Undo left the portrait". Undo is still on the portrait's corner; it now shows only after a
     change. Fix: "Undo shows only after a change, and Shuffle has its word".
2. **Nit, the summary's Amber counter plays again on Back.** `runner.startAtSummary` skips every step before the
   summary, but the summary's own Amber counter (`src/capsule/summary.tsx`, `amberRef`) still runs its collect moment a
   second time (the report says so). The save is untouched, but it reads as a second payout. Fix: pass `atSummary` on to
   the summary so the counter starts at its end value, without the tick.
3. **Nit, Quotes preview cut by the tab bar (P6 r2 N5), left.** Pre-existing and not a one-line change, as the report
   says; it should go to a later layout pass rather than be forgotten. Fix: add it to `docs/PROGRESS.md`'s open list.
4. **Nit, the parked summary does not survive a reload.** `capsuleFlow.ts` keeps the parked record in memory only, so a
   reload on that Card detail loses the way back to the summary (nothing is lost; the capsule is already opened).
   Acceptable as is; worth one line in the code comment so nobody reads it as a bug later.

## Three pairs for the owner

1. **Mode select** (`mode-select_before_844.webp` / `_after_`): three crowded cards with their own buttons become one
   calm Skirmish setup with one Play; 17 controls down to 11. The clearest picture of "fewer buttons".
2. **Card Album** (`card-album_*`): Have/Missing and five age chips fold into one age chip and one Filters button;
   14 down to 6, and the cards get the room.
3. **Home** (`home_*`): the main screen, where the length row became one chip and the capsule tray left; 24 down to 17,
   and the owner sees it every time the game opens.

Images in `docs/reviews/item61-wrap/` (each base left, head right unless named "after"): `locked-tab-wins_844.webp`,
`result-quests-chip_844.webp`, `tilt-card_844.webp`, `army-power-tags_667.webp`, `profile-replay-pill_667.webp`,
`capsules-show-less_844_after.webp`.
