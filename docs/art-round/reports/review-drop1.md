# REVIEW job 9: signatures drop 1 in play, before the switch-on (queue items 51 and 52)

Brief: `docs/art-round/review-9.md`. Reviewer: REVIEW job 9, a fresh session that has not worked on drop 1.
Tree under review: `main-ipy06f` 85e8ae7 (branch `review-drop1`). Probe scripts: `tools/review-drop1/`.
Evidence (not committed, no images in git): the session scratchpad `/tmp/claude-0/s/584639185814/scratchpad/`
(`sig/`, `sig2/`, `game/`, `info/`, `ui/`, `bots/`, `perf/`).

## State (kept current; read this first after a restart)

- 2026-12-22 20:30 UTC: started. `npm install` done; dev server `npx vite --port 5173` (dev base is `/`, not
  `/ageborn/`: the brief's URL `http://localhost:5173/ageborn/?dev=1&sig=1` serves the same app, but module imports
  from the page need `/src/...`).
- Playwright: the project's pinned Playwright wants a headless shell this image does not have, so every probe
  launches `/opt/pw-browsers/chromium` with SwiftShader WebGL (`--use-angle=swiftshader`).
- 20:55 UTC: items 1-7 judged (item 7 from 4,056 headless bot matches).
- 21:05 UTC: items 8 and 9, verdict and video moments written. Report final.

## Verdict in one line

Not yet: two S1 (no drop-1 sounds; the Legion unreleased and unseen in play), then eight S2. Details at the end.

## Method

- Every drop-1 mechanic was watched twice: on the SIG-VIEW dev page's real scenes (the real sim on drop-1 content
  with placed troops, `?dev=1#sigfx`, stepped frame by frame and captured at the event ticks, at DPR 1 and DPR 2 on an
  844x390 phone landscape), and in real matches of the game (`?dev=1&sig=1&game=1`, a save that owns every card at
  Lv 7, a match built by the app's own `matchSetupFor` and started with `controller.startSetup`).
- Real matches: gA (Short War, my side the dev autopilot, Balanced brain V, with a drop-1 War Plan, against Captain
  Kettle VII, seed 11, a screenshot a second, every sim event and every first-seen caption logged); hold_moss7,
  hold2_moss7 (one-age Stone against Moss VII, my side scripted: Hold at the flag, train a fixed order, Charge once
  enough troops stand); hold3_bronze (one-age Bronze against Tempest VII, same script).
- UI: Army screen, card detail and Info preview of the drop-1 troops at 844x390 and 1280x720; the Card Album filter.
- Copy: every drop-1 string (`sig.desc`, `strong`/`weak`, keyword names and rules, formation names and rules, the
  first-seen captions) read against the copy guide and checked against the compiled numbers (`facts.ts`).
- Bots: a headless batch run by a helper agent (4,056 bot-vs-bot matches at III, VII and X on drop-1 content, plus a
  control set with the bots' signature rules off and a set with the Legion forced into two plans). Scripts in
  `tools/review-drop1/bots/`.
- Assumptions (nobody to ask): the Legion is judged from the sigfx scenes, its sheets and the Album, because it is
  `released: false` in `drop1.ts` and so cannot be fielded in the `?sig=1` preview; "phone scale" means 844x390 at
  DPR 1 (what a tester's phone shows per CSS pixel), with DPR 2 used only to see what the art does.

### Probes (all in `tools/review-drop1/`)

- `sigcap.mjs`: frame-exact captures of the SIG-VIEW dev page's real scenes, stepping 25 ms frames; shots at the first
  event of each kind (+6 ticks), every N ticks, or at listed ticks (`--at`), at DPR 1 or 2; `--custom` injects my own
  scenes (`scenes.json`) into `REAL_SCENES` at run time (no game code changed). Writes each scene's drop-1 event log.
- `game.mjs`, `battle.mjs`, `hold.mjs`: the real game, autopilot or scripted Hold-then-Charge; screenshots, events,
  captions.
- `ui.mjs`, `info.mjs`: the Army screens, the Album, a card's Info screen (preview frames, column, More stats).
- `facts.ts`, `arcs.ts`: the compiled drop-1 numbers each card text claims, and which shots are arcs.
- `board.py`: tiles DPR 2 frames at half size (= phone scale) with tick labels.
- `perf.mjs`: item 8 (the G9 pair on the SIG-VIEW page; a busy real match, drop 1 vs live, CPU 4x, Graphics High).
- `bots/`: the headless bot batch and its analysis scripts (see item 7).

---

## Item 1. Every drop-1 mechanic readable at game scale on a phone

Judged at 844x390, DPR 1, in sigfx scenes and in real matches. "Reads" = a player who has seen the caption once can
tell, without pausing, that the thing happened.

| Mechanic | Tell seen | Reads at phone scale? | Severity |
|---|---|---|---|
| Momentum (Tuskback, War Chariot, Destrier) | speed streaks while running up, a big impact burst and knockback on the first hit | Yes, the best tell of the drop | ok |
| Wedge (two chargers) | small Wedge glyph above the pair | Weak: two Tuskbacks overlap almost exactly, so the Wedge reads as one boar clump | nit |
| Cover / Shield Wall | the shield troop's shield, a 12-17 px glyph over the pair; the ground band was not visible at DPR 1 | Partly: the glyph is the only cue and it is tiny; "my archers behind the wall take less" cannot be seen | S2 |
| Hardened (Woolly Rhino) | a small clink at the impact point; no stack counter, no change on the rhino | No. Invisible in a melee | S2 |
| Shatter (Boulder Hurler) | a white flash on the whole target plus shards | Yes | ok |
| Stagger shove (Bonker, Hoplite) | a short reel on the hit; knockback is 0 in the data | No: in a melee pile it looks like any hit; a spoiled attack (the point of the stagger) shows nothing | S2 |
| Aimed Shot (Belly Bowman, Crossbowman) | a reticle over the shooter's HP bar, corner brackets on the target, a thin sight line | Yes, clearly, in real matches too (gA) | ok; a spoiled aim only shows as the reticle fading (nit) |
| Raider (Torch Runner, Thracian Raider, Brigand) | the runner passes through the line with motion lines | Weak: slipping past looks like overlapping sprites; there is no "slipped past" beat | nit |
| Plunder (Brigand) | a small coin pop every 20 ticks (3 gold) | Weak but acceptable; no "stolen" direction (gold leaving the enemy) | nit |
| War Cry (Elk Chieftain, Aulos Piper, Herald) | a wide ground ring that sweeps out from the caster, then buffed troops | Yes, clearly (r.warcry ticks 102-110) | ok |
| Siege range (Scorpion, Mangonel) | long shots from far behind, min-range dead zone | Yes as shots; the min range (troops up close are safe) has no tell, by design | ok |
| Phalanx (Hoplite + Phalangite) | glyph, lock dust | Rarely seen: in gA my Phalanx lived a median 0.3 s (n=15), below the 250 ms show threshold most times; it blinks when it does show | S2 (see item 6) |
| Pack (beasts) | glyph | Forms at once; a pack with a Sabertooth breaks the moment it pounces (r.pack tick 24) | nit |
| Legion testudo | open file, a closing cluster, then a tight block of blue scuta with a grid glyph; glance sparks on hits | Reads as a shield box; the "roof" that makes it a tortoise is not visible at phone scale | nit |
| Legion squad of four | four legionaries moving as one | Yes | ok |

One state icon per unit: held in every frame I checked (the Aimed Shot reticle is the only per-unit state icon; the
formation glyphs sit over the group). Big hits are telegraphed (Momentum run-up, Aimed Shot line). 80 units: see item 8 (the crowded hold frames at 46 of 60 army show the formation glyphs lost in the crowd).

S2 fixes:
- **Hardened**: show the stack, not the hit. Give the rhino a visible state that grows (for example its hide plates
  darkening in three steps, or a stacked chevron under its HP bar using the one state-icon slot) and a short "dull"
  spark colour on a hardened hit that differs from a normal hit. Today a player cannot learn the keyword in play.
- **Stagger shove**: make the stagger a pose, not a flicker: a 150-200 ms reel back with the head snapped and a small
  "spoiled" fizzle (the attacker's weapon trail breaking off) when the shove cancels a windup. Fix the copy that says
  the shove pushes (item 4).
- **Cover**: draw the cover zone on the ground behind the shield troop while a friendly ranged troop stands in it
  (the spec's ground band, which I could not see at DPR 1), and make the Shield Wall glyph larger (at least 20 px at
  DPR 1).

## Item 2. Tells and effects, A11/A12 consistency, pose clips, Legion sheets

- The drop-1 effects follow A12 well: warm impact bursts, streaks only while a charge runs, the Aimed Shot line thin
  and cool, glow kept to signals (the War Cry ring, Shatter flash, the reticle). No effect hides the troops for more
  than a few frames, except the War Cry ring, which washes over the melee for about 0.4 s; acceptable for a 9-15 s
  cooldown.
- The SIG-ART W1 pose clips (charge lean, brace, aim, shove) sit inside the A11 style. The aim pose is the clearest.
  The charge lean is good on the boar and the chariot.
- **Look-alike Stone infantry (S2, also item 5)**: Hide Shield, Bonker, Pebbler and Torch Runner share one caveman base
  and read alike at DPR 1. Only the shield (Hide Shield) is a clear silhouette difference; Bonker vs Torch Runner is a
  club vs a torch at 6-8 px. Fix: give each a silhouette change at body scale (Bonker a broad hunched stance and a
  bigger club; Torch Runner a lean, forward-tilted runner pose and a flame that is its brightest pixel).
- **Legion sheets**: consistent with the other Bronze troops (crested helmets, lightning-bolt scuta, the same outline
  weight and cel shading). Rubric for the Legion at phone scale: SS 4, MAT 4, SHD 4, OUT 4, READ 3 (closed testudo
  reads as a shield box, not a roof), MOT 3 (the close is a slide together; a beat where the back rank lifts its
  shields overhead would sell the tortoise).
- Rubric for the key tells at phone scale: Momentum READ 5 MOT 4; Aimed Shot READ 4 MOT 4; War Cry READ 4 MOT 4;
  Shatter READ 4 MOT 3; Shield Wall READ 2 MOT 2; Hardened READ 1 MOT 1; Shove READ 1 MOT 2; Raider READ 2 MOT 3.
- **Audio (S1 unless the owner accepts a silent switch-on)**: none of the 16 drop-1 sound ids exist anywhere in `src`
  (`charge_rise` ... `gladius_thrust`; grep finds only the references). The Legion's attack names `gladius_thrust`,
  a missing id. The PLAN switch-on checklist asks for the sounds to be installed. Every drop-1 tell is silent today,
  and several of the weak tells above (Hardened, shove, Raider) would be carried by sound. Fix: make and install the
  16 sounds before switch-on, or have the owner decide explicitly to switch on silent and add them in a follow-up.

## Item 3. UI and teaching

- **Keyword chips** (card detail, 844x390): "Cover (i)" and "Forms: Shield Wall · Phalanx (i)" are clear, tap targets
  fine, the (i) opens the rule. Good.
- **Strong:/Weak: lines** read well, but the class matrix right under them contradicts them on some cards. Example:
  Hide Shield shows "Strong vs Anti-heavy" while its Weak: line names Boulder Hurler, an Anti-heavy. **S2**. Fix: when
  a named card in Weak: belongs to a class the matrix lists as Strong vs (or the other way round), drop the class
  line for that class, or let the named lines replace the class matrix on drop-1 content.
- **Card detail three key figures** (HP, DPS, Speed) with "More stats" expanding Damage, Attack every, Range, Army size,
  Train time, Cost and tags: works and is the right amount. Good.
- **Info preview beats** (Idle / keyword / Forms / Attack n/3 / Hit): the order teaches the keyword well (Belly Bowman's
  Aimed Shot beat is a small lesson in itself). **S2 at 844x390**: the stage is about 300x270 px and mostly covered by
  the card tile, the large "Lv 7" and the Copies bar; the signature beats are cramped or hidden (Torch Runner's
  run-past ends behind the tile, the War Cry ring is cut, the second shield of the Shield Wall beat emerges from behind
  the tile). At 1280x720 the runner is drawn over the card tile (a layering bug; it covers the cost badge). The live
  (sig=0) preview has the same tile overlay, so this is older than drop 1 but now hides what drop 1 teaches. Fix: on
  phone landscape move the tile and the Lv/Copies block out of the stage (or shrink them to a corner badge while a
  keyword beat plays) and draw the stage above the tile, not under it.
- **First-seen captions** (gA): Cover at 8:14, Momentum at 7:58, Aimed Shot at 6:14, each alone, at the top of the
  lane, readable. The Momentum caption appeared together with an autopilot power hint ("Drag onto the battlefield");
  two teaching texts at once is one too many (nit: queue the second). Captions exist only for momentum, cover, raider,
  aimedShot and testudo; Hardened, the shove, War Cry and the formations have none, and those are exactly the weak
  tells of item 1. **S2**: add captions for Hardened and the shove (and Phalanx once it stops blinking).
- **"Drag the flag" hint** stayed on screen for the whole Hold in all three scripted matches (minutes). Older than
  drop 1, but Hold-then-Charge is drop 1's main formation play, so the hint now covers the formations at the flag.
  Nit: hide it after the first drag or after 10 s.
- **Collection keyword filter**: present in the Album's Filters sheet (rarity, class, then "Keyword" with 30 chips),
  filters correctly, "No cards match these filters" with "Clear filters" when empty. Nits: 30 chips in card order is
  long (sort by name or group by age); "Siege" (keyword) sits two rows below "Siege" (class) in the same sheet, and
  "Siege Range" is a third Siege; the Album opened on "Missing" from an earlier visit, so a keyword pick showed an
  empty album (expected, but the empty state could say which filter hides everything).

## Item 4. Copy

Accuracy (numbers checked against the compiled content):
- Belly Bowman aim 2.0 s at 70% = 1.4 s; the sim's windup is 28 ticks (1.4 s), first aim 31 ticks. Correct.
- Crossbowman 2.5 s at 70% = 1.75 s; the text says "about 1.7 s". Nit ("about 1.8 s").
- Bolas 35% / 2 s, Longbow 20% / 1.5 s, Scorpion pierce 3, Elk 12 s / 4 s / radius 200 / +20% speed +15% damage, Aulos
  10 s / +30% / 4 s, Ursa 15 s / 1 s, Beast Caller 8 s, Kennel Master 9 s: all correct.
- **S2**: `card.bonker.weak` and `card.hoplite.weak` say "(too big to push far)", but drop-1 shoves have knockback 0
  (stagger only). Nothing is pushed at all. Fix: "(too big to stagger)" or drop the bracket.
- **S2**: the Legion's description says "70% less damage from arrows, javelins, stones and bolts" while its Weak line
  says the Scorpion's bolts pass shields (the data agrees: Scorpion `coverPass`). Fix: "arrows, javelins and stones;
  Scorpion bolts go straight through".
- **S2**: the Momentum caption `hint.sig.momentum` reads "Charge: its next hit deals double. Spears stop it." In play it
  appears right above the lit **Charge** stance button, where "Charge" means the stance. The chip says Momentum. Fix:
  "Momentum: a running start makes its first hit deal double. Spears stop it."
- Caption templates disagree: "Aimed shot:" (lower case) while the chip says "Aimed Shot"; the Cover and Raider
  captions do not lead with the keyword. Nit: one template, "Keyword: what it does. What stops it."
- `kw.warCry.rule` "Every few seconds ... a short boost" is vague when the periods are 9-15 s. Nit: "Every 9-15 s".
- Elk Chieftain's "horn calls a charge" reads as Momentum. Nit: "horn rallies the troops around it".
- "armour" vs "armored" drift (Boulder Hurler's line uses both; Crossbowman "armour"). Nit: pick the guide's spelling.
- `kw.momentum` says "next hit", the card texts say "first hit". Nit: one word.
- **Nit/S2 by the copy guide**: Tuskback and War Chariot have the same `sig.desc` word for word; the guide says no two
  cards of different ages share a description. The Raider, Cover and Hardened lines are near-identical across ages too.
  Fix: give each card one detail of its own age (the chariot's wheels, the boar's tusks).

## Item 5. Uniqueness (owner item 51)

Interchangeable cards I would name:
- **Tuskback and War Chariot** (and the Destrier Knight): the same keyword, the same numbers shape (first hit x2,
  knockback 30, same run-up), the same description. They differ only by age and stats. Each charger should get one
  age-true twist (the chariot keeps its speed after the hit, or runs over the first light troop; the knight's lance
  breaks on the first hit).
- **Hide Shield and Shield Bearer**: identical Cover numbers (60 behind, 25%, stops blunt/pierce/slash). Same comment.
- **Bonker and Hoplite**: identical shove (every 3rd hit, knockback 0), different stats only. With the stagger nearly
  invisible (item 1) the two read as plain infantry.
- **Stone infantry look-alikes** (item 2): Hide Shield, Bonker, Pebbler and Torch Runner at phone scale.
Not interchangeable: Belly Bowman vs Crossbowman (the aim time and the bolt feel differ), the three War Cry casters
(different buffs), the Legion (nothing else is a squad of four with a shell).

S2 overall: drop 1 delivers keywords, but in Stone and Bronze it reuses the same keyword with the same numbers in
each age, so the owner's item 51 ("every card should feel like its own") is only half met.

## Item 6. Formations (owner item 52)

- **They form by themselves**: yes. In gA every formation type formed with no input (my Shield Wall median 116 ticks =
  5.8 s, Kettle's 400 ticks; Wedge median 24 ticks; Pack 88 ticks).
- **They read as formations**: Shield Wall and Legion yes (when not in a crowd); Wedge and Pack barely (a glyph over
  a clump); **Phalanx no**: it lives a median 0.3 s in play (n=15, max 198 ticks), so it mostly never reaches the view's
  250 ms show threshold, and when it does it blinks. The bot batch confirms it across thousands of matches: median
  Phalanx membership 0.3-0.9 s, 51-63% last under 1 s, and units rejoin the same Shield Wall within 1 s of leaving
  1,092 times at VII and 1,628 at X (example: echo vs echo VII seed 1, Phalanx formed 2505, unformed 2567, formed
  2574, unformed 2577). `signatureFeel.ts` stops the lock dust repeating, but the glyph and band still drop and come
  back. **S2**. Fix in the sim (owner of formations): a short grace before a formation breaks (for example 0.5 s
  during which members may be out of spacing), and in the view: keep the glyph for 0.5 s after `unformed` and only
  remove it if no `formed` follows.
- **Hold, then Charge is real and visible**: with my side scripted to Hold at the flag, Shield Walls formed at the flag
  again and again (hold2: 12 forms of my Shield Wall in 3,900 ticks as each new shield arrived; hold3 Bronze: a
  Phalanx twice, Shield Walls continuously). Holding is stable (no drift), the flag sits where I put it. The Charge
  release works (hold_moss7: Charge at tick 960, the formed wall moves out together). Two limits: (a) in a crowd of
  40+ troops at the flag the glyphs vanish in the clump (hold2 at 46 of 60 army), and (b) the bots rarely do it in a
  way a player would notice (item 7: holds end in Charge 97% of the time, but a formation formed before the Charge in
  only 27% of holds, versus 30% with the signature rules off). So "Hold, then Charge" exists for the player and is
  hardly shown by the opponents.

## Item 7. Bots (SIG-AI) at III, VII and X

From 4,056 headless bot-vs-bot matches (4 Generals pairings x 40 seeds x tiers III/VII/X x Short War and the three
one-age formats, plus a control with the bots' signature rules off and a set with the Legion forced into Kettle's
and Rook's plans). Scripts: `tools/review-drop1/bots/`. Re-run: `sh tools/review-drop1/bots/batch.sh` (about 12 min) and
`sh tools/review-drop1/bots/control.sh` (about 6 min), then `python3 tools/review-drop1/bots/analyse.py cards.json
m.short.jsonl` (cards.json from `npx tsx tools/review-drop1/bots/cards.ts`); one setting: `npx tsx
tools/review-drop1/bots/run.ts --format short --tiers 7 --seeds 40 --pairs kettle:moss [--legion 1] [--sigoff 1]`.

- **No telepathy (pass)**. By code: `src/ai` reads only public observation fields; the War Cry readiness the bots wait
  for is their own, guessed from the lane; `foe.scouted` is set at spawn, not at queue. By timing: while an enemy threat
  card sat in the queue, unseen, the bot's share of named-counter trains did not rise (VII: 16.8% hidden vs 21.1% before
  the queue vs 28.1% after it showed; III and X alike).
- **S2, over-commit flicker**: about 600 of the ~750 "over-commit" mistake charges at VII are reversed 3.0-3.9 s later
  (≈4 per match at VII, ≈5 at X). Cause: `brain.ts:996-1002` returns before `this.stanceTick = v.now` (line 1017), so
  the 8 s dwell never starts. Same with the rules off, so older than drop 1, but drop 1 makes stances matter. Fix:
  set `stanceTick` (and `notePair`) in the mistake branch.
- **S2, the Hold flag hunts**: 3.6 reversals within 3 s per match at VII, 4.5 at X (example: seed 2 echo vs echo VII,
  flag 400 → 720 → 320 in 1.7 s). Cause: `flagSpot` (`brain.ts:1098`) switches between "defend" and "army centre"
  with no hysteresis. Fix: a margin on the switch and no opposite move within about 4 s.
- **S2, the Legion is never played**: unreleased, so in no plan; forced into Kettle's and Rook's plans it was still
  trained in at most 1% of their Bronze trains (its counter-matrix row is close to the Hoplite's at four times the
  cost). Bot testudo play and bot answers to the Legion are therefore untested. Fix: a style or testudo credit for
  Kettle and Rook, and re-measure before the Legion is released.
- **S2, Kettle spams raiders and loses**: raiders are 38-71% of Kettle's trains per age with the rules on (7-37% off);
  Kettle's wins against Moss at X drop from 38% to 8%. Cause: the raider style bonus (`personalities.ts:133`) applies
  whatever the enemy fields. Fix: only while `raidOpen` holds, and cap raiders at about 1 in 3 per wave. (In gA Kettle
  trained 33 Brigands in Medieval and none slipped past my melee front.)
- **S2, charges fizzle at the bot's own flag**: only 44-54% of bot charges land at VII/X; about 2.6 per side per match
  are spoiled because the charger starts its run-up walking to its own Hold flag. The charge tell fires each time, so
  the player sees run-up streaks that end in nothing. Fix: no run-up while closing on the own Hold flag (sim), or the
  bot does not train chargers while holding unless a release is due (AI).
- **S2, "Cover before shooters" has no effect** (26.6% with vs 26.4% without the rule at III), because it only acts
  in the narrow banked-wave case (`brain.ts:661`). Fix: apply it to any burst of 2+ trains while no Cover is out.
- **S2, Cover walls get no answer**: the defender's share of named counters does not move after a Cover troop shows
  (VII 29.3% → 28.9%), while chargers get a clear answer (5-10% → 25-41%). The Shield Bearer's named counters (Cretan
  Archer, Scorpion, Bronze Colossus) are in almost no General's plan. Fix: answer Cover with the A18.17.7 named counters
  or any splash/arc/Shatter card, or align the named lists with what the counter matrix picks.
- Nits: Charge/Fallback runs repeat at the 8.5 s dwell (181-222 runs of 4+ per tier; grow the dwell after each
  reversal); the form-up hold has no measurable effect (above); one-card spam (one card >50% of an age's trains in
  54-67% of age segments) is older than drop 1.
- Positive: War Cry timing at VII works a little (a cry within 6 s of a release 39% at VII vs 22% at V).
- Scripted matches agree: Moss VII alternated Charge and Hold every 3-10 s (hold_moss7: 1218 → 1626 → 1694 → 2068 →
  2340 ...); Tempest VII in hold3 issued Hold five times in 160 ticks (1405-1558), harmless but noisy.

No S1 in the bots: they do not cheat and do not break the match. But apart from the Generals' style bonuses the
drop-1 bot rules barely change how they play, so at switch-on the opponents will show the new mechanics less than a
player will use them.

## Item 8. Performance

Measured alone on the machine (no other browser or agent running), 844x390, DPR 1, CPU 4x slowdown through CDP
(`Emulation.setCPUThrottlingRate 4`), Graphics High. Probe: `tools/review-drop1/perf.mjs`; raw numbers in the
scratchpad `perf/`. This container has no GPU: WebGL runs in SwiftShader on the CPU, so whole-frame times here are
not phone frame times. The comparable figure is the view's own main-thread work per frame, which is what drop 1 adds.

**A. The G9 pair on the SIG-VIEW page** (80 troops at the contact line, every drop-1 tell running, vs the same 80 on
live content; the page's own `measure(600)`, two runs each):

| 4x CPU | view ms avg | view ms p95 | view ms worst | draws avg / max | particles max (cap) |
|---|---|---|---|---|---|
| live (`stressLive`) | 5.0 / 4.3 | 8.2 / 7.0 | 10.9 / 10.9 | 24 / 44 | 100 (1500) |
| drop 1 (`stress`) | 5.7 / 6.8 | 8.6 / 10.9 | 13.4 / 27.6 | 25.5 / 56 | 102 (1500) |

At 1x the two are equal within noise (avg 1.3-1.5 ms, p95 2.0-2.8 ms). Drop 1 costs about 15-55% more view time at
4x, still far inside a 16.7 ms frame at p95. One 27.6 ms worst frame in the second drop-1 run (about two frames
lost once in 600) is the only spike; nothing dropped from the particle pool.

**B. A busy real match** (one-age Stone, my side holding at the flag and training, Moss VII, seed 5, both treasuries
topped up by the probe so both armies fill the lane; 20 s at 1x game speed after 2,400 ticks, two windows each):

| 4x CPU | troops on screen | view render ms p50 | p95 | p99 | worst | whole frame (rAF) p50 / p95 / worst |
|---|---|---|---|---|---|---|
| drop 1, window 1 | 44 → 40 | 6.9 | 12.1 | 17.3 | 28.3 | 83 / 117 / 133 |
| drop 1, window 2 | 40 → 34 | 5.6 | 7.1 | 8.0 | 9.4 | 83 / 100 / 117 |
| live, window 1 | 34 → 28 | 6.4 | 11.4 | 15.0 | 23.5 | 83 / 100 / 333 |
| live, window 2 | 29 → 22 | 4.8 | 6.5 | 7.6 | 9.5 | 67 / 83 / 100 |

The drop-1 lane held 10-12 more troops (Shield Walls hold the line longer), and its view cost per frame is within
10-20% of live. The whole-frame numbers (67-83 ms) are SwiftShader rasterising on the CPU and are the same for both.

Verdict for item 8: **no performance blocker**. Drop 1 adds a modest view cost at 80 troops on a 4x-slowed CPU. What I
cannot measure here is a real phone GPU; the owner's phone test at switch-on (a crowded Hold at the flag in Stone and
Bronze, Graphics High) is the check that remains. Nit: look at the one 27.6 ms frame in `stress` (likely the War Cry
ring and a Shatter burst landing on the same frame).

## Item 9. AI-tells pass (ai-tells.md Part 8, the twelve rules, on what drop 1 adds)

| # | Rule | Pass? | Where it fails (tell IDs) |
|---|---|---|---|
| 1 | Specific, not average | Partly | The Legion, Aimed Shot, the three War Cry casters and Phalanx belong to Ageborn's ages. Tuskback/War Chariot (same keyword, same numbers, same text), Hide Shield/Shield Bearer and Bonker/Hoplite would fit any lane battler unchanged (X-1, GD-1) |
| 2 | Seen in its set before it ships | No | The Legion cannot be fielded in the preview (unreleased), so it has not been seen in play next to its neighbours; the Info preview hides the keyword beats under the card tile at 844x390; no drop-1 cue has been heard next to the others, because none exists (X-3) |
| 3 | No residue | No | 16 sound ids are referenced by drop-1 data (`gladius_thrust` on the Legion's attack and the 15 tell cues) and exist nowhere; I found no test that blocks a release with missing cue ids (X-5, AUD-8) |
| 4 | One measured look | Yes | Legion sheets, pose clips and tell effects sit inside A11/A12 |
| 5 | Detail with a purpose, materials read | Partly | Effects concentrate on the hit; but the Stone infantry (Hide Shield, Bonker, Pebbler, Torch Runner) share one base and differ only in 6-8 px props at phone scale (X-2) |
| 6 | Things work; glow is a signal | Yes | Glow only on the War Cry ring, Shatter flash, the Aimed Shot reticle and line; no invented glyphs |
| 7 | No web defaults | Partly | Chips use the game's own font and colours; the Album's keyword filter is 30 icon pills in one block (UI-3, UI-4) |
| 8 | Hierarchy, not grids | No | On the Info screen the most important thing (the keyword beat) is drawn under the card tile and Lv/Copies block (X-2) |
| 9 | Plain and specific copy | Partly | No em dashes, no banned words, sentence case. Term drift: "Charge" in the Momentum caption vs the Charge stance; "next hit" vs "first hit"; "armour" vs "armored"; three "Siege" in one filter sheet (COPY-8) |
| 10 | Names and flavour by method | Yes | Legion, Belly Bowman, Tuskback, Bonker are age- and job-tied; keyword names are plain genre terms, which is right for rules |
| 11 | Distinct or cut; upgrades change play | No | GD-5 for the pairs in rule 1; GD-10 for Hardened and the stagger shove, which exist in the numbers but cannot be seen in play |
| 12 | Music and sound | No | Drop 1 adds no sound at all; every tell is silent (AUD-7 in effect: the new mechanics reuse the generic hit sounds) |

## Verdict

**Drop 1 should not switch on yet.** The mechanics work, the bots are fair, performance is fine and the best tells
(Momentum, Aimed Shot, War Cry, Shatter, the Legion's shell) look like a commercial game. Two things block, both quick
to clear:

**S1 (block the switch-on)**
1. **No drop-1 sounds.** The 16 cue ids, including the Legion's `gladius_thrust` attack, exist nowhere. Fix: make and
   install the 16 cues named in `drop1.ts` (each with 2-3 variants for the frequent ones: glance, shove, plunder),
   or the owner decides in writing to switch on silent and the cues follow within one drop. If the owner accepts a
   silent switch-on, this drops to S2 and the verdict becomes "yes, with the S2 list".
2. **The Legion is unreleased.** `released: false` in `drop1.ts` means the drop's new Epic cannot be fielded in the
   preview and has never been seen in a real match, and the bots never play it (item 7). Fix: release it in the
   preview build, watch it in two real Bronze matches (player and bot side), then switch on. Not opening the Legion
   at switch-on is also a valid choice: then drop 1 ships without its showpiece and this is not a blocker.

**S2 (fix before or soon after the switch-on), in priority order**
1. Formations blink (Phalanx median 0.3 s; Shield Wall rejoin churn): a 0.5 s grace in the sim before `unformed`,
   and the view keeps the glyph 0.5 s (item 6).
2. Hardened and the stagger shove cannot be seen: a growing Hardened state and a dull-spark hit; a real stagger pose
   and a "spoiled" fizzle; captions for both (items 1, 3).
3. Copy accuracy: "(too big to push far)" on Bonker/Hoplite (nothing is pushed); the Legion's "bolts" vs the
   Scorpion's `coverPass`; the Momentum caption says "Charge" over the Charge button (item 4).
4. Info preview on phone: the card tile and Lv/Copies cover the keyword beats; the runner draws over the tile at
   1280x720 (item 3).
5. Strong vs / Weak lines contradict the class matrix (Hide Shield "Strong vs Anti-heavy" but weak to Boulder Hurler).
6. Bots: the over-commit stance flicker (`brain.ts:996-1017`), the hunting Hold flag (`brain.ts:1098`), Kettle's raider
   spam (`personalities.ts:133`), charges that fizzle at the bot's own flag, "Cover before shooters" that never fires,
   no answer to Cover (item 7).
7. Look-alike cards: Tuskback/War Chariot and Hide Shield/Shield Bearer and Bonker/Hoplite share keyword, numbers and
   (for the chargers) text; give each an age-true twist and its own line; separate the Stone infantry silhouettes
   (items 2, 5).
8. Cover reads only through a 12-17 px glyph: draw the cover zone on the ground while a shooter stands in it.

Nits are listed under each item.

## Moments for the owner's 2-3 minute video

1. **Momentum, the headline tell.** SIG-VIEW page `?dev=1#sigfx`, real scene `r.charge`: the Tuskback's run-up streaks
   from tick 35 and the first hit's burst and knockback at tick 51-66. Notice the lean before the hit and the boar
   pair forming a Wedge (tick 36).
2. **Aimed Shot.** Real scene `r.aim`, then a real match: Short War vs Captain Kettle VII, seed 11, my side on
   autopilot; at 6:14 the first-seen caption. Notice the reticle over the Belly Bowman, the corner brackets on the
   target and the thin sight line, then the bolt.
3. **War Cry.** Real scene `r.warcry`, tick 100-112: the Elk Chieftain's ring sweeps out and the troops around it speed
   up. Notice that the ring is the only glow on screen.
4. **The Legion's testudo.** Scripted scene `legion`: open file, the lock, the closed shell, a Belly Bowman bolt
   glancing off, the shell opening. Notice the four as one squad; ask whether the closed shell reads as a tortoise.
5. **Hold, then Charge.** Real match, one-age Stone vs Moss VII, seed 3: press Hold at the start, train Hide Shields
   and Bonkers, watch the Shield Wall form at the flag, then press Charge (in my run at about tick 960, 48 s).
   Notice the wall forming by itself and moving out together.
6. **Shatter after Hardened.** Real scenes `r.hard` then `r.shatter`: the rhino takes hits with almost no visible
   change (the S2 above), then the Boulder Hurler's Shatter flash. Good for showing the owner what is missing.
7. **Card detail and the Album filter.** Army → Hide Shield → Info at 844x390: the "Cover" and "Forms: Shield Wall ·
   Phalanx" chips, Strong:/Weak:, the three key figures and More stats; then the Card Album's Filters → Keyword.
   Notice the keyword beat partly hidden by the card tile.
8. **First-seen captions in a real match.** Same Short War match as moment 2: Cover at 8:14 and Momentum at 7:58.
   Notice the Momentum caption saying "Charge" right above the Charge button.
