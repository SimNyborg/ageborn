READY FOR REVIEW d47aeb8d (push 2: Gunpowder 8344ae90, and the fix for push 1 d47aeb8d)

# Cloud builder MOTION-B45: owner item 57, batches 4 and 5

Rares, Epics and Legendaries of Medieval and Gunpowder (batch 4) and Industrial and Modern (batch 5) on the motion
library v2: idle (C4), hit (C3) and death (C1, C2, C10, C11, C12), the C5 beat where the weapon family fits, and a
rendered `ready` loop (C6) for the melee troops. One push per age, Medieval first.

## Answers to REV-MOTION on push 1 (e293ab23)

**F1, Siege Belfry `attack_alt` (and `_up45`, `_up70`): fixed.** `_alt_pose` now builds on its own `_alt_rest()`,
the old idle's first pose copied unchanged, instead of `_idle(0)`. Frame 0 can no longer reuse the idle's frame 0
(the new idle key 0 is a different pose), so it is rendered as the clip's own frame `attack_alt_00` from the rest
pose. One detail made that frame differ at first: the old frame 0 came out of the idle loop, where the pennant's
follow-through spring sat 1.28 degrees back of its keyed angle, and a clip's own first frame has no spring offset, so
the rest pose keys those 1.28 degrees in (`ALT_REST_PENNANT`, measured with the pipeline's own
`render.add_follow_through` on main's idle). Checked against main-ipy06f with a frame-by-frame compare of both
resolutions and both sheets (`.hd`/`.x.hd`, base/`.x`): every `attack_alt*` sequence is the same (with `idle_00`
read as `attack_alt_00`), every frame's trim box, source size and anchor is identical, the clip meta (muzzle
anchors, release, aimDeg) is identical, and the pixels differ only by the renderer's noise (at most 69 pixels a frame
off by more than 8 of 255, against up to 56 on the untouched walk frames of the same render). The look gate is 1.015.

The same mistake sat in three later scripts, fixed before their first push: the Armoured Train's and the Land
Dreadnought's aimed gunner (`_alt_pose`) and the Sky Fortress's waist gunner (`_alt`) built on `_idle(0)`. Each now
builds on `_idle_v1(0)`, main's idle copied unchanged, and their alt clips were compared against main the same way.

**Nits.**

- The Friar's attacks (and the five aimed variants) were retimed onto `attack.sling.small` in push 1; durationMs 680,
  impactAt 0.4265 and the impact step are unchanged. Now listed under the Friar below.
- Ursa Paladin: the banner pole now leans about 35 degrees forward with the rider's slump instead of standing bolt
  upright over the corpse (the cloth still hangs). Re-rendered with the Panda skin.
- The equal round landing-dust discs: shared tool, left alone as the review says.

## Push 2: Gunpowder (batch 4b)

Feedback file `docs/feedback/motion-b45.md` on main-ipy06f: not there when the Gunpowder work started. The FIX on
push 1 arrived before this push and is answered above.

| Troop | Idle / hit | Death (C10: no two alike) | Look gate |
|---|---|---|---|
| Drummer Boy | idle.small; hit light | `d3.rock`: totters back under the drum, rolls onto his shoulders with his knees tucked behind it, settles on his elbows | 1.015 |
| Bagpiper | idle.small; hit light | `d3.sag`: the bag wheezes out and he slides onto his seat, folds forward as it empties in his lap | 0.984 |
| Mesmerist | idle.small; hit medium (arms kept in) | `d1.heap`: spiral eyes on his own whirling watch, sinks onto his heels and slumps into a heap, the top hat knocked over his eyes | 1.018 |
| Hussar | idle.large; hit heavy | `heavy.m` "side": the horse kneels and rolls onto its side, the hussar pitched over its neck | 1.017 |
| Grand Marshal | idle.large; hit heavy | `heavy.l`: the charger sits back on its haunches while he salutes, then goes down | 1.019 |
| Bronze Cannon | idle on the v3 keys; hit heavy | `vehicle`: hops on a blast, a wheel flies off, drops nose down; the gunner is blown onto his back | 0.956 |
| Rocket Cart | idle on the v3 keys; hit heavy | kept (audit: fine) | 0.998 |
| Balloon Admiral (and Pufferfish) | idle.large; hit heavy | `fall.d8` (C11): the envelope tears and sags while the runtime drops it, the basket lands in dust | see below |

The Gunpowder Commons use slump, stagger, timber, crumple, kneel, trip and back, so no Gunpowder biped shares a death
family. No Gunpowder Rare or Epic is a melee troop on foot, so this push has no `ready` loop (the mounted Hussar and
Grand Marshal are riders, skipped as in batch 1). Deferred to MOTION-LIB's batch 2 (march gaits) as the brief says:
Field Surgeon, Coehorn Crew, Wall Gunner.

**The +2% gate again.** Drummer Boy (1.024), Mesmerist (1.100), Hussar (1.022) and the Pufferfish skin (1.035)
failed the first render. Fixes in motion:

- Drummer Boy: tucks his knees in the roll, as the Friar.
- Mesmerist: the reel's full-length fall with the hat flung far out made the death frames up to 317 px wide, so he
  now dies in a heap (`d1.heap`, unused by the Gunpowder Commons); his watch swings a little narrower in the idle and
  the hit keeps his arms in.
- Hussar: a shorter throw, so he lands just past the horse's head.
- Balloon Admiral: the envelope sags while it falls instead of streaming up (the Pufferfish envelope is taller).
  Gates after the fix: the unit 1.005, the Pufferfish 1.017.

**Checks:** one unit per process, with `--skins` for the Balloon Admiral; every attack keeps its `durationMs` and
`impactAt`; `check_timing.mjs`: "timing unchanged against HEAD (168 units) ... 1014 clips follow the v2 timing
tables"; `anchors_only.py --check-only` 8 of 8 and `--marks` (`public/art/marks/gunpowder.json`,
`public/art/damage/gunpowder.json`); `gen_unit_manifest.mjs`; `unitSheetPixels.gen.ts` regenerated;
`pack_portrait_previews.py --check`; typecheck, lint and the `src/visuals` tests. No signature sheet touched.

**Review:** Playwright at 844x390 and 1280x720 in a Gunpowder battle (`b45_gunpowder_phone`, `b45_gunpowder_desktop`,
seed 46, all eight troops; the desktop run was looked at, not committed). No card stage: the dev card list has no
Gunpowder Rare, Epic or Legendary. AI tells pass: no new strings; each death comes from the troop's own thing (the
drum, the bag, the watch, the envelope).

Evidence: `gunpowder_death_board.jpg`, `gunpowder_battle_phone.jpg`.

## Push 1: Medieval (batch 4a)

| Troop | Idle / hit | Death (C10: no two alike) | Ready | Look gate |
|---|---|---|---|---|
| Friar | idle.small; hit medium (a stout man, his own arms); attacks retimed onto `attack.sling.small` (durationMs 680, impactAt 0.4265 and the impact step kept) | `d3.rock`: sits down hard, rolls back hugging his knees, rocks forward, settles on his elbows | no (support) | 1.0196 |
| Herald | idle.small; hit light | `d1.reel`: spun round, the trumpet swinging out, topples onto her side | no | 0.950 |
| Alchemist | idle.small; hit medium (her own arms) | `d1.blast`: her vial goes off in her hand, popped up curled over her middle, lands on her seat in green smoke, keels over | no | 0.989 |
| Yeoman Archer | idle.small; hit light | `d3.sag`: slides down his great bow onto his seat, folds forward, the bow tips over | no | 1.004 |
| Warhammer Sergeant | idle.small; hit light | `d1.fell`: locks rigid and goes over backward; the planted hammer topples after him, the helmet rolls | yes | 1.010 |
| Kennel Master | idle.medium; hit light | `d1.heap`: drops onto his knees, the whip slips to the ground, slumps over into a heap | yes | 0.913 |
| Ursa Paladin (and Panda Paladin) | idle.large; hit heavy | `heavy.l` "head": the bear drops onto its knees and chest, the paladin slumps over the hump | rider: skipped, as in batch 1 | 0.969 |
| Battering Ram | idle on the v3 keys; hit heavy | `vehicle`: tips back onto its tail, a front wheel rolls away | no | 1.000 |
| Mangonel Cart | idle on the v3 keys; hit heavy | `vehicle`: the arm whips over, the axles give and the bed drops flat | no | 0.927 |
| Siege Belfry | idle on the v3 keys; hit heavy | `vehicle`: the front axle snaps and the tower pitches forward, the drawbridge crashes open | no | 1.002 |
| Lindworm (and Bone Wyrm) | idle kept; hit heavy (`hit_beast_v2`) | kept (audit: fine) | no | 0.992 |

No Medieval troop shares a biped death family with another (the Commons use crumple, wobble, stagger, timber, kneel,
slump, back and trip). The three siege engines share the `vehicle` timing table but each falls its own way.

**The +2% sheet gate.** Three renders first failed the HD sheet pixel gate (look.py rule 11) on packing, not on
frame area: the Friar (1.022), the Alchemist (1.023) and, on the next age, others. The MaxRects packer is chaotic, so
a small frame growth can move the packed sheet over the limit. Fixes, all in motion, none in the gate:

- Friar: he hugs his knees up in the roll (the legs out straight widened the wide death frames), and the hit is on
  the medium mass with his own arms.
- Alchemist: the hit keeps her arms in (medium mass), and in the air she curls forward over her middle instead of
  splaying, which keeps the tall hat over her.

**Shared changes (opt-in, listed as the brief asks):**

- `ageborn_art/deaths_v3.py` (new): the batch's biped deaths (`d1.blast`, `d3.rock`, `d1.reel`, `d1.heap`, `d3.sag`,
  `d1.fell`), `land_x`, `die_clip`, `prop_fall` and `seq`. Only units that import it change.
- `ageborn_art/timing_tables.json`: six new die tables (the ones above). No existing table changed.
- `ageborn_art/moves.py`, `check_contract_v2`: a die clip on a fall table (C11, `fallFrom`) is checked against its
  `groundAtMs` and the table's steps from the contact on. Only fall-table dies take that branch (the Balloon Admiral,
  the Gyrocopter, the Dive Bomber and the Sky Fortress, later pushes).

**Checks:** render with `--v3 --install`, one unit per process (a LookCheckError on one unit used to abort the rest of
a batch); every attack keeps its `durationMs` and `impactAt`; `check_timing.mjs`: "timing unchanged against HEAD (168
units); impact steps agree with impactAt in 888 sheets; ... 962 clips follow the v2 timing tables";
`anchors_only.py --check-only` 11 of 11; `--marks` re-measured the 11 troops (`public/art/marks/medieval.json`,
`public/art/damage/medieval.json`); `gen_unit_manifest.mjs`; `unitSheetPixels.gen.ts` regenerated;
`pack_portrait_previews.py --check` (match); `npm run typecheck`, `npm run lint` clean; vitest on the sheet, marks
and skin tests (486 pass). No signature sheet was touched. Card stills were not re-rendered: the head did not change
and the stills are P2's.

**Review:** Playwright at 844x390 and 1280x720 in a Medieval battle (`tools/art/scenarios/motion-b45.json`,
`b45_medieval_phone` and `b45_medieval_desktop`, seed 45, all 11 troops) and on the card stage (`card-friar`); no page
errors. AI tells pass (ai-tells.md Part 8): no new strings or names; each death is told by the troop's own prop (the
vial, the great bow, the planted hammer, the whip, the drawbridge); no two troops of the age die alike.

Evidence (`docs/art-round/motion-b45/`): `medieval_death_board.jpg`, `medieval_battle_phone.jpg`,
`medieval_card_stage_friar.jpg`.

main-ipy06f (3b17d355) is merged into this branch.
