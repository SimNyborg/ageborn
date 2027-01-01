FIX 2e11d7ea (head 183193b0)

# Review: MOTION-NITS round 2

Reviewer: cloud reviewer, battle look and motion. Round 1 sheets (59334cee) against round 2 (183193b0), production
build of round 2 served under `/ageborn/`, Playwright Chromium with SwiftShader, DPR 2, frame-stepped captures at game
scale (923 lu on 844x390, 1,400 lu on 1280x720).

## Summary

Much better: the helmet leaves once, never returns to the crown, and the corpse lies bare-headed with the helmet on
the ground behind him. The sheets are clean: only die_05 to die_07 changed, meta and timing are unchanged, and no
frame touches its cell edge. Two things are still not what the brief asks for. On die_05 the helmet is completely
hidden behind the body, so at speed it blinks out for two frames and comes back a helmet's width away (finding 1). And
the level 7 crest is not on the fallen helmet: the foliage rides the helmet through the air and is gone once it lands
(finding 2). Both are small re-renders of die_05 to die_07.

## Findings

1. **Blocks the merge: the helmet blinks out on die_05 and reappears elsewhere.**
   - What: on die_04 the helmet is behind and above the head. On die_05 it is fully behind the body, so no pixel of it
     shows. On die_06 it shows again, resting behind the torso, about one helmet-width to the right of where it was
     last seen. In battle (844x390, blue facing right, death at frame 210), the helmet is visible up to frame 226,
     gone on frames 227 and 228, and back at a new place from frame 229. Orange facing left and the 1280x720 capture (blue, frame 228) show the same.
     At normal speed this reads as a blink and a jump, not as one arc.
   - Where: keys 5 to 7 of `HAT_X/Y/Z/RZ` in `art/blender/units/combat_medic.py`; `public/art/units/modern/combat_medic{,.hd}.{png,json}`.
   - How seen: `motion-nits-r2/medic-death-844-blue-every-frame-helmet-gone-f227-228.webp`,
     `motion-nits-r2/medic-death-844-orange-every-frame.webp`, `motion-nits-r2/medic-die-sheet-r2-body-and-team.webp`
     (the 7th cell has no helmet).
   - Fix: on die_05, keep part of the helmet in view on its way down, for example its dome over the top of the shoulder
     halfway between the die_04 and die_06 positions, or bring its die_05 key slightly toward the camera so it is not
     fully covered. die_06 and die_07 can stay as they are. Then re-check the team fill gate on die_05.

2. **Blocks the merge: the level 7 crest disappears when the helmet lands.**
   - What: with `?dev=1&marks=1`, the level 7 and level 10 foliage crest stays on the flying helmet up to die_04, then is
     not visible at all on die_05 to die_07; the fallen helmet is a plain dome. The report says the crest's anchor
     moved with the helmet to about x -37 lu, but on screen it is not there (it is likely covered by the body with
     the helmet, or drawn behind it). The green piece by his chin at level 10 is the cape, as the report says, and
     stays.
   - Where: the `crest` spot on the `hat` joint in `public/art/marks/modern.json` and the die_05 to die_07 anchors for
     it; the draw order of marks over a part that lies behind the body.
   - How seen: `motion-nits-r2/marks-L7-top-L10-bottom-crest-gone-on-fallen-helmet.webp` (level 7 frames 196-250,
     level 10 frames 219-249).
   - Fix: put the crest where the helmet's dome shows behind the torso on die_06 and die_07 (its top edge). On die_05
     it follows finding 1's new helmet position. If the mark system cannot draw a mark over a part that lies behind
     the body, let the crest ride the helmet's visible edge for those frames.

## Checks

| # | Check | Result |
|---|---|---|
| 1 | Every frame at game scale, 844x390 and 1280x720, both teams and facings, and at speed | One landing and no return to the head: pass. No size change: pass. The bare head reads as a head (brown hair, brow, ear). The resting helmet reads as a helmet lying behind him, not as a second head or a shield, though it sits close against the torso. One blink and jump on die_05: finding 1. |
| 2 | Levels 7 and 10 | The crest goes with the helmet through the flight, then is lost on landing: finding 2. |
| 3 | Sheets | Pass. Against round 1, only die_05 to die_07 and their `_team` cells differ (threshold 40; the other frames differ only by PNG re-encoding below it). No die frame touches its cell edge (1x and HD). `meta.ageborn` and `animations` identical to round 1. `node art/blender/check_timing.mjs 59334cee`: timing unchanged (168 units), impact steps agree in 900 sheets. `vitest run src/visuals tests/integrity` on round 2: 98 files, 4,470 passed, 1 skipped. I could not run the render's team-fill gate myself; the report gives 25-31 % on die_05 to die_07, and the team cells are present and cover the tunic in the sheet. |
| 4 | Other troops with the same fault | None found in four die clips I looked at cell by cell: two the report names (Rifleman: the rifle falls and stays down; Footman: what drops stays down to the last cell) and two it does not (Hoplite: the helmet stays by the head on the ground; Star Legionnaire: nothing leaves the body). `motion-nits-r2/other-deaths-rifleman-footman-hoplite-star-legionnaire.webp`. This agrees with the report's parse of the fall lists. |

## Images (docs/reviews/motion-nits-r2/)

`medic-death-844-blue-every-frame-helmet-gone-f227-228.webp`, `medic-death-844-orange-every-frame.webp`,
`marks-L7-top-L10-bottom-crest-gone-on-fallen-helmet.webp`, `medic-die-sheet-r2-body-and-team.webp`,
`other-deaths-rifleman-footman-hoplite-star-legionnaire.webp`.
