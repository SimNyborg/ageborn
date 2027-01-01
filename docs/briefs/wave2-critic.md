Completeness and conflict check of the 10 packages (read-only, against origin/main-ipy06f)

## Starting point
- **The base moved.** origin/main-ipy06f is at b3e43dd0, two docs-only commits past 7e9d507a:
  - 97874915: merge15 push 40 got FIX, so push 41 (copy only) is next.
  - b3e43dd0: short-phones round 2 got FIX.
- **MINT-ART round 3 got FIX** too (origin/rev-mint-art 8c544d82).
- **No rev-r7-* branch is pushed yet.**

**What the running branches actually touch** (diff against the merge base):
- **merge15** (b5ba827a), 6 files:
  - docs/decisions.md, docs/design-history/item15-samurai-age.md, docs/reports/cloud-merge15.md
  - src/content/raw/shogun/table.ts, src/content/test/shogun.test.ts, src/i18n/content.en.json
  - Its A2.7 list (tail of docs/feedback/merge15.md) adds the matrix regeneration, lane rows, G7 diagnostics, G2/G3 and cut-bait rows: tools/signatures/**, the counters files and src/content/raw/shogun/**.
  - It also edited tools/sim-cli.ts in push 38 (f4169f26).
- **mint-art** (3f8d3d61), 72 files:
  - art/blender/world/mints.py
  - public/art/forts/<age>/{coin_press, gold_sluice, penny_forge, assay_house, stamp_mill, bank_vault, gold_printer, ore_crane}.*
  - public/art/previews/portraits*.webp
  - src/visuals/{forts.ts, provider.ts, portraitPreviews.gen.ts, fortViews/mintFortView.ts, test/mint.test.ts, test/mintSheets.test.ts}
  - docs/requests/mint-art-provider.md
- **short-phones**:
  - collection.css, customize/{CustomizeScreen.tsx, customize.css}, warplan/{WarPlanScreen.tsx, warplan.css}, tests/e2e/short-phones.spec.ts.
  - Since the round 2 ruling it also owns **tests/e2e/ui-budget.spec.ts** (docs/feedback/short-phones.md, round 2). Other packages may run that spec but not edit it.

**A rule for every package: never name a branch `claude/*`.** .github/workflows/pages.yml:3-5 deploys a push to `claude/**` as the live site. The planned branch names are fine.

## Conflicts between packages
1. **hud.css.** Package 5 owns src/ui/hud/hud.css. Package 6's minimap chevron and Hold-pill fade need the `.hud-mm-*` and `.hud-flag-*` rules, which live in hud.css (34 matches; HoldFlag.tsx:131-201). Fix: package 6 puts its rules in a new src/ui/hud/tells.css (or in fort.css, which it owns) and never edits hud.css.
2. **Package 6 needs a model path nobody owns.** HudModel is built in src/render/hudModel.ts and typed in src/contracts/hud.ts. Package 5 may not touch hudModel.ts. The Tunnel-warning and formation booleans (docs/requests/drop2fix-hud-tells.md 1-3) need both files. Give src/render/hudModel.ts, src/render/test/hudModel.test.ts and src/contracts/hud.ts to package 6.
3. **hud.en.json.** HUD strings live in src/i18n/hud.en.json (for example `hud.flag.*`), and neither 5 nor 6 lists it. Give it to package 6; package 5 files a request if it needs a string.
4. **eventMapper.ts.** Package 7's rank-up effect would naturally use the `turretRanked` case in src/render/eventMapper.ts:1437-1439 ("no event cue yet"), which is package 6's file. Fix: package 7 draws the rank-up from state in CouncilMarksSync (already state-driven; battleView.ts:3350 and :4359) and files a request for the event cue and sound.
5. **Contracts nobody owns:**
   - Package 1's rating needs src/contracts/save.ts (SaveDoc at :307, `mmr` at :374, settings.showRatings), src/contracts/meta.ts (RewardStep, `kind: 'rank'` at :108) and src/contracts/sim.ts (OnlinePlayer is at :48, not in meta).
   - Package 2 needs src/ui/router.ts (ResultInfo at :67) to carry the story to the Result.
   - Add these, optional fields only.
6. **src/dev/screens/page.tsx** is unowned. Package 1 needs a `&rating=1` preview there, as RANKS_PREVIEW does at :52-74. Give it to package 1; package 2 verifies through the real-game URL instead.
7. **tools/sim-cli.ts.** Package 10 owns it, but merge15 edited it in push 38 and its G7 rows may need it again. Package 10 adds one flag only and rebases. Packages 4, 8, 9 and addition A must not edit it; new tools go in their own files.
8. **The frame switch has no seam.** layout.ts and camera.ts are reached only through battleView.ts (:49, :71) and camera.ts:31 `screenLayout`. Package 5's `?dev=1&frame=2` needs a seam of its own: a new src/render/frameSwitch.ts that reads the page query as src/visuals/levelMarks/switch.ts does. Otherwise it needs a battleView option, which is package 6's file.
9. **shellLayout lives in shared, live code.** It is at src/render/depth.ts:157, and depth.ts is live: `depthZ` is imported by battleView.ts:54 and `depthRows` is exported from index.ts:9. Package 6 fixes the testudo in signatureFeel.ts's sticky rows (:985). If depth.ts must change, it proves `depthZ` and `depthRows` unchanged.
10. **Shared fixtures.** src/ui/hud/test/fixtures is shared by packages 5 and 6: add new files only.

## Keep, with corrections

### 1. level-step-rating: keep, but as two branches
- **Unblocked.**
  - The level step's call sites waited only for item 61's wrap-up (docs/feedback/depth-b.md, ruling of 2026-12-28), which merged as 9fc91dfc.
  - The rating's go is a pass of criterion 3 with the level step (item58-strategic-depth.md:308 and :470), after the owner's yes to question 3. depth-b measured 12 of 12 (cloud-depth-b.md:77).
- **Split it.**
  - `level-step` (8a, 4-6 h) merges first.
  - `rating` (8b) follows on top of it.
  - 8b is probably larger than 16-22 h: item9-item1 7.2 puts the rating's META and UI work at several agent-days.
- **Add to owned:**
  - src/contracts/{save, meta, sim}.ts and src/contracts/fakes/saveStore.ts (optional fields)
  - src/content/{types, schema}.ts (LadderRules at types.ts:318)
  - a new src/ui/screens/model/rating.ts (screens may not import meta; A.3)
  - src/dev/screens/page.tsx
  - optionally the retired keys in docs/requests/p4-campaign-retired-keys.md, since package 1 owns ui.en.json
- **8b keeps `mmr` as the source of truth.**
  - `rating` stays optional, filled behind `levelFair`.
  - The `mmr` readers in meta/{warChest, daily}.ts and tools/economy.ts (6.7), and section 6 of the request (src/ui/screens/model/progress.ts), stay untouched until switch-on. Otherwise 8b needs files nobody gave it.
  - Add a test that `ladder.rating.levelFair` on requires DEPTH_B_LIVE on.
- **A2.7 caveat.** Every phase B number was measured on SIM 10.0.0, before A2.7: the anchors and levelPoints in src/content/levelStep.ts, and SK10. Criterion 3 is a model run over those anchors, so re-running it alone proves nothing new. Take a refit on SIM 10.1.0 first (addition A).
- **Record it in decisions.md:** criterion 2 (60-140 points per tier) still fails above tier V (V-VI 23, VI-VII 28, VIII-IX 26, IX-X 3; cloud-depth-b.md round 4). Item 58 makes criterion 3 the gate instead.
- **The content-hash watch is safe.** `arenas` and `ladder` are outside hashedSlice (src/content/compile.ts:147-160).

### 2. match-story-card: keep
- **Unblocked.** Part b waited for item 61's wrap-up (docs/feedback/match-story.md), which is merged.
- **Add to owned:** src/ui/router.ts (an optional `story` field on ResultInfo only).
- **ui-budget.spec.ts is short-phones' file now:** run it, do not edit it.
- **Rebase risk.** R7's screens review looks at the Result, so its fix round may touch src/ui/screens/result/**.

### 3. switch-ready: keep, with these changes
- **Drop the voice rendering.** docs/feedback/item61-p1.md (round 2) says match 2 reuses the `tutorial.m1.stance` voice files for `tutorial.m2.stance`. The stance-from-match-2 flip also points the ring at the stance control, so build that, parameterised, into "both values pass".
- **Fold in** docs/requests/sig3-sim-a-m0-test.md, a test-only fix in src/sim/test/signatures3.m0.test.ts, next to devClearLane. devClearLane's callers are all dev or preview: src/app/pathsPreview.ts:71, src/dev/** and src/render/test/mint.test.ts.
- **Ranked preview save.** A blank save means the owner's few days of reading the ladder start from zero. Seed the `ranks=1` save once from the preview's own save (ownerPreviewStorage's reseed); counting wins exist since save v17.
- **Add an owner link row** for the pending level-marks decision: `?dev=1&marks=1&game=1`. levelMarksOverride works in production builds (src/visuals/levelMarks/switch.ts:20-23), and no link exists today.
- **Checked and correct:**
  - founder.css:147-151 has no z-index; tests/e2e/founder.spec.ts:124 has the `test.fail`.
  - src/content/test/ranks.test.ts:75 has the filter; the rank copy pass merged in 0b39a200.
  - ranksPreview is at src/content/ranks.ts:25.
  - The new loader must use the literal `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__` guard (devSwitches.ts:11-14).

### 4. drop2-play-review: keep, smaller
- **Art and UI reviews already exist.** docs/signatures/reports/drop2-review-art.md and drop2-review-ui.md are there, and drop2-fix fixed their S2s (docs/feedback/drop2-fix.md, round 2 PASS).
- **4c is the play review only,** plus War Cry, Shield Wall and the Steam Tractor stagger through the 18-cell matrix (cloud-drop2-step4.md:66-68).
- **Effort:** about 8-12 h (the 4b compute shard plus one review).
- Owned paths unchanged.

### 5. battle-frame: keep, start after R7's screens and battle verdicts land
- **Why wait.** Both R7 reviews judge the item 61 P1 HUD (Tray, TopBar, hud.css), so their fix round lands in this package's files.
- **Tray squeeze.** The fix under about 860 px (decisions.md:6646) is live CSS. Put it under the frame switch (a class on the HUD root) or merge it only after R7 ships.
- **Add to owned:** the new src/render/frameSwitch.ts.
- **Drop from owned:** hud.en.json (now package 6's).
- **Links.** The owner-preview link goes through a request to package 3.
- **Checked:** TALLEST_LU is at layout.ts:60 and DESKTOP_VIEW_LU at :50. The Twins' face is `foeSpeaker` in EmoteWheel.tsx:107, which package 5 owns.

### 6. signature-polish: keep
- **Path changes.**
  - No hud.css edits: new tells.css instead.
  - Add src/render/hudModel.ts, src/contracts/hud.ts and src/i18n/hud.en.json.
  - The depth.ts caution from conflict 9 applies.
- **Optional tail.** This is the only package that may edit battleView.ts and signatureFeel.ts, both behind the drop-3 switch:
  - docs/requests/d3-art-aim-deck.md (the deck berths and aim poses)
  - docs/requests/d3-ui-bubble-avoid.md (two read-only getters in battleView.ts)

### 7. paths-art: keep
- **N2 needs no Tray.tsx.** The pips are CardPips (TurretPath.tsx:150) styled in paths.css:60-90.
- **Manifest ids** stay in COUNCIL_MARK_VISUALS (src/visuals/councilMarks.ts; item12 A.6, :749 and :762).
- **Baked parts.** Parts baked to public/art would need src/visuals/provider.ts, which is mint-art's. Stay in code-drawn vector parts, or start baked parts only after mint-art merges.
- **Rank-up** is drawn from state (conflict 4).

### 8. drop1-recheck: keep as written
- It can share the War Path tool and a compute shard with addition A.

### 9. board-l0: keep, with a correction to its risk note
- **Use CI instead of a local install.** ci.yml:48 installs Chromium, WebKit and Firefox and runs on pull_request.
  - Get WebKit and Firefox parity from a draft PR, not a local `playwright install`.
  - Never from a `claude/**` push, which deploys live.
  - The comment at playwright.config.ts:10-13 ("CI installs only Chromium and WebKit") is stale.
- **Keep to its own files.** Leave server/package*.json alone. The sweep and Daily tool are new files, not sim-cli.ts.

### 10. paths-pace: keep, with one step replaced
- **Drop "profile the bots' rank reads".** It is stale: cloud-econ-measure.md §1 found the rank reads are not the cause, and the research index landed (e9f8aeb4).
- **Replace it with a re-measure of item 12 gate 6** on the tip: Full War p95 at or under 850 ms, both bots thinking.
- **Run gate 3 at 1,000 mirrors per arm over 2-3 seeds, with intervals.** §3 says the median's interval (-12 to +76 s) was wider than the ±30 s band.
- **sim-cli.ts:** additive flag only (conflict 7).

## Dropped parts
- Package 3's voice render (superseded by the item61-p1 round 2 note).
- Package 4's art and UI reviews (already done).
- Package 10's profiling of the rank reads (stale).

## Corrections to the rulings
- **Save versions.** Registered: v1-v18 (src/save/migrations/index.ts:39; SAVE_VERSION 18 in src/meta/rules.ts:9). Prepared:

  | Step | Planned version | Where |
  |---|---|---|
  | Founder | 19 | src/save/migrations/founder.ts:27 |
  | merge15 | 19 | src/save/merge15/step.ts:33 |
  | Samurai Age (shogun) | merge15 + 1 | src/save/shogun/step.ts:32 |
  | Conquest fold | 19 | src/save/conquestFold/step.ts:24 |

  - **The Conquest fold needs no version.** It shipped live in R4 in meta, with no save step: CONQUEST_FOLD_LIVE = true at src/content/conquestFold.ts:25, and settleFoldAtTick in src/meta/conquest.ts. Its step is used only by its own test. Retire it instead of numbering it.
  - **The Mint needs no version unless its switch-on decides to grant cards** (cloud-mint-42.md:169).
  - So the order to rule is: founder, merge15, shogun (fixed at merge15 + 1), rating.
- **Golden numbering.** Confirmed: a2-7 took 19-reach-retarget.json. PLAN-2.md step 6 (M19) and the Mint's 19-mints both still plan a 19.
- **Rejected list.** "Item 57 motion nits ... after R7 and mint-art": mint-art touches no unit sheets. Only R7's merge timing applies, so the work can be built now (addition B).

## Additions

### A. Phase B numbers on the A2.7 tree
- **Branch:** `depth-b-recheck`. Items 58 (phase B) and 1.
- **Goal:** re-measure every phase B number on SIM 10.1.0, so package 1's criterion 3 and the DEPTH_B_LIVE switch-on use post-A2.7 numbers:
  - SK10 at +3%, Short and Standard, 800 a cell, seed 58001;
  - the rating refit, `rating --mode full --ai-rules depth-b,floor-home,floor-counter --patch tools/patches/item58-change5.json` (7,600 matches);
  - criterion 3 on the refit;
  - the War Path intro row S1-1 and role bands W (cloud-depth-b.md:138 and :350);
  - the Ladder bots' think time.
  - Report which values in src/content/levelStep.ts fall outside their intervals.
- **Owns:** docs/reports/cloud-depth-b-recheck.md, new tools/patches/depth-b-recheck-*.json, run outputs.
- **Must not touch:** src/** (package 1 applies any data change), tools/sim-cli.ts, tools/rating.ts.
- **Inputs:** cloud-depth-b.md round 4 (:24-80, :297-346), docs/feedback/depth-b.md (O1, O2, R5), item58-strategic-depth.md change 3 step 6 and change 5.
- **How to verify:** tables with seeds and 95% intervals, compared row by row with round 4, and whether +3% still lands in 66-74% at L5 +1.
- **Switch:** none.
- **Effort:** 6-10 agent-hours, mostly compute (can share a shard with package 8).

### B. Motion nits, built now and merged after R7
- **Branch:** `motion-nits`. Item 57.
- **Goal:** fix REV-MOTION's open nits:
  - fallFromStep for the Drum Shaman, Drummer Boy and Aulos Piper (docs/feedback/motion-lib.md push 21 nit 3). Set it as clip meta in the unit files, never in timing_tables.json (the last critic: moves.py:483-492).
  - The Combat Medic's helmet tip.
  - The Herald's clipped die_05 horn bell.
  - The Bulldozer-killed-by-infantry scenario, and a per-troop scenario (motion-b45 push B nits).
  - Then restamp those units' level marks; the staleness guard hashes `<slug>.sig*.x.json`.
- **Owns:**
  - art/blender/units/{drum_shaman, drummer_boy, aulos_piper, combat_medic, herald}.py and their public/art/units sheets
  - src/visuals/{unitSheets.gen.ts, unitSheetPixels.gen.ts}
  - tools/art/scenarios/{motion-lib, motion-b45}.json
- **Must not touch:** the shared motion library (opt-in only), forts and Mints, src/render.
- **How to verify:**
  - art/blender/check_timing.mjs: timing unchanged.
  - Game-scale strips, base against head, at 844x390 and 1280x720.
  - The marks are fresh.
  - vitest src/visuals, src/render and tests/integrity.
- **Switch:** none. It changes live art, so it merges only after R7 ships.
- **Effort:** 4-8 agent-hours.

### C. R6 review leftovers, built now and merged after R7
- **Branch:** `r6-leftovers`.
- **Goal:** none of these has a fix commit in src/capsule, src/ui/history.ts or CollectionScreen.tsx since R6. Verify each is still open, then fix:
  - Back from a card opened in the capsule summary lands on the Result (r6-flows #5; src/capsule/summary.tsx and src/ui/history.ts).
  - The summary's quote tiles break words (r6-screens #8).
  - Esc on an open tooltip also leaves the tab (r6-screens #7).
  - The Album forgets its place after Card detail (r6-battle #1; CollectionScreen.tsx:177) — after short-phones merges.
  - The Customize group tab's New dot is cut at the top (r6-flows #3; customize.css) — after short-phones merges.
- **Owns:**
  - src/capsule/summary.tsx and its CSS
  - src/ui/history.ts
  - the tooltip and toast Esc handling
  - collection/customize only after short-phones merges
- **Must not touch:** src/ui/router.ts (package 2), Profile/Home (package 1), tests/e2e/ui-budget.spec.ts.
- **How to verify:** Playwright at 844x390 and 1280x720, the flows and overlap specs.
- **Switch:** none (live UI).
- **Effort:** 4-6 agent-hours.
