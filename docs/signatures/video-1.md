# Signatures drop 1: the owner's video (milestone R, step R3)

The owner checks drop 1 by watching it (DESIGN A18.17.14, G10). This is the script: about 2 minutes 15 seconds of
real battles, phone size, each signature mechanic once. **Record nothing until GATES' table is in and REVIEW job 9
has passed** (PLAN section 9): the numbers and the art must be the ones that ship. The orchestrator cuts the video and
writes the Danish words; this script gives the English line each shot is about.

## The rules

- **The game, not tools.** Every shot is a real battle on the game's own battle screen (HUD, lane, art, sound), in a
  dev build with `?dev=1&sig=1`. No dev page, no panel, no console on screen.
- **Phone size:** a viewport of 844 × 390 (phone landscape) at device scale 3, recorded at 60 fps with sound.
- **Both sides are AI.** Side 0 (you, blue, left) is the dev autopilot (the Balanced brain at tier V); side 1 (orange,
  right) is the Quick Battle General, Kettle, at Normal (tier IV). Each side's loadout is set for the shot, so the AI
  can only train the cards that show the mechanic. The battles are deterministic: the same seed plays the same battle.
- **Normal speed (1×).** Battle time below is the sim clock (`tick / 20` seconds after the countdown).
- **Captions on.** The game's first-seen captions (Momentum, Cover, raiders, aimed shots, the testudo) show once per
  profile. Before each take, clear the preview save's `tutorial.hintsShown` keys that start with `sig.` (storage key
  prefix `ageborn.sig1/`), so the shot's own caption appears.

## How to stage a shot

1. `npm run dev`, then open `http://localhost:5173/?dev=1&sig=1&game=1` at 844 × 390. Wait for the title.
2. In the page, build the shot's battle with the game's own setup code and start it with the autopilot on:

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
   c.setAutopilot(true);
   c.startSetup(setup);
   ```

   `quickBattle(null, …)` matters: it is the setup the seeds were found with (cards at level 1, Kettle's turrets and
   powers kept). A setup built from the owner's save would play a different battle.
3. Fast-forward to the start of the shot's window: `await __agebornDev.fastForward(START * 20)`. Check that the units the
   table names are where it says (a mismatch means the build changed since the scan: use a backup seed, or re-run the
   scan, below).
4. Point the camera with the battle view's own command: `__agebornDev.view().cameraCommand({ t: 'center', x })` (the
   minimap tap, eased over 300 ms), or leave it on the front where the table says "front". Then record the window.

The seeds were found by `S/sig/video/scan.mts` (headless, the same setup code and the app's own bot seeds, on
`eb994e9`; `npx tsx ../sig/video/scan.mts <shot> 24` from the worktree, `SHOT_DETAIL=1 SEEDS=…` for the beats).
Re-run it on the final tree before recording: if a beat moved, take the scan's new time.

## The shots

**Before recording (R2, D1R2-ART S2-1):** the times below drifted with the tuning. Re-run the scan on the tree that
ships and take the new times. Shot 3 cannot be found by seed scanning alone, so stage it with the player's own Hold:
`w1.bronze`, seed 2, train Shield Bearer and Phalangite in turn (tray order 0, 1, 0, 1, 2), Hold at about 900 lu, then
Charge at 40 s. On 9f9bc0c the Phalanx forms at 12.9 s and holds for 8 s. That is "Hold to form up, then Charge", the
tactic A18.17.5 wants players to learn.

Lane positions are lu from your base (0) to the AI's base (2,000). "W1" formats are one-age wars.

| # | Mechanic | Format, seed (backups) | You (side 0) | AI (side 1) | What happens (battle time) | Record | Camera |
|---|---|---|---|---|---|---|---|
| 0 | Title | the title screen of `?dev=1&sig=1` | | | the game opens | 4 s | |
| 1 | **Cover** | `w1.bronze`, 6 (8, 10) | Shield Bearer, Javelineer, Cretan Archer | Javelineer, Rhodian Slingers, Hoplite | The AI's javelins glance off your Shield Bearer at about 946 lu (16.6, 17.9, 19.4 s) while your Javelineers shoot from behind it. The Cover caption shows. | 13-25 s | front |
| 2 | **The stagger shove** | `w1.bronze`, 21 (1, 2) | Hoplite, Javelineer, Phalangite | Belly Bowman, War Chariot, Javelineer | A Belly Bowman at about 1,265 lu aims (its sight line shows); every third blow of your Hoplite staggers it and spoils the shot (19.4, 22.4, 25.4 s). The aimed-shot caption shows. | 16-27 s | center 1,250 |
| 3 | **The Phalanx** | `w1.bronze`, 21 (6, 4) | Hoplite, Phalangite, Javelineer | War Chariot, Hoplite, Javelineer | Your Phalangite steps in right behind your Hoplite at about 940 lu and the Phalanx forms (its band and glyph show, 67.4 s); the spear hits harder from the second rank. | 64-76 s | front |
| 4 | **Momentum** | `w1.medieval`, 5 (18, 12) | Destrier Knight, Footman, Longbowman | Crossbowman, Footman, Friar | After a clear run your Destrier Knight charges (dust trail, the charging icon): its lance hits a Crossbowman at about 660 lu for double and knocks it back (38.5 s), and charges again at 43.3 s. The Momentum caption shows. | 35-47 s | front |
| 5 | **The Wedge** | `w1.bronze`, 4 (15, 12) | War Chariot | Javelineer, Rhodian Slingers, Hoplite | Two of your War Chariots charge side by side at about 740 lu: the Wedge forms (61.6 s), each charge also hits the troop behind and knocks back further; again at 75.0 s. | 58-70 s | front |
| 6 | **The Pack** | `w1.stone`, 7 (11, 1) | Hunting Wolves, Sabertooth, Beast Caller | Bonker, Pebbler, Spear Hunter | Your two wolf pairs (four beasts) meet at about 1,000 lu and form a Pack (13.1 s): they run and bite faster. | 10-22 s | front |
| 7 | **Hardened** | `w1.bronze`, 2 (17, 8) | War Elephant, Hoplite | Javelineer, Rhodian Slingers, Discus Thrower | Javelins and sling stones clink off your War Elephant's hide at about 1,020-1,130 lu (from 48.5 s): every small hit is 6 weaker; it walks on. | 46-58 s | front |
| 8 | **War Cry** | `w1.stone`, 11 (10, 6) | Elk Chieftain, Bonker, Hunting Wolves | Bonker, Pebbler, Tuskback | In a fight at about 960 lu your Elk Chieftain sounds its horn: the War Cry ring goes out and the troops around it move and hit harder for 4 s (114.8 s; again at 126.8 s). | 112-124 s | front |
| 9 | **Raiders and Plunder** | `w1.medieval`, 1 (3, 8) | Brigand, Footman, Longbowman | Longbowman, Crossbowman, Yeoman Archer | Your Brigand runs past the AI's Longbowman (1,331 lu, 12.2 s) and Yeoman Archer (1,588 lu, 14.8 s) without stopping, reaches the base and steals 3 gold with each hit there (coins fly, from 18.9 s). The raider caption shows. | 10-24 s | follow the Brigand (center on it every second), the AI's base at the end |
| 10 | **The testudo** | `w1.bronze`, 7 (20, 8) | the Legion, Javelineer | Javelineer, Rhodian Slingers, Cretan Archer, Phalangite | Your Legion locks its shields into the testudo under the Cretan Archers' arrows at about 640-800 lu; the arrows glance off the shell (from 47.8 s) and it walks on at half pace. The testudo caption shows. | 45-57 s | front |
| 11 | End | the Result screen of shot 10's battle, or the title | | | | 4 s | |

About 2 minutes 15 seconds with the two 4 s cards. If the Legion is still held back at the switch (PLAN section 9,
R1), shot 10 shows what comes with it and says so.

## What each shot must show clearly

| Shot | The tell (A18.17.10) | The sound |
|---|---|---|
| Cover | `fx.cover_glance` on the shield, the shot stopped | `shield_glance` |
| Stagger shove | the heavier swing, `fx.shove_dust`, the target reels; the Belly Bowman's `fx.aim_line` cut short | the swing's hit |
| Phalanx | `fx.formation_band`, the Phalanx glyph | `pike_set` |
| Momentum | `fx.momentum_trail`, the charging icon, `fx.charge_hit` | `charge_rise` |
| Wedge | the Wedge glyph, two `fx.charge_hit`s | `charge_rise` |
| Pack | the Pack glyph, the faster run | |
| Hardened | `fx.hardened_clink` on light hits, a normal hit from a big one | `armour_clink` |
| War Cry | `fx.war_cry_ring` | `warcry_horn` |
| Raiders and Plunder | `fx.raider_trail`, the raid icon, `fx.plunder_coins` at the base | `raid_dash`, `plunder_coins` |
| Testudo | `fx.tortoise_lock`, `fx.shield_glance` on the roof | `legion_lock`, `legion_glance` |

A shot whose tell is missing, unclear at phone size or late is not cut around: it goes back to VIEW or ART before the
owner sees the video.

## Scan results on eb994e9 (n = 24 seeds per shot, 3 minutes each)

| Shot | Seeds with the beat | Earliest | Notes |
|---|---|---|---|
| Cover | 16 of 24 | 17 s | the first glances are the same in most seeds (the bots open alike) |
| Stagger shove | 23 of 24 | 19 s | a spoiled Belly Bowman or War Chariot |
| Phalanx | 15 of 24 | 54 s | forms and re-forms as the line moves |
| Momentum | 14 of 24 | 29 s | |
| Wedge | 16 of 24 (chariots only) | 62 s | with a Hoplite in the deck only 6 of 24 (90 s); Destriers 2 of 24; Tuskbacks 6 of 24 |
| Pack | 24 of 24 | 13 s | |
| Hardened | 24 of 24 | 49 s | |
| War Cry | 17 of 24 (the Elk) | 78 s | the Aulos Piper's tune: 12 of 24 from 60 s, a quieter tell |
| Raiders and Plunder | 24 of 24 | 18 s | seed 1 runs past two shooters first |
| Testudo | 22 of 24 | 41 s | seed 7 has the Cretan Archers' arcs on the roof |
