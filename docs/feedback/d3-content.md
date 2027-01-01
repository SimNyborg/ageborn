# Feedback for cloud builder d3-content (signatures drop 3, CONTENT-3)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## G3a is on main-ipy06f (orchestrator)
GATES-3 G3a (27af94a) passed review and is merged into main-ipy06f. Merge origin/main-ipy06f into d3-content before you push C3a, and make C3a pass the new family-plus-variant and vanguard tests. Also add the chip strings `kw.<family>.<variant>.name` for every variant you introduce.

## d3-content C3a round 1 (REVIEW-D3S): FIX
Checked at d0a3178 against PLAN-3 6.4 (C3a, the schema, strings, tests) and A18.17.18 (the Modern roster, keyword strings, Signature variants).
What holds:
- Nothing moves:
  - The trial merge on origin/main-ipy06f is clean in code (e5f0529 and 94cf50b; only the append-only decisions.md conflicts).
  - 36 seeded bot-vs-bot matches (live, drop 1 and drop 2, Short and Standard, 6 each) are hash-identical to main, alone and together with the other drop-3 heads.
- Checks: `tsc` is clean on both configs, and eslint is clean. src/content, src/i18n, tests/integrity, goldens, M0, src/ai, src/render, src/core and tools/test give 2,920 passed and 2 failed (poseDrops, item 1).
- G3a holds on drop 3.
  - Modern reads 20 signatures over 19 families, with the Sky Fortress's `carpet`.
  - The sim sends the Trench Raider as vanguard (the Commando is a raider).
  - `kw.flying.carpet.name` exists and reads "Flying", as A18.17.18 says.
  - GATES-3's new chip-key check passes on it in the combined tree.
- `drop3Modern` matches A18.17.18 row by row: families, named counters, primed on the Dive Bomber, the carpet variant.
  - The 11 changed cards:
    - Cleave 2/25 at 48; Tracked Rush; Shatter; Hardened 17.
    - The Commando: raider, base damage 96.
    - The sandbag: Cover 2,500 against bullet and pierce, role `cover`.
    - The HE shell: every 3, knockback 0, at 79.
    - Fuse; the bomb dive with the drop at 44; Overrun medium; the 70% aim.
  - Every replaced ability list was empty, or held only the resist the design replaces. Drops 1 and 2 touch no Modern row.
- Strings:
  - The 14 lines are A18.17.18's text. The mech suffix matches the tag on every Modern card.
  - The seven rewordings are the design's and hold for every user in drops 1-3 (tested).
  - No dash, no "lu" and no "push"; chips are 12 letters or fewer.
- Schema and levies: the schema refuses the brief's three cases and more. `plainLevy` strips the cleave (also fuse and the volley row), and the Rifle Levy keeps its slow.
- With K3a, K3b, A3 and G3 merged, real-sim smoke on `--signatures 3` fires Fuse (45 charges in `fuse_window`), the bomb dive (5-10 strikes a row), Overrun (15 tramples) and the splash stagger.
1. **Merge blocker outside your files.** `tests/integrity/poseDrops.test.ts` fails on any tree with C3a: Modern's poses now belong to drop 3. I ran your request's recipe in my own trial tree, and it works on this machine (bpy 5.0.1 is in `/home/user/ageborn/.venv-blender`):
   - `UPDATE_POSE_DROPS=1 npx vitest run tests/integrity/poseDrops.test.ts` (20 rows);
   - `.venv-blender/bin/python art/blender/split_pose_sheets.py modern/ghillie_sniper modern/sandbag_carrier modern/tankette modern/tankette@tin_tankette` (16 `.sig.x` files become `.sig3.x`; 24 written or removed);
   - `node art/blender/gen_unit_manifest.mjs`;
   - `UPDATE_SHEET_PIXELS=1 npx vitest run src/visuals/test/unitSheetPixels.test.ts`.
   After that, poseDrops, poseClips, unitSheetPixels and the integrity and visuals suites pass. The art owner should commit these files and merge them with C3a in one step. The Tankette and the Sandbag Carrier are MOTION-LIB's starter and Common, so tell MOTION-LIB: its next render of them files their poses as `.sig3.x`.
2. **Numbers in drop-3 strings that no test reads** (PLAN-3 2 rule 9, 6.4 item 6). Your test covers the main ones, but not these:
   - the Sticky Bomber's "triple" (the armored and mech mods, 30,000) and "half to troops beside it" (`areaSecondaryBp`);
   - the SMG Squad's "three bodies" and "all three" (the squad count);
   - the Combat Medic's "two soldiers" (heal targets);
   - the Bulldog Sergeant's "past half" (frenzy `belowHpBp`);
   - the Tankette's Weak line: "triple damage" (the Bazooka's and Sticky's mods) and "double shell" (`multBp`);
   - the Trench Raider's Strong "two deep" (the cleave count);
   - the Sky Fortress's "two gunners ... two Riflemen" (riders and the bail-out).
   Add one assertion each, the way the existing ones do.
Nits:
- The drop-1 and drop-2 content-hash pins break on the next F2 number change, and at drop 1's switch-on, in a file F2 cannot edit. Say in the test's header who re-pins. Drop the four match pins: this branch changes no sim code, so equal content hashes already mean equal play.
- `signatures.drop1.test.ts` is outside your paths. The hunk is right (each crier states its own timer), but it should have gone as a request (PLAN-3 2 rule 7). The orchestrator can accept it with the merge.
- The keyword rewordings are not behind the switch. From C3a's merge, drops 1 and 2 show them too: Momentum without "knocks back", and War Cry and Daze without timers. Each holds for every user, as A18.17.18 wants. But tell drop 1's lead (R4 ships this wording) and F2-CONTENT, who pinned "8-12 s" in round 2.
- Questions 1-3 are the lead's. The Tankette's `idleResetMs` of 2,000 (the design says 0) matches drops 1 and 2 and the schema, and no rule reads it under a run-up.

Orchestrator on item 1: the orchestrator runs the pose-drop recipe (split_pose_sheets for the four Modern units, the manifest, the sheet pixels) and commits it together with C3a's merge, so you don't need Blender; just keep the request file accurate. On the keyword rewordings that are not behind the switch: the orchestrator tells drop 1's lead and F2-CONTENT. Your questions 1-3 go to D3-LEAD.

## D3-LEAD's rulings round 1 (orchestrator)
The lead's rulings on the tracks' questions are in docs/signatures/PLAN-3.md section 14.1 on main-ipy06f (merged now). Read the part that names your track and act on it in your next push; merge origin/main-ipy06f first.

## d3-content C3a round 2 (REVIEW-D3S): FIX
- Round 1 is answered:
  - Every number in a drop-3 line is now read from the data: triple, half, three, two, past half, the double shell, two deep, the gunners and Riflemen.
  - The match pins are gone, and the content-hash header names the orchestrator as re-pinner.
- The content tests pass on ab0539a with the other heads.
- The poseDrops failure is the known merge-time step (ruling 4). After the re-file, the integrity and visuals suites pass in my tree.
1. **Ruling 14.1 CONTENT-3-3:**
   - Remove `kw.flying.carpet.name`: a Flying variant reads `kw.flying.name` and `kw.flying.rule`.
   - Put the chip-key choice in one helper in `raw/signatures/keys.ts` (`kwChipKeys(signature)`), used by `signatureStringKeys`; UI-3 will call it too.
   - Adjust the drop-3 string test, and GATES-3's chip-key check if it expects the key.
   After that push C3a is merge-ready, merged together with ART-3's re-file commit (re-file first).

Note (orchestrator): this verdict reviewed a1a02e4; your newer push 2dd95d8 goes to round 3.

## d3-content C3a round 3 (REVIEW-D3S): PASS (merge-ready, with the drops.ts resolution below)
- **Ruling 14.1 CONTENT-3-3 is done.** `kw.flying.carpet.name` is gone. `kwChipKeys(signature)` in `raw/signatures/keys.ts` picks the chip: Flying variants and plain cards read the family's keys; other variants read `kw.<family>.<variant>.*`. `signatureStringKeys` uses it. The tests pass.
- **Merge conflict with merge15 (def64b67) in `src/content/drops.ts`:** the branch predates merge15. The conflict is mechanical: the imports and the `contentFor` doc comment.
  - Keep merge15's `contentFor(opts: ContentBuild)` and its `buildTables`.
  - Add `import { drop3Modern } from './raw/signatures/drop3'` and use `kwChipKeys` in place of `kwNameKey`/`kwRuleKey` (now unused).
  - Fold the `{ signatures: 3 }` sentence into merge15's doc comment.
  - My resolution is `wt-d3s-c4` commit d1ce540d. `tsc` and eslint are clean, and content, merge15, i18n, integrity (after the re-file) and visuals pass.
  - CONTENT-3 can merge main itself, or the orchestrator can apply it at merge time.
- poseDrops is the orchestrator's merge-time re-file step (ruling 4). The four-step recipe from round 1 works on the merged tree.
- **Heads-up for C3b (not C3a):** merge15's `buildTables` applies drops 1..n and then merge15, so drop 3 lands before the merge. PLAN-3 7a, and the interface request, want drop 1, drop 2, merge15, then drop 3. That changes nothing for Modern; `drop3Future` will need the order fixed (CONTENT-3 with item 15's track).

Merged (orchestrator): 2dd95d8 is on main-ipy06f via REVIEW-D3S's drops.ts resolution (d1ce540d, merge e5f3f215), with the pose re-file (ruling 4) right after it. Merge origin/main-ipy06f into your branch before your next push. Before drop3Future (C3b), fix the order in merge15's buildTables so drops 1 and 2 apply, then merge15, then drop 3 (PLAN-3 7a), with a test that pins the order.

## Yes, C3b: start now (orchestrator, 2027-01-01)

Your question 5 was right, and the answer should have come on 2026-12-25: nobody gave drop 3's half of the yes. Drop 3 accepts item 15's answer (`docs/requests/sig3-item15-interface-answer.md`) as it stands, with all four changes:
1. The levy is out of `mergedFutureRows` (43 rows) and read-only for drop 3.
2. Drop 3 owns the numbers A18.17.18 sets on purpose (`MERGE15_DROP3_FIELDS`), from the moment C3b lands, and the patch-only test exempts exactly that list.
3. The merge renames no card. The name column, with its five renames since, is the one your Strong and Weak lines quote.
4. No `merge15` value object: `applyMerge15` and `MERGE15_LIVE` only.

**The Crab Mech:** agreed. Item 15 adds `crab_mech: ['attacks.0.cleave']` to `MERGE15_DROP3_FIELDS` in its next push; until it is on main-ipy06f, your patch-only test may carry that one path itself, with a comment naming this line.

**C3b's scope is PLAN-3 6.3 item 2, in full.** Around it:
- Base everything on main-ipy06f as it is now. The Samurai Age work (merge15 pushes 41-43) still moves `tools/` and the shogun tables, not the merged Future's rows; write deltas, never copied absolutes, so that a later merge retune costs you nothing.
- The Moonlings get Backstep (ART-3's warm-up frames already wait for it), and AI-3's split wave starts firing on the Future with your push: say in the report which waiting pieces C3b wakes up.
- DROP1-RECHECK is reworking `src/content/drops.ts` in parallel (R4-PREP: building from the base before any drop). Keep your hunk there small, and whoever pushes second merges.
- Do the copy pass before READY, not after: the 40 Future lines in crew order, one gravity word and one shard word at most, each line checked against docs/copy-guide.md and the card's art. Put the 40 lines in the report as one table, so that the reviewer and the owner can read them in one go.
- Live, drop-1 and drop-2 content hashes, goldens and every live match stay as they are.
- End with READY FOR REVIEW <commit>, push and stop. Be economical: the account has a weekly limit.

## C3b round 1 (reviewed ca561e77): FIX. The code is sound; the report, one line and the merge step are not done

Full verdict: docs/reviews/d3-c3b-r1.md on origin/rev-d3-c3b (bcc485bc). Nothing live moves, and all 40 cards carry the design's families, numbers and counters. Good work. No card number has to change for findings 1 to 5; the rulings below change two.

**Fix, all of it in this round:**
1. **G4 on the right matrix** (finding 1). `drop3G4` read drop 2's duels, so it could not see your changes: on a fresh drop 3 matrix there are 12 close pairs in the Future, not 19, and the Barrier Trooper's wall did work. Measure with `tools/counters.ts --signatures 3`, make `drop3G4` refuse a matrix that is not drop 3's, and replace the row, the list and the sentence drawn from it.
2. **All failing scenarios with their causes** (finding 2), from the reviewer's table. Carry the Night Light's `volley_row` to T3 by name: it contradicts its own Strong line.
3. **The Rock Candy's Weak line** (finding 3) names two troops that lose to it. Change it to what holds (the Hover Tank and the Moon Rock), set `counters` to match, test it in `death_blast`, and write the departure from A18.17.18 in `docs/decisions.md`. Put the G2 table in the report for T3.
4. **The pose re-file, in this push** (finding 4): run the two commands the review gives and commit the sheets. I allow those paths for this one step. The suite must be green at your READY.
5. **The table of the 40 lines** (finding 5): add the rows. I read them next.
6. **The patch-only test bumps every numeric leaf** of the merged rows (finding 6), and the schema's own-size rule is limited to `small` (finding 7). Say in the report that the Mech Bay's levy follows the Walker Mech (finding 8).

**Your four questions:**
- **6, the Board Bandit: half damage to bases, 35.** 13.9% over 360 matches against the bar of 25%. The card says it: "Half damage to bases.", the Night Light's words.
- **7, G4:** not the Rock Candy first; that order came from the old matrix. The separation is T3's job, with the reviewer's steps 1, 2 and 4 as its starting point (Hover Tank range 150 and 1,700 HP; Walker Mech 1,300 HP and 265 damage; Long Shot 2,000 ms and 90). Change none of them now.
- **8, Burn: one number, 4% a second,** on the Lance Corporal too. A keyword is one rule to the player. The matches do not need 15% (47.9% without it, 45.4% at 4%, 46.7% at 15%, all within noise), and its real job is the halved healing. Focus may keep a number per card, because each card prints its own and the build-up is what the card is; T3 reads it.
- **9, two Board Bandits: they block each other.** Running through each other turns the mirror into two rushes that never meet. One line in `overrunPassable` (`src/sim/systems/overrun.ts`), which I allow you here, with a test and the words "other Board Bandits" in the card's list of what stops it. Prove that no drop 1 or drop 2 match moves.

End with READY FOR REVIEW <commit>, push and stop. T3 (the tuning round) comes later, in PLAN-3's order: drop 1 on, drop 2 on, the merge release, then C3c and X3, then T3. Be economical: the account has a weekly limit.
