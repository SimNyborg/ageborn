# Motion audit: how every troop moves (owner item 57)

The owner (2026-12-24, translated): "Is it in the queue that several of the figures move unnaturally, badly
AI-made movements?"

This is the inventory the fix works from: for every live troop, what in its motion reads as unnatural or
machine-made, with evidence, a severity, the cause and a fix. It changes no game code, content or art. Track
MOTION-AUDIT, branch `motion-audit` (from `main-ipy06f` c3852155).

**Status of this file.** Part 1 (this push): the method, the shared causes, the ten problems a player notices
first, the Stone, Bronze and Medieval tables, the fix batches and what to keep. The shared causes already cover
every age, because the same library code drives all eight. Part 2 adds the Gunpowder, Industrial, Modern, Future
and Cosmic tables and their evidence; until then those ages are covered by the shared causes only.

## Method

**What was looked at.** All 167 troops of the content (`src/content/raw/*.ts`; summons such as the Cave Pup
included, signature drops 1 and 2 left out), every clip their sheets carry: `idle`, `walk`, `attack` and its
variants `attack_b`, `attack_c`, `attack_alt`, the aimed `_up45`, `_up70` and `_down` clips, `hit` and `die`
(the sheets in `public/art/units/<age>/`, normal and HD, plus the extras sheets `.x.json`). Skins were checked
only for timing: every troop skin is rendered from its unit's own script and shares its clips frame for frame
(art README, item 46), so they move exactly like their base and are not listed again.

**Four kinds of evidence.**

1. *The sheets themselves, frame by frame.* A script rebuilt every frame of every clip on its source canvas
   (feet aligned, team layer tinted) and drew contact strips with each step's time, and measured each step's
   silhouette: the centroid, the top, the main axis angle, the change from the step before (1 - IoU), the loop
   seam, and for idles the residual after the best rigid shift (how much of the idle is more than a block that
   bobs). Timing tables were compared across all 168 sheets.
2. *The library behind the sheets.* `art/blender/ageborn_art/moves.py` (the shared timing tables, `idle_v2`,
   `walk_v3`, `hit_light`, the death paths D1-D4), the age kits and every unit script's clip notes, so each
   finding names the code that made it.
3. *The runtime layer.* Everything that moves a sheet on screen lives in `src/visuals/adapters/atlas.ts`,
   `atlasMotion.ts` and `atlasCombat.ts`, fed by `src/render/battleView.ts`, `gait.ts` and `contact.ts`: walk
   retiming and the R2 frame lock, the 110 ms cross-dissolve, the hit react, knockback, death slide, hover bob,
   lean, aim tilt, hit-stop. Constants are quoted where a finding depends on them.
4. *Real battles.* The frame-exact capture page (`?dev=1#capture`, the game's own sim and battle view) ran every
   troop of every age in mixed five-a-side battles at phone game scale (844 x 390, DPR 1, the camera at the
   phone's 923 lu view, 0.91 px/lu, so a 68 lu troop is about 62 px tall), 330 frames at 30 fps each, plus duels
   and a blocked queue at 30 fps up close (1280 x 720, DPR 2, HD sheets). The judgement on a clip rests on its
   strip; the battle captures check what a player actually sees once the runtime layer is on top.

The capture and measuring scripts are plain throwaway tools in the session's scratch folder (not committed); the
commands are in `docs/reports/cloud-motion-audit.md`, so anyone can rerun them.

**Severity.** S1: obviously unnatural at game scale, a player notices without being told. S2: visible on a second
look or up close (card detail, Home island, a slow battle). Nit: only an animator would see it.

**Evidence committed** (`docs/art-round/motion-audit/`, JPEG, about 2.5 MB so far):

| Sheet | Shows |
|---|---|
| `01-d1-spin-strobe.jpg` | the D1 death of six troops from four ages, every step at its time (HD) |
| `02-heavy-death-pop.jpg` | four beasts and a mount tipping from a rear onto their back in 140 ms |
| `03-one-hit-timing.jpg` | one hit timing for a 38 lu pup and a 196 lu mammoth |
| `04-idle-one-clock.jpg` | all 168 idle loops on one time axis: one period, one stepped cosine |
| `05-helmet-pop.jpg` | the Bronze helmets that hang in the air over the falling body |
| `06-battle-d1-death-30fps.jpg` | the D1 death in a real battle at phone game scale, every frame |
| `07-battle-melee-standoff.jpg` | a melee stand-off in battle: statue pauses and clubs through faces |

## The ten problems a player notices first

Ranked by how often they are on screen times how strongly they read as wrong. Most of them are one shared
cause repeated across many troops, which is exactly what makes motion read as machine-made: the same move with
the same rhythm on figures that should differ.

1. **Light troops die in a strobe (S1, 53 troops).** The D1 "fling and spin" death turns the body 60, 120, 130
   and 115 degrees in four steps of 60-70 ms with only 9-16 lu of air. There is no in-between, so the eye sees four
   unrelated poses (flat, head-down, upright, kneeling) flash past instead of a spin. It is the death of almost
   every light infantry and ranged Common, so it plays many times in every battle. Sheets 01 and 06.
2. **Heavy beasts and mounts tip over like cardboard (S1, about 15 troops).** The D4/D5 path holds a rear for
   150 ms and then lays a mammoth, elephant, rhino, bear, elk or horse on its back in 80 + 60 ms, faster than a
   38 lu pup falls, with no weight, no tip-over arc and no ground impact in the art; it then lies in the same
   legs-up pose whatever the beast. Sheet 02.
3. **Every troop flinches on the same five beats (S1, all 168 sheets).** One hit timing (`HIT_MS` 45/75/60/60/70,
   310 ms) for a pup, a man, a mammoth and a land dreadnought. The runtime react already scales the push by mass,
   but the drawn flinch does not, so heavy troops shiver like light ones. Sheet 03.
4. **Everyone breathes on one metronome (S2, 166 of 168 idles).** Idles are 900 or 920 ms loops of six evenly timed
   steps of one cosine (`moves.idle_v2`), the same for a pup and a colossus; and units that stop together start the
   loop together (a clip switch restarts at t = 0, `atlas.ts`), so a waiting line pulses in unison. Sheet 04.
5. **The same attack rhythm everywhere (S2, 84 + 33 attack clips).** 75 troops swing, stab or throw on one table
   (`SMALL_MELEE_MS`, 680 ms, impact at 42.6%), 29 heavies on another (`HEAVY_MELEE_MS`, 1,230 ms). A club, a
   javelin, a sling, a discus and a pike share one beat; within an age only the poses differ.
6. **Melee stand-offs look paused and interpenetrate (S2, every melee pair).** Between swings a fighter falls
   back to its idle, which at 62 px barely moves, so pairs stand like statues for 250-300 ms; at the stand-off
   distance the raised guard of one passes through the other's head and weapon. Sheet 07.
7. **Helmets and hats float off the head (S2, about 20 troops).** The D2 topple and some D1 deaths pop the helmet
   or hat and hang it over the body for several steps; at game scale a Bronze crest helmet above a falling body
   reads as the head coming off, which a family game must not suggest. Sheet 05.
8. **Armoured infantry jog like cavemen (S2, about 45 bipeds).** One jog (G1, 616 ms, a flight frame, the same
   hip bob table) serves an unarmoured Bonker, a shield-and-bronze Hoplite, a Pikeman with a five-metre pike and a
   plate-armoured Footman; the armoured ones bounce with the same airborne lightness.
9. **D3 "dizzy sit" deaths spin in three strobe steps (S2, 24 troops).** The same fault as D1 about the vertical
   axis: 90, 110 and 135 degrees of yaw in 60-70 ms steps, so the profile sprite flashes front-on and back.
10. **Every death reads alike within its class.** D1 for light troops, D2 for armoured, D3 for supports, D4 for
    beasts, D7 for vehicles: one path each, scaled by height, so within an age three or four troops die the same
    way side by side. This is the motion form of `ai-tells.md` X-1 (one template repeated).

## Shared causes (fix these in the library first)

Each cause is one piece of code that many sheets inherit. Fixing it in the library and re-rendering fixes every
troop that uses it at once, and the scripts already re-render one age at a time (art README, "Recipe").

| # | Cause | Where | Troops | What it does wrong | Fix |
|---|---|---|---|---|---|
| C1 | `D1_PATH` and `DIE_MS` | `moves.py` 246-270 (and the kit wrappers `kit_stone.die_d1`, `kit_future_wave.die_d1`, `kit_modern_wave.die_d1_pose`) | 53 light troops in all ages | 1.25 turns in four 60-70 ms steps with 9-16 lu of lift: no in-between, and too little air for that much spin | Spend the death on weight, not rotation: a struck pose held 2 steps with the body already leaning back, then a launch of at most half a turn (about 45 degrees a step) on a readable arc with real height (about 0.4 x the troop's height), a hard ground contact with squash, one bounce, a settle. Keep the spin only where a troop's story asks for it, and then with a 2D smear on the fast step (`smear2.arc`). Vary it per troop (see C10). |
| C2 | `D4_PATH` / D5 unhorsed and `DIE_MS_HEAVY` | `moves.py` D4 path and the rider scripts | tuskback, woolly rhino, cave bear, mammoth, elk chieftain, war elephant, sabertooth, hunting wolves, amazon rider, destrier, cuirassier, dragoon, hussar, grand marshal, ursa paladin | rear held 150 ms, then on the back in 140 ms; the same legs-up end pose | Heavy timing: knees buckle first (2-3 steps), the body drops onto the knees or the side with a delay that grows with mass (a mammoth's fall about 2.5 x a wolf's), a ground impact frame with a squash and dust from the art (not only the runtime fx), a slow settle; end poses per body (on the side, collapsed on the belly, head down), never the same legs-up for all. Riders: the mount stumbles and goes down on its knees while the rider is thrown, rather than both popping flat. |
| C3 | `HIT_MS` and `HIT_AMT` | `moves.py` 41, 216-240 | all 168 sheets | one 310 ms five-beat flinch for every body | Three timing tables by mass (light about 250 ms with a sharp snap; medium 310 ms; heavy about 420-480 ms with a delayed reaction frame and a slow settle), and the recoil amount by mass in the art too. The runtime react (`atlasCombat.ts` react, already by mass) stays. |
| C4 | `idle_v2` and the idle tables | `moves.py` 195-212, `retime.py` idle 8 | 107 scripts call `idle_v2`; 166 of 168 idles are 900-920 ms with equal steps | one period, one cosine, bob, chest and weight shift locked to the same cycle; at game scale the bob is 1-4 px | Period by size (small 1.2-1.6 s, large 2-3 s), uneven step times (a slower exhale, a held top), the weight shift on its own longer cycle (two breaths per shift), one secondary action per troop (a club tap, a look round, a tail flick, a crest shake) on a 2-3 s beat. In code: start a clip that loops from a random phase on every switch, not only at creation (`atlas.ts` `track()`). |
| C5 | `SMALL_MELEE_MS`, `HEAVY_MELEE_MS` | `moves.py` 35-39, `retime.py` | 84 attack clips at 680 ms, 33 at 1,230 ms | one beat for clubs, spears, slings, javelins, discus and bows | Timing families by weapon: an overhead club (long wind-up, fast drop, heavy follow-through), a thrust (short wind-up, snap, quick recover), a throw (a long cock, a whip, a long follow-through), a bow (a slow draw, a hold, a release with no follow-through). Keep `durationMs` and `impactAt` where the sim needs them (they only have to match the sim's wind-up), and move the beats inside. |
| C6 | The idle between swings, and the stand-off distance | runtime: `battleView.ts` `ONE_SHOT_MS`, `contact.ts` stand-off clamps (back 22, forward 12 lu) | every melee pair | statue pauses between attacks; guards pass through the foe | A `ready` loop for melee units in contact (weight on the front foot, the weapon bobbing, a small step), played instead of the idle while a target is in range; widen the stand-off by the guard's reach (from the sheet's weapon anchor) or lower the guard pose in the ready loop so weapons meet weapons, not heads. |
| C7 | Hat and helmet pops | `kit_industrial.hat_pop` / `loose`, the D2 scripts (`rigs_bronze.die_d2`, `kit_medieval.die_d2`) | about 20 (all Bronze hoplites, Medieval footmen and knights, several D1 troops) | the hat hangs in the air over the body | Helmets stay on (they are strapped) or fall and roll on the ground in one arc; never above the head for more than one step. |
| C8 | One jog for all bipeds | `moves.walk_v3`, `JOG_BOB`, `jog_gait` | about 45 bipeds share 616 ms and the same bob | armoured and heavy-kit infantry bounce like light ones | A march gait (G2 brisk walk, no flight frame, lower bob, a heavier plant) for armoured and pike troops at the same ground speed; keep the jog for light skirmishers. |
| C9 | D3 yaw spin | `moves.D3_PATH` | 24 supports and throwers | 90-135 degrees of yaw per step | Wobble without the full turn (about 30-40 degrees a step, back and forth), then the sit. |
| C10 | One path per class | all death paths | every troop | the same death side by side | Two or three variants per path that differ in direction, height and end pose, chosen by the troop; the runtime already picks attack variants per unit, the same can pick a death variant (`atlas.ts` variant cycle). |

Runtime causes that make good sheets look worse (all presentation only; the sim is untouched):

| # | Cause | Where | What a player sees | Fix |
|---|---|---|---|---|
| R1 | Loops restart in phase | `atlas.ts` `track()` restarts any new clip at t = 0; idle gets a random phase only at construction | a queue that stops together breathes together; a line that starts together steps together | start every looping clip at a seeded random phase per unit and switch |
| R2 | Walk slows below a third of natural speed | `atlasMotion.ts` `GAIT_RATE_MIN 0.33` | units shuffling forward slowly in a queue (between 0.2 x and 0.33 x their speed) slide, because the cycle cannot slow further | below the clamp, play a short step-and-stop (one stride, then idle) instead of a slowed walk |
| R3 | Same hover bob for every flyer | `atlasMotion.ts` hover: 2.5 lu, period 1.2-1.6 s | a mothership and a drone bob the same height; huge flyers look light | amplitude and period by size (a 200 lu flyer about 1 lu and 2.5-3 s; a drone 3 lu and 1 s) |
| R4 | Retreat turn as a squash | `atlasMotion.ts` turn: x-scale 1 → 0.15 → 1 over 140 ms | a troop flips like a playing card when it falls back | a two-step turn in the art (a three-quarter frame), or at least a hop with the squash hidden in it |
| R5 | Depth rows slide at a constant 90 lu/s | `feel.config.json` row slide, `depth.ts` `easeToward` | a troop that changes row while standing glides sideways with no steps | ease the slide and play a step (or the walk) while it moves |

## Stone Age

The age every new player sees first; starters Bonker, Pebbler, Tuskback and Spear Hunter. Evidence: sheets 01-04,
06, 07; battles `stone_0` to `stone_4` (all 22 troops), duels Bonker v Bonker and Bonker v Mammoth.

| Troop | Clip | Sev | What reads wrong | Cause | Fix |
|---|---|---|---|---|---|
| Bonker (C, starter) | die | S1 | strobe death: flat, head-down, upright, kneeling in 240 ms (sheet 06, battle) | C1 | new D1 |
| Bonker | attack_c | S2 | the wind-up flips between two frames four times at 35-45 ms (sequence 0,1,0,1): a twitch, not a build-up | its own table (`units/bonker.py` attack C) | one held cocked pose with a small settle instead of the A-B-A-B repeat |
| Bonker | hit | S2 | the flinch stretches up 18 lu (a quarter of its height) instead of rocking back | `hit_light` with its recoil pose | recoil back and down: the head snaps back, the hips sink |
| Bonker | idle, in contact | S2 | statue pauses and clubs through faces in a stand-off (sheet 07) | C6 | ready loop |
| Pebbler (C, starter) | die | S1 | strobe death | C1 | new D1 |
| Pebbler | attack | S2 | sling whirl on the small-melee beat | C5 | throw timing |
| Tuskback (C, starter) | die | S1 | rears, then on its back with the legs up in 140 ms (sheet 02) | C2 | heavy death |
| Tuskback | hit | S2 | shivers on the light 310 ms beat | C3 | heavy hit |
| Spear Hunter (R, starter) | die | S1 | strobe death; the spear swings below the ground line on the head-down step | C1 | new D1 |
| Drum Shaman (R) | die | S2 | D3 yaw strobe before the sit | C9 | new D3 |
| Sabertooth (E) | die | S2 | legs-up flop shared with every beast | C2, C10 | own end pose (collapse on the belly) |
| Mammoth Matriarch (L) | die | S1 | a 196 lu body from rear to back in 140 ms; riders and howdah go with it | C2 | heavy death with the riders leaping first |
| Mammoth Matriarch | hit | S2 | a white hit flash covers the whole huge sprite (battle, up close) | runtime flash (`atlas.ts`, alpha 0.95) by tier, not by size | weaker flash on big bodies, or flash only the struck half |
| Hunting Wolves (C) | die | S2 | the beast legs-up pose on a small dog | C2, C10 | a skid and roll onto the side |
| Hide Shield (C) | die | S1 | strobe death; the shield floats beside the body | C1, C7 | new D1, shield drops in one arc |
| Torch Runner (C) | die | S1 | strobe death | C1 | new D1 |
| Torch Runner | walk | nit | planted feet drift 0.45 lu a cycle (sheet meta `plantedDriftLu`) | its gait | lower the hips on contact until the drift is under 0.15 |
| Bolas Thrower (C) | die | S2 | D3 yaw strobe | C9 | new D3 |
| Woolly Rhino (C) | die | S1 | rear-to-back pop | C2 | heavy death |
| Woolly Rhino | walk | nit | drift 0.6 lu a cycle | its gait | as above |
| Atlatl Thrower (R) | die | S1 | strobe death | C1 | new D1 |
| Boulder Hurler (R) | die | S2 | D3 yaw strobe | C9 | new D3 |
| Herbalist (R) | die | S2 | D3 yaw strobe | C9 | new D3 |
| Pelt Rager (R) | die | S1 | strobe death | C1 | new D1 |
| Beast Caller (E) | die | S2 | D3 yaw strobe | C9 | new D3 |
| Cave Bear (E) | die | S1 | rear-to-back pop | C2 | heavy death |
| Cave Bear | walk | S2 | drift 0.83 lu a cycle, the largest of any biped or quad except the Swarmling: on a 92 lu bear at DPR 2 about 2 px of skate per step | its gait (`units/cave_bear.py`) | re-solve the IK until no planted paw moves |
| Rockfall Shaman (E) | die | S2 | D3 yaw strobe | C9 | new D3 |
| Elk Chieftain (L) | die | S1 | rear, then an edge-on flat frame (a "pill", the art README's own D4 rule), then legs up; the rider vanishes into the elk (sheet 02) | C2 | heavy death; keep no frame between rx -70 and -100; the chief is thrown clear |
| Cave Pup (summon) | walk | S2 | drift 0.6 lu on a 38 lu body (a sixth of its foot) | its gait | as above |
| every troop | idle | S2 | one metronome | C4, R1 | as C4 |

## Bronze Age

Starters Hoplite, Javelineer, War Chariot and Phalangite. Evidence: sheets 01-05; battles `bronze_0` to `bronze_3`.

| Troop | Clip | Sev | What reads wrong | Cause | Fix |
|---|---|---|---|---|---|
| Hoplite (C, starter) | die | S2 | the crest helmet leaves the head and hangs over the falling body for three steps: at game scale the head seems to come off (sheet 05) | C7 | helmet stays on or rolls on the ground |
| Hoplite | walk | S2 | a bronze-armoured shield man in the light caveman jog with a flight frame | C8 | march gait |
| Hoplite | hit | S2 | the armoured dip on the shared light beat | C3 | medium hit |
| Javelineer (C, starter) | die | S1 | strobe death | C1 | new D1 |
| Javelineer | attack | S2 | javelin throw on the shared 680 ms melee beat, 35% of the wind-up in the hold | C5 | throw timing with a longer cock |
| War Chariot (C, starter) | idle | S2 | horse and driver all but still (the silhouette top does not move at all): a parked toy | its idle | horse: a head toss, an ear flick, a hoof shift on a slow beat; driver: the reins |
| War Chariot | die | nit | the wreck reads; the horse's fall is quick | its wreck | one more step for the horse going to its knees |
| Phalangite (R, starter) | die | S2 | helmet pop as the Hoplite | C7 | as Hoplite |
| Phalangite | walk | S2 | pike phalanx soldier in the light jog | C8 | march gait |
| Standard Bearer (R) | hit | S2 | rises 29% of its height on the flinch (the largest stretch of any troop), the standard jumps up | `hit_light` recoil | recoil back, not up |
| Standard Bearer | die | S2 | flips head-down with the pole still vertical, then sits | C9 | new D3 |
| Scorpion (E) | idle | S2 | almost still | its idle | crew: a crank turn, a sighting look |
| Bronze Colossus (L) | die | keep | a several-step crumple onto one knee and a burst: the right weight | own script | keep |
| Shield Bearer (C) | die | S2 | the pilos floats over the body | C7 | as Hoplite |
| Thracian Raider (C) | die | S1 | strobe death; the rhomphaia cartwheels in the same steps | C1 | new D1 |
| Rhodian Slingers (C) | die | S1 | strobe death | C1 | new D1 |
| Discus Thrower (C) | die | S1 | strobe death | C1 | new D1 |
| Discus Thrower | attack | S2 | a discus spin on the melee beat | C5 | throw timing (a long wind-up turn) |
| War Elephant (C) | die | S1 | a 112 lu elephant rears and is on its back in 140 ms (sheet 02) | C2 | heavy death |
| War Elephant | hit | S2 | light-beat flinch | C3 | heavy hit |
| Cretan Archer (R) | die | S1 | strobe death | C1 | new D1 |
| Belly Bowman (R) | die | S1 | strobe death | C1 | new D1 |
| Aulos Piper (R) | walk | S2 | a hitch at the loop: the last-to-first step changes 1.7 x more than any other step | its walk | match the last frame to the first, or re-split the cycle |
| Aulos Piper | die | S2 | D3 yaw strobe | C9 | new D3 |
| Tragic Chorus (R) | walk | nit | drift 0.53 lu a cycle | its gait | re-solve the IK |
| Wooden Horse (E) | idle | nit | almost still (a siege engine may be, but the hatches could creak) | its idle | a sway or a hatch peek |
| Amazon Rider (E) | die | S1 | the horse rears and lies flat with the rider in the same two steps | C2 | rider thrown, horse to its knees |
| Minotaur (E) | die | S2 | D2 heavy topple on the plank path shared with the hoplites | C10 | a heavier stagger and a fall onto the knees first |
| Hydra (L) | idle, die | keep | heads sway on their own beats; the heads droop one after another before the body falls | own script | keep |
| every troop | idle | S2 | one metronome | C4, R1 | as C4 |

## Medieval Age

Starters Footman, Longbowman, Destrier Knight and Pikeman. Evidence: sheets 01-02; battles `medieval_0` to
`medieval_4`.

| Troop | Clip | Sev | What reads wrong | Cause | Fix |
|---|---|---|---|---|---|
| Footman (C, starter) | walk | S2 | plate and shield in the light jog | C8 | march gait |
| Footman | die | S2 | kettle hat pops off and hangs | C7 | hat falls and rolls |
| Longbowman (C, starter) | die | S1 | strobe death (sheet 01) | C1 | new D1 |
| Longbowman | attack | S2 | the draw, hold and release on a generic beat | C5 | bow timing: a slow draw, a held aim, a release with no follow-through |
| Destrier Knight (C, starter) | die | S1 | horse rears; horse and knight are flat in 140 ms (sheet 02) | C2 | the horse stumbles to its knees, the knight is thrown |
| Destrier Knight | hit | S2 | a big horse on the light beat | C3 | heavy hit |
| Pikeman (R, starter) | walk | S2 | pike in the light jog | C8 | march gait |
| Pikeman | idle | S2 | the smallest idle movement of any Medieval biped (3.5% of its height) | `idle_v2` with low amplitude | C4 plus a pike-butt shift |
| Friar (R) | die | S2 | D3 yaw strobe | C9 | new D3 |
| Battering Ram (E) | idle | nit | still | its idle | the crew shifting their grip |
| Ursa Paladin (L) | die | S1 | the bear rears and lies flat in one 80 ms step after the hold; the paladin lands with it | C2 | heavy death |
| Squire Pair (C) | die | S1 | strobe death | C1 | new D1 |
| Flailman (C) | die | S1 | strobe death | C1 | new D1 |
| Brigand (C) | die | S1 | strobe death | C1 | new D1 |
| Crossbowman (C) | die | S1 | strobe death; the skullcap pops | C1, C7 | new D1 |
| Greatsword Knight (C) | die | S2 | the armet pops and hangs over the plank topple | C7 | as Footman |
| Greatsword Knight | hit | S2 | rises 21% of its height on the flinch: a plate-armoured knight hops | heavy recoil pose | heavy hit, down and back |
| Yeoman Archer (R) | die | S1 | strobe death | C1 | new D1 |
| Warhammer Sergeant (R) | die | S2 | helmet rolls (fine) on the shared plank | C10 | a variant |
| Herald (R) | die | S2 | D3 yaw strobe | C9 | new D3 |
| Kennel Master (R) | die | S1 | strobe death | C1 | new D1 |
| Mangonel Cart (E) | idle | nit | still | its idle | crew business |
| Siege Belfry (E) | idle | nit | still (1.4% of its height) | its idle | a creaking sway |
| Alchemist (E) | die | S2 | D3 yaw strobe | C9 | new D3 |
| Lindworm (L) | die | keep | slumps onto its belly, the neck falls last: weight and order | own script | keep |
| War Hound (summon) | die | S2 | the beast legs-up pose | C2, C10 | skid and roll |
| every troop | idle | S2 | one metronome | C4, R1 | as C4 |

## Gunpowder, Industrial, Modern, Future and Cosmic

Part 2 (next push). The shared causes above apply to them already: by the unit scripts' own clip notes, D1 serves
about 20 of their troops, D2 and D3 most of the rest of the bipeds, and every one of their sheets uses `HIT_MS`
and an idle of 900-920 ms.

## Fix batches

Sizes are rough agent-days of the art pipeline (one Blender slot, the art README's render and check steps), not
counting review.

**Batch 0, the library (about 3-4 days, before any age).** C1 (new D1 with two variants), C2 (heavy death with
mass-scaled timing and end poses), C3 (three hit tables), C4 (idle by size, uneven steps, its own weight-shift
cycle), C9 (D3 without the strobe), C7 (helmets), C5 (weapon timing families, keeping `durationMs` and
`impactAt`). Each gets a worked example on one Stone troop (Bonker for D1, light hit and idle; Tuskback for heavy
death and hit; Pebbler for the throw beat) and a check in `check_timing.mjs` for the new tables. And the runtime
fixes R1 (random phase on every loop switch; small, one file) and C6's ready loop hook in `atlas.ts` and
`battleView.ts` (about 1 day of code with tests, outside the Blender slot).

**Batch 1, the most-seen troops (about 4 days).** The 32 starter cards (four per age) and every age's other
Commons, re-rendered with the new library: Stone first (Bonker, Pebbler, Tuskback, Spear Hunter, Hunting Wolves,
Hide Shield, Torch Runner, Bolas Thrower, Woolly Rhino), then Bronze, Medieval, and the five later ages' starters.
The idle, hit and death clips only, plus the attack beats where C5 applies; walks stay unless C8 applies.

**Batch 2, march gaits (about 2 days).** C8 for the armoured and pike infantry of every age (Hoplite, Phalangite,
Shield Bearer, Footman, Pikeman, Greatsword Knight and their later-age counterparts).

**Batches 3-6, the rest by age (about 1.5-2 days each, two ages a batch).** Stone and Bronze Rares, Epics and
Legendaries; Medieval and Gunpowder; Industrial and Modern; Future and Cosmic. Each with the beasts' and mounts'
heavy deaths (C2) and the per-troop rows in the tables.

**Review per batch.** At game scale in real battles (the capture page at 844 x 390 and 1280 x 720) and up close
on the card stage, with the "AI tells" pass (`ai-tells.md` Part 8): no two troops of one age with the same death
side by side, no clip that would fit ten other games unchanged.

Total: about 15-18 agent-days, of which about 7 days (batches 0 and 1) fix most of what a player sees.

## What already moves well (keep it)

- **Planted walks.** Every walking biped, quad, rider and walker plants its feet: the measured drift of a planted
  foot is under 0.15 lu a cycle on 140 of 150 walking sheets, and the measured stride speed matches the sim's
  ground speed within 2-3% (`naturalSpeedLuPerS` against card speed x 1.25). The runtime retimes the walk to the
  real speed and frame-locks the body to the foot (R2), so no troop skates in a normal march. Keep `gait.py`, the
  walk metrics and `check_walk.py`.
- **Attack poses.** Every attack has a held extreme, a smear on the fast step and a follow-through; the B and C
  variants read differently at 62 px, and the runtime cycles them per unit (A, B, A, C from the unit's id) and
  varies the recovery 0.85-1.15. The fault is the shared beat (C5), not the posing.
- **The runtime feel layer.** Item 38 Phase A's hit react scaled by mass and tier, knockback with lift and
  landing squash, the death slide and second touch, hit-stop, lean against acceleration and item 44's aim tilt
  all help; they are the reason the sheets' faults are not worse. Keep them; R1-R5 are tuning.
- **The hand-made deaths.** Bronze Colossus (a crumple onto one knee and a burst), Hydra (heads droop one by one),
  Lindworm (belly first, neck last), the vehicle wrecks (a wheel rolls off, the crew bails) and Warp Stalker's
  blink-out show weight, order and a story. They are the model for C10.
- **Hydra's and Lindworm's idles.** Heads and necks sway on their own beats: the idle C4 asks for.

## Kort resumé til ejeren

Ja, det er rigtigt. Flere figurer bevæger sig unaturligt, og vi har fundet ud af hvorfor.

Det meste skyldes ikke de enkelte figurer. Det skyldes nogle få fælles bevægelser, som alle figurer deler. Når
mange forskellige figurer bevæger sig præcis ens, ser det maskinlavet ud.

Det værste er dødsfaldene. Små soldater snurrer rundt så hurtigt, at man ser fire tilfældige stillinger blinke
forbi. Store dyr som mammut og elefant vælter om på ryggen på et splitsekund, som om de vejede ingenting.

Desuden ryster alle figurer på samme måde, når de bliver ramt, uanset om det er en lille hund eller en kæmpe
kampvogn. Og alle trækker vejret i samme takt, så en række soldater, der venter, pulserer som en metronom.

Gåturen er derimod god. Fødderne står fast på jorden og glider ikke.

Planen er først at rette de fælles bevægelser. Så bliver alle figurer bedre på én gang. Derefter laver vi de
figurer om, man ser mest: startkortene og de almindelige kort i hver tidsalder, begyndende med stenalderen.

Det tager cirka 15 til 18 arbejdsdage for agenterne. De første 7 dage retter det meste af det, man lægger mærke
til. Du skal ikke gøre noget nu.
