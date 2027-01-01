# Review: MOTION-NITS round 4

FIX 9cf77873 (head 7d4bc954)

Round 3 sheets (13b0380b) against round 4 (7d4bc954), production build, game scale at 844x390 and 1280x720, both
teams and facings, levels 1, 7 and 10 (`?dev=1&marks=1`).

## Blind look (before reading the report)

On die_04 the helmet floats as a loose ball high above his head. On die_05 it is suddenly on his other side, behind his
back by his boots. On the last cell a soldier lies on his side with a bare head at one end, and at the other end a round
helmet sits on top of his dark boots. A player would read helmet plus boots as a second, small helmeted figure
crouched behind the fallen one, or as a second head; at level 10 the foliage crest on it makes it look even more like
a head. `motion-nits-r4/medic-death-844-both-teams-r4.webp`,
`motion-nits-r4/medic-death-1280-L1-top-844-L10-bottom-r4.webp`.

## Round 3's rule

- Gap between helmet and head from die_04 on: yes, on every cell.
- Helmet visible on every frame: yes.
- Its place moves one way: no. From die_04 (above and in front of the head) to die_05 (behind the back, by the boots)
  it jumps across the body in one step.
- Crest on it: yes. Team colour: clear.

## Sheets

Only die_04 to die_07 and their `_team` cells differ from round 3 (1x and HD, threshold 40); no die frame touches a
cell edge; `node art/blender/check_timing.mjs 13b0380b`: timing unchanged (168 units), impact steps agree in 900 sheets.
I did not re-measure `hdSheetPxVsRef`.

## Verdict and the ruling

FIX. As the orchestrator ruled, no further helmet position: **the helmet stays on his head through the whole death
clip, as on the other helmeted troops.** The cells that change are die_01 to die_07 and their `_team` cells (1x and
HD); die_00 already has it on. Keep the round 1 fix for the "stacked" look: the helmet sits down on the head, brim at
the brow, and tilts with the head as he spins and falls, never lifting off. After the re-render: clip meta unchanged,
`check_timing.mjs` passes, no die cell at a cell edge, the level 7 crest back on the worn helmet on every die cell, and
`hdSheetPxVsRef` within its limit.
