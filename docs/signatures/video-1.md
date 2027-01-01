# Signatures drop 1: the owner's video (milestone R, step R3)

The owner checks drop 1 by watching it (DESIGN A18.17.14, G10). This is the script: about 2 minutes of real battles,
phone size, each signature mechanic once, with a short title card before each shot. The orchestrator writes the Danish
words; the cards and the table give the English line each shot is about.

**Status (2026-12-26): recorded** on 0a3f957f (`origin/main-ipy06f`, R2F merged and REVIEW's spot-check passed), with
the seeds re-scanned there and shot 4 staged with the player's own Hold. Round 2 (REVIEW's FIX on 7c623747): shot 10's
follow camera moves every frame, ART S3-4's big shield chunks are in `fx.shatter` and shot 11 is taken again with them,
card 04 names what the Phalanx adds, and shot 3 holds the tip a second longer. What the tree changed and what each
shot shows: `reports/d1-video.md`. Re-record only from a tree that changes drop 1's numbers, art or captions; re-run
the scan first (below).

## The rules

- **The game, not tools.** Every battle shot is a real battle on the game's own battle screen (HUD, lane, art), in a
  dev build with `?dev=1&sig=1&game=1`. No dev page, no panel, no console on screen. Shot 3 is the War Path's own level
  sheet.
- **Phone size:** a viewport of 844 × 390 (phone landscape) at device scale 2 (1688 × 780 frames), 30 fps.
- **Stepped, not real time.** Playwright's clock drives the page (`performance.now`, timers, `requestAnimationFrame`),
  and every frame advances the game by exactly 1/30 s before its screenshot; CSS animations are paused and set to the
  same clock. So the machine's load cannot drop or stretch a frame, and a take is the same battle every time.
  Playwright's `recordVideo` was tried first: it records the page at CSS size (844 × 390, padded into the frame) at
  25 fps, and under this machine's load (4 cores shared with other jobs) its frames came unevenly
  (`reports/d1-video.md`).
- **No sound in the file.** Playwright records no audio and this container has no audio output. The capture logs every
  cue the view asks the audio service for, by tick, so the report says which sound fires on each beat; how it sounds is
  heard in the game.
- **Both sides are AI**, except in shot 4. Side 0 (you, blue, left) is the dev autopilot (the Balanced brain at tier
  V); side 1 (orange, right) is the Quick Battle General, Kettle, at Normal (tier IV). Each side's loadout is set for
  the shot, so the AI can only train the cards that show the mechanic. In shot 4 side 0 is a scripted player
  (`stage3.mjs`): it trains its tray slots in a fixed order, sets Hold at 900 lu and Charges at 16 s, through the
  game's own commands. The battles are deterministic: the same seed plays the same battle, in the browser as in the
  headless scan (every beat in the table landed on the scan's tick).
- **Normal speed (1×).** Battle time below is the sim clock (`tick / 20` seconds after the countdown).
- **One caption per shot.** The game's first-seen captions (Momentum, Cover, Raider, Aimed Shot, Hardened, Stagger)
  show once per profile, one at a time, with 10 s between them. Before each take the preview save's
  `tutorial.hintsShown` (storage key prefix `ageborn.sig1/`) marks every drop-1 caption family as seen except the
  shot's own, so no other caption takes its turn. The HUD's one-time hints (the flag drag, the power drag, the fort
  drag: `ageborn.hud.flagHint`, `ageborn.hud.powerDragHint`, `ageborn.hud.fortHint`) count as seen; they would
  otherwise walk a pointing hand over the lane.

## How to stage a shot

The tools live in `S/d1video/tools/` (S: the scratchpad): `scan.mts` (the headless seed scan), `stage3.mjs` (shot 4's
scripted player), `shots.mjs` (the table below as data), `capture.mjs` (the stepped capture), `cards.mjs` (the title
cards) and `join.sh` (ffmpeg).

1. `npm run dev`, then open `http://localhost:5173/?dev=1&sig=1&game=1` at 844 × 390 with Playwright's clock installed
   (`page.clock.install()` before the page loads). Set the save past onboarding (step 4, three matches played,
   `wp.stone.l01` cleared) with the caption counts above, and wait for Home.
2. In the page, build the shot's battle with the game's own setup code and start it:

   ```js
   const { quickBattle } = await import('/src/app/matchSetup.ts');
   const { contentFor } = await import('/src/content/drops.ts');
   const content = contentFor({ signatures: 1 });
   const setup = quickBattle(null, content, { generalId: 'kettle', displayName: 'Kettle', format: FORMAT, seed: SEED, tier: 4 });
   const pad = (a) => [...a, ...Array(7 - a.length).fill(null)];
   for (const [side, cards] of [[0, YOU], [1, AI]]) {
     const lo = setup.config.sides[side].loadouts[AGE];
     setup.config.sides[side].loadouts[AGE] = { ...lo, units: pad(cards) };
   }
   const c = window.__agebornDev.controller;
   c.setAutopilot(true); // false for shot 4
   c.startSetup(setup);
   ```

   `quickBattle(null, …)` matters: it is the setup the seeds were found with (cards at level 1, Kettle's turrets and
   powers kept). A setup built from the owner's save would play a different battle. For shot 4, before the battle
   starts, hook the scripted player on the session: `session.onTick((events, sim) => { for (const cmd of
   script(sim.state, events)) session.issue(cmd); })` with `script = makeStage3({ order: [0, 1, 0, 1, 2], then: [0, 1],
   holdTick: 1, holdLu: 900, chargeTick: 320 })`. It issues after each tick, so its commands land on the next one, as
   in the scan. It asks for its next troop every tick until it can pay: silent in this take, but with sound every
   refusal plays `ui_deny`.
3. Wait for the battle's unit sheets (`session.artReady()`), pause the clock (`page.clock.pauseAt`), then
   `await __agebornDev.fastForward(START * 20 - 45)`. Step about 1.5 s of frames unrecorded (the camera settles and the
   fast-forward's backlog of effects clears) until the shot's start tick, then record (shots 6, 8 and 9 warm up for
   4.5 s: a toast the fast-forward queued, the autopilot's "Research complete", needs that long to run out, and a cry
   the fast-forward ran counts against the War Cry sound's 4 s gap): per frame `page.clock.runFor`
   (33, 33, 34 ms), set the paused CSS animations to `performance.now()`, screenshot.
4. Point the camera with the battle view's own commands, or leave it on the front where the table says "front". A
   fixed view is one `__agebornDev.view().cameraCommand({ t: 'center', x })` at the start (the minimap tap, eased over
   300 ms). A follow scrubs every frame: `cameraCommand({ t: 'scrub', x })` (the minimap drag, 1:1) to the unit's
   interpolated x as the view drew it (`view().stagingDebug()`, `simX`) plus 120 lu. Never repeat the eased `center`
   to follow: each one eases out to a stop, and the pan lurches at the rate it is issued.

The seeds were found by `scan.mts` on 0a3f957f (`npx tsx ../d1video/tools/scan.mts <shot> 24` from the worktree;
`SHOT_DETAIL=8 SEEDS=…` prints the beats with positions; `SCRIPT='{…}'` changes shot 4's script). On a new tree, re-run
it before recording: if a beat moved, take the scan's new time.

## The shots

Lane positions are lu from your base (0) to the AI's base (2,000). "W1" formats are one-age wars. Each battle shot
follows a title card (1.7 s) that names it in plain English.

| # | Mechanic | Format, seed (backups) | You (side 0) | AI (side 1) | What happens (battle time) | Record | Camera |
|---|---|---|---|---|---|---|---|
| 0 | Title | Home of `?dev=1&sig=1&game=1` | | | the game opens on Home | 3 s | |
| 1 | **Cover** | `w1.bronze`, 6 (8, 10) | Shield Bearer, Javelineer, Cretan Archer | Javelineer, Rhodian Slingers, Hoplite | The AI's javelins glance off your Shield Bearer at about 946 lu (16.6, 17.9, 19.4 s): a white star on the shield, the hit softer, while your Javelineers shoot from behind it. The Cover caption shows (16.6 s). | 14.5-23.5 s | front |
| 2 | **Stagger** | `w1.bronze`, 1 (14, 20) | Hoplite, Javelineer, Phalangite | Belly Bowman, War Chariot, Javelineer | A Belly Bowman at about 1,265 lu aims at your Hoplite (the reticle and its sight line); every third blow of the Hoplite staggers it and spoils the shot (21.4, 24.4 s; a Javelineer is spoiled at 16.6 s). The Aimed Shot caption shows. | 17.5-26.5 s | center 1,250 |
| 3 | **The War Path tip** | Home, War Path, Stone level 2 | | | The map opens on Stone level 2, "Hold the Line" (Pip Quickstep); a tap opens its level sheet, a swipe brings up the tip: "The enemy rushes: Hold at the flag, then Charge. The run-up builds only on Charge." At 844 × 390 the tip sits below the sheet's fold. The tip stays up about 3.5 s, long enough to read its 16 words. | 6.5 s | |
| 4 | **The Phalanx, on your own Hold** | `w1.bronze`, 6 (any: the opening is the same in 24 of 24 seeds) | Shield Bearer, Phalangite, Javelineer; scripted: trains slots 0, 1, 0, 1, 2, then 0, 1 in turn; Hold at 900 lu from the first tick; Charge at 16 s | Hoplite, Javelineer | Your Phalangite steps in behind your Shield Bearer at about 800 lu and the Phalanx forms (12.45 s: its band, glyph and spear-set pose): the spear troop right behind the shield hits harder (+25%, A18.17.5; `formation.phalanx.rule`). Hold keeps the pair together against the AI's Hoplites, then Charge (16.05 s): the line advances and breaks the push (four against one at 28 s). The Phalanx lasts to 28.4 s. The card says what it adds: "A spear troop right behind a shield hits harder. Hold keeps the pair together, then Charge." | 11-23 s | front |
| 5 | **Momentum** | `w1.medieval`, 12 (4) | Destrier Knight, Footman, Longbowman | Crossbowman, Footman, Friar | Your Destrier Knight leaves the gate and, after a clear run on Charge, charges (couched lance, dust, the charging icon): its charge swing starts at 29.2 s (tick 584) and the lance lands at 29.95 s (tick 599, `clash_crash`), a hit for double that kills a Footman of the AI's Shield Wall at about 400 lu. The Momentum caption shows as the run starts. | 26.3-35 s | front |
| 6 | **The Wedge** | `w1.bronze`, 13 (23, 18) | War Chariot | Javelineer, Rhodian Slingers, Hoplite | Two of your War Chariots charge side by side at about 450-530 lu: the Wedge forms (63.8 s), both charge swings start at 64.5 s (tick 1290) and the hits land at 64.9 and 65.1 s (ticks 1298 and 1302, a `clash_crash` each), each also hitting the troop behind; two troops fall at 65.1 s. Again at 80.1 s. | 62-70 s | front |
| 7 | **The Pack** | `w1.stone`, 7 (11, 1) | Hunting Wolves, Sabertooth, Beast Caller | Bonker, Pebbler, Spear Hunter | Your two wolf pairs (four beasts) meet at about 1,000 lu and form a Pack (13.1 s, the paw glyph): they run and bite faster. | 10-18 s | front |
| 8 | **Hardened** | `w1.bronze`, 6 (1, 14) | War Elephant, Hoplite | Javelineer, Rhodian Slingers, Discus Thrower | Javelins clink off your War Elephant at about 680-1,070 lu (every 1.3 s from 57.1 s): every small hit is 6 weaker; it walks on. The Hardened caption shows. | 57-65.5 s | front |
| 9 | **War Cry** | `w1.stone`, 1 (6, 10) | Elk Chieftain, Bonker, Hunting Wolves | Bonker, Pebbler, Tuskback | In a fight at about 1,060 lu your Elk Chieftain sounds its horn: the War Cry ring goes out and the troops around it move and hit harder for 4 s (112.0 s; again at 131.3 s). | 110-118 s | center 1,040 |
| 10 | **Raiders and Plunder** | `w1.medieval`, 1 (3, 8) | Brigand, Footman, Longbowman | Longbowman, Crossbowman, Yeoman Archer | Your Brigand runs past the AI's Longbowman (1,331 lu, 12.2 s) and Yeoman Archer (1,588 lu, 14.8 s) without stopping, reaches the base and steals 3 gold with each hit there (coins fly to your gold, from 18.7 s). The Raider caption shows. | 10.5-22 s | follow the Brigand (scrub to it + 120 lu every frame), the AI's base from 18.2 s |
| 11 | **Shatter** (in place of the testudo while the Legion is held back) | `w1.medieval`, 2 (3, 1) | Flailman, Crossbowman, Longbowman | Footman, Longbowman | The AI's Footmen lock a Shield Wall at about 1,020 lu (13.9 s; three Footmen from 15.4 s); your Flailman's blows go over their shields and break them (14.1, 15.1, 16.1 s and on): each break throws two or three big dark wooden chunks of the shield up over the pile (ART S3-4). | 12-20.5 s | front |
| 12 | End | shot 11's battle, run to its end | | | Victory at 4:49: the Result screen, its rewards coming in. | 4 s | |

About 2 minutes with the cards: 104 s of shots and twelve 1.7 s cards (the opening card and one before each of shots
1-11).

## What each shot must show clearly

| Shot | The tell (A18.17.10) | The sound |
|---|---|---|
| Cover | `fx.cover_glance` on the shield, the hit softer | `shield_glance` |
| Stagger | the heavier swing, `fx.shove_dust`, the target reels (daze stars); the Belly Bowman's `fx.aim_line` cut short | `stagger_thud` |
| War Path tip | the level sheet's "Tip" row, readable at phone size | |
| Phalanx | `fx.formation_band`, the Phalanx glyph, the spear-set pose | `pike_set` |
| Momentum | `fx.momentum_trail`, the charging icon, `fx.charge_hit` | `charge_rise` |
| Wedge | the Wedge glyph, two `fx.charge_hit`s | `charge_rise_bronze` |
| Pack | the Pack glyph, the faster run | |
| Hardened | `fx.hardened_clink` on light hits, a normal hit from a big one | `armour_clink` |
| War Cry | `fx.war_cry_ring` | `warcry_horn` |
| Raiders and Plunder | `fx.raider_trail`, the raid icon, `fx.plunder_coins` at the base | `raid_dash`, `plunder_coins` |
| Shatter | `fx.shatter`: the crack star and the shield's big dark chunks thrown over the pile (ART S3-4), the Shield Wall glyph | `shield_shatter` |

A shot whose tell is missing, unclear at phone size or late is not cut around: it goes back to VIEW or ART before the
owner sees the video.

## Scan results on 0a3f957f (n = 24 seeds per shot)

| Shot | Seeds with the beat | Earliest | Notes |
|---|---|---|---|
| Cover | 14 of 24 | 16.4 s | the first glances are the same in most seeds (the bots open alike) |
| Stagger (a spoiled shot) | 18 of 24 | 21.4 s | seeds 1, 14 and 20 spoil the Belly Bowman twice (21.4/24.4 s); seed 21 once (22.1 s) |
| Phalanx (staged) | 24 of 24 | 12.45 s | it lasts 10.5-18 s; seed 6 15.9 s |
| Momentum | 9 of 24 | 29.2 s | seed 5 (eb994e9's choice) first charges at 66.3 s |
| Wedge (chariots only) | 14 of 24 | 63.8 s | seed 4 (eb994e9's choice) forms at 70.7 s |
| Pack | 24 of 24 | 13.1 s | |
| Hardened (hits on the elephant) | 17 of 24 | 49.4 s | seed 2 (eb994e9's choice) has none in 3 minutes |
| War Cry (the Elk) | 13 of 24 | 78.1 s | seed 11's cry at 112.4 s has your power land on it 0.5 s later; seed 1's at 112.0 s is clear |
| Raiders and Plunder | 24 of 24 | 12.2 s | seed 1 runs past two shooters first |
| Shatter on a Shield Wall | 24 of 24 | 14.1 s | three deck pairs tried, the same opening in each |
