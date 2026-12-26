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
it needs the Blender venv (`.venv-blender`, bpy 5.0.1, which this container lacks); the files are not CONTENT-3's.

## Recipe (checked by REVIEW-D3S on a combined tree, round 1)

1. `UPDATE_POSE_DROPS=1 npx vitest run tests/integrity/poseDrops.test.ts` (20 rows)
2. `.venv-blender/bin/python art/blender/split_pose_sheets.py modern/ghillie_sniper modern/sandbag_carrier modern/tankette modern/tankette@tin_tankette`
   (16 `.sig.x` files become `.sig3.x`, the 1x and hd sheets with their images; 24 files written or removed)
3. `node art/blender/gen_unit_manifest.mjs`
4. `UPDATE_SHEET_PIXELS=1 npx vitest run src/visuals/test/unitSheetPixels.test.ts`

After that, poseDrops, poseClips, unitSheetPixels and the integrity and visuals suites pass.

## Asked

The orchestrator runs the recipe and commits it together with C3a's merge (round 1 feedback). Nothing in the content
needs to change for it.

**For MOTION-LIB:** the Tankette and the Sandbag Carrier are its starter and Common. From C3a on, its next render of
them must file their drop-only poses (`charge`, `shield_lock`) as `.sig3.x`, not `.sig.x`.
