# DROP2-STEP4 4c: drop 2 in play, the art

Package DROP2-STEP4 (`docs/briefs/drop2-step4.md`), step 4c, the art verdict. The play verdict waits for the A2.7
targeting fix and is not part of this file. Tree: `main-ipy06f` daea4ebe, re-checked on c9cac892 (no art, sim or
drop-2 content change in between; five shots re-run, same ticks). Reviewer: cloud builder DROP2-STEP4, 2026-12-28.

**Verdict: passed for switch-on, with fixes before release.** No S1: every drop-2 tell draws, on the right troop, on
the tick the sim reports, in both builds and all three graphics modes. Three S2 findings: Burn, Focus and the Tunnel
at your own gate show, but a player does not read them at game scale. Four S3 nits.

## How it was checked

- Real battles on `?dev=1&sig=2&game=1` against Captain Kettle (Easy, so the beat is not drowned), staged through
  `__agebornDev.controller` with fixed seeds and decks, the dev autopilot or a short scripted player on side 0. The
  seeds, ticks and decks are in `docs/signatures/video-2.md` and `drop2-captures/tools/shots.mjs`.
- The 180-frame matrix of `drop2-captures/README.md` (15 shots, dev and production build, 844 x 390 and 1280 x 720,
  normal, Lite, Reduce motion), plus 667 x 375 for six shots, plus frame sweeps (10-20 frames across each weak beat)
  for Burn, Focus, Rampage, Overrun and the Tunnel at your gate.
- Every troop judged at game scale next to its neighbours, at 844 x 390 first (the size most players have), then
  1280 x 720. Zoomed crops are used to describe a finding, never to pass a tell.
- The AI-tells pass (`docs/research/ai-tells.md` Part 8) on every drop-2 body and effect seen.

## What reads well

`drop2-review/art-reads.webp`: the Tunnel under (the mound runs ahead of a furrow, the burrowed pip sits on the
lane where the Sapper is), Spotting (the dotted arc from the Flare Spotter to the mark, and the Trench Mortar's shell
following it), Overrun (the small troops tumble aside in a puff of dust while the Mammoth keeps walking) and the
Firing Line (the front Fusilier drops to one knee, the back one fires over him). The Mammoth Matriarch, the Hydra
and the Lindworm are each the biggest thing on their lane and read as showpieces; their silhouettes are unlike any
other troop in their age. The Tunnel surfacing at the enemy gate (crack, burst, Sapper up) reads at both sizes.

## Findings

### S2-1. Burn: the flames read as pale spikes, and the Lindworm's breath is a second, green fire

- **Where:** Medieval, `w1.medieval` seed 2, Lindworm, Footman and Longbowman (scripted 1, 0, 2, 1) against
  Greatsword Knight, Crossbowman and Footman; first burn at 46.0 s, the shot at 67.45 s. Screenshot
  `drop2-review/art-burn.webp` (left the frame at 844 x 390, right five beat frames).
- **What:** the burning troop gets its fire pip and the flames, but the flames are cream-white spikes with a pale
  peach rim. At 844 x 390 next to the Footmen's white plumes and the Knight's pale armor they read as part of the
  troop, not as fire. The breath that lights them is green ("marsh-fire"), so the screen shows two fires of two
  colours from one attack, and neither is orange.
- **Why it matters:** PLAN-2 6.4 says Burn must read as "on fire" at a glance; it is the Lindworm's whole point and
  the Medieval showpiece of the drop. A player who cannot see what burns cannot judge the 3 s damage.
- **Fix:** in the Burn status visual give the flames a warm orange body (A11 fire ramp: a hot yellow core, an orange
  mid, a dark red-brown rim line so they hold against pale troops), make the base a little broader than the tips so
  they sit on the troop, and flicker them at the existing rate. Then make the breath match: either the same orange
  ramp, or keep the green but tint the flames it lights green too. One fire colour per attack. Re-judge at 844 x 390
  against the Footman and the Greatsword Knight.

### S2-2. Focus: the Steam Driller is lost in the melee pile and its heat does not read

- **Where:** Industrial, `w1.industrial` seed 3, Steam Driller, Iron Mantlet and Riveter against Steam Golem,
  Riveter and Armored Car; fourth stacked hit at 55.5 s around 900 lu. Screenshot `drop2-review/art-focus.webp`.
- **What:** when the Driller's hits stack on one target, the only marks are a small glow on the bit and the damage
  number. In the pile it fights in (three Riveters with wrenches of the same grey, and the enemy Riveters), at
  844 x 390 the Driller's body is hard to tell from a Riveter's, so the glow cannot be tied to a troop. The bigger
  hit number is the only cue, and every melee troop throws numbers.
- **Why it matters:** Focus is a "keep it on one target" rule (and swarms, stuns and staggers reset it). The player
  must see the build-up to protect it or to break it.
- **Fix:** two parts. (a) The Driller needs its own silhouette in the age: a larger drill bit with a bright brass
  collar, held forward at chest height, so it never reads as a wrench. (b) Show the stack on the bit: the bit's
  colour steps from steel to dull red to bright orange over the four hits, with a heat shimmer and a short spark
  spray from the third hit, and a short ring flash on the target when the stack resets. Keep it inside the troop's
  own footprint so it does not add noise to the pile.

### S2-3. Tunnel at your gate: the Sapper comes up under the base's buttons, and the crack ring is hidden

- **Where:** Industrial, `w1.industrial` seed 4, your deck Riveter, Carbineer and Steam Golem, the AI's Sapper,
  Riveter and Carbineer; the warning at 46.45 s, the Sapper up at 47.95 s at about 56 lu. Screenshot
  `drop2-review/art-tunnel-gate.webp` (left the frame, right four frames of the warning).
- **What:** the warning crack is drawn on the ground right in front of the base, where the fort mount's round
  "hammer +" button and the base's own glow sit on top of it. At 844 x 390 the crack ring is not visible at all; the
  first thing the player sees is the Sapper already standing and hitting. The caption ("Tunnel: an enemy is coming
  up at your gate. Train a melee troop now to block it.") does fire on time, so the rule is taught, but the art gives
  the eye nothing to look at during the 1.5 s warning.
- **Why it matters:** the whole counter to the Sapper is to train melee during the warning. If the warning is not
  seen, the counter cannot be played, and losing base health to an unseen troop feels unfair.
- **Fix:** (a) draw the crack ring larger (about 1.5 times a troop's footprint), with dark cracks and a bright
  dust rim that pulses with the 1.5 s timer, and push it a little in front of the base (towards the lane) so it is
  never under the base art. (b) While the warning runs, fade the fort-mount button to about 40% or move it up out
  of the way. (c) A small arrow on the minimap edge pointing at your own
  gate during the warning, since the camera is often elsewhere.

### S3-1. Backstep: the three Voltigeurs stack into one column and the hop's dust is faint

- **Where:** Gunpowder, `w1.gunpowder` seed 1, the Voltigeurs' first hop at 13.8 s around 820 lu. Screenshot
  `drop2-review/art-backstep.webp`.
- **What:** the hop itself reads (a small back jump), but the squad of three draws on top of
  each other in a near vertical column, so the hop looks like one blurred figure, and the landing dust is light grey
  on a light grey road.
- **Fix:** spread the squad's three bodies by a few lu in x, and make the landing puff the
  age's darker ochre dust.

### S3-2. Square: the Hold flag and its drag handle sit on top of the Square

- **Where:** Gunpowder, `w1.gunpowder` seed 6, scripted with Hold at 700, the Square forms at 41.85 s. Screenshot
  `drop2-review/art-square.webp`.
- **What:** the formed Square (the Fusiliers close up around the flag and brace) reads, but the player's own Hold flag and
  its white "< >" drag pill draw over the troops' legs, so the formation glyph under them is hidden. This happens
  whenever the player holds where the line stands, which is how a Square is usually made.
- **Fix:** draw the Hold flag's drag pill behind units (or fade it to 50% while a formation glyph shows under it).
  Until then, shot 2 of `video-2.md` (Hold at 700 lu, where the Square forms) shows the pill on the Square; if the
  fix is not in before recording, set the Hold point 40-60 lu behind the line and re-check that the Square still
  forms on the same tick.

### S3-3. Rampage: the claw burst reads, the growth does not

- **Where:** Bronze, `w1.bronze` seed 5, a Hydra Rampage stack at 72.15 s around 408 lu. Screenshot
  `drop2-review/art-rampage.webp`.
- **What:** each stack shows a claw burst and the "+" pip, which reads. The 4% size step per stack is not visible at
  game scale: after its stacks the Hydra looks the same size.
- **Fix:** a short squash-and-stretch pulse on each stack (about 110% then settle), and a small stack counter on the
  pip (1, 2, 3), so the build-up is visible without relying on the growth.

### S3-4. 1280 x 720: troops are small next to the HUD

- **Where:** every shot at 1280 x 720 (the right half of each contact sheet).
- **What:** at 1280 x 720 the troops are drawn smaller relative to the screen than at 844 x 390. The
  tells still read where they read at 844, but the three S2 cases get worse. Not a drop-2 bug: the camera scale is
  the same for every troop.
- **Fix:** none for drop 2; noted so the lead re-judges S2-1 to S2-3 at 1280 as well as 844 after the fixes.

## AI-tells pass

Every drop-2 body seen has its own reason to look the way it does: the Mammoth Matriarch's bulk and blanket, the
Hydra's long crested neck, the Lindworm's long low body, the Sapper's goggles. No body is a palette swap of another
troop. Two things fail the "would fit ten other
games" test and are covered above: the green breath (S2-1, a generic "poison fire") and the Focus glow (S2-2, a
generic "power up" shine). No placeholder art was seen in play. The Spotting arc and the Tunnel furrow are good
examples of an effect that belongs to its rule.
