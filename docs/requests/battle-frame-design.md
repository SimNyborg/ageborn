# Request (BATTLE-FRAME): DESIGN's framing table, when the new framing goes live

**From:** BATTLE-FRAME (item 38). **To:** the owner of `docs/DESIGN.md`. **Status:** open. Every row is live: the owner said yes to the desktop row on 2027-01-02.

The framing tables (about lines 5032-5043) describe one scale per screen and a 1,400 lu desktop. Now:

- desktops show 1,200 lu: 1.07 px/lu at 1280 x 720 and 1.60 at 1920 x 1080 (0.91 and 1.37 before);
- a screen has a second scale, `ScreenLayout.baseScale`, at which 335 lu (the tallest signature) fits between the ground
  and the corner panels. The camera eases to it over the last 300 lu before a base. 844 x 390: 0.716 at a base, 0.896
  mid-lane; 844 x 340: 0.567 and 0.688; 667 x 375: 0.672 and 0.833. Desktops need no second scale;
- cards are at least 44 px wide from 568 px of width up, with seven cards, both powers and the Fort button on show.
- over a base taller than 335 lu (flags aside) the second scale is lower still, by that base's own height and on its own side: 0.649 at
  844 x 390 for the tallest (370 lu).
