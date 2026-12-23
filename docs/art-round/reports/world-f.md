# Track WORLD-F: the world's finish wave (report)

Brief: `docs/art-round/world-f.md`. Branch `world-f` from a0c3cf1 (integration branch `main-ipy06f`), draft PR #19.
Scale and rubric: REVIEW's (SS MAT SHD OUT READ MOT, mean), scored by me at game scale in battle where the capture page
can show the item, else on sheet boards at game scale. `S` below is my scratchpad, `/tmp/claude-0/s/503206565487/scratchpad`
(not in git; boards and captures are there while the container lives).

## State

- **All seven items are done, installed and pushed** (commits below). Every installed sheet passes `look_world.py`
  against `AGEBORN_LOOK_REF=35372c9` with no failure, every HD pair is regenerated and `worldHd.test.ts` passes.
- **Checks on the last commit (7ed9332):** `tests/integrity` and `src/visuals/test`, 67 files, 4,041 passed, 1 skipped;
  `npx tsc --noEmit` clean; eslint clean on every file I touched. Earlier full run (`npx vitest run src`, after item 1):
  364 files, 8,860 passed.
- **The verdict:** waves A, B and C each move by less than 0.01. None reaches 3.5. Details at the end.

| Commit | Item |
|---|---|
| 61098af | 1. Wave B's weak forts (Powder Keg first) and the Star Fort's tone groups |
| 72594c8 | 2. The Bunker's turned form and value anchor; 3. Clocktower Works' lit corner |
| 3efcd5e | 4. The Foundry sheet's bytes |
| 7db7b7a | 5. The crumble's debris is the base's own kit pieces (`debrisOf`) |
| 9bca6db | 6. The Galleon Bastion's, Rose Keep's and Windmill Redoubt's collapse kits |
| 7ed9332 | 7. The decorations' idle loop (the contract, its tests, two props) |

## 1. Wave B's weak forts and the Star Fort

**What changed** (`forts_medieval.py`, `forts_gunpowder.py`, `base_gunpowder.py`):

- **Powder Keg** (first, as asked): a pale lid on the banded keg (`KEG_LID` #D9CCAE), so the keg reads as a keg and not
  as the Fougasse's grey oval.
- **Militia Muster:** the same pale lids on its kegs; the canvas a step lighter on its lit side.
- **Levy Camp:** a dark hem round the tent's foot (`LC_HEM`), so the canvas sits on the ground with a value step.
- **Musket Redoubt:** the courses' light-to-shadow spread widened (lit top course lighter, foot darker).
- **Cavalry Picket:** the lean-to's wall split into a lit and a shadow tone.
- **Star Fort:** the three face tone groups and the soft tones spread further apart, and the cavalier's bands
  widened, so the bastions have a lit side and a shadow side at phone scale (REVIEW job 5's open S2-1).

**Not touched:** the Wolf Pits, Bear Snares and Fougasse. WORLD-D's job 4 (6d380af, in my base) had just given all
seven traps of waves B and C their bolder 1x sign; my Powder Keg change builds on that version. Another pass on the
same three signs in the same week would have been a guess.

**Checks:** `look_world` green on all ten sheets (pixels 1.000, no team share drop, no colour rule rise); integrity and
visuals tests, full `src` suite, typecheck and lint before the commit. Captures: `tools/art/scenarios/wf.json`
(`f_medieval_*`, `f_gunpowder_*`, `b_gunpowder_*`), before on a0c3cf1 and after on this branch, phone 844 x 390 and
desktop 1280 x 720 at DPR 2 (`S/wf/cap/`, boards `S/wf/f_*_crop.png`, `S/wf/bases_ba.png`).

**At game scale:** the Powder Keg's lid and the Militia Muster's keg heads read as pale accents on the phone; the
Musket Redoubt's courses read a little firmer; the Levy Camp's hem and the Cavalry Picket's split are visible only on
the desktop. The Star Fort's faces now have a lit upper course and a darker foot on the phone; the change is real but
small.

| Item | Before | After: SS MAT SHD OUT READ MOT (mean) | What holds it back |
|---|---|---|---|
| Powder Keg | 3.18 | 3.3 3.2 3.2 3.2 3.5 3.0 (3.23) | a small trap on the lane; MOT is the shipped stage set |
| Militia Muster | 3.25 | 3.3 3.3 3.3 3.2 3.5 3.2 (3.30) | the canvas split is still faint at 1x |
| Musket Redoubt | 3.38 | 3.4 3.4 3.5 3.4 3.6 3.2 (3.42) | ties and earth are fine texture at 1x |
| Levy Camp | 3.35 | 3.4 3.3 3.5 3.3 3.5 3.2 (3.37) | the hem is a 2-3 px band on the phone |
| Cavalry Picket | 3.25 | 3.3 3.2 3.3 3.2 3.4 3.2 (3.27) | the split is faint at 1x |
| Star Fort | 3.52 | 3.7 3.5 3.7 3.5 3.6 3.3 (3.55) | the sandstone is still one family of beiges; MOT |

(The Star Fort's and the Keep's MOT +0.1 is item 5's debris, counted once here.)

## 2. The Bunker's turned form and value anchor

**What changed** (`base_modern.py`): the glacis and casemate bays get wider lit/shadow pairs (`GLACIS_BAYS`,
`CASE_BAYS`); the command block's lane-side third (`CB_SHADE`) and the observation tower's lane half (`OT_SHADE`) take
a shadow tone, so the mass turns away from the light; a casemate gun bay at x -122 (a frame with lintel and cheeks, a
dark 18 x 16 lu opening, a gunmetal barrel) outside the turret boxes is the dark value anchor the grey mass lacked.

**Checks:** `look_world` green (team 6.34 / 6.11 against the reference's equal values, orange check 0). Captures
`b_modern_*`.

**At game scale:** the gun bay reads on the phone as a dark slot in the lower left; the turned shading is a step, not
yet a strong form.

| Item | Before | After | What holds it back |
|---|---|---|---|
| Bunker | 3.43 | 3.5 3.4 3.7 3.5 3.6 3.3 (3.50) | still a large grey mass between the turrets; the concrete has one material |

## 3. Clocktower Works' plainer tower

**What changed** (`base_skins_industrial.py`): the lit corner of the tower is a dressed stone pilaster with long quoin
blocks (18 lu courses every 36 lu); the shadow corner stays brick. A first try with short blocks and dark joints read as
dashes at game scale and was replaced.

**Checks:** `look_world` green (team 6.77 against 6.79, inside the tolerance). The capture page cannot equip a base
skin, so I judged it on the sheet at game scale (`S/wf` boards, drawn at 0.89x of the HD sheet).

| Item | Before | After | What holds it back |
|---|---|---|---|
| Clocktower Works | 3.48 | 3.5 3.4 3.6 3.5 3.6 3.5 (3.52) | the tower's middle stays plain brick |

## 4. The Foundry sheet's bytes

**What changed:** a byte-aware packer (`art/blender/world/pack_bytes.py`): it starts from the shared maxrects layout,
tries widths in 32 px steps against every placement order, and keeps the smallest PNG8 within 1.5% of the baseline's
area. It is opt-in per module through one new hook in `ageborn_art/look.py` (`LOOK_PACKER`, one line in `begin()`);
only `base_industrial.py` sets it.

| Sheet | Before | After |
|---|---|---|
| Foundry 1x | 77,027 B | 60,083 B (-22%), pixels 1.0145 x |
| Foundry HD | 216,094 B | 160,542 B (-26%), pixels 0.996 x |

The frames are pixel-identical to a plain re-render; only their places on the sheet change. The Bunker re-rendered
after the `look.py` change is byte-identical, so the hook is a no-op for every other module. Lossless re-encoding
(zopfli -7%, palette reordering) was much weaker than the repack. `worldHdSheets.gen.ts` is regenerated.

## 5. The crumble's debris

**What changed** (`atlasBaseView.ts`, `debrisOf` and its kit loading): once the age's collapse kit has loaded, the
chunks a hit or a crumble knocks off are pieces of that kit (the base's own concrete, sandbags, bricks or timber,
in its materials, with the team layer under the piece where it has one), about the old rocks' size (`KIT_CHIP_LU`
9.5 lu before the random grow). Until the kit is there, the old palette rocks stay. The kit (10-15 KB) is asked for on
the first hit or 4 s into the battle (`KIT_ASK_MS`), long after the opening load, so it is there before the first
crumble. A skinned base uses its skin's own kit (`collapseKitFor`).

**Tests** (`worldViews.test.ts`): the kit is asked for only after the opening and once; loaded, the debris is kit
pieces with a team layer where the piece has one and a size between 3 and 25 lu; before it loads, palette rocks.

**At game scale** (`d_modern_desktop`, `S/wf/deb_ba.png`, `S/wf/deb_a2.png`): concrete lumps, sandbags and a rebar
stub fly off the Bunker where grey and olive ovals flew before. This counts as MOT +0.1 on the bases.

## 6. The collapse kits

**What changed** (`base_collapse.py`): the Galleon Bastion's, Rose Keep's and Windmill Redoubt's kits join the detail
standard (`WB_KIT_KINDS`) with their own finish (`KIT_FINISH`: no core shadow; highlight 1.4, or 1.0 for the Windmill;
less white on team). The kits' dark woods take no wood kind, because its shadow tones carried them past the colour
rule on the beams and the Galleon's plate. The Windmill kit's woods drop to saturation 0.33 or under. Its sail scrap is
a quarter larger, so its team share holds under the finish. The Galleon's change is the one-line opt-in WORLD-B
offered; the per-skin finish and the wood kinds are what made it pass.

| Kit | Colour rule, worst frame (shipped -> now) | Team share drop | Pixels vs shipped |
|---|---|---|---|
| Galleon Bastion | 9.5% -> 4.2% | none | 0.89 |
| Rose Keep | 14.6% -> 7.7% | none | 0.89 |
| Windmill Redoubt | 56.1% -> 8.3% | none | 0.85 |

All three were over or at the rule's 10% as shipped and are now under it.

**Proof that every other kit is unchanged:** all 32 kits (8 ages, 24 skins) re-rendered on this machine before the
change and after it: the 29 other kits' 116 files (1x and HD, PNG and JSON) are byte-identical. Their module
configurations (every look attribute) are identical too. Two renders of the same kit on this machine are
byte-identical, so the comparison is exact. (A re-render here is not byte-identical to the installed files from other
machines, about 560 px differ by up to 23 levels; that is why the proof compares two renders on this machine.)

At game scale the kits show only while the base falls: crisper pieces with a lit edge. I count +0.1 MAT on each of the
three skins.

## 7. The decorations' idle loop

**The contract change** (`look_world.py`; tests in `cosmetics.decorations.test.ts`):

- A decoration that gains a `loop` clip its installed sheet lacks may grow to the largest decoration sheet that shipped
  with a loop (`DECO_LOOP_SHEET_PX`, the Royal Standard's 192 x 104 at 1x; the HD sheet's at its density), instead of
  +2%. Decoded memory stays inside what the lane already holds for a banner.
- Such a prop's moving part, often its team part, leaves the body frame, so its team is held by the composed item's
  visible share (which may not drop), not by the body frame's.
- The tests name the props that loop (banners, fire, the plasma, the gas lamp, the helm) and require that no other prop
  loops. They cap every decoration sheet at the same pixels, require a slow loop (110 ms a frame or more, a cycle of
  1.5 s or less) and require that a non-banner loop holds less than the body (the moving part only). The old exemption
  for the gas lamp's flicker is gone.
- `deco_module(occlude=True)` renders the body as a holdout in the loop frames (`render_world`'s existing holdout
  hook), so a moving part behind or inside the body is cut where the body stands in front of it.

**The props.** Only two of the static props have fiction that moves:

- **Gas Lamp:** the light breathes. The glass is a shade warmer or paler and the mantle a little larger or smaller,
  170 ms a frame.
- **Knight Helm:** the plume stirs in the breeze, the long feathers most, 190 ms a frame.

The statues, the cup, the trophies, the tusks, the rack and the potted plants stand still: none of them would move.
The ferns and olive tree already sway in code.

**Checks:** `look_world` green at 1x and HD (helm 1x 0.90 of its pixels, HD 1.38 under the new cap; the lamp 1.00);
the thumbnail atlas rebuilt, 90,870 B of 92,160 (+626 B; a rebuild from the shipped inputs reproduces the shipped
file byte for byte, so only the two cells changed); `worldHdSheets.gen.ts` regenerated.

**At game scale** (`S/wf/deco/game.png`, the 1x sheets at DPR 2 beside the Knight Statue and the Iron Brazier): the
plume's sway reads; the lamp's breathing is very subtle on the phone. I tried a thinner own line for the plume, so its
outline would not run over the crown's socket; it cost 2.4 points of visible team and failed the check, so the plume
keeps the body's line (a 1-2 px overlap at the crown at 1x).

| Item | Before | After | What holds it back |
|---|---|---|---|
| Knight Helm | 3.42 | 3.6 3.4 3.5 3.2 3.6 3.4 (3.45) | OUT as the decorations' prop line |
| Gas Lamp | 3.37 | 3.4 3.4 3.6 3.2 3.5 3.3 (3.40) | the breathing is subtle; OUT |

The battle capture page cannot equip decorations, so these were judged on game-scale sheet boards, not in a battle.

## The AI-tells pass (ai-tells.md Part 8)

Rules 1-6 asked per item. Every changed item answers yes:

- **Rule 1, specific:** each change serves the item's own fiction, such as the keg's lid, the Bunker's gun bay, a
  quoined lit corner on a clock tower and debris made of the base's own materials.
- **Rule 2, seen in its set:** forts and plain bases were captured in battle beside their neighbours. The skin, the
  kits and the decorations were seen on game-scale boards beside their neighbours, because the capture page cannot
  show them in a battle.
- **Rule 3, no residue:** no placeholder, no stand-in sprite and no generator residue was added.
- **Rule 4, one measured look:** the existing outline, light and palette rules are kept, and `look_world` passes on
  every item.
- **Rule 5, detail with a purpose:** each addition is a value step at a focal point, not texture.
- **Rule 6, things work:** the kegs have lids and the gun bay has a barrel in its opening. Loops move only what would
  move, and the plume stays on its socket.

No "no" answers. Rules 7-12 do not apply (no UI, copy, design or audio changes).

## The verdict

Before is the latest score of each item (REVIEW jobs 2-5, WORLD-D job 4's trap re-scores); after is mine.

| Wave | Items | Before | After | Meets 3.5? |
|---|---|---|---|---|
| A, part 2 (Stone, Bronze) | 35 | 3.440 | 3.442 | no |
| B (Medieval, Gunpowder) | 32 | 3.451 | 3.459 | no |
| C (Industrial, Modern) | 37 | 3.439 | 3.443 | no |

- **Wave A (3.44):** held back by its 22 decorations (3.40 -> 3.40). A static prop scores MOT 2.9-3.2 and OUT 3.2 with
  the thin prop line. The idle loop is honest only where something moves, which is two props. The rest of the gap is
  OUT and MOT on still objects, so it is a rubric question more than an art one: a statue is right to stand still.
- **Wave B (3.46):** held back by its 12 forts (about 3.34) and above all by the four traps (3.18-3.27). At 1x their
  signs are 2-5 device pixels on a phone, and their MOT is the shipped stage set. To lift them, change how big the
  forts are on the lane or give the traps a sprung or hit motion at runtime. More finish in the sheets will not do it.
- **Wave C (3.44):** held back by its five scenes (3.37-3.40, WORLD-D's work now) and its forts and traps (3.22-3.48).
  The bases are at 3.50-3.55 and the turrets at 3.45-3.58.
- **The HD tier** adds about 0.05-0.09 to the bases and starters on dense screens (REVIEW's HD job). It is not counted
  above, because the gate is scored on the 1x look.
- **What this wave could and could not do:** each item moved by 0.02-0.07, which is about the size of a value step at
  1x. Three waves of about 35 items each need 1.5-2.3 item-points more to reach 3.5. That cannot come from finish
  changes on single items. It needs one of the structural levers above (the forts' size on the lane, runtime motion
  for traps and props, the scenes) or a rubric decision about MOT on still props.

## Assumptions and notes for the orchestrator

- **`thumbs.webp` of the base skins** (`public/art/bases/skins/thumbs.webp`, 66,506 B) was rebuilt by `base_thumbs.py`
  after items 2-3. It reads the scenes' thumbnails, which WORLD-D is changing, so rebuild it after merging WORLD-D
  (`base_thumbs.py`, no Blender needed).
- **Shared tool changes:** `ageborn_art/look.py` (one line, the `LOOK_PACKER` hook: a no-op unless a module sets it)
  and `world/look_world.py` (the decorations' loop contract). Both are part of the brief's items 4 and 7.
- **The decorations' thumbnail atlas** has 1,290 B of headroom left under its 90 KB budget.
- **CI's e2e job** fails on this PR with the Battle HUD's ui-plan 4.7 budget specs. It fails the same way on the base
  commit a0c3cf1, so this branch did not cause it (PR comment 7970971861).
- **Wolf Pits, Bear Snares and Fougasse** were left as WORLD-D's job 4 made them (see item 1).
- **Dev servers** for the captures ran on ports 8181 (this branch) and 8182 (a0c3cf1); both are stopped.
- Scratch tools (not committed): `S/wf/tools/board.py` (game-scale sheet boards), `S/wf/tools/deco_board.py` (a
  decoration's body with each loop frame), `S/wf/kits/snap.py` (the kits' module configs as JSON, for the
  byte-for-byte proof).
