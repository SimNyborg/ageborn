# Track FACES, job 1: one face for everyone no more (queue item 55, finding T-R2)

You are Track FACES, a senior character artist and technical artist. The owner asked (queue item 55) that Ageborn
shows no sign of being AI-made, and owner item 51 asked that every unit feel unique. The audit
`docs/design-history/item55-ai-tells-audit.md` (finding T-R2, the fourth of its top ten) found that every human unit
has the same round head, the same nose and the same eye: at card size a Stone hunter, a Medieval friar and a Modern
medic are the same person in different hats. You fix that: three to five head types and real variation inside every
age (age, head shape, nose, brow, beard or hair, expression, body build), set down in the art README and applied to
the units on the lane and their portraits. The owner cares a great deal that the game looks good: aim for the
character variety of a polished commercial mobile game within the A11 chunky cartoon style.

Read first: `docs/art-round/COMMON.md` (the rules, the machine, the gate and the lessons), `CLAUDE.md`,
`docs/art-style.md`, `art/blender/README.md` ("Cartoon kit v2", "Animation standard", "Detail standard" with its
AI-tells paragraph, "Adding a unit"), the audit's T-R2 and section 4, and `docs/research/ai-tells.md` Part 8. Then
the head and face code of every age: `art/blender/ageborn_art/face.py`, `kit_stone.head`, `rigs_bronze.head_ball`
and `face_kit`, `kit_medieval.face2`, `kit_gunpowder.head_geos`, `kit_industrial.head_face`, `kit_modern.crew_head`,
and the Future and Cosmic rigs (helmets and face plates: decide where variation belongs there), and
`gen_portraits.py`.

- **Worktree:** `S/wt-faces` (branch `faces`, at `main-ipy06f`). **Ports:** 8212-8214. **Scratch:** `S/faces/`
  (under 2 GB). **Lock tag:** `FACES`.
- **Report:** `docs/art-round/reports/faces.md` (`git add -f`), with before/after boards in `S/faces/`.
- **You own:** the head and face functions in `art/blender/ageborn_art/` named above and a shared head kit of your
  own (for example `heads.py`); the per-card head choices in `art/blender/units/<card>.py`; the re-rendered unit
  sheets, their HD pairs, skins and portraits you install. Track WORLD-D renders world items at the same time (one
  Blender slot each); signatures drop 1's pose clips are installed and must survive your re-renders.

## The rules

- **Only the head and the build change.** Silhouette outside the head, clip contract, timing, anchors, aim data and
  the colour rule stay as they are; prove it per unit with the pipeline's checks (frame parity, `check_timing`, the
  aim data test, the colour rule, team fill). A changed head must not change a unit's reach or hit box.
- **Read at game scale.** A face reads at about 20-30 px on a phone: the head type shows in shape, nose, brow, beard
  and value, not in fine lines. Judge every set on a contact sheet with its age's neighbours, at game scale and at
  card size.
- **Budgets:** pixels within +2% of the shipped sheet; HD pairs within the tier's room; portraits as today.
- **Skins** keep their own heads where the skin defines one; otherwise they inherit the unit's new head.
- Variation is a method, not noise: write down which head type goes to which card and why (role, age, rank, joke).

## Tasks, in order

1. **The head kit and the plan.** Design three to five head types per age family (shape, nose, brow, eyes, mouth,
   beard or hair, age marks) and two or three builds, in each age's existing materials and palette. A table in your
   report: every human card of all eight ages, its head type, build and expression, so no two cards of one age look
   alike. Message the orchestrator with a board of the head types before you render anything.
2. **The pilot: Medieval** (many humans). Re-render its human units, skins and portraits; install; boards before and
   after on phone and desktop, in battle and on cards. To the reviewer (through the orchestrator) before the roll-out.
3. **The roll-out**, age by age, most-seen first (Stone, Bronze, Gunpowder, Industrial, Modern, then the helmeted
   Future and Cosmic, where variation may live in visors and plates).
4. **The README:** the head types and the rule ("faces vary inside an age") in "Detail standard", so every future
   unit follows it.

## Milestones and rules

As in COMMON: commit at least every 45 minutes (WIP backups included); message the orchestrator (`SendMessage` to
`main`) with the hash at every milestone and at least hourly; Blender only through `S/bin/blender_run.sh FACES` (one
slot; release it between units); screenshot batches through `S/bin/capture.sh`, timed runs through `S/bin/quiet.sh`;
before each milestone commit, `tests/integrity`, `src/visuals/test`, `npm run typecheck` and `npm run lint`.
