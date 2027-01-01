Wave plan: 10 packages that can start now
Checked read-only against origin/main-ipy06f at 7e9d507a (fetched 2026-12-28). Nothing was edited.

## Rules for every package

**Do not touch these paths, which running work owns:**
- merge15: `src/content/raw/shogun/**`, `src/content/test/shogun.test.ts`, `src/i18n/content.en.json`, `docs/design-history/item15-samurai-age.md`, `counters.m15.sig2.json`, `counters.shogun.sig2.json`. Its A2.7 list may also touch `src/ai/**`, so treat that as taken too.
- mint-art: `art/blender/world/mints.py`, `src/visuals/{forts.ts,provider.ts,portraitPreviews.gen.ts}`, `src/visuals/fortViews/**`, `src/visuals/test/mint*`.
- short-phones: `src/ui/screens/{collection,customize,warplan}/**`, `tests/e2e/short-phones.spec.ts`.

**Also off limits this wave:**
- `docs/DESIGN.md`, because the R7 reviewers read it.
- `package.json` and the lockfile.
- Every live switch constant and `SIM_VERSION`.
- The live content-hash pins.

**Shared files:**
- `docs/decisions.md`: append-only, one section per package.
- New request files go in `docs/requests/`.
- R7 freeze: nothing reaches a live code path except behind a switch that is off. Each package proves that live play is unchanged.
- If R7's fix round touches a file listed below, R7 wins and the package rebases.

**Checks every package runs:** typecheck, lint and vitest on its paths. UI and visual work also gets Playwright shots at 844x390 and 1280x720, the copy guide and the AI-tells pass (`docs/research/ai-tells.md` Part 8).

## Ranked packages

### 1. Level step call sites, then the visible rating
Branch `level-step-rating`. Items 1 and 58.

- **Goal:** Apply the level step's call sites (8a) so Ladder matchmaking, MMR, VS and Settings use it behind `DEPTH_B_LIVE`. Then build the visible rating (8b) on the same branch behind `ladder.rating.levelFair`, which gives skill a number the player can see.
- **Owns:**
  - `src/meta/{matchmaking,rewards,levelStep,mmr,onlinePlayer}.ts` and a new `src/meta/rating.ts`, with their tests
  - `src/content/{arenas,levelStep}.ts` and the content schema/types for `ladder.rating`
  - `src/ui/screens/{vs,settings,profile,home}/**`, `src/ui/screens/fixtures/matches.ts`, `src/ui/components/ranks/**`
  - `src/save/schema.ts` (one optional field, no version bump), a new `src/save/rating/` step that is prepared but not registered, and `src/save/replaySchema.ts` (one optional field)
  - `src/i18n/ui.en.json` (the only package that edits it this wave)
  - `tools/rating.ts` and `tools/test/depthB.test.ts`
- **Must not touch:**
  - `src/ui/screens/result/**`: the Result's rating row waits for package 2; leave a request.
  - `src/app/metaUi.ts`, `src/app/services.ts`, `src/core/depthB.ts`.
  - Registering any save version.
- **Inputs:**
  - `docs/requests/depth-b-level-step.md` sections 1-5 (section 6 stays on hold)
  - The R5 ruling at the end of `docs/feedback/depth-b.md`
  - `docs/requests/fix55-opponents-vs-fixture-levels.md`
  - Reconcile "Cards Lv +n" with P3a's AI level and arena gap on VS
  - `docs/design-history/item9-item1-ranks-and-rating.md` 6.4, 6.11, Addendum A.2 (line 739) and 7.2
  - `docs/reports/cloud-depth-b.md` (criterion 3)
- **How to verify:**
  - With the switch off, opponents are byte-identical to today (existing goldens plus a new test), and the live content hash is unchanged.
  - With the switch mocked on: the bot stays within ±2 of the arena level and never above `economy.maxLevel`.
  - Re-run ranks P0 criterion 3 after 8a: 12 of 12 at 60±3%.
  - Shots of VS (both cards), Home, Profile and Settings, plus 844x340.
- **Switch:** `DEPTH_B_LIVE` (off) and `ladder.rating.levelFair` (off).
- **Watch:** if adding `ladder.rating` moves the live content hash, stop and ask before re-pinning. `DEPTH_B_LIVE` is a core constant with no URL flag, so propose (do not build) an owner-preview path for it.
- **Effort:** 22-30 agent-hours (8a 4-6, criterion 3 re-run 2-3, 8b 16-22).

### 2. The match story's Result card (part b)
Branch `match-story-card`. Item 58 change 6.

- **Goal:** Build the war-ledger card, about 760x170 on the Result's stats step, replacing rows rather than adding a step. It shows:
  - two lines (army lead and base HP gap) with evolve, Last Stand and Siege markers;
  - the turning point and three numbers;
  - behind a tap, idle gold and what each economy pick returned.

  It must be readable, nicely animated and keep ruling (b): the rope as a measured fact, no blame sentence.
- **Owns:**
  - `src/ui/screens/result/*` root files and a new `src/ui/screens/result/story/`; `victory/` stays unchanged
  - `src/app/ui/ResultScreen.tsx`
  - `src/app/metaUi.ts` (the Result props only)
  - read-side additions to `src/app/matchStory.ts` and `src/content/matchStory.ts`
  - `src/i18n/stakes.en.json`
  - a new `tests/e2e/matchStory.spec.ts`
- **Must not touch:** the sim, contracts, save, `src/app/battle.ts` beyond what part a already does, `ui.en.json`, `src/app/matchStorySwitch.ts`.
- **Inputs:**
  - `docs/design-history/item58-strategic-depth.md` 3.3 change 6 (from about line 310) and SK14
  - `docs/feedback/match-story.md` (ruling (b))
  - `docs/reports/cloud-match-story.md` "Not done"
  - `docs/ui-principles-short.md`, `docs/ui-plan.md`
- **How to verify:**
  - Unit tests for the card model.
  - The e2e spec on `?dev=1&story=1&stakes=1&game=1`, won, lost and drawn.
  - Shots at 844x390, 844x340, 667x375 and 1280x720, plus Reduce motion.
  - overlap and ui-budget e2e specs.
  - With the switch off, the Result is unchanged.
- **Switch:** `MATCH_STORY_RELEASED` (off).
- **Effort:** 10-14 agent-hours.

### 3. Owner-preview paths and one-line flips
Branch `switch-ready`. Items 9, 35, 61 and 58.

- **Goal:** Let the owner play real Ranked with ranks on in the owner preview, which is item 9's only blocker. Make the owner's pending answers one-line flips: stance from match 1 or 2, and the founder welcome's close button.
- **Builds:**
  - A new `src/app/ranksSwitch.ts` plus a ranks loader in the preview loader chain in `src/app/services.ts`, using `ranksPreview()` from `src/content/ranks.ts`. URL `?dev=1&ranks=1&game=1`, with its own save.
  - New link rows in `src/app/ownerPreviewLinks.tsx`: ranked-with-ranks and the match story (`?dev=1&story=1&stakes=1&game=1`).
  - `z-index: 2` on `.fd-card__close` in `src/ui/screens/founder/founder.css`:147, and remove the `test.fail` at `tests/e2e/founder.spec.ts`:124.
  - The seven `STANCE_FROM_MATCH` tests named at `src/tutorial/scripts.ts`:250-262, made to pass for both values without changing the constant.
  - Delete the "Lieutenant" filter at `src/content/test/ranks.test.ts`:75 (`docs/requests/ship-ready-ranks-allowlist.md`).
  - The one-line `devClearLane` in `src/sim/debug.ts` (`docs/requests/sig3-sim-a-devclearlane.md`).
- **Owns:**
  - `src/app/services.ts` (the preview loader chain only), `src/app/ranksSwitch.ts`
  - `src/app/ownerPreviewLinks.tsx`, `src/app/ownerPreviewStrings.ts`, `src/i18n/preview.en.json`, `src/app/test/ownerPreview.test.ts`
  - `src/ui/screens/founder/founder.css`, `tests/e2e/founder.spec.ts`
  - `src/tutorial/test/{scripts,director}.test.ts`, `src/ui/hud/test/stage.test.tsx`, `src/app/test/onboarding.test.ts`
  - `src/content/test/ranks.test.ts`, `src/sim/debug.ts`
- **Must not touch:** `STANCE_FROM_MATCH`, `ranks.enabled`, the founder phase, `src/ui/screens/result/**`, `src/ui/screens/home/**`. If ranks need a screen change, file a request.
- **Inputs:**
  - `docs/reports/cloud-ranks-code.md`:477
  - `docs/feedback/ship-ready.md`
  - `src/app/devSwitches.ts` (the preview rules: constants only, so dev chunks stay out of the live build)
  - `docs/requests/ship-ready-founder-welcome-close.md`, `docs/requests/i61-p1-voice-lines.md`
- **How to verify:**
  - The founder e2e passes on phone.
  - Stance tests pass with the constant mocked to 2.
  - The live build output is unchanged: no ranks chunk in the live bundle (ownerPreview test).
  - Preview shots of a Ranked win and a rank-up at 844x390 and 1280x720.
  - Render `tutorial.m2.stance` only if the local voice tool runs in the session; otherwise list it for the orchestrator.
- **Switches:** none flipped.
- **Effort:** 6-9 agent-hours.

### 4. Drop 2: the War Path check (4b) and the play review (4c)
Branch `drop2-play-review`. Items 51/52.

- **Goal:** Run PLAN-2 step 4b and the three step 4c reviews that waited for A2.7, so drop 2's video and the owner's "ship the formations?" answer can follow.
  - 4b: the W4 and W5 War Path levels at Normal, drop 2 against drop 1, about 20,000 matches, by the ±10 rule.
  - 4c: three reviews (art, UI, play) on `?dev=1&sig=2`.
- **Owns:**
  - `docs/reviews/drop2-play-*.md`, `docs/signatures/reports/drop2-review-play*/`, `docs/reports/cloud-drop2-4b.md`
  - new `tools/patches/drop2-w4w5-*.json` (the level variant)
  - It also does the seed scan for `wp.gunpowder.l02` (does Ledger send a charge?) and reports it.
- **Must not touch:** any `src/**`, including `drop2.ts`. Changing that file moves the drop-2 hash that merge15's open tests pin, so the teaching-node data waits until merge15 lands.
- **Inputs:**
  - `docs/signatures/PLAN-2.md` steps 4b and 4c (about line 994)
  - `docs/signatures/PLAN.md` 10.9 (the ±10 rule and bot-level lever)
  - `docs/reports/cloud-drop2-step4.md` "Not done": War Cry, Shield Wall and the Steam Tractor stagger never went through the 18-cell matrix
  - `docs/signatures/video-2.md`, `docs/feedback/drop2-fix.md` (N8-N10)
- **How to verify:** each level within ±10 with seeds and intervals, or set through its bot level; three verdicts with S1, S2 and S3 findings and shots at 844x390 and 1280x720, Lite and Reduce motion.
- **Switch:** none (read-only).
- **Effort:** 14-20 agent-hours (one compute shard or a night, plus 3 reviews of 3-4 hours). It can be split into one compute session and three review sessions.

### 5. Battle framing on phones and desktop
Branch `battle-frame`. Item 38 and leftovers.

- **Goal:** Give phones room so the bases' tops, and the Legendary and Epic signatures players pay for, show under the HUD. Test a larger desktop view (`DESKTOP_VIEW_LU` 1400 to 1100: troops about 27% larger), fix the tray squeeze under about 860 px, and give the Twins' foe portrait the face of the twin in charge.
- **Owns:**
  - `src/render/{layout.ts,camera.ts}`, `src/render/test/framing.test.ts`
  - `src/ui/hud/{Tray.tsx,hud.css,fit.ts,TopBar.tsx,EmoteWheel.tsx,emoteWheel.css,model.ts}` and their tests (not `stage.test.tsx`)
  - `tests/e2e/{hud,overlap}.spec.ts`
  - `tools/art/scene/real.mjs` (`docs/requests/polish-proof-framing.md`)
- **Must not touch:**
  - `src/render/battleView.ts` and `src/render/hudModel.ts`: request a change if one is needed.
  - `src/ui/hud/{FortButton.tsx,Minimap.tsx,HoldFlag.tsx,context.ts,bridge.ts,Hud.tsx,TurretPath.tsx,paths.css}`.
- **Inputs:**
  - `docs/requests/item38-phone-base-headroom.md` (`TALLEST_LU = 240` at `src/render/layout.ts`:60)
  - `docs/reports/cloud-drop2-fix.md` "Proposals" and question 2
  - `docs/decisions.md`:6646 (the tray squeeze)
  - `docs/requests/fix55-opponents-twins-portrait.md`
  - R15: the overlap gate never sees the battle flow; extend `tests/e2e/overlap.spec.ts`
- **How to verify:**
  - framing tests; `hud.spec` at 844x390, 844x340, 750x340, 667x375, 800x600, 1280x720.
  - The 80/40 draw-call gates and frame time.
  - Shots of Bronze with Colossus Lighthouse and Medieval with Wyrm-Coil Keep.
  - The Twins at an evolve (cross-fade).
  - A before-and-after owner page.
- **Switch:** a new framing switch, off, for example `FRAME_V2_LIVE` in `src/render/layout.ts` plus `?dev=1&frame=2`. The Twins face sits behind the same switch until R7 ships. The desktop 1100 lu value is the orchestrator's (or owner's) choice from the shots.
- **Effort:** 14-20 agent-hours.

### 6. Signature polish for the drop 1 and drop 2 switch-ons
Branch `signature-polish`.

- **Goal:** Finish drop 2's switch-on polish and fix the Legion's testudo row bob, so both drops look finished when the owner says go. This covers:
  - N8 (the "65" overlap), N9 (the skin-pink bit) and N10 (the Backstep landing puff);
  - the Focus reset ring flash;
  - the three HUD tells: fade the fort button during a Tunnel warning, a minimap chevron, and fade the Hold pill over a formation;
  - the closed testudo's row targets that cycle every tick.
- **Owns:**
  - `src/render/signatureFeel.ts`, `src/render/eventMapper.ts` (the Focus reset event only), `src/visuals/effects/signatureRecipes.ts`
  - `src/render/types.ts` (one `ViewEvent`), and the few emission lines in `src/render/battleView.ts`; this is the only package that edits battleView.ts this wave
  - `src/ui/hud/{FortButton.tsx,fort.css,Minimap.tsx,HoldFlag.tsx,context.ts,bridge.ts,Hud.tsx}` and their tests
  - `src/render/test/signaturesStaging.test.ts`
- **Must not touch:**
  - `src/content/raw/signatures/**`, because its hash is pinned in merge15's open tests.
  - The War Path teaching node.
  - The Sky Fortress splash timing: it is a live Modern unit, so it waits for R7.
  - The Steam Driller re-bake.
- **Inputs:**
  - `docs/feedback/drop2-fix.md`:16 (N8-N10)
  - `docs/requests/drop2fix-focus-reset.md`, `docs/requests/drop2fix-hud-tells.md`
  - `docs/feedback/motion-runtime.md`:33 (`shellLayout` with the sticky rows)
  - `docs/signatures/reports/drop2-review-art.md` S2-2, S2-3 and S3-2
- **How to verify:**
  - Live parity with signatures off: goldens and a live replay unchanged.
  - Unit tests: signaturesStaging, minimap, fort.
  - Device-scale-1 strips on `?dev=1&sig=2` and `?dev=1#sigfx/r.legion` at 844x390 and 1280x720, Lite and Reduce motion.
  - Per-frame logging shows the testudo's drawn rows hold steady.
- **Switch:** `LIVE_SIGNATURE_DROP` (0); the Legion stays `released: false`.
- **Effort:** 10-14 agent-hours.

### 7. Upgrade paths: final art and marks (P3)
Branch `paths-art`. Item 12.

- **Goal:** Replace the `proto-item12` placeholders (Council pip, Heavy Shot cap, Tar Shot pot) with final looks per age. Add:
  - wall courses for Thick Walls and Keep Walls;
  - turret bands;
  - the rank-up effect;
  - the N2 fix (the pip pill over the portrait on phone trays) and the N3 stamp's final look.

  The release check that fails while those tags remain then passes.
- **Owns:**
  - `src/visuals/councilMarks.ts`, `src/render/councilMarks.ts`, `src/visuals/adapters/world/upgradeFx.ts`
  - `src/ui/hud/{TurretPath.tsx,paths.css}`, `src/dev/council/**`, their tests
  - new turret-part sources under `art/blender/` (not `world/mints.py`)
  - `src/i18n/paths.en.json`
  - a prompt brief for the `turret_branch` stinger and the rank-up sound under `docs/art-round/`. The orchestrator runs ElevenLabs; installing the sounds is a follow-up.
- **Must not touch:** `src/visuals/provider.ts`, `forts.ts`, `fortViews/**` (mint-art), `Tray.tsx` (package 5), `src/content/upgradePaths.ts`, `src/audio/**`. Draw the wall courses inside the council-marks layer.
- **Inputs:**
  - `docs/design-history/item12-upgrade-paths.md` 4.2 P3, A.6 and A.8
  - `docs/reports/cloud-upgrades-12.md`:697-702
  - DESIGN A11 and A12 (read only)
- **How to verify:**
  - The release check with the switch on reports no `proto-item12` tag.
  - Contact sheet `?dev=1#council/...` at 0.915 and 2 px/lu.
  - Battle shots on `?dev=1&sig=1&paths=1` at 844x390 and 1280x720, seen next to the neighbouring art; Reduce motion; draw-call and frame gates.
- **Switch:** `LIVE_UPGRADE_PATHS` (off).
- **Effort:** 20-30 agent-hours.

### 8. Drop 1 re-check on the A2.7 tree
Branch `drop1-recheck`.

- **Goal:** Re-run R1's G1 table (2,000 a row) and the War Path ±10 table on SIM 10.1.0; both predate A2.7, which flipped 19 of 527 rows at smoke size. Run the Legion's G6 lever measurement only: `bp` 7,000 to 7,500 and pace 50% to 60%, against the two release conditions in PLAN 10.1 #1.
- **Owns:**
  - `docs/reports/cloud-drop1-recheck.md`
  - new `tools/patches/legion-g6-*.json`
  - run outputs
  - Optionally, a throwaway dry-run of the R4 switch-on on a never-merged branch, listing what breaks and the golden number past `19-reach-retarget.json`.
- **Must not touch:** any `src/**` on the branch to be merged; no retune (the Legion row is in drop 1's overlay, and any retune waits for R4).
- **Inputs:**
  - `docs/signatures/PLAN.md` §9 (R1 and R4), 10.1 and 10.5-10.9
  - `docs/reports/cloud-a2-7-retarget.md`:300-324
- **How to verify:** tables with seeds and intervals, compared row by row with the pre-A2.7 tables, with each changed verdict called out.
- **Switch:** none.
- **Effort:** 15-24 agent-hours. The orchestrator can fan G1 out into about 5 shard sessions.

### 9. Leaderboard L0 checks without the account
Branch `board-l0`. Item 41.

- **Goal:** Close L0 criterion 1: the verifier's parity on 50 recorded runs in WebKit and Firefox (Chromium and Node already pass). Do a dry run of criterion 4, the pairings sweep (56 pairs; re-run after merge15), and run item 58's offline Daily row (the two-rule script must beat the plain one by 150 or more).
- **Owns:**
  - a new `tests/e2e/boardParity.spec.ts`
  - a new sweep and Daily tool under `tools/`
  - one `testMatch` line in `playwright.config.ts` for the Firefox project
  - `docs/reports/cloud-lb-l0.md`
  - `src/meta/board.ts` only to fix a parity bug it finds, with a test.
- **Must not touch:** `BOARD_CONTACT`, `.github/workflows/**`, the server deploy proposals.
- **Inputs:**
  - `docs/design-history/item41-leaderboard-for-release.md` 8.1
  - `docs/reports/cloud-lb-server.md`:135-146 and 258-262
  - item 58 3.5
- **How to verify:** parity 100% in all three browsers; the sweep table and how many of 56 pairings fall inside the bands; the Daily row margin.
- **Risk:** `npx playwright install firefox` may be refused by the network proxy. If so, report the host and the orchestrator decides.
- **Switch:** the board stays off.
- **Effort:** 6-10 agent-hours.

### 10. Upgrade paths: final pace numbers
Branch `paths-pace`. Item 12, gate 3.

- **Goal:** Re-run gate 3's four Full War rows on SIM 10.1.0, with and without `AGEBORN_UPGRADES_PACE=fullWar`, and with `--upgrades 0`. Apply the patch-cache key fix and add an `--upgrades-pace` flag to sim-cli. Profile the bots' rank reads (Full War p95 is over 850 ms with both bots thinking). Then recommend whether the default overlay takes the pace step.
- **Owns:** `tools/lib/{patch.ts,upgrades.ts}`, `tools/sim-cli.ts`, `tools/test/upgrades.switch.test.ts`, `docs/reports/cloud-paths-pace.md`.
- **Must not touch:** `src/ai/**` (file a request for any think-time fix), `src/content/upgradePaths.ts` (the default is the orchestrator's ruling).
- **Inputs:**
  - `docs/reports/cloud-econ-measure.md` §3, §7 and §8 question 2
  - `docs/requests/econ-measure-patch-cache-pace.md`
  - `docs/reports/cloud-upgrades-12.md`:696
- **How to verify:** the cache-key test (pace on gives a different hash); the gate 3 table (length, Bell share); the profile numbers.
- **Switch:** `LIVE_UPGRADE_PATHS` (off).
- **Effort:** 4-8 agent-hours, mostly compute.

## Rulings the orchestrator should give at launch

1. **Save-version order.** v19 is prepared for the founder; merge15, Mint, shogun, conquestFold and the new rating step all need one. Package 1 only prepares its step in `src/save/rating/`.
2. **Golden numbering.** `19-reach-retarget.json` is taken, which affects drop 1's R4 golden and the Mint's `19-mints`.
3. **After the shots:** the desktop 1100 lu choice (package 5) and whether the default overlay takes the `fullWar` pace (package 10).
4. **For the next wave:** the I15 changes for C3b, change 7, and the `board_kick` → `board_trample` rename plus the 21st Strafer node before AUDIO-3.

## Rejected or deferred

- **C3b (drop 3 Future content) and the econ merged-ages work** (Mint and paths on 8 ages, the Silver Furnace row): they need merge15's final rows (push 40 under review, then its A2.7 list), the I15 ruling, and the shared `buildTables` order fix. They also collide with merge15 on `content.en.json` and `src/content/raw/shogun/`.
- **Mint switch-on prep** (sources, unlock set, grant step, Bronze L5): mint-art is running, the save order is not ruled, the golden number is taken, and the owner's check gates the flip anyway. Next wave.
- **AUDIO-3 and the AA-11/AA-12 ElevenLabs batches:** they spend credits through the orchestrator's connector and need the two audio rulings first. A builder installs afterwards.
- **AA-14 re-master and decoded-audio memory** (`wp6-decoded-audio-memory`): live audio files and code, so after R7.
- **Item 55 5.10 checks, the violet drop-shadows and the fix55-ui leftovers:** the fixes are live UI in files this wave gives to packages 1 and 6 (`settings.css`, `Minimap.tsx`) and to short-phones. After R7 and short-phones.
- **DESIGN write-in (A13, including retiring A16.15) and request housekeeping:** docs only, but the R7 reviewers read DESIGN. Take the first slot after R7 ships.
- **Item 57 motion nits, the Steam Driller silhouette and the item 56 kit folding:** re-bakes change live or shared generated sheets and need the art owner's sign-off. After R7 and mint-art.
- **Drop 2 War Path teaching node data and the `warpath.en.json` "AI strength" copy fix:** both change files while R7 is open. The node data moves the drop-2 hash that merge15 pins, so it waits for merge15. The copy fix is a live string, so it waits for R7. Package 4 does the seed scan.
- **P3 phase-2 tricks, the change 8 prototype and MERGE15_TUNING:** they run ahead of plan, or edit `src/sim` and `src/ai` while merge15 may touch `src/ai`.
- **The item 28 P0 re-run:** the owner's phone test gates P1.
- **The i18n readiness report (item 6):** the owner put translations last. Low value now.
- **The voice B side-by-side (item 39):** credits, and it needs an owner page.
- **The `quitSkirmish` rename and item 61 P1 leftovers** (Esc and back, "Enemy cards seen", dead `.ab-pause` rules): live code, so after R7.
- **`sig3-gates-hooks` (`tools/lib/jobs.ts`):** the shared runner that packages 4 and 8 compute with this wave. After they finish.
- **Cherry-picks** (d3-gates 5db2120e, d3-sim-a 2901d25b, fix-album 829cc151, the motion-audit docs, the a27-confirm reports): orchestrator merges; no builder needed.
- **Old wp* requests** (`trainedByCard`, `ageTimesMs`, `lastEmote`, the meta constants), the Future boss capsule ruling, the wp12-ci balance jobs and the JSX lint rule: low value, or the lead's decision.
- **The ranks switch-on commit:** the owner's check comes first. Package 3 gives the owner the means to do it.