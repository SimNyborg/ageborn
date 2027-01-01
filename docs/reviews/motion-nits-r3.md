FIX 13b0380b (head 4917d240)

# Review: MOTION-NITS round 3

Round 2 sheets (2e11d7ea) against round 3 (4917d240), production build, 844x390 at game scale, both teams and facings,
every frame; levels 7 and 10 with `?dev=1&marks=1`.

## Findings

1. **Blocks the merge: on die_05 the helmet sits on his crown again, and at rest it reads as still worn.**
   - die_05 (frames 227-228 after a death at 210, both teams): the helmet, which on die_04 is off behind the head, is
     drawn over the top of the head in its worn place, brim over the brow. So the helmet is never hidden now, but it
     goes back on the head for that step, which is round 1's fault for two frames.
   - die_06 and die_07: the helmet stands upright against the top of his head and shoulder, dome up, team stripe
     toward the camera, touching the bare head. At game scale, facing either way, it reads as a helmet pushed back on
     his head, or as a second round head on his shoulders, not as a helmet lying on the ground.
   - How seen: `motion-nits-r3/medic-die05-helmet-on-crown-and-resting-upright-844.webp` (blue facing right on top,
     orange facing left below, frames 224-240), `motion-nits-r3/medic-death-844-both-teams-every-frame.webp`.
   - Fix: keep a visible gap between helmet and head on every cell from die_04 on. On die_05 put the helmet between
     the die_04 and die_06 positions, behind and above his shoulder, not over the crown. On die_06 and die_07 lay it
     on the ground behind his back, about one head-width from the head, tipped onto its side or rim (the dome seen
     from the side, the stripe not facing the camera), so it reads as dropped. Then re-check the team-fill gate and
     the crest anchor.

## Checks

- One way, no blink: the helmet stays in view on every frame now (round 2's gap is gone), but it moves back onto the
  crown on die_05 (finding 1).
- Levels 7 and 10: pass. The crest now rides the helmet to the ground and stays on it
  (`motion-nits-r3/marks-L7-L10-crest-rides-to-ground.webp`). Once finding 1 moves the helmet, the crest must follow it.
- Sheets: pass. Only die_05 to die_07 and their `_team` cells differ from round 2 (1x and HD, threshold 40); no die
  frame touches a cell edge; `meta.ageborn` and `animations` identical to round 2;
  `node art/blender/check_timing.mjs 2e11d7ea`: timing unchanged (168 units), impact steps agree in 900 sheets.
