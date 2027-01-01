FIX 272a86fc (head 59334cee)

# Review: MOTION-NITS round 1

Reviewer: cloud reviewer, battle look and motion. Base `main-ipy06f` at 11c7c76d, head `origin/motion-nits` at
59334cee (272a86fc plus the READY line). Production builds of both (`npm run build`, `vite preview` under
`/ageborn/`), Playwright Chromium with SwiftShader, DPR 2, frame-stepped captures on the capture page at game scale
(923 lu on 844x390, 1,400 lu on 1280x720).

## Summary

The Herald fix works: the trumpet bell stays inside the cell on `die_05` and she drops it in a believable way. The
Combat Medic fix works only halfway: the helmet comes off the head on `die_01` to `die_04`, then is **back on his
head** from `die_05` to the end, and the corpse lies with the helmet on. At normal speed the helmet visibly snaps back
onto the head just before he hits the ground, in both teams and both facings. The change is not yet the "knocked off"
the brief asks for, so this round is FIX. Everything else the report claims checks out.

## Findings

1. **Blocks the merge: the Medic's helmet goes back onto his head at `die_05`.**
   - What: the clip is die_00 ... die_04, die_04, die_05, die_06, die_07, die_07. In the new sheets the helmet leaves
     the head on die_01, rises to a disc above the head on die_02 and die_03, and sits behind the head, tilted, on
     die_04. On die_05 it is back on the crown in its worn pose, and die_06 and die_07 (unchanged from base) show the
     corpse lying with the helmet on. In battle (844x390, team blue facing right, death at frame 210) the helmet is
     off from frame 214 to 226 and back on the head at frame 227. Team orange facing left does the same (frames 218 to
     224 off, 227 on). The level 10 helmet foliage rides the flying helmet and returns with it.
   - Where: `art/blender/units/combat_medic.py` (the helmet's detach keys), `public/art/units/modern/combat_medic{,.hd}.{png,json}`.
   - Why: a helmet that flies off and then reappears on the head is a continuity error players see at game scale
     (the helmet is the biggest shape on this unit), worse than the old "stacked" look the package set out to fix.
   - How seen: `motion-nits-r1/medic-death-844-after-every-frame-helmet-returns-f227.webp` (every frame, 212-231),
     `motion-nits-r1/medic-die-sheet-before-top-after-bottom.webp` (the ten die cells as the clip plays them, HD),
     `motion-nits-r1/medic-death-844-facing-left-before-after.webp`.
   - Fix: keep the helmet detached through the end of the clip. From die_04 carry its arc on: it lands beside the
     head on die_05 (a small bounce or roll is enough) and rests on the ground next to the head, upside down or on its
     rim, on die_06 and die_07, with the bare head on the corpse. Re-render die_05 to die_07 (1x and HD, both teams),
     keep `impactAt` and the fall step, and re-check the marks staleness hash, `clippedFrames` and
     `check_timing.mjs`. Then the helmet leaves and lands once, in one arc.

2. **Minor, does not block: the Herald's trumpet disappears for two frames before it lands.** On die_05 the new
   trumpet is tucked short behind her hip, so at game scale it is hidden on frames 179 to 181 (team orange, facing
   left) and then shows at full length on the ground on frame 182. At normal speed it reads as the trumpet slipping
   out of her hand, so it is fine for this round. If die_05 is re-rendered anyway, let a little of the bell show past
   the hip so the trumpet never fully vanishes. How seen: `motion-nits-r1/herald-death-844-after-every-frame.webp`.

3. **Note on my R7 nit 1 (the Bulldozer wreck):** in the new `mn_bulldozer_infantry` scenario the wreck and its
   smoke read well behind infantry (`motion-nits-r1/mn-bulldozer-infantry-scenario.webp`). It is hidden only when
   other vehicles stand over it (my R7 capture against an Assault Gun and a Tankette). Taller smoke is no longer worth
   its own work. Do it only if the Bulldozer sheets are re-rendered for another reason.

## Checks

| # | Check | Result |
|---|---|---|
| 1 | Medic and Herald deaths at game scale, both teams and facings, 844x390 and 1280x720, every frame and at speed | Herald passes. Medic fails, finding 1. No frame where either body floats or changes size; the helmet keeps its size through the arc. |
| 2a | Non-die frames | Pass. Every non-die frame of all four sheets (1x and HD) has the same geometry and anchor and is pixel-identical (0 px over a threshold of 40). |
| 2b | Clip meta | Pass. The only `meta.ageborn` change is the Herald's die muzzle anchor on step 5, (-16.6, -12.3) to (-13.3, 2.4) in both sheets; the old point was below the ground, which is what cut the bell. Animations unchanged. The packed sheet size changes (repack only). |
| 2c | Die frames at cell edges | Pass. No die frame of either unit touches its cell edge (1x and HD). |
| 2d | Level marks and damage overlays, levels 4, 7 and 10, `?dev=1&marks=1` | Marks pass: they stay on the body (Medic shoulder patch, Herald badge) and the helmet foliage goes with the helmet (which is right, until finding 1 puts it back on). The two damage bundles change only in their staleness hash; I did not check the damage overlays pixel by pixel. |
| 3 | fallFromStep on the Drum Shaman, Drummer Boy and Aulos Piper | Pass. `fallFromStep: 2` is in all six shipped sheets (1x and HD), unchanged on this branch (it came with b5c2703a, R5-MARKS push B, already in R7). In battle the Drum Shaman and Drummer Boy fall at that step and land (`musicians-fall-scenarios.webp`); the Aulos Piper's fall I saw in my R7 Last Stand captures. |
| 4 | The new scenarios | Pass. All 8 I ran (`mn_bulldozer_infantry` phone and desktop, `mn_combat_medic_phone`, `mn_herald_desktop`, the three musicians, `mn_radio_operator_phone`) run with `tools/art/battleCapture.mjs` against the head preview without page errors. The Bulldozer one shows the wreck. |
| 5 | AI-tells pass (ai-tells.md Part 8) | The two ideas are the units' own (the medic's helmet spun off, the herald's trumpet laid down), no generic asset or effect. The returning helmet (finding 1) is the kind of "nobody looked at it at game scale" fault Part 8 warns about; fixing finding 1 clears it. |
| 6 | Gates on head | `npm run typecheck` (both configs) exit 0. `vitest run src/visuals src/render tests/integrity`: 157 files, 5,677 passed, 1 skipped. `node art/blender/check_timing.mjs 11c7c76d`: timing unchanged (168 units), impact steps agree in 900 sheets, v2 timing tables followed. |

## Images (docs/reviews/motion-nits-r1/)

`medic-death-844-after-every-frame-helmet-returns-f227.webp`, `medic-die-sheet-before-top-after-bottom.webp`,
`medic-death-844-facing-left-before-after.webp`, `herald-death-844-after-every-frame.webp`,
`marks-medic-L4-L10-herald-L7-L10-after.webp`, `mn-bulldozer-infantry-scenario.webp`,
`musicians-fall-scenarios.webp`.
