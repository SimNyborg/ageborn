# Cloud builder MOTION-LIB: report (owner item 57)

**READY FOR REVIEW: 92e4b803** (push 21: MOTION-V2-FC, motion v2 for the Future and Cosmic Rares, Epics and Legendaries). See "Push 21".



**DONE: batch 1.** REVIEW passed batch 1 round 2 and merged 145c1eca (head 8ba6f3c7) on main-ipy06f. The batch 2
notes from that section are noted for the next batch: the Future and Cosmic machines' ground dust (two frames late),
the Asteroid Golem's slump rebound, the thrown riders' still hang, the crumple deaths curling after lying flat, the
Cave Pup's shared death, and the 66 extras sheets' dropped empty keys. Waiting for the orchestrator's GO for batch 2.

Branch `motion-lib`, cut from `origin/main-ipy06f`. Batch 0 (the library) is done and judged PASS (rounds 1 and 2).
Batch 1 is under way, one age per push: Stone went out in push 1, Bronze in push 2, Medieval in push 3, Gunpowder in
push 4, Industrial in push 5; push 6 answers REVIEW's round 1 and push 4 FIX items (see "FIX: batch 1 round 1 and
push 4") and carries the Modern age (see "Batch 1: Modern"); push 7 carries the Future age (see "Batch 1: Future"); push 8, the last of batch 1, carries the Cosmic
age (see "Batch 1: Cosmic") and the final full checks. Batch 1 is complete: the starters and every age's Commons are
on the motion library. Push 9 merges main-ipy06f after P2's handover and answers the push 5 nits (see "Push 9"). Push 10 answers REVIEW's batch 1 round 2 (merge first): see "Round 2". From here the branch waits for REVIEW; the feedback file is polled every 15 minutes.

## Push 21: MOTION-V2-FC, the Future and Cosmic Rares, Epics and Legendaries

One push for both ages (the plan was two; the Cosmic renders ran while the Future checks did, so one round of tests
covers both). Content commit `3409e460`. main-ipy06f merged first (423ee6eb), and again for motion-b45's N1
(c9cac892, a fast-forward) before the restamp. 43 troops rendered and installed with their skins.

**Motion v2 on every Future and Cosmic Rare, Epic and Legendary.** Each one now has the C4 idle on the timing tables
(two uneven breaths, the props trailing a beat late, a blink), the C3 hit on its mass's table (the blow lands, a
squash, no stretch, the props whip a beat behind) and a death on a table with its contact step, a grounded wreck
(every lying key probed onto the ground, measured `DIE_DZ`) and soft contact dust. The melee troops that lacked one
got the C6 ready loop (Chrono Titan, Warp Stalker). Per troop:

| Troop | Death (table) | What it does |
|---|---|---|
| Arc Lobber | d1.heap | the tube drops first, he folds onto it |
| Holo Projector | d1.reel | reels back, the emitter arm swinging |
| Overclock Engineer | d3.rock, `fallFromStep: 2` | sits, rocks back onto the shoulders, the wrench rolls clear |
| Plasma Lancer | d1.trip | toe catches, dives onto his front, the lance turns toward the viewer as it lands |
| EMP Saboteur | d1.blast | her own charge throws her up and back |
| Overload Android | d1.kneel | short circuit, drops to the knees, folds over them, the antenna bends on the ground |
| Rail Gunner | d3.wobble | (push 20) |
| Jetpack Trooper | fall.d8 | jets die, he drops flat, the rifle held clear of the ground, smoke |
| Attack Drone | fall.d8 | nose dive, rolls, the nose buries |
| Repair Drone | fall.d8 | tips back, the arm folding, lands on its back |
| Particle Cannon | vehicle | the hull rocks without a hop, the dish sags, smoke |
| Chrono Titan | own (kept) | kneels on the knees (no longer 9-18 lu underground), folds over them; contact on the knee strike |
| Drone Carrier | own (kept) | contact on the hull's landing, soft dust there |
| Antimatter Rifler | d1.fell | falls stiff, the cell tube detaches and rolls |
| Star Mortar | d3.sag | sags against the tube, which drops off the shoulder |
| Bio Weaver | d1.heap | knees fold under the robe, she slumps into a curled heap |
| Starwarden | d3.rock, `fallFromStep: 2` | rocks back holding the staff upright to the chest |
| Void Whisperer | d1.reel | reels, the orbs gutter out |
| Gravity Sage | d1.blast (own poses) | his gravity well bursts under him, he drops onto his crossed legs, keels back |
| Star Fighter | fall.d8 | a shallow glide with a roll, belly landing |
| Swarm Matron | heavy.m (own roll) | the legs give, she rolls onto her side with the legs curled up |
| Warp Stalker | own (kept, 480 ms) | the blink-out |
| Mothership | fall.d8 (new) | the spire cracks, the light quarters go dark one by one, a break-up flash, belly landing in a wide dust bank |
| Star Leviathan | heavy (kept) | the riders leap off on step 0 and are gone from step 1 (they were drawn twice for 210 ms while the two released Moonlings already stood below); the lying body lifted 18-27 lu out of the ground; soft dust on the contact |

The Mothership's old death fell in its own clip (z to -48) on top of the runtime's flyer drop, so it fell twice. It is
now a `fall.d8` death like the Sky Fortress: the clip carries only the tumble and the wreck on the ground; the
runtime drops it. Its idle is on the `large` table (two slow breaths, the Star Leviathan's tempo) with six keys: the
eight-key flyer loop alone made its sheet 3.9% bigger than the shipped one.

**AI-tells pass (deaths within an age).** No two troops of one age share a death pose set. Where two share a timing
table, the poses are their own: Future `fall.d8` x3 (Jetpack: drops flat; Attack Drone: nose dive; Repair Drone: tips
back), `vehicle` x2 (Hover Bike throws its rider; Particle Cannon rocks without a hop), `d1.back` x2 (Photon Knight;
Holo Decoy's own hologram break-up); Cosmic `fall.d8` x2 (Star Fighter glides; Mothership breaks up), `vehicle` x2
(Hover Tank; Void Skimmer rides the board down), `heavy.m` x2 (Swarmling; Swarm Matron's roll). Across the two ages
several tables repeat (d1.heap, d1.reel, d1.blast, d3.rock, d1.kneel, fall.d8): queue item 15 will merge Future and
Cosmic into one age, so full uniqueness across both is not possible with the troops as they are. The poses differ
(body, props and timing per troop), but a reviewer of the merged age should expect shared tables.

**Void Skimmer rock-back.** Die pose 5 (the bounce after the sit on pose 4) lifted him back to almost standing height
for a step: the arms flung up again and the body snapped from the contact squash to a stretch. Now the bounce is a
small give, 1-2 lu above the sit (head 32.9 lu on the sit, 34.8 on the bounce, was 37+), the flail stays low and the
contact squash eases out over three steps. A ground probe also found his head 8 lu under the ground on the last pose
(the lean was 80 degrees); it is 66 now, the board's edge the lowest point. The restamp's anchor self-check caught one thing: `_hop_pose` (the drop-3
`board_hop` pose sheet) reads the module-level `H_Z`, which the death redefines below it, so my first bounce value
moved the shipped board_hop's blade tip 0.4 lu. Entries 0-6 of that list are back to the values the pose sheet was
drawn with (a comment now says why), the bounce's lower hips come from the body squash instead, and the self-check
passes (tips 0.0, box 0.88). The death's two under-board sparks now sit 7 lu up, on the board, not in the ground.

**Machines' late dust (push 11).** Re-verified: on every Future and Cosmic machine the baked dust is on the table's
contact pose (`M.DIE_SEQS[table][contact]` or the troop's own `DIE_CONTACT_STEP`), and `groundAtMs` is the sum of
the steps before it (`check_timing.mjs`: "1432 clips follow the v2 timing tables"). The death boards show the dust on
the landing frame for Crab Mech, Walker Mech, Hover Bike, Hover Tank, Particle Cannon, Drone Carrier and Swarmling.

**N4: Star Mortar anchor self-check.** Passes now: `anchors_only.py --units star_mortar --check-only` "tips 0.0 box
0.77 ... ok". Its hit is the new C3 hit, so the hit frames the old marks entry measured are gone.

**N2: stale damage entries and the Holo Decoy.** Antimatter Rifler, Chrono Titan, Jetpack Trooper, Particle Cannon
and Repair Drone are re-rendered and their damage bundle entries restamped; the Holo Decoy sheet is re-rendered.

**Soft dust on the Commons.** The bead-row landing dust is replaced by the soft heap (`soft=True`, three puffs; four
on the machines) on all Future Commons (Android Pair, Barrier Trooper, Crab Mech, Hover Bike, Needle Gunner, Photon
Knight, Pulse Trooper, Walker Mech) and all Cosmic Commons (Star Legionnaire, Ion Ranger, Hover Tank, Crystal Guard,
Void Skimmer, Moonlings, Nova Thrower, Asteroid Golem, Swarmling) and the Graviton Halberdier. Only the dust pixels
on their contact frames change; their motion is untouched.

**Drop-3 pose sheets.** The pose sheets of Crystal Guard, Graviton Halberdier, Hover Tank, Moonlings, Star Fighter,
Void Skimmer, Barrier Trooper and Particle Cannon (`.sig.x.*`) are byte-identical to main (restored after every
render) and pass the frozen-idle sweep and the pose-meta sweep (0 attack or pose clips differ).

**WP4's two asks.** (1) `fallFromStep: 2` is written on the d3.rock deaths I own: Overclock Engineer (Future) and
Starwarden (Cosmic), through a new opt-in `fall_from` argument on `moves.die_clip`/`deaths_v3.die_clip` (it writes
`fallFromStep` and `fallFromMs`; without it the meta is byte-identical). Drum Shaman (Stone) and Drummer Boy
(Gunpowder) also use d3.rock but are Stone-to-Modern troops, outside this batch's paths, so I did not touch them:
they need the same one-line change by whoever owns those ages. (2) The knockback hop: a die clip cannot start
before the hop, because the hop happens before the clip starts (the runtime plays the knockback and then the death),
so a lift-off at the start of the death is the runtime's to handle (WP4), not the clip's.

**Sheet budget.** Seven troops first came out 0.3-3.9% over the +2% sheet gate. The cause was mostly the packer, not
bigger frames: the MaxRects packer's result jumps with a few pixels of frame size (the Chrono Titan's frames,
without its new ready loop, were only 0.45% bigger in area, but the atlas was 2.6% over). I wrote a scratch
simulator of the gate from the frame sizes (exact against the real numbers) and changed only what moves a troop onto
a stable plateau, each change a motion reason of its own: Plasma Lancer (the lance turns toward the viewer as it
lands), Overload Android (a tight, high ready guard; a smaller idle swell; the antenna bends on the ground), Chrono
Titan (folds deeper over the knees), Bio Weaver (a gentler idle swell, the knees drawn up into the heap), Gravity
Sage (a smaller burst and a lower first jolt, the halo shrinking as his power goes, a smaller head snap), Mothership
(six idle keys, a smaller dust bank), Swarm Matron (team fill on the rolled frames: she stops past belly-up, the shell
in view, each step under 30 degrees).

Gates (hdSheetPxVsRef, all pass): Future: Arc Lobber 0.9513, Holo Projector 1.0175, Overclock Engineer 1.0039, Plasma Lancer 1.0102, EMP Saboteur 0.9821,
Overload Android 1.0138, Jetpack Trooper 0.9776, Attack Drone 1.0104, Repair Drone 0.9864, Particle Cannon 1.0144,
Chrono Titan 0.9958, Drone Carrier 0.9994, Holo Decoy 0.9922, Walker Mech 0.9956, the other Commons 1.0. Cosmic:
Antimatter Rifler 1.0032, Star Mortar 0.9739, Bio Weaver 0.9928, Starwarden 1.0145, Void Whisperer 1.0044, Gravity
Sage 1.0061, Star Fighter 1.0043, Swarm Matron 1.0023, Warp Stalker 0.9956, Mothership 1.017, Star Leviathan 0.9903,
Void Skimmer 1.0097, the Commons 1.0. Skins re-rendered with their troops (Grandfather Clock 0.9908, Classic Saucer
1.0107).

## Checks run (push 21)

- Renders: 43 Future and Cosmic troops with `render_all --install --skins`; every clip passes `check_contract_v2`
  at render time (the contract sweep: turn per step, team fill, stretch, the attack's `durationMs` and `impactAt`).
- Frozen-idle and pose-meta sweep against HEAD: "56 sheets checked, 0 attack/pose clips differ"; `git status` shows no
  `.sig*` file changed (the drop 1/2/3 signature and pose sheets are byte-identical).
- `check_timing.mjs HEAD`: "timing unchanged against HEAD (168 units); impact steps agree with impactAt in 900 sheets;
  aim data well formed on 850 clips (414 aimed variants keep their base timing); 1522 clips follow the v2 timing
  tables".
- Library default output: `fall_from` is the only library change; without it `die_meta_v2` returns the same dict as
  before (only the two d3.rock troops pass it).
- Restamp: `anchors_only.py --units <43 troops> --marks --bundles`: 43 of 43 pass the self-check (after the Void
  Skimmer fix above); wrote marks/future.json (20 units with level marks), marks/cosmic.json, damage/{future,cosmic}.json.
  Star Mortar (N4): tips 0.0, box 0.77, ok.
- `gen_unit_manifest.mjs` (168 unit sheets, 35 skin sheets), `UPDATE_SHEET_PIXELS=1` unitSheetPixels, `pack_portrait_previews.py`.
- `tests/integrity/levelMarksStale.test.ts`, damage, damageTrackers, levelMarks: 4 files, 78 tests pass.
- Full: vitest 621 files passed, 1 skipped (11955 tests passed, 3 skipped); typecheck, lint and build clean.
  After merging main-ipy06f again (75723b5b, no shared files): vitest Test Files  629 passed | 1 skipped (630); Tests  12066 passed | 3 skipped (12069); typecheck, lint and build clean.

## Evidence (push 21)

In `docs/art-round/motion-lib/`:
- `future_v2_death_board.jpg`: the nine Future R/E/L infantry and drone deaths, every frame at 90 ms, ground line drawn.
- `cosmic_v2_death_board.jpg` and `cosmic_v2_death_board_big.jpg`: the Cosmic R/E/L deaths (the big one: Star Fighter,
  Swarm Matron, Mothership, Star Leviathan).
- `fc_battle_phone.jpg`: Future against Cosmic at 844x390 (scenario `ml_fc_phone`, seed 21, every R/E/L troop of both
  ages), six moments. The 1280x720 run (`ml_fc_desktop`) was captured too and checked; not committed to keep the size down.
- `chrono_titan_card_ko.jpg`: the card showcase at 844x390 (maxed), the KO on the second frame (the titan kneels into
  its dust) and the respawn; checked at 1280x720 as well. Chrono Titan is the only Future or Cosmic card in the dev
  card list.

## Push 20: the R5 review's batch 3 minors and the push 19 nits

One push, as asked. Content commit `1a7373dc`. main-ipy06f merged first (27972e5d) and again before the tests (3a8f22ee, still its head at the push). 13 troops re-rendered
once each (two in parallel), plus a second render of the Cretan Archer after a ground probe found his bow hand
under the ground on one key.

**`d1.fell` falling backward (Cretan Archer, Atlatl Thrower).** I checked every `d1.fell` user. The library path is
the backward felled post (`deaths_v3.py`: "the rigid fall backward ... timber's mirror"), and the Atlatl Thrower, the
Warhammer Sergeant, the Bulldog Sergeant, the Alpine Climber and the Wall Gunner all say in their own files that they
go over backward onto the back. They render as specified, so I left them. The Cretan Archer was the real fault: his
file and my batch 3 report said "forward onto his face", but he used the backward path. He now keeps `d1.fell`'s
timing table and only his body angles change (a new opt-in `over` argument in `deaths_v3`, see below): he
jackknifes at the waist, teeters forward and goes over stiff onto his face, the bow arm thrown ahead. It is not the
Phalangite's `d1.timber`, because the waist fold comes first. Die meta changes, timing does not.

**Drum Shaman (`d3.rock`).** He now rolls onto his shoulders (pose 5, 62 degrees), rocks a little way forward (50)
and sinks back to rest on his back (61), measured onto the ground on every key. The rock decays; he no longer sits
back up to 46 degrees on nothing. The Aulos Piper, Bronze's other `d3.rock` troop, is unchanged (the override is per
troop).

**Rockfall Shaman (`d3.sag`).** The library's -49 degree fold tipped his short round body onto its front edge with
nothing under it. He now folds only as far as his seat carries him (-33, -36), slumped against the upright staff,
his seat on the ground; re-measured.

**Elk Chieftain and Amazon Rider.** Each rider now has one key in the air between the mount and the ground. The chief
is thrown clear of the rack, diving, on the key before he lands (he used to sit on the neck on that key). The
Amazon's key before the landing has her low in the air ahead of the horse's head instead of at the top of the arc,
so she comes down over two steps.

**Contact dust.** Sabertooth: only the contact pose carries dust now, so the held last key is clean. On the Stone and
Bronze Epics and Legendaries (Mammoth Matriarch, Elk Chieftain, Sabertooth, Cave Bear, Hydra, Bronze Colossus,
Legion, Minotaur, Wooden Horse, Amazon Rider) and on the three re-rendered Rares, the baked contact dust is now a
soft heap: three or four puffs of clearly different sizes, the big one in front, the small ones behind and to the
sides, lit tops and a thin light rim instead of the hard dark outline (`M.ground_dust(..., soft=True)`, drawn by
`smear2._dust_soft`). The runtime's `fx.dust_poof` still fires at `groundAtMs` on top. The old style is the default,
so no other sheet changed. The bead rows on the ~40 earlier commons are left for a later push. The soft style is
opt-in, so each of those troops can switch to it when it is next rendered.

**Legion sig1 anchors.** The `break_*` clips end on the borrowed core frame `legion_idle_00`. Their last-frame
anchors (`gladiusTip`, the three shield anchors) are now the core idle key 0's measured values: (32.9, 36.2) and
(8.6, 23.1), was (32.8, 36.3) and (8.6, 23.2). This is the only change to a signature sheet, and only to its meta
(both `legion.sig1.x.json` and `.x.hd.json`); its frames and every other clip are untouched. The contract sweep
lists exactly these three clips.

**Matriarch nit 1 (the kids' hop).** Not changed, on purpose. The sim spawns both Pebblers at her x on the death
frame (`deaths.ts`), while die key 0 is still on screen. Kids drawn in front of her legs on that key would show four
kids for about 170 ms, which is the R5 major again. Hidden behind her near legs, they read as "dropped off" with
never more than two kids, as the review found. A visible hop belongs to the live Pebblers' spawn (a hop-in on
summoned riders), which is the runtime's, not the sheet's. The `KID_Y` comment now says what the render shows, and
so does this report: my push 19 text "on the near side of her legs, in view" was wrong.

**Push 19 nit 2 (wording).** My push 19 report said the other core frames differ "by at most 11 scattered pixels".
That was a count over a 16-level threshold. The full count is thousands of pixels changed by 1 to 22 levels, from
re-quantising the palette, none of it visible. The same holds here: in the sheets of this push, the non-die frames
differ only by palette re-quantisation. The two Colossus extras sheets came out of the render with identical meta
and only such noise, so I restored them from main byte for byte.

**Contract.** Attack, pose and walk clip meta is identical to main in every changed sheet; the sweep's only
differences are the three Legion sig1 `break_*` anchor sets above. No extras sheet is in the diff except that sig1
meta. Die meta changes on the Cretan Archer, Drum Shaman, Rockfall Shaman and Amazon Rider (new body angles); the
others change only die pixels. `check_timing.mjs`: timing unchanged against main (168 units), impact steps agree.

**Gate and whole texels.** The gate figure (`hdSheetPxVsRef`) and each troop's whole decoded HD texels, core plus
extras sheets (w x h summed), against main and against the tree before batch 3 (5066ff8d):

| Sheet set | Gate | Before batch 3 | Main | Push 20 | vs main | vs before batch 3 |
|---|---|---|---|---|---|---|
| Mammoth Matriarch (and Frost) | 1.0000 | 13,076,480 | 14,039,040 | 14,039,040 | +0.0% | +7.4% |
| Elk Chieftain | 1.0017 | 9,277,440 | 9,926,656 | 9,940,992 | +0.1% | +7.2% |
| Elk Chieftain (Aurora) | 1.0017 | 9,207,808 | 9,938,944 | 9,953,280 | +0.1% | +8.1% |
| Sabertooth | 1.0000 | 3,074,048 | 2,928,640 | 2,928,640 | +0.0% | -4.7% |
| Sabertooth (Fossil) | 1.0000 | 3,074,048 | 2,893,824 | 2,893,824 | +0.0% | -5.9% |
| Cave Bear | 1.0000 | 6,515,712 | 6,849,536 | 6,849,536 | +0.0% | +5.1% |
| Drum Shaman | 0.9963 | 2,093,056 | 1,956,864 | 1,949,696 | -0.4% | -6.8% |
| Rockfall Shaman | 0.9915 | 2,107,392 | 1,931,264 | 1,914,880 | -0.8% | -9.1% |
| Hydra | 1.0000 | 23,007,232 | 23,171,072 | 23,171,072 | +0.0% | +0.7% |
| Bronze Colossus (and Obsidian) | 1.0088 | 11,972,608 | 12,693,504 | 12,808,192 | +0.9% | +7.0% |
| Legion | 1.0000 | 2,248,704 | 2,406,400 | 2,406,400 | +0.0% | +7.0% |
| Minotaur | 1.0000 | 4,685,824 | 4,829,184 | 4,829,184 | +0.0% | +3.1% |
| Wooden Horse | 1.0000 | 7,413,760 | 7,401,472 | 7,401,472 | +0.0% | -0.2% |
| Amazon Rider | 1.0008 | 6,141,952 | 6,535,168 | 6,545,408 | +0.2% | +6.6% |
| Cretan Archer | 1.0000 | 2,004,992 | 2,025,472 | 2,025,472 | +0.0% | +1.0% |

The review is right that the gate hides it: the big bodies (Matriarch, Elk, Colossus, Cave Bear, Legion, Amazon)
grew 5-8% in whole texels over batch 3, mostly in the ready loops and extras the gate leaves out. This push adds at
most 0.9%.

**Library change (opt-in).** `deaths_v3.pose(name, k, over)` and an `over` argument on `die_v3`, `limbs`, `ctx`,
`biped`, `path`, `land_x` and `die_clip`: a troop can change a path's body angles per pose without touching the
path's timing table. With `over=None` every function returns exactly what it did, so no other troop changed.
`M.ground_dust(soft=True)` is opt-in the same way.

**Not mine, filed.** The fling lift and slide (`src/visuals/adapters/atlas.ts`, `src/render/battleView.ts`): a request
to WP4 and the battle view's owner, `docs/requests/wp4-death-fling-lift.md`.

**Game scale.** Real battles on the capture page (`tools/art/battleCapture.mjs`, 844x390, DPR 2), each troop at level
1 against level 10 ranged troops of its age, every eighth sim step from just before the death:
`docs/art-round/motion-lib/p20_falls_844.jpg` (Cretan Archer, Drum Shaman, Rockfall Shaman),
`p20_riders_844.jpg` (Elk Chieftain, Amazon Rider, Sabertooth) and `p20_dust_844.jpg` (Matriarch, Colossus, Hydra,
Minotaur, Wooden Horse, Cave Bear). The Cretan Archer lands face down, the Drum Shaman stays down, the Rockfall
Shaman sits slumped on his seat, the chief is in the air over the rack before he lands. The melee troops die inside
the enemy crowd, so the Amazon's and the Sabertooth's frames are partly covered; their sheets show the same keys
clearly. The Legion is a drop 1 card and is not in the live content, so I judged it on its sheet.

**Checks.** `anchors_only.py --units <the 13> --marks --bundles`: 13 of 13 pass, with sheet hashes.
`gen_unit_manifest`, `unitSheetPixels` regenerated, portrait previews re-packed. Full vitest: 609 files, 11,753 tests pass (3 skipped). typecheck, lint and build clean.

## Push 19: the R5 release review's two majors (duplicate troops in two deaths)

A small push of its own, as asked: only these two deaths change. Content commit `6391c89d`, main-ipy06f merged
first (98a80536) and again before pushing (c1540daf, merge 09e056b3: other packages' files only; typecheck and the touched suites green again).

**Wooden Horse: four hoplites.** The sim spawns the two summoned Hoplites at the wreck's x on the death frame
(`deaths.ts`: `spawnUnit(..., u.x)`), and the die sprite drew its own two `_jumper` hoplites as well, lying beside
the wreck since push 18. The death now draws no hoplite figures at all. The hatches still burst open on pose 1, with
a small puff of dust at the wreck's x, where the live Hoplites appear. The pusher behind the horse (the crew, not a
hoplite) still stumbles back and fades out by pose 5, as before. `D_J0`/`D_J1` are gone; the hidden `_jumper`
parts stay in the rig, so no other clip changes.

**Mammoth Matriarch and Frost Matriarch: four kids.** The kids rode the falling howdah on keys 1-3 and vanished in
mid-air on key 4, while the two Pebblers already fought below. Now on the first death key (which is its own frame;
it used to reuse the hit's flinch) both kids have hopped down: they stand crouched on the ground at her feet, on the
near side of her legs, at the x where the sim puts the Pebblers (body probe: feet at +0.1 lu). From key 1 on the
sprite draws no kids, so the live Pebblers are the kids who jumped. On the card showcase KO, where nobody spawns, the
kids land and then are gone from the ground, never in mid-air. Both sheets (base and Frost) re-rendered.

**Contract.** Attack, pose and walk clips unchanged: every extras file of both troops is byte-identical to main and
not in the diff. In the core sheets only the `die` clip's meta changes (the Matriarch's: its key 0 is new; the
Wooden Horse's die meta is unchanged, the change is in its pixels). Every other core frame differs from main by at
most 11 scattered pixels (palette noise from the 8-bit encoding). The script sweep of attack and pose clip meta
against main: 0 differences. `check_timing.mjs`: timing unchanged, 168 units. No signature sheet changed. Gates:
Wooden Horse 0.9992, both Matriarchs 1.0001.

**Game scale.** Real battles on the capture page (`tools/art/battleCapture.mjs`, 844x390, DPR 2, one sim step a
frame, every eighth shown), each troop at level 1 against level 10 enemies:
`docs/art-round/motion-lib/r5_wooden_horse_death_844.jpg` (frames 206-262: the horse dies at about 220; from then on
the wreck and exactly two Hoplites, the live ones; the small figure flung out at 230 is the fading pusher) and
`r5_matriarch_death_844.jpg` (frames 216-272: she dies at about 226; the howdah is empty from the death on and only
the two Pebblers stand below).

**Checks.** `anchors_only.py --units wooden_horse,mammoth_matriarch --marks --bundles`: 2 of 2 pass, with sheet
hashes. Full vitest: 606 files and 11,685 tests pass. typecheck, lint and build clean. `gen_unit_manifest`, `unitSheetPixels` regenerated; the portrait
previews re-packed (unchanged).

The minors in the same feedback section (d1.fell reading as a backward fall, the Drum Shaman and Rockfall Shaman
held keys, the riders' one-step landing, the baked dust balls, the whole-sheet texel figures, the Legion's sig1
anchors) are noted for the next batch, not in this push.

## Push 18: the push 17 FIX (Wooden Horse)

Content commit `517fba5a`, then main-ipy06f 5066ff8d merged (cleanly).

**FIX 1: the hatch jab is back on the shipped rest pose.** Same cause as the Matriarch: `_alt_pose` started from
the v2 idle. It now starts from `_idle_v1(0)`, a frozen copy of main's idle. A first try gave the jab its own frame 0
and went to 1.033 of the sheet gate (the extras sheet packed wider), so, as with the Matriarch, the v2 idle's key 0
is now that rest pose and the jab reuses it (`reuse={0: ("idle", 0)}`, which stores no pixels in the extras sheet).
On this vehicle the hull moves under a lu between the two poses; the idle's breath reads from the neck, the tail and
the hatch, as before. Result: all four extras files (`wooden_horse.x.json`, `.x.png`, `.x.hd.json`, `.x.hd.png`) are
byte-identical to main's and drop out of the diff, with the `nose` tip at (52.0, 76.3) on every frame. Gate 1.0014.

**FIX 2: nothing hangs in the air.** The floating piece was the rear hoplite who leaps out of the hatch (the sim's
summoned Hoplites take over from there). His path stopped at z +33 lu in the tilted hull's space. Both hoplites now
come down on pose 5 and lie flat on the ground from pose 6: the rear one behind the wheels, the near one ahead of
the hull (body probe: -0.1 lu on poses 6 and 7). The Bronze death board is redrawn.

**The sweep the orchestrator asked for.** Every attack and pose clip of every sheet this branch changes, against
main, by script: meta (anchors, release, timing, frame lists) of every clip that is not idle, walk, hit, die or
ready. 44 sheets, 0 differences now (the Wooden Horse was the only one). The `.x` frames by pixel as well: the
largest differences are at most 39 of 255 on scattered pixels, with identical frame sizes and anchors (Drum Shaman,
Legion, Colossus), so palette noise from the 8-bit encoding, not moved poses.

Two notes for later batches, not changed here:

- The Legion's pose sheet (sig1, drop 1) ends its `break_*` clips on the core frame `legion_idle_00` by name. That
  frame is the v2 idle's key 0 now, so the break's last frame shows the new rest pose, the same frame the idle then
  starts on. The pose sheet's own files and meta are untouched (restored after each render). I left it: changing it
  would mean touching the signature sheet.
- Troops not yet on the v2 idle whose extra clips reuse an idle frame or start from `_idle(0)`: the Foot Samurai
  and the Star Leviathan build poses on `_idle(0)`, and about 30 troops (most of them Future and Cosmic) reuse `("idle", n)` frames
  (`grep -l '("idle", ' art/blender/units/*.py`). When MOTION-B45 moves them to the v2 idle, those clips need the
  frozen-idle treatment too, or their extras sheets move. A check like the one above (attack and pose clip meta
  against main) catches it before review.

**Checks.** `anchors_only.py --units wooden_horse --marks --bundles`: pass, with its sheet hash. vitest 607 files, 11,685 passed, 3 skipped (with `levelMarksStale`). typecheck,
lint and build clean. `check_timing.mjs`: timing unchanged against main, 168 units. No signature sheet changed.
`gen_unit_manifest`, `unitSheetPixels` regenerated, the portrait previews re-packed (unchanged).

## Push 17: the push 16 FIX, and batch 3 Bronze

Two content commits, then main-ipy06f fe9e9615 merged in `22571ea9` (marks conflicts taken from main, then re-measured):
`ddc14370` answers push 16's FIX, `e193e065` carries the Bronze Rares, Epics and Legendaries.

### FIX 1: the Matriarch's throw is back on the shipped rest pose

`_idle_v1(f)` is a frozen copy of main's idle. The riders' throw (`attack_alt`) builds its poses and its opening frame
on `_idle_v1(0)`, as the Belfry does. To stay inside the sheet budget, the v2 idle's key 0 (exhaled, low: the same
breath phase) is now that shipped rest pose itself, and the throw reuses it (`reuse={0: ("idle", 0)}` in the extras
sheet, where reuse stores no pixels); keys 1-5 are the v2 idle. Checked against main for both `.x` sheets
(Matriarch and Frost Matriarch): the `attack_alt`, `attack_alt_up45` and `attack_alt_up70` animation lists, team
lists and frame rects are identical; the 20 throw frames differ from main's by 12 pixels each, at most 26 of 255
(render noise), team frames by at most 1. The only meta key that moves is `widthLu` (163.9 to 164.4), which is
measured on the first core frame (the idle), as before. Gate 1.0016 (was 1.018).

**A correction to push 16's report.** It said the hit's settle frame and the death's first frame "are reused instead
of rendered twice" to save budget. They are rendered once, but the core sheet stores the frame under both names
(`build_atlas` only drops pixels for reuse in the extras sheets), so that saved nothing. What brought her under the
gate then was the howdah change; now it is the shared rest frame in the extras sheet. The two core reuse lines stay,
since the sheet was rendered with them, with the comment corrected.

**Nit 1: the Cave Bear rolls onto its side.** `ROLL_X=-24` on top of the table's side roll (-66 in all): belly and
paws to the camera (the positive sign showed the back). `DIE_LIE_Z` 26.4 keeps it on the ground; the death path's
`rx` matches. Gate 1.0055. Nit 2 (the Matriarch at 1.018) is answered above.

### Batch 3 Bronze

Ten troops on the v2 library: C4 idle (`idle_v3` / `idle_quad_v3`), C3 hit (`hit_v2` / `hit_beast_v2`), a death of
their own, C6 `ready` loops for the melee troops, `check_contract_v2`. Attacks untouched (`check_timing.mjs`: timing
unchanged against main, 168 units). No signature clip changed (`git diff FETCH_HEAD -- '*.sig*'` is empty; the
Legion's sig1 sheets are restored after each render).

**Deaths, no two alike in the age.** The Commons from batch 1 hold d1.back (Hoplite), d1.stagger (Javelineer),
d1.timber (Phalangite), d3.slump (Rhodian Slingers), d1.crumple (Shield Bearer), d1.kneel (Thracian Raider), d3.wobble
(Discus Thrower), the vehicle tip (War Chariot) and heavy.l belly (War Elephant).

| troop | death | what makes it its own |
|---|---|---|
| Aulos Piper | d3.rock | rocks back onto his seat hugging the pipes, rocks forward and back again and topples sideways with them clutched |
| Belly Bowman | d1.heap | the belly-bow drops on the first step and bounces flat; he sinks onto his heels and slumps over his belly |
| Cretan Archer | d1.fell | folds at the waist and falls forward stiffly onto his face, the bow still in hand (the age's only forward fall) |
| Tragic Chorus | d3.sag | a theatrical swoon: the arms go up and back, he sags onto his seat and folds over |
| Minotaur | d1v2 trip | the bull stumbles mid-charge and dives head first; the labrys wheels on ahead and lands flat |
| Legion | d1.reel | spins round and falls across the screen, the scutum turned to face us, the galea dropping off beside him |
| Amazon Rider | heavy.m unhorsed, forward | the horse stumbles and pitches her over its neck in one arc; it drops onto its knees and rolls onto its chest and side as she lands flat ahead, the sagaris in her fist |
| Wooden Horse | vehicle, nose first | a hop, both front wheels pop off and roll on, the horse pitches forward about its rear axle, the head hanging low; the hatches burst and the two hoplites leap out |
| Bronze Colossus | heavy.xl kneeling heap | the knees buckle, down on the near knee (held), the Molten Heart burst as it tips on (`burstAtMs`, plates flying), then onto both knees and slumped forward over them |
| Hydra | heavy.l side | the forelegs fold, the three necks drop one after another, it rolls 29 degrees onto its side |

The Wooden Horse and the War Chariot use the same vehicle table but not the same motion (the chariot tips sideways
onto its wheel, the horse pitches forward onto its nose), as with the battering ram in Medieval.
Every pose was checked against the ground with the body probe (within about -1.5 to +1 lu on the contact and lying
poses; per-pose `DIE_DZ` where the table's drop did not fit the rig). Evidence:
`docs/art-round/motion-lib/batch3_bronze_deaths.jpg` (installed sheets, 110 ms a column); the Stone board is redrawn
with the new Cave Bear.

**Ready loops (C6):** Minotaur (head down, labrys low), Legion (crouched behind the scutum, gladius drawn back at
the hip), Amazon Rider (the horse's head down, pawing; she leans in with the sagaris raised), Bronze Colossus (it fights at 20 lu: sunk behind the shield,
sword cocked over the shoulder, the heart pulsing), Hydra (the three heads low and swaying in turn). The Piper,
Bowman, Archer and Chorus are ranged or support; the Wooden Horse is siege.

**Sheet budget.**

| troop | gate | note |
|---|---|---|
| Aulos Piper | 1.010 | |
| Belly Bowman | 0.978 | |
| Cretan Archer | 1.010 | |
| Tragic Chorus | 1.000 | d1.reel failed the team fill (under 18% on six frames), so it sags and the Legion reels |
| Minotaur | 0.978 | |
| Legion | 1.016 | the reel lies wide with the scutum facing us: seven unique death keys (the last lying key held, it differed by 3 degrees), the settled scutum a touch flatter |
| Amazon Rider | 1.006 | |
| Wooden Horse | 0.998 | |
| Bronze Colossus | 0.992 | |
| Hydra | 0.946 | see below |

**The Hydra and the 4096 sheet.** The Hydra's core sheet was already 4096 x 4048 on main. With the ready loop it
would not pack. It now has six death keys (`HEAVY_KEEP6`, as the Matriarch) and three hit poses played back the way
they came (recoil 0.25, 0.75, 1.0, 0.75, 0.25 for the table's 0.25, 0.75, 1.0, 0.42, 0.08; the durations follow the
table). Even then the frames did not fit: the shelf packer raised "do not fit" inside `look2d.maxrects`, which uses
it as a fallback, although MaxRects itself fits them. `maxrects` now ignores a failed shelf fallback. That only
changes sheets which failed to pack before, so no shipped sheet moves. The side roll is 0.7 of the table's (0.4 on
the way down), so the caparison and the back frills stay in view (team fill 18.3%).

### Checks

- main-ipy06f fe9e9615 merged; marks and damage conflicts taken from main, then
  `anchors_only.py --units <the 21 batch 3 troops> --marks --bundles`: 21 of 21 pass, with sheet hashes.
- vitest 605 files, 11,669 passed, 3 skipped (with `tests/integrity/levelMarksStale.test.ts`). typecheck, lint and build clean.
- `gen_unit_manifest`, `unitSheetPixels` regenerated; the portrait previews re-packed (unchanged).
- `check_walk.py` on the twelve rendered troops: Belly Bowman "apart 3 < 4" and Wooden Horse "energy 0.26 < 0.3"
  report exactly the same numbers on main's sheets (`--dir` on FETCH_HEAD's), so they are not from this push; the
  walks are not changed.

Next: waiting for REV-MOTION. Batch 3 is complete with this push (Stone in push 16, Bronze here).

## Push 16: batch 3, the Stone Rares, Epics and Legendaries

Content commit `482c7bbc` (main-ipy06f 0110d484 merged first, cleanly). Eleven troops on the v2 library: C4 idle
(`idle_v3`, or `idle_quad_v3` for the beasts), C3 hit (`hit_v2` / `hit_beast_v2`), a death of their own (C1, C2, C9,
C10), C6 `ready` loops for the melee troops, `check_contract_v2`. Attacks are untouched (`check_timing.mjs`: timing
unchanged against main, 168 units). No signature clip changed (`git diff FETCH_HEAD -- '*.sig*'` is empty).

**Deaths, no two alike in the age.** The Commons from batch 1 hold d1.back, d1.crumple, d1.kneel, d1.timber,
d1.stagger, d3.wobble and heavy.m (Tuskback belly, Hunting Wolves side, Cave Pup belly, Woolly Rhino head).

| troop | death | what makes it its own |
|---|---|---|
| Drum Shaman | d3.rock | rocks back hugging the drum, the stick flies off and bounces (`prop_fall`) |
| Atlatl Thrower | d1.fell | falls forward onto the quiver, the dart drops from his hand |
| Boulder Hurler | d1.heap | drops the boulder on the first step, sinks onto his heels and slumps on it, the far arm folded in |
| Herbalist | d1.reel | spins round to face us and falls sideways across the screen, the herb bundle flopping |
| Pelt Rager | d1.trip | still charging: stumbles and dives face first, the near club flung on ahead in one arc |
| Beast Caller | d3.slump | drops into a hard sit and keels over onto her back, the staff tipping away |
| Rockfall Shaman | d3.sag | slides down his staff onto his seat and folds forward over his knees, the staff upright |
| Sabertooth | heavy.m belly | struck mid-stride, ploughs 17 lu on along the ground on its chest, the tail lashing once |
| Cave Bear | heavy.l side | throws its head up with a last roar, kneels, rolls onto its side, the head stretched out clear of the hump |
| Elk Chieftain | heavy.l belly | the forelegs buckle and the chief is pitched over the antlers; he lands face down ahead of the elk |
| Mammoth Matriarch | heavy.xl head | the two kids leap clear first (they become the Pebblers); she folds onto knees and chest, the trunk flopping out ahead, the howdah lurching forward |

Each pose was checked against the ground with the body probe (every part within about -1.5 to +1 lu of it on the
contact and lying poses, per-pose `DIE_DZ` / `HIND_DZ` where the table's drop did not fit the rig).
Evidence: `docs/art-round/motion-lib/batch3_stone_deaths.jpg` (the installed sheets, 110 ms a column).

**Ready loops (C6):** Pelt Rager (hunched behind both clubs, crossed low), Beast Caller (low behind the staff, the
fetish end out), Sabertooth (crouched, sabres bared, tail lashing), Cave Bear (head low and swinging, paw up to swat),
Elk Chieftain (rack lowered, the chief leaning in with the horn up), Mammoth Matriarch (tusks levelled, trunk curled,
the front kid cocking his rock). Atlatl, Boulder Hurler, Drum, Herbalist and Rockfall are ranged or support (no ready).

**Sheet budget.** Ten troops fit at 0.83-1.013 of their shipped sheets. The Mammoth Matriarch went to 1.060: her old
idle had 4 keys (the v2 idle needs 6) and her new lying frames are taller (on her chest, not the old legs-up flop). Two
frames are now reused instead of rendered twice (`Clip.reuse`, as the attack variants do): the hit's settle step is
the idle's first key, where the idle picks up again, and the death opens on the hit's flinch (its peak frame). With
the howdah lurching further forward on the lie (the banner pole swings lower) she is at 1.018.

**Checks.** `anchors_only.py --marks --bundles`: 11 of 11 pass. vitest 600 files, 11,599 passed, 3 skipped.
typecheck, lint and build clean. `gen_unit_manifest`, `unitSheetPixels`, the portrait previews regenerated.
`check_walk.py` on the eleven: the walks are not changed; Atlatl Thrower, Boulder Hurler and Pelt Rager report
"apart 3 < 4" with exactly the same numbers on the sheets already on main (checked with `--dir` on HEAD's sheets), so
that is a known G1 sole-band case from before, not this push. The Cave Bear (0.83 lu) and Cave Pup (0.6 lu) planted
drift is under the 1 lu limit; I left those walks alone so no other sheet moves in this push.

**Not in scope, noted.** The Matriarch's white hit flash is drawn by the runtime (`atlas.ts`), not the sheet.
p3-marks has not landed on main yet (no sheet hash in `anchors_only.py`), so there is nothing to stamp; I will stamp
it on every marks entry I re-measure once it is there.

Next: batch 3 Bronze (Aulos Piper, Belly Bowman, Cretan Archer, Tragic Chorus, Minotaur, Legion, Amazon Rider, Wooden
Horse, Bronze Colossus, Hydra).

## Push 15: C8 march for Cosmic (end of batch 2)

Commit 58b065f6, merged with main-ipy06f (5969d192) on top; push 14 was judged PASS and is merged.

The Star Legionnaire, Graviton Halberdier and Crystal Guard move to `M.march_gait` and `M.march_v1`, as in pushes
12 to 14 (frames, cycle, speed and feet phases kept; the contacts move to steps 1 and 5). On the first render the
Star Legionnaire and the Crystal Guard measured a bob of 3.6 and 3.5 (the visor and the crystal shield hide the
drop), so they take `bob_scale` 1.3 and 1.35. check_walk at 1x, G2:

| unit | step | bob | apart | gap |
|---|---|---|---|---|
| Star Legionnaire | 26.5 | 4.7 | 5/8 | 9.0 |
| Graviton Halberdier | 24.7 | 7.5 | 5/8 | 9.0 |
| Crystal Guard | 24.7 | 4.0 | 5/8 | 8.0 |

The Graviton Halberdier is the tallest march troop (89 lu), so his larger bob in lu is in proportion. The Cosmic
light troops (Nova Thrower, the skirmishers and the machines) keep their own gaits.

Evidence: `docs/art-round/motion-lib/batch2_cosmic_march.jpg`.

Checks: the gates pass (hdSheetPxVsRef 0.992 to 1.006); anchors_only 3 of 3 (Cosmic damage re-measured; these three
have no level marks); vitest 590 files, 11,535 passed and 3 skipped (after the merge: `src/visuals tests/integrity
src/render`, 150 files, 5,567 passed); typecheck, lint and build 0; check_timing unchanged on 168 units; no `.sig*`
diff against main.

Push 14 nit 2 (more sink for the SMG Squad and the Bazooka Trooper) is noted for the next time they are rendered. The
marks sheet-hash stamp waits for p3-marks on main (not there yet at 5969d192).

Batch 2 is complete. Next: batch 3, Stone (Drum Shaman, Atlatl Thrower, Boulder Hurler, Herbalist, Pelt Rager, Beast
Caller, Cave Bear, Rockfall Shaman, Sabertooth, Elk Chieftain, Mammoth Matriarch), then Bronze.

## Push 14: C8 march for Modern and Future, and the other batch 2 notes

Commit f416dcad, merged with main-ipy06f (1756e15e) on top; push 13 was judged PASS and is merged. Review the branch head: f416dcad also carries the three Cosmic march scripts, which are not rendered yet, so the
report commit on top puts them back to main's version (they come with their sheets in push 15).

### The march (C8), Modern and Future

The Rifleman, Bazooka Trooper, SMG Squad and Rifle Grenadier (Modern) and the Photon Knight, Pulse Trooper, Barrier
Trooper and Plasma Lancer (Future) move to `M.march_gait` and `M.march_v1`, as in pushes 12 and 13: same frames,
cycle, speed and feet phases (the contacts move from steps 0 and 4 to 1 and 5, speed about +1%, as before). check_walk
at 1x, G2:

| unit | step | bob | apart | gap |
|---|---|---|---|---|
| Rifleman | 23.0 | 5.1 | 5/8 | 7.0 |
| Bazooka Trooper | 23.0 | 4.0 | 3/8 | 5.0 |
| SMG Squad | 23.0 | 4.2 | 5/8 | 9.0 |
| Rifle Grenadier | 23.0 | 4.6 | 3/8 | 6.0 |
| Photon Knight | 26.5 | 4.5 | 4/8 | 5.0 |
| Pulse Trooper | 23.0 | 4.0 | 5/8 | 8.0 |
| Barrier Trooper | 24.9 | 5.6 | 7/8 | 9.0 |
| Plasma Lancer | 24.7 | 4.6 | 4/8 | 7.0 |

On the first render four of them measured a bob of 3.5 to 3.9 (the helmet, the backpack or the shield hides the
body's drop), and the Bazooka Trooper's feet merged (apart 2/8, gap 0), as the Pikeman's did. Two fixes:
`march_v1` takes an opt-in `bob_scale` (default 1.0, so every march troop already judged is unchanged): Rifleman 1.2,
Photon Knight and Pulse Trooper 1.15, Barrier Trooper 1.45 (his shield covers most of the torso); and the Bazooka
Trooper gets the heel-toe roll from push 13 (`lift=1.0, drag=0.3, toe_off=52, heel_strike=26`).

Kept on the jog on purpose: the Radio Operator and the Combat Medic (light kit, and it keeps two of the six Modern
soldiers on a different rhythm), and the Future and Cosmic light skirmishers.

The Barrier Trooper's walk frames feed the hardlight Cover's held screen (REVIEW-D3V 4), so
`src/render/hardlightScreens.ts` is regenerated with its own tool
(`docs/signatures/reports/d3-view-tools/hardlight_screens.py`, which names the motion library as a reason to re-run
it). Only the seven walk rows changed; its test passes at both densities.

Evidence: `docs/art-round/motion-lib/batch2_modern_future_march.jpg` (the eight walks, one row each).

### The other batch 2 notes

- **Asteroid Golem, slump rebound.** The table's bounce pose (q 0.05, a stretch) lifted the seated golem to 77.7 lu,
  above its 70.8 lu before the sit, with the feet off the ground. In the golem's own script (not the shared table),
  pose 5 now has half the contact's squash and keeps the seat on the ground: top 68.4 lu, below the pre-sit height.
- **Thrown riders (Cuirassier, Destrier Knight).** HEAVY_SEQ plays the horse's buckle (pose 2) for two steps, and
  the rider sat still at the top of his arc for both (about 165 ms). New opt-in helpers in moves.py
  (`UNHORSED_SEQ2`, `unhorsed2`, `unhorsed_rows2`, `unhorsed_path2`) give the held step its own frame: the horse is
  unchanged, the rider is halfway to his next arc point. The settle frame, almost the same as the lie, goes, so the
  clip keeps 8 unique frames. Sequence `[0,0,1,2,3,4,5,6,6,7,7,7]`; contactStep 6, groundAtMs (407 and 432 ms),
  durationMs and the fx times are the same as on main. The baked dust moves to the frame that now holds the landing.
- **Crumple deaths (Sandbag Carrier, Nova Thrower).** The bounce frame after the contact folded the knees and torso
  up off the ground. Both now stay flat from the contact on: the bounce frame is the lie with only the head
  settling. The Sandbag Carrier's loose bag keeps its own fall. ART-3's drop 3 clips are untouched (signature sheets
  restored; no `.sig*` diff against main).
- **Cave Pup, its own fall.** `hunting_wolves.py`'s death now takes options (the end pose, the lie height, the paw
  targets, a tail tuck), and its defaults are exactly the wolves' fall (their sheets pass the self-check unchanged).
  The pup uses them for a belly flop: it drops onto its chest and stays on its belly, front paws flat out under the
  chin and the tail curled under, where the wolf rolls onto its side with its legs out. No two Stone troops share a
  death.
- **Extras sheets' empty keys.** The 66 sheets lost `"poseSheet": ""` and `"drop": null` on their base extras sheet
  (`<slug>.x.json`). These are leftovers: neither `pipeline.py` nor `split_pose_sheets.py` writes them on the base
  sheet today (236 of 241 base extras sheets have neither key; the other 5 lose them on their next render). The only
  reader that checks the keys, `gen_unit_manifest.mjs`, checks them on named pose sheets (`<slug>.<sheet>.x.json`),
  and those keep them. Harmless, so nothing to restore.

Evidence: `docs/art-round/motion-lib/batch2_notes_deaths.jpg` (installed sheets, 80 ms steps: Destrier Knight,
Cuirassier, Cave Pup above the Hunting Wolves, Asteroid Golem, Nova Thrower, Sandbag Carrier).

### Checks

All 19 rendered sheets pass the look gate (hdSheetPxVsRef 0.988 to 1.016). anchors_only: 15 of 15 units pass the
self-check (marks and bundles re-measured). vitest: 590 files, 11,533 passed and 3 skipped (after the merge:
`src/visuals tests/integrity src/render`, 150 files, 5,567 passed). typecheck, lint and build 0. check_timing:
timing unchanged against main on 168 units. No `.sig*` file differs from main.

Library changes (all opt-in, no other troop changes): `march_v1(bob_scale=1.0)` and the `unhorsed2` family. No
signature clip of drops 1 or 2 is touched.

Next: the Cosmic march (Star Legionnaire, Graviton Halberdier, Crystal Guard), then batch 3 (Stone
and Bronze Rares, Epics and Legendaries).

## Push 13: the Pikeman's stride (push 12 F1), C8 march for Gunpowder and Industrial

main-ipy06f a359cc00 merged in, clean.

**F1, the Pikeman's feet.** On the march's double-support frames his back toe met his front heel at phone scale, so
the two boots read as one shape and he glided (`apart 2/8, gap 0`). Heel kick alone did nothing (the march's
trailing-toe swing does not use it), so I measured the sole band frame by frame: the boots touched, 36 px wide,
on the contact frames. `march_gait` now takes `toe_off` and `heel_strike`. The Pikeman keeps the jog's full foot
lift and toe drag, his back foot rolls further onto the toe (52 degrees) and the front lands heel first (26), so a
gap opens on every plant: `apart 4/8, gap 5.0` (main 4/8, 6.0). Checked frame by frame at 1x; he reads as stepping.

**Nit 1, the Footman:** the same settings, cheap. Gap 7.0 on the plant (was 5.0), `apart 3/8`, the same count.

**Nit 2, a correction to push 12.** I wrote that the march keeps the touchdown frames. It keeps the feet's
touchdown phases, but the longer stance moves the measured `contacts` from steps 0 and 4 to steps 1 and 5, and
`naturalSpeedLuPerS` and `strideLu` rise about 1% (Hoplite 86.7 to 87.7). The sim reads neither, and the view uses
both consistently (the footfalls and the step-and-stop's contact frame now land where the body is lowest). Note
for MOTION-B45 if it copies the pattern: the contact steps move by one.

**Gunpowder and Industrial.**
- **Fusilier** marches. The musket bobs half as much, the free arm swings 24 degrees instead of 35, and the Toy
  Soldier's key still turns.
- **Grenadier** marches with his waddle kept, a little smaller (sway 6 instead of 8).
- **Carbineer** marches with the carbine steadier at the port.
- **Iron Mantlet** keeps his walk. The march measured a bob of 3.6 px, under G2's 4 px floor, because the wheeled
  mantlet hides most of his body and does not bob; with a shorter stance his sheet also grew past the 1.02 gate.
  He pushes a cart, so his gait is the push, already low and quiet (lean -4, twist 3). His files are as on main.
- The Industrial "soldiers" in the audit row are the Carbineer and Iron Mantlet. Harpoon Gunner, Bomb Bowler,
  Steam Driller, Bandmaster and Flare Spotter are not soldiers in kit, so they keep the jog.

| troop | step px | speed | drift lu | bob px | apart | gate |
|---|---|---|---|---|---|---|
| Fusilier | 24.7 | 1.01 | 0.05 | 4.2 | 4/8 | 1.002 (Toy Soldier 0.996) |
| Grenadier | 25.8 | 1.01 | 0.05 | 4.2 | 4/8 | 1.005 (Fireworks 1.008) |
| Carbineer | 23.0 | 1.01 | 0.00 | 4.4 | 3/8 | 1.000 |
| Pikeman | 24.7 | 1.00 | 0.05 | 6.0 | 4/8 | 1.010 |
| Footman | 24.7 | 1.00 | 0.05 | 4.3 | 3/8 | 1.005 (Tin Can 1.000) |

Feet apart against main (sole band at phone scale): Fusilier 3 to 4 frames, Grenadier and Carbineer the same as
main within one frame. Level marks and damage bundles re-measured (`anchors_only`, all pass). Evidence:
`docs/art-round/motion-lib/batch2_gunpowder_industrial_march.jpg`.

Checks on f199577c: typecheck 0, lint 0, vitest 581 files with 11,443 passed and 3 skipped, build 0. `check_timing`
against main-ipy06f: timing unchanged (168 units). No signature sheet diff against main-ipy06f.

For MOTION-B45: on the Gunpowder and Industrial batch 2 list are the Fusilier, Grenadier and Carbineer; the
Iron Mantlet is kept on its walk. Next: Modern and Future.

## Push 12: C8 march, Bronze and Medieval (batch 2)

main-ipy06f 61e76e2a (push 11 and ART-3 push 1 merged) is merged in, clean; ART-3's three scripts (Barrier
Trooper, Graviton Halberdier, Sandbag Carrier) do not overlap this push.

**The library (C8, opt-in).** `moves.march_gait(jog)` turns a troop's jog Gait into a march and keeps everything
the sim, the runtime's frame lock and the walk check read: frames, cycle, ground speed, the feet and their
touchdown phases. (Corrected in push 13: the measured contacts move from steps 0 and 4 to 1 and 5, and the
natural speed and stride rise about 1%; see there.) It plants each foot for 0.56 of the
cycle (no flight frame: both feet are down around each contact), lifts the foot 0.72x as high and kicks the heel
back less. `moves.march_v1` is `walk_v3` with the march bob (its lowest point lands on the contact frame, so the
weight drops onto the planted foot), a squash on the plant, a torso that settles onto the hips, a more upright lean
(-4 to -5 instead of -8 to -10), less twist and a smaller head nod. A troop that keeps `jog_gait` and `walk_v3`
is unchanged, so MOTION-B45's and ART-3's renders stay valid. `check_walk.py` classes the march troops as G2,
like the Standard Bearer.

**The troops.** Hoplite, Phalangite, Shield Bearer, Footman and Pikeman march now. The carriage is steadier: the
shields swing about a third as far (3-5 degrees instead of 8-18) and the spear, sarissa and pike dip a frame late
on the plant and steady. The free arms swing less (the Pikeman's 20 instead of 32 degrees). The Greatsword Knight
already walks a heavy march (10 frames over 1000 ms, its own bob), so it is kept as is.

| troop | step px | speed | drift lu | bob px | gate |
|---|---|---|---|---|---|
| Hoplite | 24.7 | 1.00 | 0.05 | 4.7 | 1.005 |
| Phalangite | 24.7 | 1.00 | 0.05 | 4.5 | 0.986 |
| Shield Bearer | 23.0 | 1.01 | 0.00 | 5.1 | 1.010 |
| Footman | 24.7 | 1.00 | 0.05 | 4.3 | 1.003 (Tin Can 1.002) |
| Pikeman | 24.7 | 1.00 | 0.05 | 6.0 | 1.014 |

The jog measured 6.8-7.9 px of bob on these troops; the march stays above G2's 4 px floor so the weight still
reads at phone scale. Walk frames checked one by one: a foot on the ground in every frame, the body lowest on
each plant (evidence: `docs/art-round/motion-lib/batch2_bronze_medieval_march.jpg`). The level marks are
re-measured on the new walks (5 of 5 pass the self-check; `levelMarksAges` passes).

Checks on efb007a2: typecheck 0, lint 0, vitest 580 files with 11,433 passed and 3 skipped, build 0. `check_timing`
against main-ipy06f: timing unchanged (168 units). No signature sheet diff against main-ipy06f.

For MOTION-B45: the Medieval troops on the batch 2 list are the Footman, Pikeman and Greatsword Knight (kept).
Next: Gunpowder and Industrial (Fusilier, Grenadier, Carbineer, Iron Mantlet).

## Push 11: Future and Cosmic machines' death dust (batch 2, first push)

GO batch 2 and batch 3 received. main-ipy06f f95ca19b merged into motion-lib first (7225a32e, clean).

The baked ground dust of six machine deaths sat one or two unique frames after the contact (frame 5 or 6, while
every one of these deaths lands on frame 4), so it puffed about 200 ms late live. It is keyed to the contact frame
now: Walker Mech, Crab Mech, Swarmling (6 to 4), Hover Tank and Void Skimmer (5 to 4). The Hover Bike had two
puffs, the belly slam on 6 and the rider landing on 8, a frame its clip does not have (unique frames 0-7), so that
second puff was never drawn. They are on 4 and 6 now. I checked every other Future and Cosmic Common: their death
dust already sits on the contact (the timber deaths contact on 5), and the other keyed dust is in attack clips.

Only the overlays change: poses, steps, durations, impact frames, anchors, damage bundles and level marks are all
the same (`anchors_only --marks` 6 of 6 pass with no change). Re-rendered and installed at gate 1.000-1.004
(Walker Mech's Kaiju skin 0.998). Death boards checked: the dust appears with the hull or body on the ground.

Checks on dc8829da: typecheck 0, lint 0, vitest 576 files with 11,415 passed and 3 skipped, build 0. `check_timing` against
main-ipy06f: timing unchanged (168 units). No signature sheet diff against main-ipy06f. ART-3 can render the
Hover Tank's drop clips from this script once it is merged.

Next: batch 2's march gaits (two ages a push), then the other batch 2 notes, then batch 3.

## Round 2: main-ipy06f merged again (F1), READY FOR REVIEW

READY FOR REVIEW: 145c1eca (the report commit on top of it changes only this file).

**F1, `public/art/marks/stone.json`.** Merged main-ipy06f bebb6b7e (after d410a4a9) into motion-lib as a95d0ccb.
The one conflicted hunk is resolved as asked: the branch side for all eight lines, then the tier 7 crest `size` set
back to main's 16.0 on pebbler and 17.5 on spear_hunter. Checked by parsing both files: the `spots` of all 20 Stone
troops equal main's, and `clips` differ from main only on my nine re-rendered Commons. The file is valid JSON and
`levelMarks.test.ts` and `levelMarksAges.test.ts` pass (89 of 89).

**Tooling re-run on the merged tree.** p3-marks now ships marks for Bronze to Modern, measured on main's sheets,
which do not have my re-rendered Commons. `anchors_only.py --units all --marks` re-measured them on this branch's
sheets. In every age exactly my nine changed Commons get new `clips`; no `spots` changed anywhere. The same run's
self-check found three units whose scripts no longer reproduce their sheets:
- **Cave Pup and War Hound** (summons) reuse the Hunting Wolves clips, so my Stone push changed their scripts
  without re-rendering their sheets. That was my miss. Both are re-rendered and installed now (gate 0.882 and
  0.882, team fill 19.5% or more, matching the wolves' 0.863). Death board checked: they fall and settle on the
  ground line. Note for AI tells: the Cave Pup shares the Hunting Wolves' death at pup size, as it did before this
  branch, because its script is built on the wolf's. Both are in Stone. I left it, since the pup is a summon and its
  design is outside batch 1; say if it should get its own fall.
- **Star Mortar** (P2's, not a Common): the hit box is off by 6.4 lu against its sheet, the same on main. It is one
  of the four P2 troops with the old heads flagged in push 9. Left alone.

**One test failed after the re-measure and is fixed.** `levelMarksAges` asks that every level-10 piece shows in at
least 70% of idle and walk frames. The Javelineer's ribbons hang on the javelin case on his back and show only
while the throwing arm is raised: 9 of 14 frames (64%) under my idle, against main's 10 of 14. His last idle key
now sinks slowly after the pop (lift 0.5 instead of -0.2), a follow-through that brings it back to 10 of 14.
Re-rendered (1.012, team fill 22%), the marks re-measured, and the idle checked frame by frame. No timing changed.

**Checks on 145c1eca.** typecheck 0, lint 0, vitest 561 files with 11,106 passed and 3 skipped, build 0.
`check_timing.mjs` against main-ipy06f: timing unchanged on all 168 units, and 876 clips follow the v2 tables. There
is no signature sheet diff against main-ipy06f (the Barrier Trooper restore holds). The sim and content are not
touched by this branch.

**Still for round 3, as REVIEW listed it:** the round 1 FIX items, the clip contract for Modern, Future and Cosmic,
and motion in a real battle.

## Push 9: main-ipy06f merged (P2 handover), push 5 nits

REVIEW's push 5 section (PASS, two nits) and the orchestrator's note on P2 UNITS are answered here. P2 has handed
over (FIX55-UNITS round 2, merged on main-ipy06f as d21ab335), so `motion-lib` now merges main-ipy06f e7ef80bb.

**Merge.** Five unit scripts conflicted and are resolved by hand:
- Highlander, Thracian Raider, Torch Runner: my v2 clips plus P2's `still_pose` (and the Torch Runner's P3 marks).
- Nova Thrower: P2's open helmet, orb pouch and `faced_clips` around my v2 clips (`check_contract_v2`).
- Void Skimmer: P2's fin crest and `CROUCH` on my v2 idle; the hit rides the crouch too, and the death lets it go
  as he sits down (`crouch(1 - sit)`), so neither pops up out of the idle.
- Card stills and the preview pack: P2's (they own `public/art/portraits`; their re-renders carry the warm eye white,
  measured against mine). The previews are re-packed (portraits.6aada7c51b.webp, the same as main-ipy06f's).
- The P3 level-mark spots of my nine changed Stone Commons are re-measured on the new clips (`anchors_only.py
  --marks`, 9 of 9 pass); the other eleven Stone entries are untouched.

**Re-rendered on the merged scripts:** Barrier Trooper (1.000), Needle Gunner (1.000), Nova Thrower (0.977), Void
Skimmer (1.019), which is the four of P2's eight Fleet troops that are Commons in my batch.

**Nits:**
1. Harpoon Gunner: the bounce after the sit is now a half recovery (q -0.10 instead of +0.06), so the top goes
   44.7, 50.0, 52.2 lu over the last three poses instead of 44.7, 58.9, 52.2. Look gate 1.002.
2. Steam Tractor: after the slam the hull holds nose-down on the axle (pitch -3.5, then -6; the springs stay
   squashed at q -0.10, then -0.13) and the dozer blade rests knocked up. Look gate 0.996.

**Not done, for the orchestrator:** P2's other four (Antimatter Rifler, Star Mortar, Plasma Lancer, Jetpack Trooper)
are not Commons and not in batch 1, so their battle sheets still show the old heads. I can render them with P2's
heads (no motion change) if you want them on this branch.

**Checks:** typecheck and lint clean; vitest 540 files, 10,911 pass, 3 skipped; `npm run build` exit 0;
`check_timing.mjs FETCH_HEAD`: timing unchanged against main-ipy06f (168 units), 860 clips follow the v2 tables.
Evidence: `merge_p2_death_board.jpg` (the six re-rendered deaths). Evidence total 8.2 MB.

## Batch 1: Cosmic (push 8 of 8, batch 1 complete)

Every Cosmic Common is on v2: idle, hit and death, the C5 beat where the attack's family fits, a `ready` loop for
the melee troops (Graviton Halberdier, Star Legionnaire, Crystal Guard). Walks are unchanged (no C8 case in Cosmic).
The Crystal Guard's `shield_lock` (signature drop) is untouched.

| Troop | Death | Look gate |
|---|---|---|
| Graviton Halberdier | `d1.back`: lifted onto his back, the halberd swinging across him, the orb fizzling out | 0.997 |
| Star Legionnaire | `d1.stagger`: two steps back as the disc collapses, the gladius powering down, flat onto his back | 0.996 (Starlight 0.995) |
| Ion Ranger | `d1.kneel`: onto his knees with the rifle, a sway back, then folds forward over it | 1.001 |
| Crystal Guard | `d1.timber`: locks rigid and goes over forward like a felled statue, the facets going dark | 0.993 |
| Moonlings | `d3.wobble`: wobbles dizzily and sits down hard | 0.999 |
| Nova Thrower | `d1.crumple`: folds down, the orb pops, glyph X eyes (`kit_future.death_face`) | 1.010 |
| Swarmling | `heavy.m` at the quick end (tempo 0.8): tips over sideways and rolls on onto its back, the legs curling up | 1.002 |
| Hover Tank | `vehicle`: the jets cut, it slams down; the pilot jets up, sputters and lands sitting on the deck | 0.993 |
| Void Skimmer | `vehicle`: the pads cut out, he sits down hard on the skidding board, then keels over backward across it | 0.984 |
| Asteroid Golem | `d3.slump`: sits down hard, the orbiting pebbles sinking, the arms flung up and out | 1.009 |

Idles are `idle_v3` (small, large for the golem; the vehicles on the keys), hits `hit_v2` by mass (the golem heavy,
the Crystal Guard armoured). No two Cosmic troops share a death (`cosmic_death_board.jpg`); the two vehicles share
the table but not the story (the tank's pilot bails onto the deck, the skimmer's rider stays on his board).

Fix the look gate asked for on the way: the Asteroid Golem's team fill was 17.3% on the contact step (its arms and
the swelling pebble orbit hid the team chest plate). Bringing the arms in made it worse (17.2% on two steps), so the
arms are now flung up and out as it sits and the orbit swells less: 18% or more on every frame, 1.009.

Final checks (this push closes batch 1): look check on all ten troops and the Starlight skin, failures none;
`anchors_only.py --check-only` 10 of 10; `gen_unit_manifest.mjs`; `unitSheetPixels.gen.ts` regenerated;
`check_timing.mjs` ("timing unchanged against HEAD (168 units); impact steps agree with impactAt in 888 sheets ...
860 clips follow the v2 timing tables"); `pack_portrait_previews.py --check` (match); `npm run typecheck`;
`npm run lint`; the **full** `npx vitest run`: 461 files, 10,035 tests pass, 2 skipped, 0 fail; `npm run build`
succeeds. Goldens, SIM_VERSION and the save format are untouched (no sim, AI, meta or save file changed in batch 1).
Signature sheets restored from HEAD on every render; every attack keeps its `durationMs` and `impactAt`. Committed
evidence is 7.9 MB of JPEG in all.

Evidence: `cosmic_death_board.jpg`, `cosmic_battle_phone.jpg` (scenario `ml_b1_cosmic_phone`, HEAD above, batch 1
below; the desktop run was looked at, not committed). No card stage: the dev card list has no Cosmic card.

## Batch 1: Future (push 7 of 8)

Every Future Common is on v2: idle, hit and death, the C5 beat where the attack's family fits, a `ready` loop for
the melee troops. Walks are unchanged (no C8 case in Future). The library changes this age needed go out with it:
`biped_v2.hit_v2` takes a `face_hurt`, `die_d1v2` and `die_d3v2` take the kit's own death `face` (glyph eyes for
robots and visors), `kit_future.death_face(k, contact)` draws the X eyes, and `futcos_w4.melee_clip` takes a C5
`family`. The Holo Decoy (a summon, not a Common) is re-rendered too because it plays the Photon Knight's clips:
left alone, the hologram would move with the knight's old motion beside the new knight. 1.006.

| Troop | Idle (C4) | Hit (C3) | Death | Ready (C6) |
|---|---|---|---|---|
| Rail Gunner | small: the pack vents on the second exhale | light: the cannon kicks up, eyes > < | `d3.wobble`: the cannon drags him round, he sits and slumps over the breech | ranged: none |
| Pulse Trooper | small: taps his visor | light: the antenna whips | `d1.stagger`: two steps back, the power cell pops out and spins away | ranged: none |
| Photon Knight | small: the blade swells with each breath, he turns it over | armoured, medium: a dip behind the buckler | `d1.back`: onto his back, the blade powers down to the hilt | yes |
| Android Pair | small: the baton taps the far palm | light | `d1.timber`: switched off rigid, over forward like a felled post; the baton clatters | yes |
| Barrier Trooper | small: the pane's rim pulses | armoured, medium | `d3.slump`: sits down hard behind the shield as it sags, the pane flickering out | yes |
| Needle Gunner | small: flicks the drum, the barrels turn | light | `d1.crumple`: to his knees, the gun thuds down in front, onto his front | ranged: none |
| Hover Bike | keys: the bike breathes on its pads, he revs | light: bounces on its pads | `vehicle`: the pads cut out, it noses in, he is pitched over the screen; the lance flies on | vehicle: none |
| Walker Mech | large: two slow piston strokes | mech, heavy: a late hard jolt, a panel pops | `heavy.l`: sputters, the antenna and the ram arm drop off, it folds down | heavy: none |
| Crab Mech | large: the claws click, a stalk twitches | mech, medium: the stalks whip | `heavy.m`: onto its nose as the front legs give, the back legs splay, the hull slams flat, the stalks flop | heavy: none |

No two Future troops share a death (`future_death_board.jpg`). All nine passed the look gate on the first render.

Checks for this push: look check on all ten sheets and their skins, failures none (Rail Gunner 1.019 and skin
1.014, Pulse Trooper 1.012 and skin 1.014, Photon Knight 1.006 and skin 0.987, Android Pair 0.968, Barrier Trooper
1.004, Needle Gunner 0.917, Hover Bike 1.009, Walker Mech 0.982 and Kaiju 0.998, Crab Mech 1.002, Holo Decoy 1.006),
`anchors_only.py --check-only` 10 of 10, `gen_unit_manifest.mjs`, `unitSheetPixels.gen.ts` regenerated,
`check_timing.mjs` ("timing unchanged against HEAD (168 units) ... 774 clips follow the v2 timing tables"),
`npx vitest run tests/integrity src/visuals` (4,146 pass, 0 fail), `npm run typecheck`,
`pack_portrait_previews.py --check`. Signature sheets restored from HEAD (Barrier Trooper's shield sig included);
every attack keeps its `durationMs` and `impactAt`.

Evidence: `future_death_board.jpg`, `future_battle_phone.jpg` (scenario `ml_b1_future_phone`, HEAD above, batch 1
below; the desktop run was looked at, not committed), `future_card_stage_photon_knight.jpg` (the card stage at
844 x 390; the desktop stage was looked at too).

## FIX: batch 1 round 1 and push 4 (push 6)

Answers to `docs/feedback/motion-lib.md`, "batch 1 round 1" and "push 4", item by item:

- **Round 1 item 1 (merge blocker), spriteStrip.test.ts.** Per the orchestrator's decision on
  `docs/requests/motion-lib-spritestrip-footman-idle.md`, the one test edit is made in this branch: the three tests
  read the Footman idle's step count and length from the sheet (`meta.ageborn.clips.idle`: `sequence.length` and
  `durationMs`) instead of pinning 6 and 920 ms. `src/visuals/test/spriteStrip.test.ts` 29 of 29; the integrity and
  visuals run is now fully green (4,146 pass, 1 skipped). The request file is answered by this change.
- **Round 1 item 2 and push 4 item 1, the horse pop (Destrier Knight, Cuirassier).** Fixed once in the library:
  `moves.unhorsed(k, hoof_b, rider_d, rider_r)` and `moves.unhorsed_path()` own the horse of the heavy.m unhorsed
  death. Pose 2 (held two steps) brings the horse down from the rear onto its forehooves with the knees already
  giving, pose 3 drops it onto its knees with the rump still up, and only then (pose 4, the contact) do the hinds
  give and it rolls onto its chest and side, the caparison toward the viewer. So it never goes from standing to
  lying in one step: the Destrier reads standing at 136 ms, buckling at 204-272, kneeling at 340, down at 408. The
  rider is now placed in world space (his arc no longer inherits the horse's pitch, which pitches forward while he
  is thrown back); his arc and landing match the reviewed one. Both riders and both skins re-rendered: Destrier
  1.012 (Chess 1.012), Cuirassier 1.015 (Parade 1.015). The Dragoon's foundered horse is untouched.
- **Round 1 item 3, Pikeman.** His tilt now only increases and never passes the horizontal (16, 40, 58, 74, 88,
  90, 90, 90 degrees in place of the table's 98 and 93 overshoot; a Pikeman-only body, the shared `d1.back` table is
  unchanged), the legs kick less (no feet over the head), and the pike tips forward away from him in its own arc
  as his arms open (world angle about 74, 60, 45, 30, 12, then flat ahead) instead of standing upright while he goes
  over. 0.987.
- **Round 1 item 4 and push 4 item 2, card stills.** `render_portraits.py` re-ran from this tree for the Spear
  Hunter, Bolas Thrower, Hoplite and Hoplite@Marble, Greatsword Knight, Highlander, and, with their ages, Harpoon
  Gunner, Bomb Bowler and Commando: all now have the warm eye white. Portrait previews re-packed
  (`art/previews/portraits.2c19cfa9da.webp`), `portraitPreviews.test.ts` 10 of 10, `--check` says match.
- **N1 War Chariot.** The bounce after the car lands is now a few lu (roll 52 to 50, torso 52 to 50, hips 0.5 lu,
  car 1 lu): the driver stays down. 1.000 (Sun 0.993).
- **N2 Woolly Rhino.** Its own death now: the rump held high on half-folded hinds (pitch -15, lift 15 against the
  Tuskback's sternal lie), and it slides on 9 lu after contact with the horn ploughing a short furrow (a second
  dust spray ahead of the horn). 1.003.

Evidence: `fix_round1_death_board.jpg` (Destrier, Pikeman, Cuirassier with the Dragoon beside it, War Chariot,
Tuskback beside the Woolly Rhino).

## Batch 1: Modern (push 6 of 8)

Every Modern Common is on v2: idle, hit and death, the C5 beat where the attack's family fits, a `ready` loop for
the melee troops. Walks are unchanged (no C8 case in Modern).

| Troop | Idle (C4) | Hit (C3) | Death | Ready (C6) |
|---|---|---|---|---|
| Trench Raider | small: the spade bounces on his shoulder, he peeks left and right | light: knocked back, the helmet lifts | `d3.wobble`: the spade slips from his hand and lands ahead, he wobbles, dazed, and sits down hard; the helmet tips off behind | yes |
| Commando (mahogany) | small: crouched and springy, a grin over the shoulder | light: the beret lifts | `d1.trip`: stumbles on at a run and dives flat; the carbine skids ahead | yes |
| Sandbag Carrier | small: shifts the bag, wipes his brow | armoured, medium: ducks behind the bag | `d1.crumple`: folds forward under the sack; it thumps down ahead, puffing sand | yes |
| SMG Squad | small: checks the magazine, glances round | light, eyes squeezed | `d1.kneel`: onto his knees, the gun slipping to the ground | ranged: none |
| Rifle Grenadier | small: twirls his moustache, taps the grenade | light | `d3.slump`: sits down hard, the rifle across his lap, then onto his back | ranged: none |
| Bazooka Trooper | small: squints through the sight | light: the tube bucks up | `d1.back`: blown onto his back; the tube turns over and thuds down | ranged: none |
| Rifleman | small: glances down at the bolt | light | `d1.timber`: the rifle flies out of his hands, he stiffens and falls forward | ranged: none |
| Tankette | keys: two engine surges, the commander pops up and looks round | vehicle, medium: the pennant whips | `vehicle`: hops, lands tilted on a snapped track, the crew bails | vehicle: none |
| Assault Gun | keys: the commander peeks out | vehicle, heavy: a late, slow bounce | `vehicle`: rears on its springs and slams down nose first, the gun droops, the lid falls shut | vehicle: none |

No two Modern troops share a death (`modern_death_board.jpg`). The Trench Raider and the Rifle Grenadier both end
on the ground with a weapon, but by different paths (a dazed wobble onto his seat with the spade dropped ahead;
a hard sit with the rifle in his hands, then onto his back).

Fixes the look gate asked for on the way:
- Trench Raider: 1.050 with a `d1.stagger` (the spade and the helmet thrown back widened the lying frames), then
  1.030 with the props kept close (a stagger travels back two steps, which costs width on every lying frame), so
  the raider moved to the wobble, which no other Modern troop uses: 0.992 (Desert 0.981).
- Rifle Grenadier: team fill 17.5% on the sit (the rifle across his tunic): the rifle now tips forward over his
  lap: 0.965.

Checks for this push (with the FIX items): look check on every re-rendered troop and skin, failures none (Modern:
Trench Raider 0.992, Commando 0.978, Sandbag Carrier 0.968, SMG Squad 0.973, Rifle Grenadier 0.965, Bazooka Trooper
0.965, Rifleman 0.992 and Arctic 1.001, Tankette 0.973 and Tin 0.988, Assault Gun 0.942), `anchors_only.py
--check-only` 14 of 14, `gen_unit_manifest.mjs`, `unitSheetPixels.gen.ts` regenerated, `check_timing.mjs` ("timing
unchanged against HEAD (168 units) ... 644 clips follow the v2 timing tables"), `npx vitest run tests/integrity
src/visuals` (4,146 pass, 0 fail), `npm run typecheck`, eslint on the test file, `pack_portrait_previews.py
--check`. Signature sheets restored from HEAD; every attack keeps its `durationMs` and `impactAt`.

Evidence: `modern_death_board.jpg`, `modern_battle_phone.jpg` (scenario `ml_b1_modern_phone`, HEAD above, batch 1
below; the desktop run was looked at, not committed). No card stage: the dev card list has no Modern card.

## Batch 1: Industrial (push 5 of 8)

Every Industrial Common is on v2: idle, hit and death, the C5 beat where the attack's family fits, a `ready` loop for
the melee troops. Walks are unchanged (no C8 case in Industrial). The Harpoon Gunner (mahogany) and the Bomb Bowler
(umber) are rendered once, with the warm eye white.

| Troop | Idle (C4) | Hit (C3) | Death | Attack (C5) | Ready (C6) |
|---|---|---|---|---|---|
| Bomb Bowler (umber) | small: tosses the bomb up and catches it with a dip | light: the cap lifts | `d1.trip`: stumbles on and dives flat; the bomb bounces and rolls on | unchanged (throw) | ranged: none |
| Carbineer | small: tips his hat | light: the carbine jolts | `d3.slump`: sits down hard on the butt, keels onto his back, the carbine along his legs | unchanged | ranged: none |
| Clockwork Soldier | small: the spring winds down and up, the head ratchets to attention | light: a tin jolt, the key jumps | `d1.timber`: locks rigid and topples forward like a board; the shako bounces off | A on `thrust`, B on `club` | yes |
| Coal Miners | small: leans on the pick, wipes his brow | light | `d1.kneel`: onto his knees, the pick clatters down ahead, folds forward | A, B on `club` | yes |
| Dispatch Rider | keys: the engine ticks over, he blips the throttle | light: wobbles in the saddle | `vehicle`: an unheld wheelie, the front slams down and pitches him over the bars | unchanged | vehicle: none |
| Harpoon Gunner (mahogany) | small: a lazy turn of the reel | light: the gun bucks off his shoulder | `d3.wobble`: the heavy gun drags him round, he sits down hard over the drooping barrel | unchanged | ranged: none |
| Iron Mantlet | small: peeks over the plate, ducks back | light: knocked back behind the plate | `d1.crumple`: folds forward over the plate as it tips flat | A on `thrust`, C on `club` | yes |
| Riveter | small: thumps the wrench down on his shoulder | light | `d1.stagger`: two steps back, a twist and down; the wrench flies one arc | A, B on `club` | yes |
| Steam Golem | large: two uneven breaths of steam, the hull rocking | heavy beast: the iron body rocks back slowly | `heavy.l`: falls apart; the dome cap blows off, the ram arm drops, the boiler slumps with a clang | unchanged (heavy, 12 steps) | heavy: none |
| Steam Tractor | keys: two uneven boiler breaths, the driver raps the gauge | heavy: a late suspension bounce | `vehicle`: the boiler bursts, a front wheel blows off and rolls away, the nose slams down on the axle | unchanged | vehicle: none |

No two Industrial troops share a death (`industrial_death_board.jpg`). The two vehicles share the table but not the
story: the rider is pitched over the bars, the tractor loses a wheel and noses in.

Fixes the look gate asked for on the way:
- Carbineer: team fill 16.2%, then 17.6% on the lying frames (the floor is 18%). The carbine now lies along his
  legs instead of across his coat, and the coal hat stays on (thrown off, its wide dark brim was a big non-team
  shape beside him): 18% or more on every frame, sheet 0.989.
- Riveter: team fill 15.9% on the lying frames: the team cap now stays on (the wrench still flies, C7): 0.959.
- Steam Golem: team fill 17.6% on die step 1: the steam puffs at that step are smaller: 0.986.
- Harpoon Gunner 1.021 twice: the gun now dips at the blow and droops further as he sits: 1.015.

Checks for this push: look check on all ten troops and their skins, failures none (hdSheetPxVsRef: Bomb Bowler
0.954, Carbineer 0.989, Clockwork Soldier 0.948, Coal Miners 0.972, Dispatch Rider 0.991, Harpoon Gunner 1.015,
Iron Mantlet 0.889, Riveter 0.959 and skin 0.959, Steam Golem 0.986 and skin 0.988, Steam Tractor 1.016),
`anchors_only.py --check-only` 10 of 10, `gen_unit_manifest.mjs`, `unitSheetPixels.gen.ts` regenerated,
`check_timing.mjs` ("timing unchanged against HEAD (168 units) ... 544 clips follow the v2 timing tables"),
`npx vitest run tests/integrity src/visuals` (4,143 pass, 3 fail: the stale Footman strip literals, see push 3),
`npm run typecheck`, `pack_portrait_previews.py --check`. Signature sheets restored from HEAD; every attack keeps
its `durationMs` and `impactAt`.

Evidence: `industrial_death_board.jpg`, `industrial_battle_phone.jpg` (scenario `ml_b1_industrial_phone`, HEAD
above, batch 1 below; the desktop run was looked at, not committed). No card stage: the dev card list has no
Industrial card.

## Batch 1: Gunpowder (push 4 of 8)

Every Gunpowder Common is on v2: idle, hit and death, the C5 beat where the attack's family fits, a `ready` loop for
the melee troops. Walks are unchanged (no C8 case in Gunpowder). As noted in push 2, Fusilier, Voltigeurs and
Blunderbuss shared one idle line for line, and Cuirassier and Dragoon shared idle and hit; each now has its own.
The Highlander (ebony) is rendered once, with the warm eye white.

| Troop | Idle (C4) | Hit (C3) | Death | Attack (C5) | Ready (C6) |
|---|---|---|---|---|---|
| Corsair | small: flips a coin off his hook and catches it | light: the tricorne lifts | `d1.stagger`: two stumbling steps back, the cutlass windmilling, flat on his back | A, B, C on `club` | en garde, cutlass at the foe's eyes |
| Fusilier | small: port arms, checks the pan, taps the butt | light: the shako lifts | `d1.timber`: rigid as on parade, flat on his face, the musket under him; the shako rolls | unchanged (own volley timing) | ranged: none |
| Voltigeurs | small: crouched, glances back along the line, blows on the pan | light: the plume flops | `d1.back`: thrown back onto his back, the shako flips off behind | unchanged | ranged: none |
| Blunderbuss | small: sniffs, rocks on his heels, pats the bell | light | `d3.slump`: sits down hard, the gun across his lap, keels over; the hat rolls off | unchanged | ranged: none |
| Powder Monkey | small: bobs on his toes, peeks into the cask | light: the cap flops | `d1.trip`: trips over his own feet, dives onto his front; the cask flies on | A, B on `club`, C on `thrust` | crouched over the cask, scoop cocked |
| Grenadier | small: blows on the match cord, a wisp of smoke | light: the mitre cap lifts | `d1.crumple`: knees, then onto his front; the cap tips off ahead | unchanged (throw) | ranged: none |
| Highlander (ebony) | small: raps the blade on the targe rim | light: the bonnet lifts | `d1.kneel`: onto his knees, sways back, folds forward | A, B on `club`, C on `thrust` | behind the raised targe, broadsword cocked |
| Cuirassier | large: tail swish, then the horse paws and snorts | heavy beast | `heavy.m` unhorsed: the horse rears, he is thrown off the back in one low arc, the horse flops down | unchanged (charge) | mounted: none |
| Dragoon | large: the horse shakes its head, he pats its neck | heavy beast | `heavy.m` foundered: the horse drops to its knees and settles on its belly, he slumps over its neck | unchanged | mounted: none |

No two Gunpowder troops share a death (`gunpowder_death_board.jpg`). The two horsemen both use the `heavy.m` table
but read differently: one rider is thrown clear, the other stays in the saddle as the horse goes down.

Fixes the look gate asked for on the way (all overlays aside, these are sheet pixels):
- Fusilier 1.030, then 1.025: the shako rolled far ahead, and the musket at port arms stuck out ahead as he tipped.
  The shako now tumbles off near him, the musket is held upright as he stiffens and lies under him once he is down:
  1.008 (Toy Soldier skin 1.015).
- Blunderbuss 1.034: the gun pointed ahead while he lay; it now lies across his chest, and the hat tumbles off low
  behind him: 1.009.
- Cuirassier 1.044, 1.021, 1.021: the rider was thrown far behind and high with the sabre trailing. He is now thrown
  in a lower, shorter arc and the sabre ends down by his side: 1.015 (Parade skin 1.015).

Checks for this push: look check on all nine troops and their skins, failures none (hdSheetPxVsRef: Corsair 1.018
and skin 1.018, Fusilier 1.008, Toy Soldier 1.015, Voltigeurs 0.995, Blunderbuss 1.009, Powder Monkey 1.006,
Grenadier 0.895 and skin 0.900, Highlander 0.977, Cuirassier 1.015, Parade Cuirassier 1.015, Dragoon 0.944),
`anchors_only.py --check-only` 9 of 9, `gen_unit_manifest.mjs`, `unitSheetPixels.gen.ts` regenerated,
`check_timing.mjs` ("timing unchanged against HEAD (168 units) ... 442 clips follow the v2 timing tables"),
`npx vitest run tests/integrity src/visuals` (4,143 pass, 3 fail: the stale Footman strip literals, see push 3),
`npm run typecheck`, `pack_portrait_previews.py --check`. Signature sheets restored from HEAD (the Voltigeurs'
`sig2` extras included); every attack keeps its `durationMs` and `impactAt`.

Evidence: `gunpowder_death_board.jpg`, `gunpowder_battle_phone.jpg` (scenario `ml_b1_gunpowder_phone`, HEAD above,
batch 1 below; the desktop run was looked at, not committed). No card stage this push: the dev card list has no
Gunpowder card.

## Batch 1: Medieval (push 3 of 8)

Every Medieval Common is on v2: idle, hit and death, the C5 beat where the attack's family fits, a `ready` loop for
the melee troops. Walks are unchanged (no C8 case in Medieval). The Friar (a Rare) is not in scope; the Squire Pair
(umber since FACES' round 2) starts from main's sheet and keeps its complexion. The Greatsword Knight (mahogany) is
rendered once, after the eye-white merge (4e4063a is in `motion-lib` since 5af0a479).

| Troop | Idle (C4) | Hit (C3) | Death | Attack (C5) | Ready (C6) |
|---|---|---|---|---|---|
| Footman | small: peeks over the shield rim, then taps the sword on it | medium: dips behind the shield, the kettle hat clanks down | `d1.timber`: stiff as a plank onto his face, the hat pops off and rolls | A, B on `club` | behind the shield, sword cocked over the rim |
| Pikeman | small: braced breathing, regrips the shaft | heavy (Brace: no knockback) | `d1.back`: thrown back in one arc, the pike swinging up, flat on his back | A, B on `thrust` | lower in the brace, pike at the foe's chest |
| Longbowman | small: squints down the spare arrow | light | `d3.slump`: sinks onto his seat, bow across his lap, keels over | unchanged (own volley timing) | ranged: none |
| Flailman | small: rolls his shoulders, sets the ball swinging | medium | `d1.stagger`: reels back windmilling, the flail flies and lands, down on his back | A, B, C on `club` | haft high, ball circling overhead |
| Brigand | small: glances both ways, tosses the dagger and catches it | light: coins jump in the sack | `d1.crumple`: knees, then onto his face; the sack swings off | A, C on `thrust` (B, the shoulder barge, keeps its beat) | low and sly, dagger by the hip |
| Crossbowman | small: crossbow on the hip, checks the bolt | light: the pavise jolts | `d3.wobble`: wobbles away and back, sits down hard; the cap rolls off | unchanged (own aim-hold timing) | ranged: none |
| Greatsword Knight (mahogany, warm eye white) | small: leans on the sword, shifts onto the hilt | medium | `d1.kneel`: onto his knees, leaning on the planted sword, then over onto his face; the armet rolls | unchanged (heavy, 12 steps) | high guard over the near shoulder |
| Destrier Knight | large: tail swish, then the horse tosses its head | heavy beast: the horse shakes its head, the knight rocks behind the shield | `heavy.m` unhorsed: the horse rears, the knight is thrown off the back in one arc, the horse buckles and flops down | unchanged (charge) | mounted: none |
| Squire Pair (umber) | small: up on his toes, twirls the practice sword | light | `d1.trip` (first use): stumbles on, trips, dives flat; the helmet flies on ahead | A on `thrust`, B and C on `club` | sword out front, bouncing on his toes |

No two Medieval troops share a death (`docs/art-round/motion-lib/medieval_death_board.jpg`): timber, back, slump,
stagger, crumple, wobble, kneel, unhorsed and trip.

Fixes the look gate asked for on the way:
- Greatsword Knight: kneeling with the greatsword held out in front, the death frames 2 to 4 were 2.4% wider than
  his old sheet (1.0238, the budget is +2%). Shrinking the dust did nothing (overlays are drawn by the live layer,
  not packed into the sheet). He now leans on the planted sword as he kneels, which reads better too: 1.006.
- Footman (team fill under 18% on some frames) and Destrier Knight (sheet over the +2% budget) needed pose changes
  before they passed; both pass now (numbers below).

Request for the visuals owner: `src/visuals/test/spriteStrip.test.ts` pins the Footman's old idle (6 frames,
920 ms) and now fails 3 tests against the new sheet (9 steps, 2,487 ms). The strip code is right; the test literals
are stale. `docs/requests/motion-lib-spritestrip-footman-idle.md` asks to read the numbers from the sheet. I did not
touch the file (it is in `src/visuals`).

Checks for this push: look check on all nine Medieval troops and their three skins, failures none
(hdSheetPxVsRef: Footman 0.983, Tin Can 0.990, Pikeman 0.981, Longbowman 1.007, Greenwood Archer 1.000, Flailman
0.977, Brigand 0.953, Crossbowman 0.982, Greatsword Knight 1.006, Destrier Knight 0.997, Chess Knight 0.997, Squire
Pair 0.945), skin parity ok, `anchors_only.py --check-only` 9 of 9, `gen_unit_manifest.mjs`, `unitSheetPixels.gen.ts`
regenerated, `check_timing.mjs` ("timing unchanged against HEAD (168 units) ... 332 clips follow the v2 timing
tables"), `npx vitest run tests/integrity src/visuals` (76 files: 4,143 pass, 3 fail, all three the stale Footman
strip literals above), `npm run typecheck`, `pack_portrait_previews.py --check` (no still changed). Signature sheets
restored from HEAD; no signature clip changed; every attack keeps its `durationMs` and `impactAt`.

Evidence: `medieval_death_board.jpg`, `medieval_battle_phone.jpg` (scenario `ml_b1_medieval_phone`, HEAD above the
batch 1 tree, game scale; `ml_b1_medieval_desktop` was looked at, not committed), `medieval_card_stage.jpg` (card
stage: Longbowman and Destrier Knight at 844x390, Destrier Knight at 1280x720; the dev card list has no Footman or
Greatsword Knight entry).

## Batch 1: Bronze (push 2 of 8)

`origin/main-ipy06f` is merged first (FACES' eye-white kit change, 4e4063a). Every Bronze starter and Common is on v2:
idle, hit and death, the C5 beat where the attack's family fits, a `ready` loop for the melee troops. Walks are
unchanged (no C8 case in Bronze).

| Troop | Idle (C4) | Hit (C3) | Death | Attack (C5) | Ready (C6) |
|---|---|---|---|---|---|
| Hoplite (ebony, warm eye white) | small: on the second breath he lifts the spear and thumps the butt down | medium: dips behind the aspis, the helmet clanks down | `d1.back`: snapped off his feet onto his back, the helmet flies one arc | A, B, C on `thrust` | behind the aspis, spear cocked overhand |
| Javelineer | small: weighs the javelin | light | `d1.stagger`: two steps back, a twist, down; the javelin cartwheels away | unchanged (own 12-step throw timing) | ranged: none |
| Phalangite (Rare, starter) | small: resets his grip on the sarissa | medium | `d1.timber`: goes over forward like a felled post, the sarissa coming down level | all six on `thrust` | braced wide, sarissa level |
| Shield Bearer | small: peeks over the rim, then taps the kopis on it | medium | `d1.crumple`: knees, then onto his front; the thureos slips off and lands | A, B, C on `club` | crouched behind the thureos |
| Thracian Raider | small: a bounce on the toes, a shoulder roll | light | `d1.kneel`: onto his knees, the rhomphaia slips away, sways back, folds forward | A on `club` (B and C are 11-step clips with their own beat, unchanged) | low and coiled |
| Rhodian Slingers | small: the empty sling swings once | light | `d3.slump`: sinks onto his seat, keels over; the petasos rolls off | unchanged (own 12-step timing) | ranged: none |
| Discus Thrower | small: weighs the discus, rolls it in his fingers | light | `d3.wobble`: wobbles, sits down hard; the discus rolls away on its edge | unchanged (own timing) | ranged: none |
| War Elephant | large: ears fan on the first breath, the mahout pats its head on the second | heavy | `heavy.l` belly: knees, then the barrel settles, forefeet pushed out, trunk flopped ahead; the mahout clings on | unchanged (heavy, 12 steps) | head down, tusks levelled, ears spread, rocking and pawing |
| War Chariot | large: the horse tosses its head, then paws the dirt | heavy: the car bounces on its axle, the driver ducks | `vehicle` (C12, first worked example): the horse stumbles onto its knees, the car tips onto its side | unchanged | vehicle: none |

No two Bronze troops share a death (`docs/art-round/motion-lib/bronze_death_board.jpg`).

Fixes the look gate asked for on the way:
- Discus Thrower: the rolling discus at 70 lu/s made the death frames wider than the +2% budget (1.026); it rolls at
  40 lu/s now (`DISC_VX`), 1.014.
- War Elephant: rolled onto its side (my first choice), the belly and legs faced the camera and its team colours fell
  to 17.4-17.8% on the lying frames (the floor is 18%). Tipping the tower toward the camera did not lift it, so it
  dies on its belly instead: the caparison stays side-on and readable.

Library changes in this push (additive, no existing clip changes):
- `ageborn_art/biped_v2.py`: the v2 hit and death wrappers moved out of `kit_stone.py` so every kit shares them
  (`kit_stone` re-exports them unchanged). `hit_v2(..., arms=True)` and `die_d3v2(..., arms=True)`: `arms=False`
  leaves the arms to a unit that holds a long gun or a two-handed weapon in both hands.
- A sixth D1 variant, `trip` (table `d1.trip`, contact step 5, at most 30 degrees a step): caught mid-stride, it
  stumbles on, the toe catches and it dives flat onto its front with the arms thrown out ahead. Medieval and
  Gunpowder have eight humans among their Commons and starters, so they needed one more death than Stone. It is
  used in the Medieval and Gunpowder pushes, not here.

Stone re-rendered with the warm eye white (FACES' note): Spear Hunter (ebony) and Bolas Thrower (umber); both
1.000 of their own sheets, clips unchanged.

Checks for this push: look check on all nine Bronze troops and both skins, failures none (hdSheetPxVsRef: Hoplite
0.936, Marble Hoplite 0.936, Javelineer 1.018, Phalangite 0.982, Shield Bearer 0.985, Thracian Raider 0.951, Rhodian
Slingers 0.939, Discus Thrower 1.014, War Elephant 0.980, War Chariot 1.005, Sun Chariot 1.014), skin parity ok,
`anchors_only.py --check-only` 11 of 11 (Bronze plus the two Stone re-renders), `gen_unit_manifest.mjs`,
`unitSheetPixels.gen.ts` regenerated, `check_timing.mjs` ("timing unchanged against HEAD (168 units) ... 218 clips
follow the v2 timing tables"), `npx vitest run tests/integrity src/visuals` (76 files, 4,146 tests pass),
`npm run typecheck`. Signature sheets restored from HEAD; no signature clip changed; every attack keeps its
`durationMs` and `impactAt`.

Evidence: `bronze_death_board.jpg`, `bronze_battle_phone.jpg` (scenario `ml_b1_bronze_phone`, HEAD above the batch 1
tree, game scale; the desktop run `ml_b1_bronze_desktop` was looked at, not committed), `bronze_card_stage.jpg`
(card stage 1280x720: Hoplite, War Elephant, War Chariot).

Found while converting the next ages (fixed in their pushes): Fusilier, Voltigeurs and Blunderbuss had the same idle
code line for line, and so did Cuirassier and Dragoon (idle and hit). Each now gets its own idle that matches its
description; the two horsemen die differently (unhorsed versus a foundered horse).

## Batch 1: Stone (push 1 of 8)

Every Stone starter and Common that appears on a card is re-rendered on v2: idle, hit and death; the C5 beat on the
attacks whose family fits; a `ready` loop for the melee troops. Walks are unchanged (no C8 case in Stone). The hidden or
non-card Stone units (Cave Pup, the training dummy, the summons) are left as they are; Cave Pup and the War Hound build
from the Hunting Wolves' module, so their sources follow it but their sheets are not re-rendered.

| Troop | Idle (C4) | Hit (C3) | Death | Attack (C5) | Ready (C6) |
|---|---|---|---|---|---|
| Bonker | done in batch 0 | light, batch 0 | `d1.back` (batch 0) on its back, the club flies | club, batch 0 | new: squared up, club held out at chest height |
| Spear Hunter (Rare, in the starter kit) | small, a peer down the lane | light | `d1.timber`: topples stiff from the feet like a felled post, spear kept level | A and B on `thrust` | spear levelled |
| Hide Shield | small, a peek over the shield and a tap | light | `d1.crumple`: knees, then onto his front; the shield is knocked back out of his hand | unchanged (shield bash) | crouched behind the shield |
| Torch Runner | small, a bounce on his toes | light | `d1.stagger`: two steps back, spins and goes down; the torch flies and lands burning | unchanged | bobbing, torch forward |
| Pebbler | small, tosses the pebble up and catches it | light | `d1.kneel`: drops onto his knees, sways back, folds forward until his head meets the ground | `sling` (batch 0) | ranged: none |
| Bolas Thrower | small, tugs the cord | light | `d3.wobble`: wobbles and sits down hard, slumps | A and B on `sling` | ranged: none |
| Tuskback | large (`idle_quad_v3`), a head toss and a snort | heavy (batch 0) | `heavy.m` belly (batch 0) | unchanged | new: tusks levelled, pawing |
| Woolly Rhino | large, the head swings low and snorts dust | heavy | `heavy.m` "head": knees, then chest, horn in the dirt, the rump stays half up (was the shared D4 legs-up topple) | unchanged | horn levelled, pawing |
| Hunting Wolves | small, panting, a sniff at the ground | light | `heavy.m` "side" at the quick end of its tempo (928 ms): onto the chest, rolls onto its side (was the shared D4 legs-up flop) | unchanged | low on the forelegs, lips back |

So no two Stone troops share a death any more (`docs/art-round/motion-lib/stone_death_board.jpg`, every Common's
death side by side at one scale, one tile per 90 ms).

### Library additions in this push

- Three more D1 variants so seven humans per age can all die differently: `stagger` and `timber` turn about the feet
  (the body topples instead of flying; `lie` lifts the lying body onto its own thickness), `kneel` drops onto the
  knees first (`kneel_lu`, how far the hips drop). Tables `d1.stagger`, `d1.timber`, `d1.kneel` (contact step 6, at
  most 28-34 degrees a step).
- A squash on the feet no longer lifts them: `die_d1v2` and `die_d3v2` lower the body by what the squash takes off the
  pivot's height (it lifted the feet up to 3.8 lu on Bonker's struck pose and on Bolas Thrower's seat).
- `biped_d1v2_limbs(k, variant, side)`: the standard arm and leg motion per variant, so a unit adds only its props.
- `idle_quad_v3` and `ready_quad_v1` for the four-legged Quad rig, on the same key tables as the bipeds.
- `ready_v1` / `ready_clip` (C6): a 3-pose loop played 0-1-2-1 on the new `ready` table (small 650 ms, medium 790 ms,
  large 1,040 ms before tempo), with a `timing` tag that `check_timing.mjs` holds like an idle.
- `die_clip(..., tempo=)`: a body may pick its end of the table's tempo range (the wolves take `heavy.m` at 0.85, so a
  50 lu wolf does not die slower than a 100 lu rhino; the varied tempo would have given it 1.022).
- `kit_stone.hit_v2`, `die_d1v2`, `die_d3v2`: the Stone kit's wrappers over the library (the later ages' kits get the
  same in their pushes).

### The `ready` budget (a decision for REVIEW)

The `ready` loop adds three frames to every melee troop's main sheet. The look gate's +2% budget cannot hold that and
the brief asks for the clip, so `look.py` measures it apart: the ready frames are left out of the comparison (as the
aimed and pose frames already are) and get their own hard cap, at most 12% of the sheet's pixels (`READY_SHARE_MAX`),
reported as `readyHdPx`. Stone's ready frames take 4.8-6.9% of the packed area the gate counts (main and extras HD
sheets, aimed and pose frames left out); by opaque pixels of the main HD sheet alone they are 15-26%. If the orchestrator would rather count them
inside the +2%, the cheaper route is two ready poses (0-1-0-1) instead of three; say so and I will switch.

## Round 1 answers (2026-12-25)

1. Woolly Tuskback budget, option (a): the look gate (`look.checks`) now measures a skin against its own shipped
   sheet, and a new skin, which has none yet, against its unit's. To fit the woolly sheet in +2% of its own, the heavy
   death plays 6 unique poses (`HEAVY_SEQ6`: the contact is held, the rebound pose is gone). Tuskback v2 is installed
   with its skin: Tuskback 1.004, Woolly Tuskback 1.010 of their shipped sheets; skin parity IoU min 0.97. The
   `AGEBORN_TUSKBACK_V2` switch and the old clips are removed.
2. D8: the runtime already drops dead flyers, so the `fall.d8` clip now carries only the tumble (no crash squash or
   bounce: the runtime squashes and rocks the wreck). Its steps before `fallFromStep` fill the runtime's beat in the air
   and those up to `contactStep` its drop, scaled by the flyer's height as `flyerFall` does it
   (`moves.flyer_fall_ms`: 60 + 0.45 x height, then 430 + 2.4 x height ms, height clamped to 20-220 lu, the 118 lu
   reference altitude), and `fallFromMs` / `groundAtMs` say the same numbers. `check_timing.mjs` recomputes them from
   the sheet's `heightLu`. The request moved to `docs/requests/done/` with this note.
3. Found on the way: the runtime's landing beat reads `groundAtMs` on any die clip (`deathGroundMs`) and otherwise
   guesses the first step after 280 ms. For Tuskback that guess was 316 ms while its belly hits at 474 ms, so every v2
   death now writes `groundAtMs` (its contact step's start) and `check_timing.mjs` requires it. Bonker (331 ms, the
   same step the guess picked) and Tuskback are re-rendered with it.

## What changed, per cause

The v2 library sits beside the old one in `art/blender/ageborn_art/moves.py`; nothing in the old tables changed,
so a sheet only changes when its unit is re-rendered on v2. The numbers live in
`art/blender/ageborn_art/timing_tables.json`, which `check_timing.mjs` reads as well. `art/blender/README.md`, section
"Motion library v2", lists every call.

| Cause | Library | Worked example | Installed |
|---|---|---|---|
| C1 light death | `die_d1v2` "back" and "crumple": 8 unique poses with real in-betweens, at most 28-32 degrees a step (was up to 112), struck and held, an arc, a hard squash on contact, one bounce | Bonker, `d1.back` | yes |
| C2 heavy death | `die_heavy` on `heavy.m` / `heavy.l` / `heavy.xl`: the blow lands a step late, front knees buckle, a held kneel, the hinds give, the barrel drops with a squash and dust, the head comes down last; end poses belly, side, head | Tuskback, `heavy.m` belly | yes (with the Woolly Tuskback) |
| C3 hit by mass | `hit_v2` / `hit_beast_v2`: light 250 ms snap, medium the old 310 ms, heavy about 500 ms; hips sink, squash only, never a stretch (Bonker's head used to rise 18 lu over idle on a hit; now it stays within 5 lu) | Bonker light, Tuskback heavy (526 ms) | yes |
| C4 idle by size | `idle_v3`: 6 key poses in 9 uneven steps, two breaths per loop, the weight on the back foot then the front, a secondary action; small 2.5 s, medium 3.3 s, large 4.6 s | Bonker, `idle.small` (2,513 ms, was 920 ms of even steps) | yes |
| C5 weapon beats | `attack_ms` / `attack_timing`: club, thrust, throw, sling, bow (small) and club, thrust, throw (heavy), each its own beat inside the same total, impact step and hold step | Pebbler, `sling`: a quick wind-up, a snap release, a longer flap | yes |
| C7 props | `prop_fall`: a lost helmet, hat or weapon flies one ballistic arc, lands, hops once and lies on its side; never hangs in the air | Bonker's club (and Tuskback's pennant stays strapped on) | yes |
| C9 support death | `die_d3v2` "wobble" and "slump", no strobe | none yet (batch 1) | no |
| C10 variety | `vary(slug, ...)` and `tempo_for`: per-troop deterministic tempo, arc height and length; two variants per family | Bonker tempo 1.033 | yes |
| C11 flyer fall (clip side) | `die_d8v2` on `fall.d8`: the tumble only, its steps fitted to the runtime's fall (`flyer_fall_ms`), `fallFromMs` and `groundAtMs` in the meta | none (no Stone flyer in batch 0) | no |
| C12 vehicles | `die_vehicle` on the `vehicle` table, scaled by mass | none (batch 1) | no |

`check_timing.mjs` now holds every clip that carries a `timing` tag to its table: each step is `round(ms x tempo)`
with the tempo in the table's range, idles play the table's sequence, attacks keep the table's impact and hold steps,
a death's dust poof lands on its contact step and `maxTurnDeg` stays under the limit. Only a tagged clip may change its
idle, hit or die length; no attack's `durationMs` or `impactAt` may change at all. Current result: "timing unchanged
against HEAD (168 units) ... 36 clips follow the v2 timing tables". Every attack keeps its `durationMs` and
`impactAt` exactly (680 ms, 0.4265 for Pebbler and Bonker).

## Decisions

- Additive library: the old tables stay, so no un-rendered sheet can drift.
- Bonker's die uses 8 unique frames, Tuskback's 6 (`HEAVY_SEQ6`) to keep the woolly sheet within +2%.
- Tuskback's legs fold by IK (`gait.solve`), forearms in front of the chest and hinds behind the rump. The first
  version folded them straight down, so they sank up to 24 lu into the ground and were cut off by the canvas. A
  scratch probe now keeps every part above -3.8 lu on every death frame.
- The heavy contact squash is 10% (was 16% in my first pass: it read as a bounce at game scale).
- I did not re-render Bonker's card portrait: the idle change moves the club a few pixels only, and the FACES track
  is re-rendering card complexions now, so I left the portraits to them.
- `src/visuals/unitSheets.gen.ts`, `skinSheets.gen.ts` and `unitSheetPixels.gen.ts` are regenerated as the install
  steps require (manifest durations and sheet sizes for Bonker and Pebbler); no hand edits in `src/visuals` or
  `src/render`.
- The drop-1 signature sheet `tuskback.sig1.x.*` came out of the install with only its keys reordered; I restored it
  from HEAD. No signature clip changed.

## Evidence (`docs/art-round/motion-lib/`, 2.4 MB in all)

- `stone_death_board.jpg` (batch 1): every Stone card troop's installed death side by side at one scale, one tile per
  90 ms, with its table and length.
- `stone_battle_phone.jpg` (batch 1): a real battle with all nine Stone troops on both sides, phone 844x390 at game
  scale, HEAD above the batch 1 tree (scenario `ml_b1_stone_phone`; the desktop run `ml_b1_stone_desktop` was looked
  at, not committed).
- `stone_card_stage.jpg` (batch 1): the card stage (card detail showcase, 1280x720) with Bonker, Spear Hunter and
  Tuskback on their new clips.
- `bonker_die_battle.jpg`: a real battle, phone 844x390, before above after (steps 63-90).
- `tuskback_die_battle.jpg`: the same for Tuskback (the installed 6-pose death).
- `bonker_hit_die_sheet.jpg`, `bonker_idle_sheet.jpg`, `pebbler_attack_sheet.jpg`, `tuskback_hit_die_sheet.jpg`: each
  clip as the game plays it (one tile per 1/20 s, 1/30 s for the attack), at game scale, before above after; the bar
  under each row shows the steps, the red part is the impact or contact step.
- `game_scale_phone_desktop.jpg`: the after tree at game scale on phone and desktop.
- Scenarios: `tools/art/scenarios/motion-lib.json`.

## Checks run

Batch 1, Stone: look check on all nine troops and three skins, failures none (hdSheetPxVsRef: Bonker 0.995, Spear
Hunter 0.969, Hide Shield 0.871, Torch Runner 0.925, Pebbler 0.890, Bolas Thrower 0.929, Tuskback 1.006, Woolly
Rhino 0.994, Hunting Wolves 0.863; Pumpkin Head 0.990, Snowball Pebbler 0.904, Woolly Tuskback 0.989), skin parity
ok (IoU min 0.897, 0.938, 0.97), `anchors_only.py --check-only` 9 of 9, `gen_unit_manifest.mjs`, `check_timing.mjs`
("timing unchanged against HEAD (168 units) ... 122 clips follow the v2 timing tables"), `unitSheetPixels.gen.ts`
regenerated, `npx vitest run tests/integrity src/visuals` (76 files, 4,146 tests pass), `npm run typecheck`, eslint
on the touched scripts. The signature sheets the installs touched (`*.sig1.x.*`) are restored from HEAD; no signature
clip changed. Every attack keeps its `durationMs` and `impactAt`.

Batch 0: Render look check (Bonker hdSheetPxVsRef 0.988, Pebbler 0.998, Tuskback 1.004, Woolly Tuskback 1.010 of its own
sheet; failures none), skin parity (Pumpkin Head IoU min 0.897, Snowball Pebbler 0.938, Woolly Tuskback 0.97, all ok),
`anchors_only.py --check-only` for bonker, pebbler and tuskback (pass), `gen_unit_manifest.mjs`, `check_timing.mjs`, `npm run typecheck`, eslint on the touched code,
`npx vitest run tests/integrity src/visuals` (73 files pass), the full suite (438 files, 9,741 tests pass), lint and `npm run build`, all green.

AI tells pass (ai-tells.md Part 8), batch 1 Stone: no two troops share a death (the board), no strobe, no stretch on a
hit, every loose prop (club, shield, torch) flies one arc, lands and lies; no idle ticks evenly; every lying body was
probed per frame so nothing sinks more than about 4 lu into the ground (heavy beasts' folded knees) or floats.

## Not done

- No worked example yet for C11 (flyer fall): no flyer among the Commons so far. C9 (Rhodian Slingers, Discus
  Thrower, Bolas Thrower) and C12 (War Chariot) are rendered now.
- Batch 1: Medieval, Gunpowder, Industrial, Modern, Future and Cosmic follow, one age per push. The Friar and
  the Squire Pair (Medieval) go last in that push, after FACES' round 2 lands on `main-ipy06f`, or are skipped and named.

## Round 2 nit (2026-12-25)

`tuskback.x.json` (and its HD and woolly twins) lost `"poseSheet": ""` and `"drop": null`. That is the pipeline's
current output, not a loss: `pipeline.py` tags only pose sheets (`*.sigN.x.json`) with `poseSheet` and `drop`, and
`split_pose_sheets.py` pops both keys from the plain extras sheet. The empty pair was residue from an older split. No
reader needs it: `gen_unit_manifest.mjs` checks the keys only on pose sheets, the runtime takes pose sheets from the
generated manifest (`manifest.units.ts`, `poseSheetsOf`), and Bonker's and Pebbler's extras sheets have been without
the keys since batch 0 with the integrity tests green. 36 of 241 extras sheets still carry the empty pair; they lose it
when they are next rendered.

## Open questions

None at the moment.
