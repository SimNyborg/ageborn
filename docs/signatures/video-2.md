# Signatures drop 2: the owner's video (PLAN-2 8.9, step 7)

The owner checks drop 2 by watching it, as drop 1 (`video-1.md`). This is the script: about 2 minutes 10 seconds of
real battles at phone size, each drop-2 mechanic once (Burn, Focus, Backstep, Tunnel, Overrun, Rampage, Spotting, the
Firing Line, the Square) and the drop-1 families on drop-2 cards, with a short title card before each shot. The
orchestrator writes the Danish words; the cards and the tables give the English line each shot is about.

**Status (2026-12-28): drafted, not recorded.** The recording waits for the owner's answer on the formations (PLAN-2
8.10, step 3) and for REVIEW's play pass, which waits for the A2.7 targeting fix (that fix changes the sim, so every
seed below must be re-scanned on the tree that ships). The seeds and times were found on `main-ipy06f` at daea4ebe by
DROP2-STEP4's scan (`reports/drop2-captures/tools/`, below). If the owner switches a formation off, its shot is cut
and the card before it with it; the Square and the Firing Line shots are the ones at stake.

## The rules

As `video-1.md`, with three changes:

- **The game, not tools.** Every shot is a real battle on the game's own battle screen in a dev build with
  `?dev=1&sig=2&game=1`. No dev page, panel or console on screen. There is no War Path shot: drop 2 adds no level tip
  (see `reports/drop2-review-ui.md` S3-5).
- **Phone size and stepped frames**, exactly as `video-1.md`: 844 × 390 at device scale 2 (1688 × 780), 30 fps,
  Playwright's clock driving the page one 1/30 s step per frame, CSS animations on the same clock. No sound in the
  file; the capture logs every cue by tick.
- **Staging.** A shot's battle is Quick Battle against Captain Kettle at **Easy** (the scan's choice: at Normal the
  fights of most decks fold back onto side 0's base, where the tells sit under the base art and the build buttons),
  built through the game's own controller and then given the shot's seed and both sides' cards in the window's age:

  ```js
  const c = window.__agebornDev.controller;
  const base = c.quickBattle(FORMAT, 'easy').setup;           // the preview save of a fresh profile
  const pad = (a) => [...a, ...Array(7 - a.length).fill(null)];
  const sides = base.config.sides.map((s, i) => ({ ...s, loadouts: { ...s.loadouts, [AGE]: { ...s.loadouts[AGE], units: pad(i === 0 ? YOU : AI) } } }));
  c.setAutopilot(!SCRIPTED);
  const battle = c.startSetup({ ...base, config: { ...base.config, seed: SEED, sides } });
  ```

  Side 0 (you, blue, left) is the dev autopilot, except in the scripted shots, where side 0 trains its tray slots in a
  fixed order, one queued at a time, through `session.issue` after each tick (`lib.mjs` `stage({ script })`). The
  battle is deterministic: the same seed plays the same battle in the dev server, in the owner preview build and in
  every take (DROP2-STEP4 checked the beats of shots 1-3 and 5-13 on both builds: same tick; shot 4, War Cry, was scanned in the dev build only).
- **One caption per shot.** Before each take, mark every caption family as seen except the shot's own
  (`tutorial.hintsShown` in the preview save, storage prefix `ageborn.sig2/`), and the HUD's pointing hands as seen
  (`ageborn.hud.flagHint`, `ageborn.hud.powerDragHint`, `ageborn.hud.fortHint`). Without it the Burn shot shows the
  Cover caption (the Footmen's shields glance first) and the Spotting shot shows it too (the Iron Mantlet).

## How to stage a shot

1. `npm run dev`; open `http://localhost:5173/?dev=1&sig=2&game=1` at 844 × 390 with Playwright's clock installed
   before the page loads, on a fresh profile with the caption counts above; wait for `__agebornDev`.
2. Stage the shot as above (format, seed, both decks, script). Wait for `session.artReady()`, then
   `__agebornDev.fastForward(START * 20 - 45)`, pause the clock, step 1.5 s of frames unrecorded, then record.
3. Camera: "center X" is one `view().cameraCommand({ t: 'center', x: X })` at the start; "follow" scrubs to the unit
   every frame (`cameraCommand({ t: 'scrub', x })`), as `video-1.md` shot 10. Never repeat the eased `center`.
4. Before recording, run `scan.mjs` for the shot on the recording tree (`node scan.mjs <shot> 8 dev easy`): if the
   beat moved, take the scan's new time; if it is gone, take the next seed the scan lists.

## The shots

Lane positions are lu from your base (0) to Kettle's (2,000). Battle time is the sim clock (`tick / 20` s after the
countdown). "Scripted" lists the tray slots side 0 trains, in turn.

| # | Mechanic | Format, seed | You (side 0) | AI (side 1) | What happens (battle time) | Record | Camera |
|---|---|---|---|---|---|---|---|
| 0 | Title | Home of `?dev=1&sig=2&game=1` | | | the game opens on Home | 3 s | |
| 1 | **Firing Line** | `w1.gunpowder`, 2 (3, 6) | Fusilier, Corsair | Corsair, Grenadier, Highlander | Your two Fusiliers meet at about 755 lu and form a Firing Line (16.15 s): the front kneels, both fire harder over it. The Firing Line caption shows. | 14.5-22 s | center 760 |
| 2 | **The Square** against a charge | `w1.gunpowder`, 6 (3, 8); scripted 0, 0, 1, 0, 0, Hold at 700 lu from the first tick | Fusilier, Corsair | Cuirassier, Corsair | Kettle's Cuirassier charges your held Fusiliers at the flag: they close into a Square (41.85 s, about 700 lu) and its charge breaks on the levelled bayonets (the hit at about 42.5 s). The Square caption shows. | 40-48 s | center 700 |
| 3 | **Backstep** | `w1.gunpowder`, 1 (any of 1-6: the opening is the same) | Voltigeurs, Fusilier | Corsair, Highlander | Kettle's Corsair reaches your Voltigeurs at about 820 lu and each hops back 60 lu with a puff of dust (13.8 s), then fires again; again every 5 s at most. | 12-19 s | center 820 |
| 4 | **War Cry** on a drop-2 card | `w1.gunpowder`, 1 (3, 2); scripted 1, 2, 0, 1, 2 | Grand Marshal, Corsair, Fusilier | Corsair, Fusilier, Grenadier | Your Grand Marshal orders the advance: the War Cry ring goes out and the troops around him move and hit harder for 4 s (69.95 s, about 720 lu; again every 7 s). | 67.5-75 s | center 720 |
| 5 | **Focus** | `w1.industrial`, 3 (6, 8) | Steam Driller, Iron Mantlet, Riveter | Steam Golem, Riveter, Armored Car | Your Steam Driller works one heavy at about 900 lu: from its second hit the bite glows hotter, step by step, to white at its fourth (55.5 s). The Focus caption shows. | 52.5-60 s | center 900 |
| 6 | **The Iron Mantlet's wall and the Phalanx** | `w1.industrial`, 8 (5) | Iron Mantlet, Steam Driller, Carbineer | Riveter, Carbineer, Steam Golem | Your Steam Driller steps in behind your Iron Mantlet at about 724 lu and the Phalanx forms (52.45 s): the drill reaches past the shield and hits harder, while shots glance off the steel. | 50-57 s | center 724 |
| 7 | **The Wedge** on a drop-2 card | `w1.industrial`, 1 (2, 5) | Steam Golem | Carbineer, Riveter, Bomb Bowler | Two of your Steam Golems charge side by side at about 480 lu: the Wedge forms (56.25 s) and both piston punches land. | 54-61 s | center 480 |
| 8 | **Spotting** | `w1.industrial`, 1 (2-6: the same opening); scripted 2, 0, 1, 1, 2, 1 | Flare Spotter, Trench Mortar, Iron Mantlet | Carbineer, Riveter, Bomb Bowler | Your Flare Spotter marks an enemy and your Trench Mortar fires at it from beyond its own range: a dotted blue arc from the mortar to the marked target (19.05 s, the mortar at about 418 lu). | 16.5-23 s | center 600 |
| 9 | **Tunnel**, yours | `w1.industrial`, 1 (any of 1-6); scripted 1, 0, 2, 0 | Sapper, Riveter, Carbineer | Carbineer, Riveter, Coal Miners | Your Sapper, trained on Charge, digs in (the dirt mound and the furrow run along the lane with the burrowed pip on top), passes under the fight and comes up at Kettle's gate after the crack ring's 1.5 s warning (surfacing from 35.65 s at about 1,944 lu), then hits the base. | 30-39 s | follow the Sapper (scrub to it + 120 lu), Kettle's base from 35 s |
| 10 | **Tunnel**, at your gate | `w1.industrial`, 4 (3, 5, 7) | Riveter, Carbineer, Coal Miners | Sapper, Riveter, Carbineer | Kettle's Sapper surfaces at your gate (47.95 s, about 56 lu): the crack ring, the alert, and the Tunnel caption ("Train a melee troop now to block it"). Shown so the owner sees the warning the player gets; see the art review's S2-2 on how well it reads. | 45.5-53 s | center 160 |
| 11 | **Overrun** | `w1.stone`, 7 (2, 4, 6) | Mammoth Matriarch, Bonker, Pebbler | Bonker, Pebbler, Hunting Wolves | Your Mammoth Matriarch walks into Kettle's Bonkers and wolves at about 400 lu and tramples through them: each tumbles aside with dust (91.15 s on). The Overrun caption shows. | 89-96 s | center 400 |
| 12 | **Rampage** | `w1.bronze`, 5 (1, 3, 4, 7); scripted 1, 0, 2, 1, 0 | Hydra, Hoplite, Javelineer | Javelineer, Rhodian Slingers, Hoplite | Your Hydra's kills feed it: a little growth and a stack pip per kill, the second at 72.15 s at about 408 lu. | 68-75 s | center 410 |
| 13 | **Burn** | `w1.medieval`, 2 (1, 4, 6); scripted 1, 0, 2, 1 | Lindworm, Footman, Longbowman | Greatsword Knight, Crossbowman, Footman | Your Lindworm's breath sets Kettle's troops burning at about 760 lu (67.45 s): flames on the body for 3 s, a running burn number. The Burn caption shows. | 65-72 s | center 760 |
| 14 | End | shot 13's battle, run to its end | | | The Result screen, its rewards coming in. | 4 s | |

About 2 minutes 10 seconds with the cards: 96 s of shots, 3 s of title, 4 s of end and fourteen 1.7 s cards.

**Cut for length** (shots that can replace one above if the owner asks): Momentum on the Cuirassier
(`w1.gunpowder`, 4: its charge hit at 28.9 s at about 304 lu), the Carbineers' Firing Line (`w1.industrial`, 2:
16.0 s at 743 lu, the same beat as shot 1), the Steam Tractor's stagger spoiling a swing (`w1.industrial`, 6: you Steam Tractor, Carbineer, Kettle Steam Driller, Carbineer, Riveter; the first spoiled swing is a Riveter's at 44.95 s at about 684 lu; a spoiled Focus did not come up in six seeds), the Iron Mantlets'
Shield Wall and their glance (`w1.industrial`, 1, you Iron Mantlet, Carbineer, Kettle Carbineer, Harpoon Gunner, Riveter: the
wall forms at 15.8 s at about 950 lu, the first shot glances at 16.15 s) and the Hardened Dragoon (not scanned).

## What each shot must show clearly

| Shot | The tell (PLAN-2 6.4) | The sound (A13 stand-ins today, `d2-view.md`) |
|---|---|---|
| Firing Line | `kneel_fire` on the front rank, the Firing Line glyph, the forming dust | `stance_hold` (`sig.formed.firingLine`) |
| Square | the `square` pose (levelled bayonets), the glyph, the charge stopped | `brace_clank` (`sig.formed.square`) |
| Backstep | the hop back (`unitLeap`) with take-off dust (`fx.backstep_dust`) | `swing_whoosh` |
| War Cry | `fx.war_cry_ring` | `warcry_horn` |
| Focus | `fx.focus_heat` hotter each step, the heat ring from step 4 | `mat_armour`, pitched up a step at a time |
| Mantlet and Phalanx | `fx.cover_glance` on the steel, `fx.formation_band`, the Phalanx glyph | `shield_glance`, `pike_set` |
| Wedge | the Wedge glyph, two `fx.charge_hit`s | `charge_rise` |
| Spotting | `fx.spot_mark` on the target, the dotted arc of the `spotted` shot | `flare_pop` |
| Tunnel | `fx.tunnel_mound`, `fx.tunnel_trail`, the burrowed pip, `fx.surface_crack`, `fx.tunnel_burst` | `leap_land`, `step_mech`, `fort_crumble`, `fort_hit_stone` |
| Tunnel at your gate | `fx.surface_crack` at your gate, the alert, the caption | `fort_crumble` + `alert_heavy` |
| Overrun | the trampled troop's tumble and `fx.trample` | `step_heavy` |
| Rampage | the growth, the stack pips, `fx.rampage` | `hydra_bite` |
| Burn | `fx.burn` flames on the body, `fx.burn_tick`, the burning pip | `fuse_hiss` |

A shot whose tell is missing, unclear at phone size or late is not cut around: it goes back to VIEW or ART before the
owner sees the video. On today's tree three tells are weak at phone size (the art review's S2 findings: Burn's flames
on troops that die to the breath, Focus in a melee pile, the surfacing at your own gate); their shots are re-judged
after the fix round.

## Scan results on daea4ebe (Kettle at Easy, n = 6-8 seeds per shot)

| Shot | Seeds with the beat | Earliest (mid-lane) | Notes |
|---|---|---|---|
| Firing Line (Fusiliers) | 5 of 8 | 16.15 s | seeds 2, 3, 6 and 8 form at the same moment; 5 only at 143.7 s |
| Square (scripted Hold) | 4 of 8 | 41.85 s | seed 3 at 50.9 s, 5 at 54.0 s |
| Backstep | 6 of 6 | 13.8 s | every seed opens alike |
| Momentum (Cuirassier) | 2 of 8 | 28.9 s | seed 3 at 43.7 s |
| Focus (step 4) | 5 of 8 | 55.5 s | seeds 5 (72.0 s), 6 (86.3 s), 8 (87.6 s) |
| Phalanx (Driller behind Mantlet) | 2 of 8 | 52.45 s | seed 5 at 127.5 s |
| Wedge (Steam Golems) | 3 of 6 | 56.25 s | seeds 2 (84.5 s), 5 (64.3 s) |
| Spotting | 6 of 6 | 19.05 s | |
| Tunnel, yours (surfacing) | 6 of 6 | 35.65 s | every seed alike |
| Tunnel, at your gate | 5 of 8 | 47.95 s | seeds 3 and 7 at 49.45 s, 5 at 53.95 s |
| Overrun | 6 of 8 | 89.1 s | seed 4; seed 7's 91.15 s is the cleanest; seed 6's first tramples are at your gate |
| Rampage (second stack) | 6 of 8 | 72.15 s | seed 6's 70.0 s is at 256 lu, close to your base |
| War Cry (Grand Marshal) | 6 of 6 | 66.3 s | seed 4, at 477 lu; seeds 1 and 3 at 69.95 s |
| Shield Wall (Iron Mantlets) | 6 of 6 | 15.8 s | seeds 1, 4 and 5 alike |
| Burn (a target that keeps burning) | 6 of 6 | 67.45 s | the first burns (45.8 s) are at your gate, on Footmen that die to the breath |
