# Request (BATTLE-FRAME): DESIGN's framing table, when the new framing goes live

**From:** BATTLE-FRAME (item 38). **To:** the owner of `docs/DESIGN.md`. **Status:** open. The phone and tablet rows are live; the desktop row only when `FRAME_V2_DESKTOP_LIVE` is flipped.

The framing tables (about lines 5032-5043) describe one scale per screen and a 1,400 lu desktop. Now:

- desktops, once their switch is on, show 1,200 lu: 1.07 px/lu at 1280 x 720 and 1.60 at 1920 x 1080 (0.91 and 1.37 today);
- a screen has a second scale, `ScreenLayout.baseScale`, at which 335 lu (the tallest signature) fits between the ground
  and the corner panels. The camera eases to it over the last 300 lu before a base. 844 x 390: 0.716 at a base, 0.896
  mid-lane; 844 x 340: 0.567 and 0.688; 667 x 375: 0.672 and 0.833. Desktops need no second scale;
- cards are at least 44 px wide from 568 px of width up, with seven cards, both powers and the Fort button on show.
