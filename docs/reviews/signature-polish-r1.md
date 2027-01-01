PASS a23f0651 (head 03b25048)

# Review: SIGNATURE-POLISH round 1

Reviewer: cloud reviewer, battle look and motion. Base `main-ipy06f` (11c7c76d; `src` and `public` match the merge
base 4634591e), head `origin/signature-polish` at 03b25048. Playwright Chromium with SwiftShader, DPR 2.

## Summary

Nothing here blocks the merge. All of it stays behind the drop switches, and with them off the branch plays and draws
the same as `main-ipy06f`. N8 (one pip at every hand-over), N9 (a steel bit with a cherry nose at step 2) and N10 (a
landing puff that shows over the bodies) are fixed at game scale. The testudo's rows hold still while the shell is
closed. I staged the three HUD tells and the Focus reset ring on drop 2's content in a real-sim battle: all four fire
at the right moment and clear again. Two of them are weaker than they should be (findings 1 and 2). Fix those before
drop 2 ships, not before this merge.

## How I staged it (scratch only, not committed)

The live production build ignores `?dev=1&sig=2`, so I served the branch with `tools/art/serveTree.mjs` and made two
uncommitted, review-only edits so dev pages run drop 2's content: `captureContent()` in `src/dev/capture/scenario.ts`
and `realMatchConfig()` in `src/dev/sandbox/viewSources.tsx` take `contentFor({ signatures: 2 })` when the URL has
`sig=2`. I removed both edits before running the gates. Stages:

- **Tunnel:** the sandbox battle (real sim, the real HUD, Industrial), an enemy Sapper spawned at p 1,300.
- **Hold flag:** Hold clicked in the HUD, three Carbineers spawned just behind the flag, where they make a Firing Line.
- **Focus reset:** the capture page, a level 8 Steam Driller against an Iron Mantlet. A Steam Tractor comes in, and the
  Driller turns to it after a run of 6, so the run breaks while both troops live.
- **N8, N9, N10:** the `sigfx` scenes `focus` and `backstep` at 844x390 (default, Lite, Reduce motion) and at
  1280x720, with `focus` also on base for comparison.
- **Testudo:** the `sigfx` scene `r.legion`.

## Findings

1. **Minor, does not block: the Focus reset ring is hard to see in a real fight.** What: the ring plays on the old
   target's hit point, as a thin cool-grey outline about 20 CSS px across. In my stage the break came with the
   Tractor's shove, so the shove's dust and sparks cover the ring for the same 4-6 frames, and the ring sits low on
   the body. The pip above the head, where the player's eye is, simply vanishes. A player sees "the 6 went away", not
   "the run broke". Where: `sigFocusReset` in `src/render/eventMapper.ts`, the `reset` branch of `FocusHeatFx` in
   `src/visuals/effects/signatureRecipes.ts`. How seen: `signature-polish-r1/focus-reset-ring-real-sim-f309-316.webp`
   (frames 309-316, DPR 2, zoomed). Fix: play the break where the pip was: let the last pip crack or drop and fade over
   about 200 ms at the pip's own anchor. Keep the ring as a second beat, but widen it to about 1.5x the bit's length
   and draw it above the contact dust (vfx layer), so it survives a shove or stun burst.

2. **Minor, does not block: at 40% the Fort slot looks switched off.** What: during a Tunnel warning the slot drops to
   40% opacity, and at 844x390 it then reads as a disabled or recharging button. That is exactly when a player might
   want to answer the Sapper with a wall. Where: `.hud-fort-slot.is-yield` in `src/ui/hud/tells.css`. How seen:
   `signature-polish-r1/tunnel-fort-slot-40pct-844-dpr2.webp` beside the full-screen
   `tunnel-warning-844-fort-dimmed-chevron.webp`. Fix: use 0.65 to 0.7 instead of 0.4, or keep the fort's art at
   full strength and dim only the slot's frame and cost chip, so the button still looks tappable.

3. **Nit: the Lite landing puff reads as white sparkle, not dust.** In Graphics Lite the Backstep puff is a few pale
   grey-white flecks at the feet; default and Reduce motion read as brown dust. Fix: give the Lite puff the default
   puff's dust tint (`LAND_SKID` family), not the light particle colour.
   `signature-polish-r1/backstep-n10-844-default-lite-reduce.webp` (middle row).

4. **Note, older than this branch: the Focus bit floats at the ground line on some steps.** In the `focus` scene, at
   steps 2 and 4 the bit effect is drawn near the ground under the target's chest, while the Driller's drill is at
   horn height; at step 3 it sits on the drill. Base and head do the same (top and bottom rows of
   `focus-n8-n9-844-before-top-after-bottom.webp`), so this is not this branch's. Take it into the next art round:
   anchor the bit to the attacker's muzzle or weapon-tip anchor, not to the target's hit point.

## Checks

| # | Check | Result |
|---|---|---|
| 1 | Reset ring and HUD tells in a staged real-sim battle | All fire on time. The Fort slot dims and the chevron shows from the first `surfacing` tick (sampled at 7.1 s) until it ends 1.5 s later, then clear. The chevron is a clear orange "<" beside your base cap at 844x390 and reads at 10 x 12 px; it pulses, and Reduce motion stops the pulse (CSS, both the HUD attribute and the media query). The Hold pill fades to 50% once the Firing Line forms at the flag (about 16.7 s into the stage) and stays half while they hold; the troops show through it. Findings 1 and 2 for the ring and the Fort slot. |
| 2 | N8, N9, N10 at game scale | N8 pass: base shows "2" and "3" overlapped on the hand-over frame, head shows only the new pip, at every step in default, Lite and 1280x720. N9 pass: at step 2 the bit stays steel with a small dark-red nose and no longer looks like skin; it does not read as a finger. N10 pass: the puff plays over the bodies and covers the feet for about 0.3 s before it thins (finding 3 for Lite). |
| 3 | Testudo rows | Pass. Measured on the drawn frames of `r.legion` over the closed phase (25 frames, every 6th step): the shell's top and bottom edges stay at the same pixel rows (40 and 248 in the crop) while the group advances steadily along x. No row bob or swap is visible at speed. I did not re-log `stageRows` myself; the builder's log of 831 member-frames agrees with what I measured on screen. |
| 4 | Nothing live changes | Pass. Three live fights (the Gunpowder and Modern scrums, Future against Cosmic Legendaries) on production builds of base and head: the per-frame log of sim events and of every view entity's drawn x, y, engaged and dying state is byte-identical (501, 501 and 561 frames). Pixels match except for the backdrop's ambient bird flocks, whose wing phase differs (the flocks are not touched by this diff; base re-runs match themselves). The diff touches no sim, content or save file, so goldens and the content hash cannot move; the vitest run below includes `tests/integrity`. `holdFlagCovered()` is polled only inside the flag grip's existing frame loop, which runs only while you hold, and loops over the overlay's formation map, empty on live content; the `setCovered` call with an unchanged value does not re-render. No frame-time cost I could measure or expect. |
| 5 | Code | The per-layer `WeakMap` is keyed by the layer container, each effect leaves its set on dispose, and the container goes with its battle view, so nothing carries over between battles. `EventMapper.focusRuns` lives and dies with its mapper and drops a run when either troop dies. `HudModel.tunnelWarning` and the bridge's `holdFlagCovered` are optional. `tells.css` only adds rules on classes the tells set, plus an opacity transition on `.hud-fort-slot`; neither `hud.css` nor the coming battle-frame rules (`git diff origin/main-ipy06f...origin/battle-frame -- src/ui/hud`) set opacity or a transition on `.hud-fort-slot`, `.hud-flag-handle` or the minimap chevron, so they do not fight. The one new string, `hud.camera.tunnel` ("Tunnel warning: an enemy is coming up at your gate"), is an aria label and follows the copy guide (plain, says what to watch). |
| 6 | AI-tells pass (ai-tells.md Part 8) | The ring, the chevron and the fades reuse the game's own focus heat, minimap caps and team colours; nothing generic was added. The cherry nose and the dust come from the troops' own materials. Nothing to report beyond finding 1, where the ring is not yet seen at game scale in the moment it is meant for. |
| 7 | Gates on the branch (scratch edits removed) | `npm run typecheck` (both configs) 0, `npm run lint` 0, `vitest run src/render src/visuals src/ui/hud tests/integrity`: 185 files, 5,891 passed, 1 skipped. |

## Not checked

The HUD tells at 1280x720 (staged at 844x390 only), the Focus scene under Reduce motion, and real GPUs or WebKit.

## Images (docs/reviews/signature-polish-r1/)

`focus-n8-n9-844-before-top-after-bottom.webp`, `backstep-n10-844-default-lite-reduce.webp` (rows: default, Lite,
Reduce motion), `focus-reset-ring-real-sim-f309-316.webp`, `tunnel-warning-844-fort-dimmed-chevron.webp`,
`tunnel-chevron-minimap-844-dpr2.webp`, `tunnel-fort-slot-40pct-844-dpr2.webp`,
`hold-pill-50pct-over-firing-line-844-dpr2.webp`, `testudo-closed-phase-844.webp`.
