SHIP 7f458d2e

# R8 release review: battle look and motion

Candidate `main-ipy06f` at 7f458d2e against live R7 (`main` af76cfbe). Production builds of both under `/ageborn/`, no
dev flag in the look (the dev hooks only start the match, run the autopilot and fast-forward between looks).
Playwright Chromium with SwiftShader, DPR 2.

## What I played

Six whole Quick Battles (Short format, from Stone through Bronze to Medieval, played to the result screen) with the
autopilot against Captain Kettle: 844x390 default, 844x390 Reduce motion, 667x375 Lite, 568x320, 844x340 and 1280x720.
Each had 16 s in real time at the start, then fast-forward steps of 700 ticks with 6 s real time and screenshots after
each, to the result. I also took a real-time camera test at 844x390 with the base and follow buttons, with the camera's
scale and centre logged every frame. Then the Combat Medic's death at game scale on the capture page, both teams.

## Results

- **No jumps, flicker, floating or cut-off in battle.** HP bars, damage numbers, the age-up banner ("Bronze Age!",
  "Medieval Age!"), the research toast, the base alert, the Overdrive tag, the turret "+" mounts and the result screen
  all sit right at every size. This includes 568x320 and 844x340, where the roomier view has the least height. No page
  or console errors in any run.
- **The zoom is calm.** During play, the camera's scale changes only where the view approaches a base (from about 0.72
  to 0.90 at 844x390), and it eases. The base button's jump and the follow button's return each ease over about
  0.4 s; the largest step I logged was 5% of scale per drawn frame at SwiftShader's roughly 30 fps, so about 2.5% at
  60 fps. Nothing snaps (`r8-battle/camera-jump-to-base-and-back-844.webp`).
- **Bigger cards:** they fit the tray at every size and never cover the lane.
- **Motion nits:** the Combat Medic keeps his helmet on through the whole death and falls cleanly, both teams
  (`r8-battle/combat-medic-death-844-both-teams.webp`). The other changed deaths I reviewed in R7 and the motion-nits
  rounds play the same.
- **Switches that stay off:** nothing from the signature drops (no Focus pips, formation glyphs, Shield Wall plate or
  War Cry rims), the Mint, the upgrade paths, the Samurai Age or the merged Future showed in any battle.
- **Lite and Reduce motion:** both battles played to the end and look as they should (no particles in Lite; steady
  camera and no shake in Reduce motion).
- **AI tells pass (ai-tells.md Part 8) on what is new:** the roomier frame, the camera ease and the turret hint's words
  belong to the game's own HUD and camera rules. The announcer's battle look is only the existing banners and result
  screen. Nothing generic or placeholder-like showed.

## Findings

None that block, none to fix soon.

- **Nit, test coverage, not a fault:** the Short format reaches only Stone, Bronze and Medieval, so this round saw no
  battle beyond Medieval. The later ages' units were covered frame by frame in the R7 battle review and have not
  changed since, apart from the Medic.

## Screenshots (docs/reviews/r8-battle/)

`battle-844x390-whole-match.webp`, `battle-568x320-whole-match.webp`, `battle-844x340-whole-match.webp`,
`battle-1280x720-top-reduce-motion-844-bottom.webp`, `camera-jump-to-base-and-back-844.webp`,
`combat-medic-death-844-both-teams.webp`.
