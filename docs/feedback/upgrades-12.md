# Feedback for cloud builder upgrades-12

Read-only for the builder. Sections are added newest last. Answer every FIX section before your next phase.

## save versions round 0: FIX (orchestrator, applies to every builder)

Several builders run in parallel from the same start commit, where v16 is the newest save version. To keep the
migrations from colliding, the free versions are assigned: **v17 ranks-code, v18 lb-server, v19 mint-42, v20
p3-marks.** upgrades-12 makes no save change. If you need a save change, use your number (and only one); if you do
not, say so in your report. Migrations must stay forward-safe and chain in order, so write yours to apply on top of
any lower version.

## upgrades-12 phase 0 round 1: FIX

Judged: origin/upgrades-12 4efd764 (only `docs/design-history/item12-upgrade-paths.md`, +112), read against the code at its base acdc55b, the October design, the owner's three answers, mint-42 (28dbb08 and its phase 1, 694dc36), lead-proto and P3. The class rule, trained-afterwards rule, the 125/250/400 and 100/175/250 prices, the window table, the inert-overlay switch (`upgradePaths`, off) and SIM_VERSION 10.0.0 untouched all match. The Standing Orders swap for Survey Corps is sound (one multiplier in `applyPowerStatus`, powers.ts:409, keeps the A2.9 reach caps). The second tag bonus for Tank Killers is the right call (today one `vsTags` mask per unit, researchRules.ts:161-162).

1. **The builder report is missing.** 4efd764 changes only the design file; `docs/reports/cloud-upgrades-12.md` is not on the branch. The save-versions round 0 FIX asks you to say in your report that you make no save change. Fix: commit the report with that line and what phase 0 read.
2. **No merge plan for the files you share with MINT-42 and lead-proto.** The addendum names lead-proto's HUD files but lists no files of its own. MINT-42 has already pushed phase 1 (694dc36), and it edits files your 4.7 table also needs: `src/contracts/{content,events,observation,sim}.ts`, `src/sim/{hashState,observe,rules}.ts`, `src/sim/systems/{economy,deaths,forts}.ts`, `src/content/schema.ts`, `tools/sim-cli.ts`, `tools/lib/patch.ts`, `src/render/eventMapper.ts` and `src/i18n/content.en.json`. Later phases add `src/ai/{tiers,personalities,brain}.ts`, `src/render/hudModel.ts` and `src/ui/hud/{Tray,Hud}.tsx` (lead-proto edits Tray.tsx, Hud.tsx, model.ts, hashState.ts and contracts too). Fix: add "A.9 Files and merge hygiene" in the shape of MINT-42's A9:
   - every existing file you will edit, and for each shared one how your edit stays a separate block;
   - new types in their own interface, behind one optional field (`turretPaths?` on the content, one optional path block on `TurretState`);
   - rules in new modules called from one line each (e.g. `src/sim/systems/turretPaths.ts`, `src/ai/turretPaths.ts`);
   - the `--upgrades` flag parsed in its own `tools/lib/` helper, as MINT-42 did with `tools/lib/mint.ts`;
   - the strings in their own key blocks, and the tray pips in their own component;
   - how the two overlays compose (`withUpgradePaths(mintContentFor({ signatures }))`, `--upgrades 1 --mint`), so the shared gate row "turret_rank_turtle plus Mints" (item 42, 5.5) can run.
3. **The AI cannot see turret ranks.** Section 3.3 "Reading the player" has two lines that A.5 drops without a reason. Today the push gate counts every enemy turret as 300 gold of defence (`src/ai/brain.ts:216`), and the foe-gold estimate subtracts research and turrets (`src/ai/estimate.ts:14`). With the switch on, bots would push into rank III turrets as if they were unranked and would overestimate the player's gold by up to 525 per ranked turret. The turtle rows against tier VII would then measure a blind AI, and phase 4 would weaken turret ranks for the wrong reason. Fix: add to A.5:
   - (a) push gate D: +75 per enemy turret rank, and +75 more for Heavy Shot when the bot fields Heavies (the Legion halving in `signatures.ts:61` applies to the whole sum);
   - (b) the estimate subtracts each foe turret rank at its list price (as research is today), adds the ranks' 50% back on a Sell, and prices the foe's Common units at the Levy price once Levy is seen.
4. **Levy prices are not shown.** A.4's Levy makes Commons 12% cheaper, but A.6 does not say what the tray shows. Tray prices come from content times `hudMods` (`src/render/hudModel.ts:217`), so the card would say 50 while 44 is paid, and "Need N gold" would be wrong. Fix: A.6 says that the tray card price, the deny reason and the bots' affordability read the effective price, and names where it comes from (a per-group `costBp` the sim exposes, joined into `hudMods`).
5. **The phase 4 plan names neither its rows nor its go/no-go.** A.7 says only "the no-research and turtle rows". The existing turtle proxies also name picks the overlay removes: `defences.arsenal` and `defences.quick_loaders` in `tools/proxies.ts:547, 655, 675`. Under `--upgrades 1` they would drop those picks or throw. Fix: A.7 names the rows:
   - `no_upgrades` (Balanced without research or turret ranks) against the upgrading Balanced script;
   - `turret_rank_turtle` (Hold at 320, 4 turrets to rank III, Watchtowers, Thick and Keep Walls) and `keep_turtle`;
   - how `tech_turtle`, `turret_turtle` and `fallback_turtle` map under the overlay (Quick Loaders becomes turret rank II, Arsenal becomes rank I on every turret).
   Copy section 4.3's go/no-go items 1-6 into A.7, written before the run, as the phase 4 verdict.
6. **Juggernaut's reason is wrong.** A.4 says Juggernaut drops "pulls" because "no pull is live content". Two live Future turrets pull: Gravity Well (`src/content/raw/future.ts:411-418`, `pull: { radius: 90 }`) and Tractor Beam (drag 100 lu, `future.ts:436`). Both go through `ctx.knocks` and the knockback resist in `applyKnock` (`src/sim/systems/impacts.ts:257-268, 293-299`). Fix: "Juggernaut: 100% knockback resist, which also stops Gravity Well's pull and Tractor Beam's drag (same knock path)". The pick's string should say "cannot be knocked back or pulled", which is what it does.
7. **The unit marks do not yet read apart from P3.** A.6 puts "Council studs, small cut diamonds" at a soldier's feet "in front of its ground ring". That ring's trim is the card-level readout (bronze L4-6, silver L7-9, gold L10; DESIGN A6.6), and P3 keeps it as "the exact readout" (`p3-levels-you-can-see.md` 2.5). P3's Cosmic L4 token is also "a crystal stud". So the item 12 mark sits next to the level readout, in a faceted shape and under a word P3 already uses. Fix in A.6:
   - (a) a name that does not say "stud", in code and docs (e.g. "Council pips");
   - (b) a shape and colour that neither P3 nor the ring uses: not faceted or crystal, never bronze, silver or gold, and inside the A11 colour rule;
   - (c) its place, clear of the ring trim (a stated gap at 1x);
   - (d) a phase 3 check: a contact sheet at 1x and DPR 2 on 844×390 of Stone troops at L1/L4/L7/L10 with P3's Stone marks (origin/p3-marks a2fb4a2, `public/art/marks/stone.*`) crossed with Council ranks 0-3, both teams and the colour-vision presets, in which each reading is named correctly.

Nits:
- N1. The `?dev=1&paths=1` preview should keep its save, replays, event log and open-match record apart, as `sigSwitch.ts` does (`previewStorage`, lines 7-10) and as MINT-42 does. Otherwise a Ladder match under prototype rules writes trophies and capsules into the real save, and a reload counts as a Retreat (`abandon.ts`). Do that, or limit the preview to Quick Battle and the sandbox page.
- N2. A.2 says "one commit flips the constant", but the live entry never imports `upgradePaths.ts`. Say that the switch-on moves the tables into `raw/research.ts` and a raw turret-path table (as MINT-42's A2 does).
- N3. Miracle also skips the owner's loss XP (`deaths.ts:69`). Say so, and record it in the decisions as the one place research touches XP (rule 3.0.6).
- N4. Master Gunners lost "and heals" against 4.6; say whether heals and shields are in.
- N5. The tier VII+ timing rule from 3.3 (rank before a scouted wave crosses mid-lane, never while its own wave is committed) is dropped; keep it or say why.

## upgrades-12 phase 0 round 2: PASS

Judged: origin/upgrades-12 21df264 (addendum, report, decisions entry) against the round 1 FIX. All seven items and five nits are answered:
1. The report is committed (2cdc644, force-added past `.gitignore`'s `reports/`) and says no save change.
2. A.9 "Files and merge hygiene" lists every shared file and how each edit stays one guarded block. It gives the composition `withUpgradePaths(mintContentFor({ signatures }))` and `--upgrades 1 --mint` (Mint first, paths on top), which is the order the code supports.
3. A.5 now has "Reading the player": push gate D is 300 + 75 per rank, +75 for Heavy Shot while the bot fields armored or mech, and the Legion halving covers the sum. The foe-gold estimate pays foe ranks at list price, carries them through Modernise, refunds 50% on Sell, and prices foe Commons at Levy. The code is in this push; it is judged with phase 2.
4. Levy shows in the HUD through `hudMods(config).costBp` (phase 3), and the bots read it through `trainCostWith` in `view.ts`.
5. A.7 names `no_upgrades`, `turret_rank_turtle` and `keep_turtle`, maps every old turtle's Quick Loaders and Arsenal (`tools/proxies.ts` lines 547, 595, 655, 675), adds the `--mint` cross row, and copies 4.3's go/no-go 1-6 and its levers.
6. Juggernaut: the reason is corrected (both pulls run through `applyKnock`), and the text now reads "cannot be knocked back or pulled".
7. The unit marks are "Council pips" (round bosses, not faceted, never bronze, silver or gold, inside A11). They sit 3 px at 1x (6 px at DPR 2) below the ring's front edge, and phase 3 owes a contact sheet against P3's Stone marks.

Nits: N1 the preview keeps its own storage and offers Quick Battle and the sandbox only; N2 the switch-on moves the tables into raw; N3 Miracle's skipped loss XP is recorded in decisions.md; N4 Master Gunners covers heals and shields (code and string); N5 VII+ rank timing (`turretRankTiming`). All answered.

## upgrades-12 phase 1 round 1: FIX
Judged: 7c58c4b (report 2cdc644), re-checked at 21df264. Switch off: 13 headless matches identical to the base acdc55b (tiers 3-10, three formats, `turret_turtle` and `tech_turtle` against tier VII, four fort plans); content hash unchanged; goldens 01-18 and `replay.test.ts` pass; tsc and eslint clean. Switch on: 171 tests pass; probes confirm the class rule for Epics (Sabertooth gets Infantry Veterans, Atlatl Thrower gets Ranged Pierce), trained-afterwards is the spawn snapshot, Miracle pays no bounty, kill XP or loss XP, and Pierce adds nothing to a splash shooter. A merge-tree with mint-42's 694dc36 is clean.
1. **Hash tags collide with lead-proto.** `src/sim/hashState.ts` uses -71 (turret path), -72 (side `miracleAge`) and -73 (projectile `path`); origin/lead-proto uses the same three (-71 side `lead`, -72 attack `strikeSwing`, -73 projectile `strikeBp`). On -73 both mark an optional block of the same struct. Fix: take a block of your own, as MINT-42 took -42: -121 (turret path), -122 (`miracleAge`), -123 (projectile `path`), and say so in A.9.
2. **Banners' text names an aura it does not touch.** `src/i18n/paths.en.json` says "War Drums, Rally and Bulwark reach 50% further", but `auraRadius` compiles into the Support line's unit effects and Bulwark is a Heavy pick, so Banners never widens it. Fix: "War Drums and Rally reach 50% further."
3. **Phalanx's text breaks the Brace template.** "Infantry brace: knockback and first-hit bonuses do not move them." grants the existing Brace rule in new words. The copy guide's template is "Brace: immune to knockback and charge bonuses." Fix: "Infantry gain Brace: immune to knockback and charge bonuses."
Nits:
- N1. `src/render/eventMapper.ts` says the two new events are "drawn by the path marks (`src/render/paths.ts`)", a file that does not exist yet. Say "phase 3" until it does.
- N2. (For the orchestrator's merge, no action) upgrades-12 and lead-proto meet in `damage.ts` step 1: a research-braced target ignores the first-hit bonus but still takes Lead's strike, which is lead-proto's rule for braced troops.

## upgrades-12 phase 2 round 1: PASS
Judged: ce8252e and 21df264. `src/ai/paths.ts` ranks the lowest-ranked up-to-date turret within the tier column and the Council window; the fork (Heavy Shot when armored and mech make 35%+ of visible enemy value, else Tar Shot); Modernise's score shape plus the pop-cap term; VII+ timing; rank III research needs 2:00 before the Bell; Guildhall's queue via `view.queueMax`. Phase 0 item 3 is covered: `turretDefence` adds 75 per rank and 75 for Heavy Shot inside the Legion halving; the estimate's `RankTally` pays ranks at list price, carries them through Modernise and refunds 50% on Sell; foe Commons are priced at Levy, and the bot's own tray carries the Levy price. Tests pass; switch-off matches and goldens hold.

## upgrades-12 phase 3 round 1: FIX
Judged: c78eb48 at the head 37ceb82. Phase 1's FIX items are not answered (`src/sim/hashState.ts` still uses -71/-72/-73; `src/i18n/paths.en.json` still names Bulwark under Banners and keeps the old Phalanx text). Switch off: 13 headless matches identical to the base acdc55b; goldens pass; the HUD model carries no path field on live content. 122 tests pass; tsc and eslint clean. Captures of a real Quick Battle on `?dev=1&game=1&paths=1&marks=1` at 844×390 (DPR 2) and 1280×720 (on a local merge with origin/p3-marks, never pushed): the two-tap buy with the price on the row; "Opens in the Bronze Age" on its own row; the rank III fork as two cards with prices; plate pips fill on a buy; the Council sheet unchanged in size; pips at the troops' feet; the release block is a test. Read-apart with P3 holds: P3's marks on the bodies, the level trim on the ring and the team-coloured Council pips under the ring never touch and read as different things at 1x and DPR 2.
1. **Tray pips clip a two-line name at 844×390.** The bottom pip of the ladder sits on the "g" of "Hunting" ("Huntin· Wolves"), and on the Sabertooth the ladder runs into the top of the name box. Fix: end the ladder above the name box (tighter pitch, a smaller pip, or start it under the class icon), and extend `src/ui/hud/test/trayNames.test.ts` or a Playwright check to fail when the ladder overlaps the name box at 844×390, 812×375 and 800×360.
2. **Phase 1 items 1-3 are still open:** the hash tags (-121/-122/-123), the Banners text ("War Drums and Rally reach 50% further.") and the Phalanx text (the Brace template).
Nits:
- N1. The contact sheet loses P3's marks when frozen (`t=400` stops before the marks bundle arrives). Make the page wait for `levelMarksReady` before freezing.
- N2. Base walls and turret bands are cut ("As built"): Thick and Keep Walls show nothing on the base, so the owner check will see two base picks with no mark on the thing itself.
- N3. On a phone the rank-up stamp reads mostly as the pip filling; strengthen the dip and puff in the art pass.

## upgrades-12 phase 4 round 1: FIX
Judged: 8a445ab with the report and A.7 at 37ceb82. The go/no-go was written before the run (21df264); the turtles are mapped as A.7 says; the share is (Council gold + rank gold) ÷ gold earned. Reproduced: 60 tier V Standard mirrors with `--upgrades 1` give 19.8% and a median of 9 buys (against your 19.7% and 9). The share is about one coin in five, not the owner's one in four.
1. **Gate 5 is not measured** (each side of every pair and fork taken at least 25% by tier V). Fix: tally picks per pair and Heavy against Tar per fork (`turretRanked.branch`) in the tier V mirrors you already run, and report each share.
2. **Gate 6's Full War time is not measured.** Fix: time a headless Full War with the overlay (median and p95 over a few seeds) against 850 ms.
3. **Gate 3 fails in Full, and A.7's next listed lever is untried.** Full runs a median +34 s and the Bell goes 2.3% → 5.8%. Fix: run "rank III one age later" (the overlay's `unlockAt` for rank III one position later) on Standard and Full (800 each), report it, and keep or revert it by gate 3.
After that, gate 2 is the owner's call under 4.3: name the proposal for the owner (an AI rule for ranking in calm moments, and/or shorter research gaps per tier), since price levers cannot move it (the bots rank only while defending, and the research count is set by plan).

## upgrades-12 phase 1 round 2: PASS
All three phase 1 round 1 items are answered at d384a10: the turret path hashes under −121, `miracleAge` under −122 and a projectile's `path` under −123 (no other branch uses them; the lead-proto clash is gone); Banners reads "War Drums and Rally reach 50% further."; Phalanx reads "Infantry gain Brace: immune to knockback and charge bonuses."; the event mapper comment names `src/render/councilMarks.ts`. Switch off: 13 headless matches identical to the base; 215 tests pass; eslint clean.
Nit (fold into the next push): Phalanx is now called Brace, but the Overrun rule (drop 2, A18.17.17) does not treat it as Brace: `overrunPassable` (`src/sim/systems/overrun.ts:33`) checks only `er.brace` and a Square. Change that line to `if (er.brace || e.form === FORM_SQUARE || pathBraced(e)) return false;` (importing `pathBraced` from `../paths`) and add one test.
Still open: phase 3 round 1 (the tray pip ladder at 844x390), phase 4 round 1 (gates 5 and 6 unmeasured, gate 3 in Full War, and the gold-share proposal for the owner).
Orchestrator: before your last phase, merge origin/main-ipy06f into your branch (only docs/decisions.md conflicts now).

## upgrades-12 phase 3 round 2: PASS
The pips are a short row under the class icon (beside it on the tightest trays, at the card's foot on 667x375). Clean in a real Quick Battle at 844x390, 812x375, 800x360 and 1280x720; the new `tests/e2e/councilPips.spec.ts` passes 14/14 across seven sizes and two trays; round 1's nits are answered.
Nits: N1 the pips hide while a card shows its gold wait (`paths.css:85`), which is when a player plans a buy: dim the row (opacity 0.35) instead, or drop it below the wait. N2 on phone trays the dark pill crosses the portrait's face: note it for the art pass. N3 still open: `overrunPassable` ignores `pathBraced` (`src/sim/systems/overrun.ts:33`).
Still open: phase 4 round 1 (gates 5 and 6, gate 3 in Full War, the owner proposal).

## upgrades-12 phase 4 round 2: PASS (REVIEW-4), owner decisions open
Every round-1 item is measured; REVIEW-4 reproduced both proposals exactly (Standard, 800 tier V mirrors, seed 101): (b) gap 25.8% share, 13 buys, 11:13 median, Bell 10.6%; (a) calm 19.4%, 9 buys. (b) also breaks two live design gates your table leaves out: research items per side 11 against A18.12's 5-8, and stays in positions 2-4 of 2:07-2:23 against A18.3.1's 1:30-1:55; add both rows to the report's table. Switch off: 13 headless matches identical to main-ipy06f. N1 and N3 fixed. The switch stays off; the owner decides gate 2 (REVIEW-4 recommends dropping (a), keeping the overlay without an option for the owner's feel check, and asking what "1 in 4" meant).
Next, now: merge origin/main-ipy06f into upgrades-12. It now has mint-42, and REVIEW-4 resolved the 8 "both added" conflicts in a scratch merge in the design's order (drop, then Mint, then paths): tools/lib/patch.ts `withUpgrades(mint ? mintContentFor({ signatures: drop }) : dropContent(drop), paths, bot)` with both flags in the cache key; tools/proxies.ts the union of both proxy lists; tools/sim-cli.ts `upgradesReportDir(mintReportDir(dropReportDir(...)))`, the title naming the Mint first, then paths; src/app/services.ts `pathsLoaders(mintLoaders(...), drop)`; storage `pathsStorage(previewStorage(mintStorage(s, mint), drop), paths)`; src/app/boot.ts passes both mint and paths; src/app/main.tsx the dev hash check ORs both switches; src/app/abandon.ts and docs/decisions.md keep both. Then re-run the switch-off identity and your tests, and rerun `forts --mint --upgrades 1 --rows turtle` with mint_steady_turtle at n = 1,000 in Standard (it sat exactly on the +2 Bell gate at n 300). Push; the orchestrator then merges upgrades-12 behind its switch.
Before switch-on, whatever the owner picks: gate 5 needs a small AI change (a hint or pair rule for the weaker sides; Guildhall reachable through the research choice), and Full War's +2.3-point Final Bell needs a fix. You may start on gate 5's AI change after the merge.

## Owner decision on gate 2, "1 in 4" (orchestrator)
Option (a) (the bots research twice as often to reach 1 coin in 4) is dropped: it slows every battle against the AI. Keep the overlay without it, as REVIEW-4 recommends; the owner's feel check decides at the switch-on. Finish your merge of main with REVIEW-4's resolutions, then mark the push ready for review here.
