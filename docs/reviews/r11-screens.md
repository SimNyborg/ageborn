SHIP 434ab070

# R11 SCREENS (434ab070 against R10, bdd2fad4)

Reviewer: cloud reviewer R7-SCREENS, 2027-01-02. Production build of the candidate at `/ageborn/`, with `?dev=1&frame=1`
for the old desktop view. Only what a player would notice.

## Verdict

SHIP. The larger desktop lane reads better and cuts nothing that matters; battle 1 has no stance control and nothing
names one; battle 2 explains it once at 0:30; the War Path Results with the story fit from 568x320 to 932x430 with
the level badge and stars beside the name. Two small things below, neither blocks.

## 1. Desktop framing (1,200 lu)

Played a Full War Quick Battle to its end at 1280x720 and 1920x1080 (dev autopilot), and the same at both sizes with
`&frame=1`. Stone to Gunpowder plus the Industrial start were on screen (the autopilot's war ended there, so I saw five
of the eight default backdrops; each sat right behind the larger lane, with the far layers filling the sky).

- Troops, bases and turret plates are larger and stay inside the screen at both sizes; the enemy comes into view at
  the right edge in time, as before (`r11-screens/1920x1080-old-left-new-right.webp`).
- Age-up banners ("Bronze Age! / New units") and damage numbers sit inside the lane.
- **Nit (1280x720):** the Bronze and Medieval base towers now reach under the HUD's base panel at the top left, so the
  tower's roof and flag hide behind it; in the old view only the flag tip did
  (`1280x720-base-roof-old-top-new-bottom.webp`). Drop the world 10-15 px at 1280x720, or start the base's draw below
  the panel's bottom.
- Not seen: tall Legendaries and power telegraphs at the top (the autopilot trained none and cast no tall telegraph in
  view), and the last three backdrops.

## 2. Stance from battle 2

Played battles 1 and 2 from a fresh profile (onboarding, dev autopilot) at 844x390 and 568x320:

- Battle 1: no Back, Hold or Charge at any moment, and none of its bubbles names them ("Kills earn gold", "Tap to send
  a Pebbler", "Build a Rock Thrower", "Evolve!", the age banners, "From clubs to lasers!")
  (`battle1-568-battle2-hint-568-tapcharge-844.webp`, left).
- Battle 2: the stance shows from the start, and "Charge attacks. Hold guards your base." comes once at 0:30 (middle).
- "Tap Charge to attack their base." with the autopilot off and the army put on Hold twice: shown once (right); after
  my base was set to 15% and Hold again: not shown. It can show before the 0:30 line if a player taps Hold in the
  first seconds, which reads fine.

## 3. War Path Results with the story

Gallery pages `result-warPathLossStory`, `-Story`, `-ShortStory`, `-CrumbleStory` and `result-heldLineGather` at
568x320, 667x375, 740x340, 844x390 and 932x430 (`warpath-story-results-568x320.webp`):

- The level badge with its stars sits beside the level name at every phone height; the ledger card stays above the
  action bar at every size, its pennants inside the card; the short line shows only where there is room (932x430).
- `result-heldLineGather` reads "Their line held. Tap Hold, gather your army, then Charge together." and fits.
- **Nit:** the empty level stars beside the name are about 8 px and pale on the slate at 568x320 and 667x375; a
  player can miss that the level has three stars to earn. One step larger or a darker outline would do.

## AI-tells pass on what is new

"Their line held. Tap Hold, gather your army, then Charge together." and "Tap Charge to attack their base." are plain
orders in the game's own words; nothing new reads generic.
