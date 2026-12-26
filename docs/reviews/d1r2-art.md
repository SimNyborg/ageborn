# REVIEW job 9, R2 (drop 1 in play): the art, the tells and the motion

Reviewer: D1R2-ART (one of three parallel R2 reviewers; the others cover the UI and strings, and the bots and new
players). Tree: `main-ipy06f` at 9f9bc0c (the Legion held back, `released: false`). Date: 2026-12-25.
Brief: `docs/signatures/PLAN.md` 9 (R2) and 10.8; DESIGN A18.17.1-A18.17.12, A11, A12; `docs/research/ai-tells.md`
Part 8.

## Verdict

**No S1. One S2, and it is a process fix, not an art fix** (the video's seed table has drifted, S2-1). Every drop-1
tell I could stage reads at 1x on the phone, looks finished, and plays its own sound. Eight S3 nits follow; none of them
should hold the switch-on. Exit criterion "no S1 or S2 open" is met once S2-1 is done (it needs no code change).

## How I played

- `npm ci`, `npm run dev`, then the game's own battle screen at `http://localhost:5173/?dev=1&sig=1&game=1`, staged
  the way `docs/signatures/video-1.md` stages its shots (`quickBattle(null, contentFor({ signatures: 1 }), …)`, Kettle
  at tier IV, the loadouts replaced, the first-seen `sig.*` captions cleared before each battle). No dev page: every
  frame below is the real HUD, lane, art and audio service.
- 28 battles in all (Stone, Bronze, Medieval; w1 formats), 25 played at 844 × 390 and 3 at 1280 × 720, plus 24 headless
  scans to find the beats. Side 0 was either the dev autopilot (as in the video script) or a scripted player that trains
  a fixed card order and sets Hold or Charge, so that cards the autopilot never buys (supports, Epics, Phalangites)
  showed up.
- Each battle was played at 1× in real time after a fast-forward to its window. A CDP screencast saved every rendered
  frame (JPEG, about 25 fps). The page also logged every sim event (`session.onTick`) and every cue the audio service
  was asked to play (`services.audio.play`), each with its tick and time. So every beat below is pinned to a tick, and
  each tell's frames could be pulled for that tick. All checks were made at device scale 1. The cited sheets are crops
  of those frames, enlarged 1-2.5× so the detail shows in this report.
- Sound: this container has no audio output, so I could not listen. I verified that each cue **fires on its beat**,
  once, and at a sane rate. That is the part a listener cannot easily check. Whether each cue **sounds right** still
  needs ears (AUDIO's listening notes, the owner's video).
- The Legion is not reachable in play (held back), so the known S2 "closed testudo shimmer" was not checked.

The staged scenes (seed, your cards → the AI's cards; "order" = the scripted player's train order by tray slot):

| Scene | Format, seed | You | AI | Side 0 | Window (battle s) |
|---|---|---|---|---|---|
| Cover (video shot 1) | w1.bronze, 6 | Shield Bearer, Javelineer, Cretan Archer | Javelineer, Rhodian Slingers, Hoplite | autopilot | 13-27 |
| Stagger + Aimed Shot (shot 2) | w1.bronze, 21 | Hoplite, Javelineer, Phalangite | Belly Bowman, War Chariot, Javelineer | autopilot | 15-29; also at 1280 × 720 |
| Phalanx (shot 3) | w1.bronze, 21 | Hoplite, Phalangite, Javelineer | War Chariot, Hoplite, Javelineer | autopilot | 62-78 |
| Wedge (shot 5) | w1.bronze, 4 | War Chariot | Javelineer, Rhodian Slingers, Hoplite | autopilot | 56-78 |
| Hardened (shot 7) | w1.bronze, 2 | War Elephant, Hoplite | Javelineer, Rhodian Slingers, Discus Thrower | autopilot | 45-60 |
| Momentum (shot 4) | w1.medieval, 5 | Destrier Knight, Footman, Longbowman | Crossbowman, Footman, Friar | autopilot | 33-49 |
| Raider + Plunder (shot 9) | w1.medieval, 1 | Brigand, Footman, Longbowman | Longbowman, Crossbowman, Yeoman Archer | autopilot | 9-26 |
| Pack, Leap, Summon (shot 6) | w1.stone, 7 | Hunting Wolves, Sabertooth, Beast Caller | Bonker, Pebbler, Spear Hunter | autopilot | 8-53 |
| War Cry horn (shot 8) | w1.stone, 11 | Elk Chieftain, Bonker, Hunting Wolves | Bonker, Pebbler, Tuskback | autopilot | 100-132 |
| Stone mix | w1.stone, 3 | Hide Shield, Pebbler, Tuskback, Boulder Hurler, Herbalist, Drum Shaman, Rockfall Shaman | Woolly Rhino, Bonker, Bolas Thrower, Atlatl Thrower, Torch Runner, Cave Bear, Pelt Rager | autopilot | 10-120 |
| Bronze mix | w1.bronze, 3 | Shield Bearer, Phalangite, Scorpion, Aulos Piper, Standard Bearer, Amazon Rider, Minotaur | War Elephant, Thracian Raider, Discus Thrower, Rhodian Slingers, Cretan Archer, Tragic Chorus, Belly Bowman | autopilot | 10-120 |
| Medieval mix | w1.medieval, 3 | Footman, Pikeman, Flailman, Mangonel, Herald, Kennel Master, Friar | Destrier Knight, Longbowman, Crossbowman, Squires, Ursa Paladin, Alchemist, Brigand | autopilot | 10-120 |
| Bronze Phalanx | w1.bronze, 2 | Shield Bearer, Phalangite, Javelineer | Hoplite, Javelineer | order 0,1,0,1,2; Hold at 900 lu, Charge at 40 s | 10-24 |
| Medieval Phalanx | w1.medieval, 2 | Footman, Pikeman, Longbowman, Destrier Knight | Squires, Longbowman, Destrier Knight | order 0,1,0,1,2,3; Hold 900, Charge 45 s | 15-34 |
| Woolly Rhino | w1.stone, 2 | Woolly Rhino, Bonker | Pebbler, Bonker, Boulder Hurler | order 1,0,1 | 34-44 |
| Flailman on Footmen | w1.medieval, 2 | Flailman, Crossbowman | Footman, Longbowman | order 0,0,1 | 13-35; also at 1280 × 720 |
| Aulos Piper | w1.bronze, 2 | Hoplite, Aulos Piper, War Chariot, Belly Bowman | Hoplite, Javelineer, War Elephant | order 0,0,1,2,3 | 56-71 |
| Herald | w1.medieval, 2 | Footman, Herald, Crossbowman, Friar | Footman, Longbowman, Brigand | order 0,0,1,2,3 | 38-50 |
| Stone Epics | w1.stone, 2 | Bonker, Sabertooth, Cave Bear, Beast Caller, Herbalist, Drum Shaman, Rockfall Shaman | Bonker, Pebbler, Atlatl Thrower, Woolly Rhino | order 0,1,0,2,4,0,3,5,6 | 38-76, 132-139 |
| Medieval Epics | w1.medieval, 2 | Footman, Kennel Master, Ursa Paladin, Alchemist, Mangonel, Yeoman Archer, Squires | Footman, Longbowman, Crossbowman, Greatsword Knight | order 0,1,6,2,5,3,4 | 120-146 |
| Destrier charge | w1.medieval, 2 | Destrier Knight, Longbowman | Crossbowman, Longbowman, Yeoman Archer | order 0,1,0 | 4-23; also at 1280 × 720 |
| Bronze leap | w1.bronze, 2 | Hoplite, Amazon Rider, Discus Thrower, Rhodian Slingers | Hoplite, Cretan Archer, Javelineer, Thracian Raider | order 0,1,2,3,1 | 10-60 |
| Enemy Plunder | w1.medieval, 3 | Longbowman, Yeoman Archer | Brigand | order 0,1 | 8-43 (sound log only) |

## The tells at game scale (844 × 390, device scale 1)

| Mechanic | Where I saw it (scene, battle time) | Reads at 1x next to its neighbours? | Finished? | Sound fired on the beat |
|---|---|---|---|---|
| **Stagger** (Bonker, Hoplite) | Shot 2, ticks 332 and 442 (16.6 s, 22.1 s): the Hoplite spoils the Belly Bowman's aim | Yes. The white reel flash, then three daze stars over the HP bar and the swing breaking off. It reads in a 1 v 1 and still shows as stars in a pile (shot 6 at 15-18 s) | Yes | `stagger_thud` on every landed shove (b_cover 6 of 6) |
| **Aimed Shot** (Belly Bowman, Crossbowman) | Shot 2; Flailman scene at 1280 × 720 | Yes. A reticle on the shooter's pip, and a thin cool sight line to the target that is clear at desktop size (Crossbowman, `D3`). A spoiled aim drops the reticle at the stagger | Yes | `aim_draw` at each windup start |
| **Cover** (Shield Bearer, Footman, Hide Shield) | Shot 1, ticks 331, 359, 387; Herald scene 38-44 s | Yes. A white glance star on the shield face and the javelin stops | Yes | `shield_glance` once per glance (3 of 3) |
| **Shield Wall** | Flailman scene 14-35 s; Medieval Phalanx 30.4 s; Stone mix 49 s | The ink-rimmed shield glyph over the front member reads; it does not blink. A wall that lives 0.55 s shows its glyph for about 0.85 s (`12`), which is a short appearance, not a flicker | Yes | `shield_lock` once per forming, `shield_glance` per stopped shot |
| **Phalanx** (Bronze, Medieval) | Bronze Phalanx 12.9-20.9 s; Medieval Phalanx 18.2-19.3 s | Yes, when it forms: spear-set pose, band and glyph. It forms rarely in autopilot play (S2-1) | Yes | `pike_set` at the forming (2 of 2) |
| **Momentum** (Tuskback, War Chariot, Destrier) | Wedge scene 57.4 s and 70.3 s; Stone mix 30.6 s; Destrier 6.6-20.6 s | Yes, from the couched-lance or head-down `charge` clip and the "»" charging icon over the pip, then a heavy hit with a 30 lu knockback. The trail is faint (S3-1); the Destrier rears before the charge hit (S3-2) | Mostly | `charge_rise_stone`, `charge_rise_bronze`, `charge_rise` (hooves) by age, one per charge |
| **Wedge** | Wedge scene tick 1414 (70.7 s), ids 6 and 10 | Yes. The arrowhead glyph shows about 100 ms before the first charge hit and lingers 0.5 s. The two chariots sit in neighbouring depth rows, so two flags and two teams read (`11`) | Yes | the charge cues |
| **Pack** (wolves, Sabertooth, pups) | Shot 6 at 13.1, 30.6, 41.3, 50.7 s | Partly. The paw glyph reads, but a Pack is a pile of grey wolves on a Bonker line, and "faster" has no tell of its own (S3-3) | Yes | none by design |
| **Hardened** (Woolly Rhino, War Elephant) | Woolly Rhino scene 10.8-14.2 s; Aulos Piper scene 59-69 s (the enemy's elephant) | Yes. A grey star on an ink rim at the hit, and the whole rhino flashes steel grey for a few frames (`02`). The Hardened caption shows | Yes | `armour_clink` on the light hits (5 in 4 s; 15 on the elephant) |
| **Shatter** (Boulder Hurler, Flailman) | Flailman scene 8.7-11.7 s | The Flailman's burst is small and white, and in a three-body pile it looks like a hit spark (`03`, 9.78 s). Its crack sound carries it (S3-4) | Yes | `shield_shatter` on every Flailman hit on a shield: 17 in 10 s (S3-5) |
| **Raider** (Torch Runner, Thracian Raider, Brigand) | Shot 9, ticks 244 and 295 (12.2 s, 14.8 s); Bronze mix (Thracian Raider) | Yes. The raid glyph on the pip, a duck through the shooter with faint speed streaks, then the Raider caption. The pass still looks a little like two sprites overlapping (`08`, the earlier review's nit, unchanged) | Yes | `raid_dash` once per pass (4 of 4) |
| **Plunder** (Brigand) | Shot 9 from tick 374 (18.7 s), every 1.05 s | Yes. Coins fly from the enemy base to your gold counter, which also shows where the gold goes (`09`) | Yes | `plunder_coins` per plunder (8 of 8); `plunder_loss` when the enemy's Brigand plunders you (9 cues for 11 plunders in one scene, 84 for 84 in the Medieval mix) |
| **War Cry**: horn (Elk Chieftain) | Shot 8, tick 2248 (112.4 s) | Yes. A wide ring. It washes the melee pale for about 0.3 s (S3-6) | Yes | `warcry_horn` |
| **War Cry**: tune (Aulos Piper) | Aulos Piper scene, ticks 1180 and 1380 (59.0 s, 69.0 s) | Yes. A teal ring sweeps out from the piper and the allies flash once (`07`). It is quieter than the horn's ring, as the video script says | Yes | `warcry_tune` (2 of 2) |
| **War Cry**: fanfare (Herald) | Herald scene, tick 814 (40.7 s) | Yes, with the Herald's shields | Yes | `warcry_fanfare` |
| **Leap** (Sabertooth, War Hound, Amazon Rider) | Shot 6; Medieval Epics (hounds from 7 s) | Yes. The leap arc is the built tell. I could not get the scripted player to field an Amazon Rider in time | Yes | built cues |
| **Summon** (Beast Caller, Kennel Master) | Stone Epics 41.0 s; Medieval Epics 7.0 s and 16.0 s | Yes. Pups and hounds pop in with the built spawn | Yes | built |
| **Daze** (Cave Bear, Ursa Paladin roar) | Stone Epics 135.0 s (13 stunned); Medieval Epics 123.0 s and 138.0 s | Yes in open ground. At my own gate, the base's mount buttons sit over the pile (S3-7) | Yes | built |
| **Heal** (Herbalist, Friar) | Stone Epics 19.5-21 s (`healed` every 0.5 s) | Yes. The built green pulses | Yes | built |
| **Aura** (Drum Shaman, Standard Bearer) | Stone and Bronze mixes | Yes. The built ring under the supporter | Yes | built |
| **Call-in** (Rockfall Shaman, Alchemist) | Stone Epics 72.5 s; Medieval Epics 141.0 s | Yes. The built marker, then the strike | Yes | built |
| **Frenzy** (Pelt Rager, Minotaur) | Stone mix | Yes. The built rage tint | Yes | built |
| **Snag** (Bolas Thrower, Longbowman) | Stone mix 25.4-39.7 s (Bolas on the Tuskback); Medieval Phalanx (Longbowmen, 1.5 s slows) | Yes, as the slow status. The Tuskback built no charge while snagged (34.4-39.7 s) and charged at 43.4 s once free, which is the counter the card text promises | Yes | built |
| **Reach** (Spear Hunter, Phalangite, Pikeman) | Shot 6; the Phalanx scenes | Yes. A long spear over the front | Yes | built |
| **Long range** (Atlatl, Cretan, Yeoman) | Stone and Bronze mixes; Medieval Epics | Yes. Long arcs from the back | Yes | built |
| **Ricochet** (Pebbler, Discus Thrower) and **Squad** (wolves, Slingers, Squires) | Shot 6; Bronze mix; Medieval Epics | Yes, unchanged from live | Yes | built |
| **Siege range** (Scorpion, Mangonel) | Bronze mix; Medieval Epics | Yes. Long shots from far behind (the dead zone has no tell, by design) | Yes | built |
| Firing Line, Square | built in drop 1, switched on in drop 2 | not reachable | | |
| Testudo (the Legion) | held back | not reachable; the S2 shimmer not checked | | |

**All 16 drop-1 cues that can play without the Legion fire on their beats**: `charge_rise`, `charge_rise_stone`,
`charge_rise_bronze`, `stagger_thud`, `shield_glance`, `armour_clink`, `shield_shatter`, `aim_draw`, `warcry_horn`,
`warcry_tune`, `warcry_fanfare`, `raid_dash`, `plunder_coins`, `plunder_loss`, `shield_lock` and `pike_set`. No stand-in
played on a signature beat. The four Legion cues cannot play while the Legion is held back. No page error came up in
any battle; the only console messages were SwiftShader's "GPU stall due to ReadPixels" from the screencast.

## Findings

### S2-1. The video's beats have drifted; shot 3 (Phalanx) needs staging, not a seed

- **Where:** `docs/signatures/video-1.md`, "The shots", replayed on 9f9bc0c with the script's own staging and seeds.
- **What:**

  | Shot | Seed | The script's beat | On this tree |
  |---|---|---|---|
  | 1 Cover | 6 | glances at 16.6, 17.9, 19.4 s | the same (ticks 331, 359, 387) |
  | 2 Stagger | 21 | spoils at 19.4, 22.4, 25.4 s | spoils at 16.6 s and 22.1 s; plain staggers at 19.1 s and 25.1 s |
  | 3 Phalanx | 21 | forms at 67.4 s | **no Phalanx anywhere in 0-150 s** (only one Phalangite is trained) |
  | 4 Momentum | 5 | charges at 38.5 s and 43.3 s | **no charge in the 33-49 s window** |
  | 5 Wedge | 4 | forms at 61.6 s | charges at 57.4 s and 59.6 s, but the Wedge forms at **70.7 s** |
  | 6 Pack | 7 | forms at 13.1 s | the same |
  | 7 Hardened | 2 | clinks from 48.5 s | **no clink in the 45-60 s window** |
  | 8 War Cry | 11 | cries at 114.8 s and 126.8 s | a cry at 112.4 s, and none in the rest of the window |
  | 9 Raider | 1 | passes at 12.2 s and 14.8 s, plunder from 18.9 s | the same (plunder from 18.7 s) |

  In autopilot play the Phalanx is rare. The Bronze autopilot with 4 Phalangites and 4 Shield Bearers in play formed
  **no** Phalanx in 150 s (w1.bronze, seed 2). With a scripted Hold at 900 lu, the Bronze one formed for 8.0 s
  (12.9-20.9 s) and the Medieval one for 1.1 s.
- **Why S2:** the script says to re-scan before recording. As written, though, four of the ten shots would come up
  empty or late on the shipping tree, and the Phalanx shot cannot be found by seed scanning alone. The owner's video is
  how the owner judges the drop, so a missing or forced-looking shot is the cost.
- **Fix (no code):** re-run `scan.mts` on the tree that ships and take the new times. For shot 3, stage the Phalanx
  with the player's own Hold: train Shield Bearer and Phalangite in turn, Hold at about 900 lu, then Charge. This is
  "Hold to form up, then Charge", the tactic A18.17.5 wants players to learn, so the shot also teaches it. With the scene
  above it forms at 12.9 s and holds for 8 s (w1.bronze, seed 2, `order 0,1,0,1,2`). Whether the bots should form
  Phalanxes more often is the bots reviewer's call; I only note that they almost never do.
- **Screenshot:** none (a timing table).

### S3-1. The charge trail is faint at phone scale

- **Where:** Destrier charge scene, w1.medieval seed 2, 6.6-20.6 s (charging for 14 s through an empty lane); Stone
  mix, 30.6 s (Tuskback).
- **What:** while charging, the troop shows the `charge` clip and the "»" icon, but the dust trail and speed lines
  that A18.17.3 names are one or two hairlines, and the dust is hard to find at 1x (`05`).
- **Why:** the run-up is the half of Momentum a player can react to (slow it, put a spear in front). The pose carries
  it today, so it is a nit.
- **Fix:** give `fx.momentum_trail` two or three thicker streaks that taper behind the body at about 1.5× the current
  width, and a dust puff per footfall at the ground anchor, both in Lite as sprites. Keep it inside the particle cap.
- **Screenshot:** `docs/reviews/d1r2-art/05-destrier-charge-trail.jpg`.

### S3-2. The Destrier stops and rears before its charge hit

- **Where:** Destrier charge scene, tick 411 (20.6 s) to tick 423 (21.1 s): the charge swing and its knockback.
- **What:** the charge swing uses the plain attack clip. The horse rears and the lance swings up to vertical for about
  0.45 s, then comes down (`04`, 24.69-25.02 on the screencast clock). The couched lance of the run-up is lifted away
  just before the hit it promised.
- **Why:** the anticipation is good, but it reads as "stop, then attack" rather than "the charge lands". This is the
  hit the video's Momentum shot is about.
- **Fix (ART):** a `charge_hit` variant of the attack for chargers. The lance stays couched, the body leans in over the
  windup (squash), and the strike drives through with an overshoot. The timing stays the sim's (12-15 tick windup), so
  only the pose changes. The Tuskback and the War Chariot already read as a lunge; the Destrier is the case to fix.
- **Screenshot:** `docs/reviews/d1r2-art/04-destrier-charge-hit.jpg`.

### S3-3. A Pack is a grey pile

- **Where:** shot 6, w1.stone seed 7, 41.3-45.3 s (ids 15-18).
- **What:** four blue-team wolves on three orange Bonkers read as one grey clump at 1x. The paw glyph is the only cue,
  and "they run and bite faster" has no tell (`06`). Each Pack also lives only 0.6-2 s before its first member leaves
  (the wolves die), so the glyph comes and goes in about a second.
- **Fix:** let the formed Pack share a short howl puff (the `fx.formation_band` lock already exists) and a faster idle
  bob on its members while formed. A11 already allows a stronger team rim on beasts.
- **Screenshot:** `docs/reviews/d1r2-art/06-pack-pile-1x.jpg`.

### S3-4. The Flailman's Shatter looks like a hit spark in a pile

- **Where:** Flailman scene, w1.medieval seed 2, around 9.78 s (screencast clock).
- **What:** the shard burst on the Footman's shield is small and white, and it merges with the impact star and the dust
  of three overlapping bodies (`03`). The Boulder Hurler's whole-body flash reads better (earlier review).
- **Fix:** give the shield-break part of `fx.shatter` two or three larger, darker wood or bronze shards that fly off in
  front of the shield (the material, not white), so it differs from the impact star in colour as well as size.
- **Screenshot:** `docs/reviews/d1r2-art/03-shatter-flailman-medieval.jpg`.

### S3-5. `shield_shatter` and `plunder_loss` may tire the ear

- **Where:** Flailman scene, 8.7-18.7 s: 17 `shield_shatter` cues in 10 s (two or three Flailmen on a Footman wall).
- **What:** every Shatter hit on a shield plays the crack and splinters (-23 LUFS, 0.43-0.67 s), so about 1.7 a second
  for as long as the fight lasts. Likewise `plunder_loss` plays on every enemy plunder: 84 cues in the Medieval mix
  (w1.medieval seed 3, 10-120 s), about one a second while two Brigands sat at my gate. I could not listen, so this is a
  risk, not a verdict.
- **Fix (AUDIO, if a listener agrees):** a per-target gap (for example 600 ms per shield) or play the full crack only on
  the first Shatter hit that strips something and a short splinter tick after that.
- **Screenshot:** none.

### S3-6. The Elk's War Cry ring washes the melee pale

- **Where:** shot 8, w1.stone seed 11, tick 2248 (112.4 s; screencast 21.4 s).
- **What:** for about 0.3 s the ring's beige wash makes the units under it look half transparent. The earlier review
  accepted it for a 12 s cooldown, and it still holds; I note it because the video's War Cry shot lands on it.
- **Fix:** draw the ring under the units (ground layer) and keep only its rim above them.
- **Screenshot:** none cited (`s_warcry` frames, not kept).

### S3-7. At your own gate, the mount buttons cover the fight

- **Where:** Medieval Epics, 123-141 s (the Ursa Paladin's roar and the Alchemist's strike at x 20-50 lu); Stone Epics,
  135.0 s (the Cave Bear's daze).
- **What:** the "+" buy-mount and the turret buttons sit over the units that fight at the gate, so the roar, the stun
  stars and the call-in are half hidden (`10`). This is not new in drop 1, but drop 1's tells (daze stars, glyphs) are
  small and land under it.
- **Fix (UI, cross-reference):** fade the mount buttons to about 40% while own troops stand under them, or lift them
  above the HP-bar band.
- **Screenshot:** `docs/reviews/d1r2-art/10-gate-pile-mount-buttons.jpg`.

### S3-8. The raider still slips through as an overlap

- **Where:** shot 9, ticks 244-246 (12.2 s).
- **What:** the Brigand's duck and weave and its streaks are there, but at 1x the pass still looks a little like two
  sprites overlapping (`08`). This is the earlier review's nit, unchanged. The caption and `raid_dash` carry it.
- **Fix:** put the raider one depth row nearer the camera for the 200 ms of the weave, so it passes in front of the
  shooter, and drop its shadow slightly.
- **Screenshot:** `docs/reviews/d1r2-art/08-raider-pass-medieval.jpg`.

### Cross-references for the other reviewers (not scored here)

- **Strings:** the Raider caption reads "Raider: runs past shooters to your base. Block it with melee." It first showed
  when *my own* Brigand ran past the enemy's shooters (shot 9, 12.2 s), so "your base" was the wrong base in that
  moment.
- **UI:** the Stagger caption took the first caption slot in the Cover shot (shot 1, 16-27 s), so the Cover caption the
  video script expects there did not show in that window. The power hint "Drag onto the battlefield" came up mid-fight
  at 112 s in shot 8.
- **Not a game issue:** the dev hook `fastForward` plays cues during the jump (at most one per gap), unlike the
  session's own catch-up, which silences them. It touches only dev captures; I left these out of every count above.

## The AI-tells pass (Part 8, at game scale)

| Rule | Answer for drop 1's art, effects and sounds |
|---|---|
| 1 Specific, not average | Yes. The cues are age-true (a beast's trample, chariot wheels, hooves; a horn, an aulos tune, a fanfare). The glance is a wooden tock, not a generic ping. |
| 2 Seen in its set | Yes, done here: every tell next to its neighbours in real battles in three ages. |
| 3 No residue | Yes. No placeholder art, no stand-in cue on a drop-1 beat, no raw keys on screen. |
| 4 One measured look | Yes. The daze stars use the stun's star, the clink uses the impact star in grey, the glyphs share one ink rim, the rings share one shape. |
| 5 Detail with a purpose | Mostly. S3-1 and S3-4 are the two tells whose detail is too small to do its job. |
| 6 Things must work | Yes. No broken grips or detached parts seen in the pose clips (`charge`, `shield_lock`, `spear_set`, `pike_set`, `aim`). S3-2 is a motion choice, not a broken clip. |
| 12 Variants for frequent sounds | Yes, three variants per cue. S3-5 is the one frequent cue to check by ear. |

## What is good

- **The stagger now reads.** The reel, the three daze stars over the bar and the fizzle at the head make a spoiled
  aim visible even in a scrum. This was the previous review's worst S2.
- **Hardened now reads.** The grey star and the steel-grey body flash say "dulled", and the first-seen caption names it.
- **Formations no longer blink.** In the Shield Wall, Phalanx, Wedge and Pack formings I watched frame by frame, no
  glyph flickered, even for a wall that lived 0.55 s; the grace and the linger work together.
- **Plunder has a direction.** Coins fly from the enemy base to your purse, the same picture the Brigand's card text
  paints.
- **Sound is complete and well rationed.** All 16 reachable cues fire on their beats, with per-pass and per-side gaps
  (one `raid_dash` per pass, one War Cry per side per 4 s), so busy fights do not stack them.
- **The War Cry family is consistent:** three variants of one ring, each with its own stinger, and the tune is softer
  than the horn.
- **The aim line holds up at desktop size,** and the reticle is the only per-unit state icon in every frame checked.

## Evidence

Screenshots (crops of the device-scale-1 screencast; the yellow numbers are the screencast clock in seconds):

- `docs/reviews/d1r2-art/01-stagger-spoil-bronze.jpg`: shot 2, the Hoplite spoils the Belly Bowman's aim (tick 442).
- `docs/reviews/d1r2-art/02-hardened-clink-stone.jpg`: a Bonker's blows clink off the Woolly Rhino (ticks 722-749).
- `docs/reviews/d1r2-art/03-shatter-flailman-medieval.jpg`: S3-4.
- `docs/reviews/d1r2-art/04-destrier-charge-hit.jpg`: S3-2.
- `docs/reviews/d1r2-art/05-destrier-charge-trail.jpg`: S3-1.
- `docs/reviews/d1r2-art/06-pack-pile-1x.jpg`: S3-3, a whole 844 × 390 frame.
- `docs/reviews/d1r2-art/07-war-cry-tune-bronze.jpg`: the Aulos Piper's tune (tick 1180).
- `docs/reviews/d1r2-art/08-raider-pass-medieval.jpg`: S3-8 and the Raider caption.
- `docs/reviews/d1r2-art/09-plunder-coins.jpg`: Plunder at the base (ticks 374-395).
- `docs/reviews/d1r2-art/10-gate-pile-mount-buttons.jpg`: S3-7.
- `docs/reviews/d1r2-art/11-wedge-bronze.jpg`: the Wedge glyph and the two chariots (tick 1414).

The recordings, event logs and cue logs (about 9,000 frames) stayed in the session scratchpad and are not committed.
