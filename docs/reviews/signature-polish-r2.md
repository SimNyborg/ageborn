PASS 28106e44 (head 1081fb40)

# Review: SIGNATURE-POLISH round 2

Reviewer: cloud reviewer, battle look and motion. Changes since a23f0651, the branch's own commit c8535871 (the rest of
the range is `main-ipy06f` merged in, such as the banner rules in `hud.css` from af76cfbe). As in round 1, the branch was
served with `tools/art/serveTree.mjs`, with the same two uncommitted, review-only edits so dev pages run drop 2
(removed before the gates). Playwright Chromium with SwiftShader, DPR 2.

## Summary

All four asks are met. The broken Focus run now reads: the last pip turns steel, tips and fades, and then a ring
opens above the dust. This holds in the scripted stun beat and in a real-sim fight where a Steam Tractor's shove
comes in at the same moment. The Fort slot at 68% still looks like a button you can press. The Lite landing reads as
dust. The `focus` scene has its stun break. Nothing else in the HUD or the effects changed. One minor point for before
drop 2 ships.

## Findings

1. **Minor, does not block: in a real fight the grey pip starts lower than the live pip.** What: in the real-sim stage
   the live "6" is drawn above the Driller's head (frames 306-310). On the break (frame 311) the grey "6" appears at
   the bite, at chest height between the two troops, about 35 CSS px lower, and then drops and fades there. It still
   reads as the same number breaking, because it is grey, tipped and big enough, but the jump is visible. In the
   scripted scene both sit at the bite, so there is no jump. Where: the reset beat's anchor in `FocusHeatFx`
   (`src/visuals/effects/signatureRecipes.ts`). How seen: `signature-polish-r2/focus-break-real-sim-shove-844-f306-321.webp`.
   Fix: start the reset pip from the live pip's last drawn position (the same anchor and offset the heat used for the
   run), then tip and drop from there.

## Checks

| # | Check | Result |
|---|---|---|
| 1 | The broken run, scripted and in a shove | Pass. Scripted `focus` beat (ticks 137-152, judged at 844x390; the 1280x720 capture is too small at game scale to judge the pip, so I did not): the orange "3" turns steel, tips and fades in about 200 ms, then the stun stars come; the ring opens under it. Real sim (level 8 Steam Driller on an Iron Mantlet, a Steam Tractor shoves the Driller, who then turns to it after a run of 6): the grey "6" and a wide steel ring both show over the shove's dust from frame 311 to 316. Round 1's thin ring under the dust is gone. See finding 1. |
| 2 | Fort slot at 68% during a Tunnel warning | Pass. With a ready fort (the Sapper spawned after the slot's first recharge), the slot keeps its picture, gold ring and price and reads as tappable, just quieter than its neighbours (`fort-ready-before-and-at-68pct-844.webp`: before, then during the warning). The chevron and the dim also show at 1280x720 (`tunnel-warning-1280.webp`). |
| 3 | Lite landing | Pass. The Lite puff now has the ochre dust tint at the feet instead of the pale flecks (`lite-landing-r1-top-r2-bottom.webp`, round 1 on top). |
| 4 | The focus scene's stun break | Pass. The new beats `run3: 137`, `stunBreak: 145` and `after: 152` play as the report says (`focus-stun-break-scene-844.webp`). |
| 5 | Nothing else touched | Pass. The branch's own commit changes only `src/dev/sigfx/scenes2.ts`, `src/render/eventMapper.ts` (passes the run's last step), `src/ui/hud/tells.css` (0.4 to 0.68), `src/visuals/effects/signatureRecipes.ts` (the two-beat reset and the Lite tint), its test and the report. |
| 6 | Gates (scratch edits removed) | `npm run typecheck` (both configs) 0. `eslint` on the changed files: 0 errors (the only message says `tells.css` is outside the lint config). `vitest run src/render src/ui/hud tests/integrity`: 114 files, 1,636 passed, 1 skipped. |

## Images (docs/reviews/signature-polish-r2/)

`focus-stun-break-scene-844.webp`, `focus-break-real-sim-shove-844-f306-321.webp`, `fort-ready-before-and-at-68pct-844.webp`,
`tunnel-warning-1280.webp`, `lite-landing-r1-top-r2-bottom.webp`.
