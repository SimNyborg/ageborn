## R7 BATTLE (7e9d507a): SHIP

Reviewer: R7-BATTLE (battle look and motion). Live R6 = `cf00f0c9`, candidate R7 = `7e9d507a` (`main-ipy06f` has only
documents since).

## Summary

Nothing in battle look and motion blocks R7. The new deaths (soft landing dust, the Bulldozer wreck, the Friar, the
Combat Medic's helmet) and motion v2 for the Future and Cosmic Rares, Epics and Legendaries play cleanly next to their
R6 neighbours. No body hangs in the air, hops back toward its killer, vanishes early or is cut at a sheet edge. The
reach retarget (A2.7) changes who a troop hits, always to a nearer enemy in reach, and adds no visible snapping,
back-and-forth or swings at air. The item 61 P1 battle HUD keeps the front of the lane clear at 844x390 and 667x375,
and the evolve flash, the age banner and power hits still read. Frame time and the JS heap are the same as R6 within
noise. Three nits, none for the release.

## How I tested

Production builds of both trees (`npm ci`, `npm run build`, `vite preview` under `/ageborn/`), Playwright's Chromium
with SwiftShader WebGL, DPR 2. Battles were played two ways:

- **The real app** (`?dev=1&game=1&autopilot=1`): the first battle from a fresh save and a Quick Battle on a
  match-30 profile, at 844x390 and 667x375, screenshots every 3 s; a burst-capture of every age-up and power impact.
- **The capture page** (`?dev=1#capture`, the same renderer and sim, stepped one frame at a time) with my own
  scenarios on both builds, a per-frame log of every view entity (drawn x, dying flag) and every `attackStarted`,
  `died` and `knockback` event, and frame strips at game scale (923 lu wide on the phone, 1,400 lu on the desktop).

## Checks and results

| # | Check | Result |
|---|---|---|
| 1 | Deaths, hits and walks of the changed sheets in Stone, Bronze, Medieval, Gunpowder, Modern, Future, Cosmic (and Industrial): 11 mixed scrums, 5 Last Stand wipes, 5 knockback gauntlets, 4 power runs (chariots, iron horse, comets), Bulldozer, Friar and Medic deaths, about 120 deaths logged per build | Pass. Every corpse moves only away from its killer (0 lu toward the killer in every death, largest step 5.8 lu per frame, the death slide), lies on the ground, and fades after 86-102 frames in both builds. Deaths within 15 frames of a knockback (the kill-hop case: Thracian Raider, Aulos Piper, Tragic Chorus, Discus Thrower, Coal Miners, Dispatch Rider, Bomb Bowler, Bio Weaver, Star Mortar, Ion Ranger) fall and land; none rides the hop up. Colour and scale match their neighbours in every age. No page errors. |
| 1b | Sheet edges: every frame of every changed unit sheet (1x and HD) checked for trimmed art touching its cell edge | Pass. No frame touches an edge that did not already in R6 (the 34 older cases are unchanged from R6). New frames: 9-frame idles and 4-frame `ready` poses for Future and Cosmic, 12-frame crashes for the flyers. |
| 2 | A2.7 in motion: the same scrums on both builds, every target switch listed | Pass. The sim changed only where a troop stood beside an enemy it could not reach (the Bronze scrum: 3 switches in R6, 6 in R7). Every new switch goes to a nearer enemy in reach (for example Thracian Raider: Shield Bearer at 37 lu to Hoplite at 27 lu). No A to B to A flip that R6 does not also have, no new attack on a target behind the attacker, no walk-through. |
| 3 | Item 61 P1 HUD during play at 844x390 and 667x375 | Pass. Match 1 shows Pause, Speed, Evolve, the tray, gold and the three stance buttons; the emote, camera and Scouted controls and the padlock slot are gone. The lane (ground line near y 270-290 of 390) stays clear of every control; the lowest troops' feet stop just above the "Army" label, as in R6. The evolve flash, "Bronze Age!" banner and the power's impact read at 667x375. |
| 4 | Level marks with `?dev=1&marks=1`, levels 4, 7 and 10 in Stone, Medieval, Modern and Cosmic | Pass for the owner's decision. Marks sit on the body (Stone paint stripes, Medieval badges, Modern helmet foliage and shoulder patch, Cosmic crystal shards), move with walk and attack frames, and keep the age's outline and palette. See nit 3. |
| 5 | Frame time, 3-minute Quick Battle with the autopilot at 844x390, DPR 2, two runs per build alternated | Same as R6. Base: mean 30.3 / 30.8 ms, p50 33.3 / 33.3, p95 50.0 / 50.1, heap after GC 62.1 / 62.2 MB. Head: mean 30.4 / 29.7 ms, p50 33.3 / 33.3, p95 50.0 / 50.0, heap after GC 58.2 / 58.2 MB. SwiftShader renders on the CPU, so only the comparison means something, not the absolute numbers. |
| 6 | Desktop spot-check 1280x720 (Modern scrum, Future against Cosmic Legendaries) | Pass, no layout or scale drift. |
| 7 | `npm run typecheck` (both configs) on the candidate | Pass. |

## Findings

1. **Nit: the Bulldozer wreck hardly shows at game scale.** What: the new wreck and its smoke are drawn under the
   living units, as every corpse is, so the tanks and troops that killed it cover most of it; only the dark smoke puffs
   show. Where: `public/art/units/modern/bulldozer*` die frames, seen in a Modern fight against an Assault Gun and a
   Tankette. Why it matters: the wreck is the new part of this death and players mostly will not see it. How seen:
   `r7-battle/bulldozer-wreck-r6-top-r7-bottom.webp` (frames 200-260). Fix: not for R7. If the art round wants it
   read, make the smoke column taller so it rises above the units in front; keep the corpse layer as it is.
2. **Nit, not new: cavalry hit targets behind them.** What: when a Cuirassier and a Hussar ride past each other, they
   swing at a target 20-24 lu behind them while facing forward. Where: the Gunpowder scrum, identical in R6 and R7, so
   it does not come from A2.7. Fix: later, in the view: turn the swing toward a target that stands behind the
   attacker, or in the sim, pick a target in front first.
3. **Nit for the owner's marks decision: the Stone stripes are the flattest of the four marks.** What: the white
   paint stripes are flat white with a dark outline and no shading, where the Medieval, Modern and Cosmic marks take the
   body's light and shade. At game scale they read as paint, but crisper than the skin under them. Where:
   `public/art/marks/stone.json` and its sheet. How seen: `r7-battle/marks-stone.webp` beside
   `marks-medieval.webp` and `marks-modern-cosmic.webp`. Fix, only if the marks go live: give the stripes the skin's
   shadow tone on their lower edge and soften the outline to the body's outline colour.

## AI tells pass (ai-tells.md Part 8)

No placeholder art, generator residue or out-of-place shapes in the new deaths and motion; the Friar, Medic helmet and
Bulldozer wreck belong to their units. Nothing to report.

## What I did not test

Real GPUs, Safari and WebKit (SwiftShader only). The Samurai Age and the other switches that stay off in R7, except the
level marks.

## Screenshots (docs/reviews/r7-battle/)

`hud-match1-r7-844x390.webp`, `hud-match1-r6-844x390.webp`, `hud-match1-667x375-r7-top-r6-bottom.webp`,
`hud-quick-844x390-r7-top-r6-bottom.webp`, `evolve-and-power-667x375-r7.webp`,
`bulldozer-wreck-r6-top-r7-bottom.webp`, `friar-death-r6-top-r7-bottom.webp`, `last-stand-modern-medic-r7.webp`,
`hop-death-chariots-r6-top-r7-bottom.webp` (R6 the top two rows), `star-leviathan-death-r6-top-r7-bottom.webp`,
`marks-stone.webp`, `marks-medieval.webp`, `marks-modern-cosmic.webp`, `desktop-1280x720-fc-r6-top-r7-bottom.webp`.
