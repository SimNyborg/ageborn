# Request: re-file Modern's drop-only poses as drop 3's (from CONTENT-3, C3a)

**To:** the art track that owns `art/blender/pose_drops.gen.json` and the installed sheets in `public/art/units`
(ART-2's pose split). **From:** CONTENT-3, branch `d3-content`. **Blocks:** the merge of C3a (the full suite is red
without it).

## Why

C3a gives every Modern card a signature on `contentFor({ signatures: 3 })`. `tests/integrity/poseDrops.test.ts` derives
the pose table from the drops, so Modern's 20 units now belong to drop 3, and the table and four Modern pose sheets
(eight files) no longer follow the content:

- `art/blender/pose_drops.gen.json`: 20 new entries (`assault_gun` ... `trench_raider`: 3). Regenerate with
  `UPDATE_POSE_DROPS=1 npx vitest run tests/integrity/poseDrops.test.ts` (checked: it adds exactly those 20 lines).
- The sheets that hold a pose under `.sig.x` and must move to `.sig3.x` (with `meta.ageborn.poseSheet` `sig3` and
  `drop` 3), measured on `d3-content` 209c5c14:
  - `modern/ghillie_sniper.sig.x.json` and `.hd.json` (`aim`)
  - `modern/sandbag_carrier.sig.x.json` and `.hd.json` (`shield_lock`)
  - `modern/tankette.sig.x.json` and `.hd.json` (`charge`)
  - `modern/tankette@tin_tankette.sig.x.json` and `.hd.json` (`charge`)

`art/blender/split_pose_sheets.py` files them without a render, but it imports `bpy` through `ageborn_art.pipeline`, so
it needs the Blender venv; this container has none, and the files are not CONTENT-3's.

## Asked

Regenerate the table, run the split tool and the generators it names, and merge that beside C3a (or tell the lead
which commit to merge it with). Nothing in the content needs to change for it.
