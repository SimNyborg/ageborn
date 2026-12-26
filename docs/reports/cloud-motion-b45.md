READY FOR REVIEW (commit hash: see the push note at the end of this line's section)

# Cloud builder MOTION-B45: owner item 57, batches 4 and 5

Rares, Epics and Legendaries of Medieval and Gunpowder (batch 4) and Industrial and Modern (batch 5) on the motion
library v2: idle (C4), hit (C3) and death (C1, C2, C10, C11, C12), the C5 beat where the weapon family fits, and a
rendered `ready` loop (C6) for the melee troops. One push per age, Medieval first.

## Push 1: Medieval (batch 4a)

| Troop | Idle / hit | Death (C10: no two alike) | Ready | Look gate |
|---|---|---|---|---|
| Friar | idle.small; hit medium (a stout man, his own arms) | `d3.rock`: sits down hard, rolls back hugging his knees, rocks forward, settles on his elbows | no (support) | 1.0196 |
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
