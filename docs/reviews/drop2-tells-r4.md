PASS WITH CHANGE 6b06786d (head a1ff745d)

# Review: DROP2-TELLS round 4

`sigfx` `r.mantlet` and `r.mantlet.foe` on the branch (`tools/art/serveTree.mjs`), 844x390 and 1280x720, Chromium with
SwiftShader, DPR 2. Behind the drop 2 switch.

## Blind look

It is no longer a sign: at game scale the plate reads as a steel panel with a cog and vent slits, locked on top of the
front Mantlet's shield while the wall stands. It stays on the shield and clanks off on the break. But its frame is in
the team colour (measured about #3965a7 on blue), while the real shield under it has a charcoal frame (about #434247)
round a narrow team panel. So it reads as a blue (or orange) box set on top of the shield, not as the same shield made
taller.

## The change (I checked it in a scratch build, both teams)

In `src/visuals/effects/signatureRecipes.ts`, class `BandFx`, replace

    body.tint = mixRgb(face, 0x585758, 0.4);

with

    body.tint = 0x434247; // the sheet shield's own charcoal frame (measured at 844x390)

Keep `face` and `sprite.tint = face` as they are. With the charcoal frame, the plate and the shield under it have the
same frame round a team panel, and at game scale the two read as one tall shield on blue and on orange. The branch's
value reads as a separate coloured box. Compare `drop2-tells-r4/plate-branch-left-charcoal-right-zoom-844.webp`,
`drop2-tells-r4/r-mantlet-844-branch-top-charcoal-bottom.webp` and
`drop2-tells-r4/r-mantlet-foe-844-branch-top-charcoal-bottom.webp`. I did not check the charcoal tint at 1280x720;
the branch's value looks the same there as at 844x390.

Nothing else changed since 5d1b445d. With this line the plate stays; no further round needed.
