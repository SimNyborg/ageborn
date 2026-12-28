# Feedback for item61-wrap

## Orchestrator (2026-12-28): extra scope from the R6 screens review (take with part 2)
The R6 screens review (`docs/reviews/r6-screens.md` on branch `rev-r6-screens`, shots in `docs/reviews/r6-screens/`)
found these on main-ipy06f. Its findings 2 (Replay cue on Profile's match rows) and 6 (two "Quest done" chips) are
already in your part 2. Add these to part 2 as well (each small; skip any you can show is wrong):
- **3:** the win-loss-draw record is cut at 667x375 ("910–480–" in Profile's middle stat box): let the value shrink to
  fit (`clamp()` against the box) or move draws to the label line when narrow. `src/ui/screens/profile/profile.css`.
- **4:** on the Army band at 667x375 the Field power's badge covers the Home power's ("Hom"): give the two power slots
  the 4 px gap the troop slots have, or icons only below 700 px. `src/ui/screens/warplan/`.
- **5:** Home's difficulty chip says only "Normal": show "Normal difficulty" or a small "Difficulty" title above it, as
  the opponent block does.
- **7:** on Progress, Esc on an open tooltip also leaves the tab: let an open tooltip or toast take the first Esc.
- **8:** quote tiles in the capsule summary break words ("great / invent / ion."): `hyphens: auto` or
  `overflow-wrap: normal`, a smaller font for that tile, clamp to 3 whole lines.
- **10:** strings: `ui.quest.queueInfo` → "How quests arrive" (P5's label-in-name test needs the visible label inside
  the accessible name: check it); `ui.vs.avgLevelNone` "Average level -" → "Average level: none yet";
  `ui.result.chip.star` "Star {n}" → "Star {n} of 3".
Finding 1 (the Army age name cut by 2 px at 1280x720) is fixed on main-ipy06f (44851fa9); merge main before you push.
- **From the R6 code review (nit 2), for your part 3:** `ui.quest.queueInfo` is in strings.test.ts's retired list but
  is still used (`src/ui/screens/home/parts.tsx` ~279, the Quests title button's aria-label). Do NOT delete it: take it
  off the retired list (and fix the P5 comment), and apply the new wording above ("How quests arrive", keeping the
  visible label inside the accessible name). Grep every other listed key before deleting it, as the brief says.
- **From the R6 flows review:** (3) the "new" dot on the Customize group tab is cut off at the top: the group strip's
  `.ui-tab__badge` needs the same inset as `.cust-seg` (`[data-testid='cust-groups'] .ui-tab__badge { top: 2px;
  right: 2px; }` in customize.css) or 4 px top padding on that strip; (5) Back from a card opened in the capsule
  summary lands on the Result instead of the summary: keep the summary in history when a tile opens the card, so
  Back returns to it with its buttons intact (src/capsule/summary.tsx `onOpenCard`, src/ui/history.ts), with a test.

## Round 1 (reviewed 7a1b8d61): PASS, merged

Verdict: docs/reviews/item61-wrap-r1.md on origin/rev-item61-wrap. All four requests done, every part-2 item done or left with a reason that holds, 47 retired keys deleted with no reader left, `ui.quest.queueInfo` kept. Merged into main-ipy06f after item 61 P1; the only conflict was the retired-key list in strings.test.ts (taken from this branch), and the orchestrator deleted P1's two retired keys (`ui.pause.quitSkirmish`, `ui.pause.quitBody`) in the same merge. Gates on the merge: typecheck and lint clean; vitest src/ui src/app src/capsule src/i18n src/tutorial tests/integrity 2306 passed. The reviewer's four nits are noted for the next copy pass.

DONE item61-wrap
