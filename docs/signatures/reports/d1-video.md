# Signatures drop 1: the owner's video (R3), SIG-LEAD

Recorded 2026-12-26 on 0a3f957f (`origin/main-ipy06f`): R2F merged and REVIEW's spot-check passed (PLAN 10.9), drop 1
switched on in the dev preview only (`?dev=1&sig=1&game=1`). Nothing in `src/` changed: live play and the live hashes
are as they were. The script is `video-1.md` (updated in this commit). Round 2 (below) changes one drop-only effect in
`src/visuals/` (ART S3-4) and nothing that reaches the sim.

- **The video:** `S/d1video/ageborn-signatures-drop1.mp4` (S: the scratchpad), H.264, 1688 × 780 (844 × 390 at
  device scale 2), 30 fps, 2:05, 21.9 MB, no sound track (round 2; round 1 was 2:04 and 21.7 MB).
- **The clips:** `S/d1video/clips/<shot>.mp4`, one per shot, and their frames (`clips/<shot>/*.jpg`); the title
  cards in `S/d1video/cards/`; the tools in `S/d1video/tools/`.

## How it was recorded

- **Playwright's `recordVideo` first.** A 10 s test of shot 1 showed two problems. It records the page at CSS size: the
  844 × 390 picture sat in the top-left quarter of a 1688 × 780 frame, padded grey, so device scale 2 cannot be had
  this way. And it writes 25 fps from a screencast that arrived unevenly while the page drew about 46 frames a second
  under this machine's load (4 cores, load average 4 at the start, 40-60 later from other jobs). The frame-to-frame
  change jumped between 0.2 and 2.3 (luma, mean) with 7 repeated frames in 250, which reads as judder.
- **So every take was stepped.** Playwright's clock drives the page (`performance.now`, timers,
  `requestAnimationFrame`); each frame runs the game for exactly 1/30 s (33, 33, 34 ms), sets the paused CSS animations
  to the same clock, then takes a device-scale-2 screenshot. The load can slow the capture but cannot drop or stretch a
  frame. `join.sh` joins the frames and the cards with ffmpeg (short fades, a two-pass encode at 1.4 Mbit/s).
- **Determinism held.** Every logged beat in the browser landed on the headless scan's tick (Cover 331, 359, 387;
  the Phalanx 249; the Destrier's charge 584; the Wedge 1276 and 1290; the Pack 261; the raider's passes 244 and 295,
  its first Plunder 374; the Shield Wall 279; the War Cry 2240).
- **Staging.** The save marks every drop-1 caption family as seen except the shot's own (one caption per shot, and the
  right one), and the HUD's one-time drag hints as seen (`video-1.md`, the rules). Shot 4's player is a script
  (`stage3.mjs`): it trains slots 0, 1, 0, 1, 2, then 0, 1, sets Hold at 900 lu and Charges at 16 s through
  `session.issue`, after each tick as the scan does. Each take starts after 1.5 s (shots 6, 8 and 9: 4.5 s) of
  unrecorded frames, so the camera settles and what the fast-forward queued for the view runs out.

## The shots

| # | Shot | Seed, window | What it shows (checked on the frames) |
|---|---|---|---|
| card | Opening | 1.7 s | "Troops with a move of their own": Stone, Bronze and Medieval, real battles at phone size, in the preview |
| 0 | Title | Home, 3 s | The game opens on Home. Home's first-visit currency tips come and go ("Amber: upgrades your cards", "Dust: crafts the cards you want") |
| 1 | Cover | `w1.bronze` 6, 14.5-23.5 s | The AI's javelins glance off your Shield Bearer at 946 lu (16.55, 17.95, 19.35 s): a white star on the shield, its shield-lock pose, the Javelineers shooting from behind. The Cover caption ("take less from straight shots") at 16.6 s |
| 2 | Stagger | `w1.bronze` 1, 17.5-26.5 s, center 1,250 | The Belly Bowman aims at your Hoplite (reticle, sight line, `aim_draw` every 2 s); every third blow of the Hoplite staggers it and spoils the shot, twice (21.4, 24.4 s): daze stars, the aim dropped. The Aimed Shot caption is up from the first frame |
| 3 | War Path tip | Home, War Path, Stone level 2, 6.5 s (round 2; was 5.5 s) | "Hold the Line" (Pip Quickstep): a tap opens the level sheet, a swipe brings up "Tip: The enemy rushes: Hold at the flag, then Charge. The run-up builds only on Charge." |
| 4 | Phalanx on your own Hold | `w1.bronze` 6, 11-23 s | The flag at 900 lu; your Phalangite steps in behind the Shield Bearer and the Phalanx forms at 12.45 s (its crossed-spears glyph, `pike_set`); Charge at 16.05 s (the Charge button lights, `stance_charge`), the two Shield Bearers lock a Shield Wall, the line pushes the Hoplites back |
| 5 | Momentum | `w1.medieval` 12, 26.3-35 s | Your Destrier Knight leaves the gate, couches its lance and charges (`charge_rise` at 27.65 s; the Momentum caption as the run starts); its charge swing starts at 29.2 s (tick 584) and the lance lands at 29.95 s (tick 599, `clash_crash`), a hit for double that kills a Footman of the AI's Shield Wall at about 400 lu (round 2: round 1 gave the swing's start as the hit) |
| 6 | Wedge | `w1.bronze` 13, 62-70 s | Two War Chariots side by side: the Wedge forms at 63.8 s, both charge swings start at 64.5 s (tick 1290) and the hits land at 64.9 and 65.1 s (ticks 1298 and 1302, a `clash_crash` each); two troops fall at 65.1 s (round 2: round 1 gave the swings' start as the hits) |
| 7 | Pack | `w1.stone` 7, 10-18 s | Four wolves meet at about 1,000 lu and form a Pack at 13.05 s (the paw glyph), into the Bonkers |
| 8 | Hardened | `w1.bronze` 6, 57-65.5 s | Javelins clink off your War Elephant as it walks from about 680 to 1,070 lu (from 57.1 s, every 1.3 s); the Hardened caption |
| 9 | War Cry | `w1.stone` 1, 110-118 s, center 1,040 | In the fight at about 1,060 lu the Elk Chieftain sounds its horn at 112.0 s: a pale ring sweeps out from its feet over the melee |
| 10 | Raiders and Plunder | `w1.medieval` 1, 10.5-22 s, follows the Brigand (round 2: scrubbed every frame) | The Brigand runs past the Longbowman (12.2 s) and the Yeoman Archer (14.8 s), reaches the AI's base and steals gold with each hit (from 18.7 s, about every second): coins fly to your gold. The Raider caption |
| 11 | Shatter | `w1.medieval` 2, 12-20.5 s | The AI's Footmen lock a Shield Wall at about 1,020 lu (13.95 s, its shield glyph; three Footmen from 15.4 s); your Flailman's flail goes over their shields (14.1 s on); round 2: each break throws three big dark wooden chunks of the shield up over the heads of the pile (ART S3-4), readable at phone size |
| 12 | End | shot 11's battle, 4 s | "Victory! You toppled Kettle in 4:49": the Result screen, its rewards coming in, confetti |

## What the tree changed (against the script's eb994e9 scan)

- **Seeds and times drifted with the tuning (ART S2-1).** Kept: Cover (seed 6, the same three glances), the Pack
  (seed 7, 13.1 s), the raider (seed 1, the same passes; Plunder from 18.7 s, not 18.9 s). Moved:
  - Stagger: seed 21 now spoils the Belly Bowman once (22.1 s); seed 1 spoils it twice (21.4, 24.4 s).
  - Momentum: seed 5 first charges at 66.3 s (was 38.5 s); seed 12 charges at 29.2 s, into a Footman of the AI's
    Shield Wall (was a Crossbowman).
  - Wedge: seed 4 forms at 70.7 s (was 61.6 s); seed 13 forms at 63.8 s.
  - Hardened: seed 2 has no hit on the elephant in 3 minutes; seed 6 has a hit every 1.3 s from 57.1 s.
  - War Cry: seed 11 cries at 112.4 s (was 114.8 s) and the autopilot's power lands on the ring 0.5 s later; seed 1
    cries at 112.0 s with nothing over it.
- **Shot 3 of the old script, the Phalanx, is now shot 4 and staged** with the player's own Hold. The opening is the
  same in 24 of 24 seeds (the Phalanx forms at 12.45 s and lasts 10.5-18 s); seed 6 with Charge at 16 s holds it for
  15.9 s and wins the push (four against one at 28 s). On 9f9bc0c it formed at 12.9 s.
- **The War Path teaching tip is a new shot 3** (R2F, UI S2-5).
- **The testudo is replaced by Shatter on a Shield Wall** while the Legion is held back (PLAN 10.1 decision 1, 10.2).
- **The captions read as R2F left them:** "Stagger: …" (the keyword renamed from Shove, PLAN 10.1 decision 7), Cover
  "take less from straight shots" (not stopped, UI S2-2), Raider "runs past shooters to the base".
- **Phone size is device scale 2, 30 fps, without sound** (the old script asked for 3, 60 fps and sound): the task's
  size, and what the stepped capture and the 25 MB limit allow.

## What I saw that a track may want (none blocks the video)

1. **The War Path tip sits below the level sheet's fold at 844 × 390** (UI): a player sees the level's rows and stars
   and must scroll for the one line that teaches Hold then Charge. The shot scrolls as a player would. Lifting the tip
   above the star rows, or into the sheet's head, would show it without a swipe.
2. **The Hold flag's grip covers the front troop** (UI, VIEW): while you Hold, the flag's "< >" grip sits on the
   troops at the flag, over the Phalanx's band and the Shield Bearer's legs (shot 4, 12-16 s). The glyph above them
   reads; the band under the grip does not.
3. **PLAN 10.9's "recommended before R3" art S3s were not done**, and the video shows each: the charge trail is a few
   faint dust puffs (S3-1, shot 5), the Destrier lifts its lance and rears at the hit instead of driving through
   (S3-2, shot 5), and the War Cry ring is drawn over the melee and washes it pale for a moment (S3-6, shot 9).
4. **The Shatter shards are small** at phone size (ART's S3-4; done in round 2, below): the Shield Wall glyph and the Flailman's
   swing carry shot 11 more than the shards do.
5. **Game UI in the shots, left in:** the red base-alert icon at the left edge in shot 9, Home's first-visit currency
   tips in shot 0, the autopilot's Hold flag in shot 6. A "Research complete: Granary" toast that the first takes of
   shots 6, 8 and 9 opened on was not the battle's own moment: the fast-forward queues it and it shows when drawing
   resumes. Those three shots were taken again with 4.5 s of unrecorded warm-up (`warm` in `shots.mjs`), and it is gone.
6. **Shot 4's script asks for its next troop every tick** until it can pay. The sim refuses quietly, but the view
   plays `ui_deny` for every refusal (240 in the take). Silent here; a take with sound needs a script that asks only
   when the card is ready.

## The sound (cue log)

This container has no audio output and Playwright records none, so the take logs every cue the view asks the audio
service for (`capture.mjs --audio`, the same stepped battles). The signature cue fires on each shot's beat:

| Shot | Signature cues in the window (battle s) |
|---|---|
| Cover | `shield_glance` 16.55, 17.95, 19.35; `stagger_thud` 15.45, 17.25, 18.45, 21.85 (the AI's Hoplite on your Shield Bearer) |
| Stagger | `aim_draw` 19.25, 21.25, 23.25, 25.25; `stagger_thud` 21.4, 24.4 |
| Phalanx | `pike_set` 12.45; `stance_charge` 16.05; `shield_lock` 16.1, 22.6; `shield_glance` from 18.3 |
| Momentum | `charge_rise` 27.65 |
| Wedge | `stance_charge` 62.3 (the autopilot's Charge); `charge_rise_bronze` 63.75, twice (both chariots) |
| Pack | none, by design (the Pack has no cue); `wolf_bite` under it |
| Hardened | `armour_clink` 57.15, 58.4, 59.75, 61.15, 63.2, 64.45 (every light hit) |
| War Cry | `warcry_horn` 112.0 (the 4 s gap per side counts the cries the fast-forward ran at its own instant, so the first take's log, with 1.5 s of warm-up, had none; with 4.5 s it fires on the beat); `antler_sweep` 112.55 |
| Raiders and Plunder | `raid_dash` 12.2, 14.75, 17.8, 20.55; `plunder_coins` 18.7, 19.75, 20.8, 21.85 |
| Shatter | `shield_shatter` 13.05, 14.05, 15.05, 16.05 (every Flailman hit on a shield); `shield_lock` 13.95; `shield_glance` as the Shield Wall softens your shooters' bolts, from 15.2 |

## Files

| What | Where |
|---|---|
| The video | `S/d1video/ageborn-signatures-drop1.mp4` |
| One clip per shot | `S/d1video/clips/<shot>.mp4`; frames in `clips/<shot>/` |
| Title cards | `S/d1video/cards/*.png` |
| Tools | `S/d1video/tools/`: `scan.mts`, `stage3.mjs`, `shots.mjs`, `capture.mjs`, `cards.mjs`, `join.sh`, `lib.mjs` |
| Logs | `clips/<shot>/log.json` (beats by tick), `clips/<shot>-audio/log.json` (cues by tick), `tools/scan-all.log` |

## Round 2: REVIEW's FIX on 7c623747

REVIEW's verdict (`S/rev6/d1-video-1.md`) asked for three fixes. All three are done, with the plainly correct nits.
The video was re-joined: 2:05, 21.9 MB (under 25 MB), H.264 1688 × 780 at 30 fps, fast start, no sound track. Shots 3,
10 and 11 were taken again and every card was rendered again; the other shots are the round-1 takes. Every logged beat
of the new takes landed on round 1's tick (the raider's passes 244 and 295 and its Plunder from 374; the Shield Wall
279, 308, 401).

**F1: shot 10's follow camera moves every frame.** Round 1 re-issued the minimap tap's eased `center` (300 ms) every 10
ticks, so the pan lurched and stopped at 2 Hz. Now the capture scrubs the camera every frame (`cameraCommand({ t:
'scrub' })`, the minimap drag, 1:1) to the Brigand's interpolated x as the view drew it (`stagingDebug()`, `simX`) plus
120 lu. The single eased `center` on the AI's base at 18.2 s stays. Measured as REVIEW did (a lane band at 844 px,
best match frame to frame), on the frames and again on the encoded file: the camera shifts 3-4 px every frame while it
follows (about 100 px/s, no stops), for 4.3 s, until it reaches the end of its range at 14.8 s, with the AI's base in view. From
there it rests on the base. The only movement left is the game's own screen shake, a 3-4 frame blip (2-3 px) on each heavy hit at
the base, which lines up with the Plunder hits at 18.7, 19.75, 20.8 and 21.85 s. `video-1.md` step 4 now says how to
follow, and never to repeat the eased `center`.

**F2: Shatter reads at phone size (ART S3-4, done, not waived).** `fx.shatter` gets two or three big dark chunks of
the shield's own material, as `d1r2-art.md` words it:
- **Shape:** a splintered plank with two grain lines (hide and wood shields) or a bent plate with its rim and a
  rivet (bronze, metal, stone). They are new parts `fx.sig.p.chunkPlank` and `fx.sig.p.chunkPlate`, about 17 lu long,
  drawn at 1.4× with a 1.5 lu ink outline.
- **Colour:** tinted darker than the shards and the white impact star (`CHUNK_TINT`, all under the colour rule's
  saturation cap), so the break differs from a hit spark in colour as well as size.
- **Throw:** one back over the striker, one straight up, one on along the blow, fast enough to clear the heads of
  a three-body pile (about 100 lu up), tumbling, then dropping back as they fade (700 ms, inside the effect's
  duration).
- **Size:** it does not follow the striker's body class. The Flailman is a small body, which made a first try's
  chunks rise only about 30 lu and drown in the pile.
- **Lite and Reduce motion:** Lite keeps two chunks; Reduce motion throws them lower and slower, with little spin.

At 844 × 390 each Flailman hit now throws three wooden planks up over the Footmen's heads, against the houses and the
sky. They are still readable in the encoded file. Shot 11 was taken again; art cannot change the battle, so its beats
and shot 12 are unchanged. Live play is unchanged: only attacks with `shatter: true` play `fx.shatter`, and only the
signature drops' content has them (drop 1's Boulder Hurler and Flailman, drop 2's Riveter, drop 3's Bazooka Trooper),
all behind their switches. The effect is drawn by the view only, so no sim, content or hash moves.

**F3: card 04 names what the Phalanx adds.** It read "Hold forms the line and the spears strike from the second rank.
Then Charge." A Phalangite reaches from the second rank anyway. It now follows the game's own rule
(`formation.phalanx.rule`): "A spear troop right behind a shield hits harder. Hold keeps the pair together, then
Charge." Shot 4's row in `video-1.md` says the same (+25%, A18.17.5).

**Nits fixed:**
- **The charge hit times.** The Momentum hit is tick 599 (29.95 s, `clash_crash`) and it kills the Footman; tick 584
  is the swing's start. The Wedge hits are ticks 1298 and 1302 (64.9 and 65.1 s); 64.5 s is the swings' start. Both
  are corrected in `video-1.md` and in the shots table above.
- **The War Path tip** (shot 3) is 6.5 s, so the tip is on screen about 3.5 s and its 16 words can be read.
- **The card backgrounds** were all rendered again from the current takes, so 06, 08, 09, 10 and 11 no longer show
  the first takes.

**Nits left, with the reason:**
- **ART S3-1, S3-2 and S3-6** (the faint charge trail and the Destrier's rear in shot 5; the War Cry ring drawn over
  the troops in shot 9). These are design work, not number changes:
  - S3-1: the streaks are hairlines, and 1.5× a hairline is still one, so the trail needs a new look.
  - S3-2: a `charge_hit` pose variant for chargers.
  - S3-6: the ring's wash needs its own ground-layer effect id, which goes in DESIGN A14.1's id appendix.

  The tells still read: the couched lance and the kill hit in shot 5, a ring that reads as a shockwave in shot 9. They
  stay with ART and VIEW, as PLAN 10.9 recommends. The shots are deterministic, so shots 5 and 9 can be taken again in
  about 2 minutes each once the art lands (`capture.mjs 05-momentum,09-warcry`, then `join.sh`).
- **Game behaviour shown as it plays, for the tracks:**
  - The Momentum caption covers the band just over the mounted knight, so the charging icon is hidden while it
    shows (UI).
  - The Phalanx glyph sits on the blue Hold flag, and the band is under the "< >" grip until Charge (UI and VIEW;
    note 2 above).
  - A back-row Hoplite's corpse lies about 15 CSS px above its ground for about 2 s in shot 2 (VIEW).
  - The Plunder "+3" rises behind the pause button and is cut off by it in shot 10 (UI).
  - The two chariots overlap into one shape at phone size in shot 6; the Wedge glyph carries the shot (VIEW).

  The video shows the game as it plays, so none of these is cut around.

**Checks:**
- `npm run typecheck` and eslint on the changed file: clean.
- `vitest run src/visuals src/render`: 123 files, 5,356 tests pass. These include the colour rule for every
  signature effect variant and part (the two new parts among them), the tell budget (`fx.shatter` ends inside 800 ms)
  and Lite drawing fewer pieces.
- The dev server for the takes ran with its own dependency cache: `S/d1video/tools/vite.video.config.ts`, copied into
  the worktree root for the takes and not committed (`vite --config vite.video.config.ts --port 5297`).
  Another worktree's dev server on the shared `node_modules` had re-optimised the shared cache under the first try.

**Files (round 2):** `S/d1video/ageborn-signatures-drop1.mp4`; the new takes in `S/d1video/clips/03-tip/`,
`10-raid/`, `11-shatter/` (and their `.mp4`); the cards in `S/d1video/cards/`; the camera measurements in
`S/d1video/probe/raid-r2-shift.txt` (the frames) and `raid-final-shift.txt` (the encoded file).

